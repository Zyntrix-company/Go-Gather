/**
 * Destination photos (DESTINATION_PHOTO_SEARCH): find an Unsplash photo that matches a trip's
 * primary location, and remember it in destination_photos so a repeat destination never calls
 * Unsplash again (the free demo tier allows 50 API requests/hour).
 *
 * getDestinationPhoto() NEVER throws and never waits longer than the Unsplash timeout: any failure
 * (no key, timeout, rate limit, empty result, DB error) returns null and the caller falls back to
 * the theme-keyword photo, then the generic one.
 */
const axios = require('axios');
const { query: db } = require('../config/database');
const logger = require('./logger');
const config = require('../config');

const API_HOST = 'api.unsplash.com';
const API_BASE = `https://${API_HOST}`;
const IMAGE_HOST = 'images.unsplash.com';
// "No result" is remembered for a while so an odd place name doesn't burn the rate limit on every trip.
const NEGATIVE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
// After a 401/403/429 stop calling Unsplash for a few minutes instead of failing every trip creation.
const COOLDOWN_MS = 5 * 60 * 1000;
// After a timeout / network error / 5xx back off briefly, so a slow Unsplash doesn't add 2s to every trip.
const SLOW_COOLDOWN_MS = 60 * 1000;
const PER_PAGE = 5;

// Words that describe the trip, not the place ("Goa weekend trip" → "goa"). Kept short for location
// names, where a longer list would eat real places ("Tours" is a city in France).
const LOCATION_FILLER = new Set(['trip', 'trips', 'vacation', 'vacations', 'weekend', 'weekends', 'getaway', 'getaways']);
// Only used when we have to fall back to the trip name.
const NAME_FILLER = new Set([
  ...LOCATION_FILLER, 'holiday', 'holidays', 'escape', 'tour', 'tours', 'break', 'visit',
  'to', 'in', 'the', 'my', 'our', 'a', 'for',
]);

let cooldownUntil = 0;
const inflight = new Map(); // query key → Promise, so concurrent creates share one lookup

// Lower-case, drop Latin accents (é → e), keep letters/digits of ANY script (京都, जयपुर), drop punctuation.
const normalizeText = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
  .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const stripWords = (s, filler) => normalizeText(s)
  .split(' ')
  .filter((w) => w && !filler.has(w))
  .join(' ');

/**
 * Query from the PRIMARY location: place name + country when the name has one
 * ("Jaipur, Rajasthan, India" → "jaipur india"). Falls back to the trip name only when the
 * location says nothing useful. Returns { query, place } (place = the city/place part) or null.
 */
const buildDestinationQuery = ({ locationName, tripName } = {}) => {
  const parts = String(locationName || '').split(',').map((p) => stripWords(p, LOCATION_FILLER)).filter(Boolean);
  if (parts.length) {
    const place = parts[0];
    const country = parts.length > 1 && parts[parts.length - 1] !== place ? parts[parts.length - 1] : '';
    return { query: [place, country].filter(Boolean).join(' '), place };
  }
  const fromName = stripWords(tripName, NAME_FILLER);
  return fromName ? { query: fromName, place: fromName } : null;
};

// The stored/returned photo URL must always be an https images.unsplash.com URL.
const isUnsplashImage = (raw) => {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && u.hostname === IMAGE_HOST;
  } catch { return false; }
};

// Best of the results: the first whose description names the place (whole word, so "goa" never
// matches "goal"), else the most relevant landscape one.
const pickBest = (results, place) => {
  const usable = (Array.isArray(results) ? results : [])
    .filter((r) => isUnsplashImage(r?.urls?.raw) && (!r.width || !r.height || r.width >= r.height));
  const named = usable.find((r) => ` ${normalizeText(`${r.alt_description || ''} ${r.description || ''}`)} `.includes(` ${place} `));
  return named || usable[0] || null;
};

// Unsplash hotlink with our usual crop params; keeps ixid (Unsplash requires it on resized URLs).
const buildPhotoUrl = (raw) => {
  const u = new URL(raw);
  u.searchParams.set('auto', 'format');
  u.searchParams.set('fit', 'crop');
  u.searchParams.set('w', '1600');
  u.searchParams.set('q', '80');
  return u.toString();
};

const unsplashGet = async (url, params) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.unsplash.timeoutMs);
  try {
    return await axios.get(url, {
      params,
      headers: { Authorization: `Client-ID ${config.unsplash.accessKey}`, 'Accept-Version': 'v1' },
      timeout: config.unsplash.timeoutMs,
      maxRedirects: 0, // the API never redirects; never forward the key anywhere else
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
};

const noteFailure = (err, what) => {
  const status = err?.response?.status;
  if (status === 401 || status === 403 || status === 429) cooldownUntil = Date.now() + COOLDOWN_MS;
  else if (!status || status >= 500) cooldownUntil = Math.max(cooldownUntil, Date.now() + SLOW_COOLDOWN_MS);
  logger.warn(`destination photo: Unsplash ${what} failed`, { status, error: err?.message });
};

// Unsplash asks apps to report each use of a photo. Fire-and-forget; only ever calls api.unsplash.com.
// `downloadLocation` is the photo's links.download_location (or the equivalent we rebuild for cached photos).
const trackDownload = (photoId, downloadLocation = null) => {
  (async () => {
    let target = `${API_BASE}/photos/${encodeURIComponent(photoId)}/download`;
    try {
      const loc = new URL(downloadLocation);
      if (loc.protocol === 'https:' && loc.hostname === API_HOST) target = loc.toString();
    } catch { /* no download_location: use the id endpoint */ }
    await unsplashGet(target);
  })().catch((err) => noteFailure(err, 'download tracking'));
};

// Later use of a cached photo (DESTINATION_PHOTO_TRACK_USES): report it again without searching.
// Same URL Unsplash gave us for download_location: the id endpoint plus the photo's ixid (kept in photo_url).
const trackRepeatUse = (photoId, photoUrl) => {
  if (!config.featureFlags.destinationPhotoTrackUses || !photoId || !config.unsplash.accessKey) return;
  if (Date.now() < cooldownUntil) return;
  let ixid = null;
  try { ixid = new URL(photoUrl).searchParams.get('ixid'); } catch { /* no ixid */ }
  const base = `${API_BASE}/photos/${encodeURIComponent(photoId)}/download`;
  trackDownload(photoId, ixid ? `${base}?ixid=${encodeURIComponent(ixid)}` : base);
};

const readCache = async (key) => {
  const { rows } = await db(
    'SELECT photo_url, photographer_name, unsplash_photo_id, created_at FROM destination_photos WHERE query_key = $1',
    [key],
  );
  const row = rows[0];
  if (!row) return { hit: false };
  if (row.photo_url) return { hit: true, url: row.photo_url, photoId: row.unsplash_photo_id || null };
  if (Date.now() - new Date(row.created_at).getTime() < NEGATIVE_TTL_MS) return { hit: true, url: null };
  return { hit: false }; // expired "no result": ask again
};

const writeCache = (key, url, name, profileUrl, photoId) => db(
  `INSERT INTO destination_photos (query_key, photo_url, photographer_name, photographer_url, unsplash_photo_id)
   VALUES ($1, $2, $3, $4, $5)
   ON CONFLICT (query_key) DO UPDATE
     SET photo_url = EXCLUDED.photo_url, photographer_name = EXCLUDED.photographer_name,
         photographer_url = EXCLUDED.photographer_url, unsplash_photo_id = EXCLUDED.unsplash_photo_id,
         created_at = NOW()
     WHERE destination_photos.photo_url IS NULL`,
  [key, url, name, profileUrl, photoId],
);

// → { url, photoId, fresh }: fresh = this call searched Unsplash (and already reported the photo's first use).
const lookup = async (key, place) => {
  const cached = await readCache(key);
  if (cached.hit) return { url: cached.url, photoId: cached.photoId, fresh: false };

  if (!config.unsplash.accessKey) {
    logger.warn('destination photo: UNSPLASH_ACCESS_KEY is not set, skipping search');
    return { url: null };
  }
  if (Date.now() < cooldownUntil) {
    logger.warn('destination photo: Unsplash cooling down after a rate limit / auth error, skipping search');
    return { url: null };
  }

  let response;
  try {
    response = await unsplashGet(`${API_BASE}/search/photos`, {
      query: key, per_page: PER_PAGE, orientation: 'landscape', content_filter: 'high',
    });
  } catch (err) {
    noteFailure(err, 'search');
    return { url: null }; // not cached: a timeout or rate limit says nothing about the destination
  }

  const photo = pickBest(response?.data?.results, place);
  if (!photo) {
    logger.warn('destination photo: Unsplash returned no usable photo', { query: key });
    await writeCache(key, null, null, null, null).catch(() => {});
    return { url: null };
  }

  const url = buildPhotoUrl(photo.urls.raw);
  const photoId = photo.id ? String(photo.id).slice(0, 64) : null;
  await writeCache(key, url, (photo.user?.name || '').slice(0, 200) || null, photo.user?.links?.html || null, photoId)
    .catch((err) => logger.warn('destination photo: cache write failed', { error: err.message }));
  trackDownload(photo.id, photo.links?.download_location);
  return { url, photoId, fresh: true };
};

/** Photo URL for the trip's primary location, or null (caller falls back). Never throws. */
async function getDestinationPhoto({ locationName, tripName } = {}) {
  try {
    const built = buildDestinationQuery({ locationName, tripName });
    if (!built) return null;
    const key = built.query.slice(0, 200);
    // A trip that joins a lookup another trip started is a use of that photo too.
    const shared = inflight.has(key);
    if (!shared) inflight.set(key, lookup(key, built.place).finally(() => inflight.delete(key)));
    const result = await inflight.get(key);
    if (result.url && result.photoId && (!result.fresh || shared)) trackRepeatUse(result.photoId, result.url);
    return result.url;
  } catch (err) {
    logger.warn('destination photo lookup failed', { error: err.message });
    return null;
  }
}

// True while Unsplash is backing off after a rate limit / auth error / timeout (lookups are being skipped).
const isCoolingDown = () => Date.now() < cooldownUntil;

const resetForTests = () => { cooldownUntil = 0; inflight.clear(); };

module.exports = { getDestinationPhoto, buildDestinationQuery, buildPhotoUrl, pickBest, isCoolingDown, resetForTests };
