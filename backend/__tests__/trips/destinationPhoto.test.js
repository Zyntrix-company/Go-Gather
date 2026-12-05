/**
 * Destination photos (DESTINATION_PHOTO_SEARCH): trips get an Unsplash photo of their primary
 * location, cached per destination; every failure falls back to the theme match, then the generic photo.
 * The Unsplash HTTP call (axios) and the database are mocked — nothing here touches the network.
 */
require('../setup');

jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));
jest.mock('../../src/config/aws', () => ({ s3Client: {}, sesClient: { send: jest.fn() }, snsClient: { send: jest.fn() } }));
jest.mock('../../src/utils/s3.util', () => ({
  batchDeleteFromS3: jest.fn(), getPresignedDownloadUrl: jest.fn(), deleteFromS3: jest.fn(),
}));
jest.mock('../../src/utils/fcm.util', () => ({
  createAndSendNotifications: jest.fn(), createAndSendNotification: jest.fn(), notifySafely: jest.fn(),
  sendFCMNotification: jest.fn(), isInQuietHours: jest.fn(),
}));
jest.mock('../../src/utils/mailer', () => ({
  sendEmail: jest.fn(), wrapEmail: jest.fn((x) => x), sendTripCancelledEmail: jest.fn(),
}));

const axios = require('axios');
const db = require('../../src/config/database');
const config = require('../../src/config');
const logger = require('../../src/utils/logger');
const trips = require('../../src/modules/trips/trips.service');
const { resolveBannerUrl, FALLBACK_BANNER } = require('../../src/utils/banner.util');
const photoUtil = require('../../src/utils/destinationPhoto.util');

const USER_ID = 'user-1';
const THEME_URL = 'https://images.example.com/theme-city.jpg';
const USER_BANNER = 'https://images.example.com/my-own.jpg';
const RAW = 'https://images.unsplash.com/photo-abc123?ixid=IXID1&ixlib=rb-4.1.0';
const DOWNLOAD = 'https://api.unsplash.com/photos/abc123/download?ixid=IXID1';

const photo = (over = {}) => ({
  id: 'abc123',
  width: 6000,
  height: 4000,
  alt_description: 'aerial view of jaipur old city',
  urls: { raw: RAW },
  user: { name: 'Asha Rao', links: { html: 'https://unsplash.com/@asha' } },
  links: { download_location: DOWNLOAD },
  ...over,
});
const searchOk = (...results) => ({ status: 200, data: { total: results.length, results } });
const axiosError = (status) => Object.assign(new Error(`HTTP ${status}`), { response: { status } });

// ── Tiny in-memory stand-in for the tables the flow touches ──────────────────
let cache;      // query_key → { photo_url, photographer_name, photographer_url, created_at }
let tripInserts;
const handle = async (sql, params = []) => {
  if (/FROM categories/.test(sql)) {
    return { rows: [{ keywords: ['city'], photo_urls: [THEME_URL] }] };
  }
  if (/FROM destination_photos/.test(sql)) {
    const row = cache.get(params[0]);
    return { rows: row ? [row] : [] };
  }
  if (/INSERT INTO destination_photos/.test(sql)) {
    const [key, url, name, profile, photoId] = params;
    const existing = cache.get(key);
    if (!existing || !existing.photo_url) {
      cache.set(key, {
        photo_url: url, photographer_name: name, photographer_url: profile, unsplash_photo_id: photoId, created_at: new Date(),
      });
    }
    return { rowCount: 1, rows: [] };
  }
  if (/^\s*INSERT INTO trips /.test(sql)) {
    tripInserts.push(params);
    return { rowCount: 1, rows: [{ id: 'trip-1', name: params[0], banner_image_url: params[7], created_by: USER_ID }] };
  }
  if (/SELECT COUNT\(\*\) FROM trip_members/.test(sql)) return { rowCount: 1, rows: [{ count: '1' }] };
  return { rowCount: 0, rows: [] };
};

const downloadCalls = () => axios.get.mock.calls.filter(([url]) => /\/download/.test(url));
const searchCalls = () => axios.get.mock.calls.filter(([url]) => /\/search\/photos/.test(url));
const flush = async () => { for (let i = 0; i < 10; i += 1) await new Promise((r) => setImmediate(r)); };

const place = (locationName, tripName = 'Trip') => ({ locationName, tripName });
const createTrip = (extra = {}) => trips.createTrip(USER_ID, {
  name: 'Family time', startDate: '2026-02-01', endDate: '2026-02-05',
  locations: [{ name: 'Jaipur, Rajasthan, India' }], ...extra,
});

beforeEach(() => {
  cache = new Map();
  tripInserts = [];
  photoUtil.resetForTests();
  axios.get.mockReset();
  db.query.mockReset();
  db.query.mockImplementation(handle);
  db.getClient.mockReset();
  db.getClient.mockImplementation(async () => ({ query: handle, release: jest.fn() }));
  config.featureFlags.destinationPhotoSearch = true;
  config.featureFlags.destinationPhotoTrackUses = false;
  config.featureFlags.tripTimezones = false;
  config.unsplash.accessKey = 'test-unsplash-key';
  config.unsplash.timeoutMs = 2000;
  jest.spyOn(logger, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  config.featureFlags.destinationPhotoSearch = false;
  config.featureFlags.destinationPhotoTrackUses = false;
  jest.restoreAllMocks();
});

describe('flag off = today', () => {
  it('flag defaults off', () => {
    jest.isolateModules(() => {
      delete process.env.DESTINATION_PHOTO_SEARCH;
      expect(require('../../src/config').featureFlags.destinationPhotoSearch).toBe(false);
    });
  });

  it('never calls Unsplash or reads the cache; theme match, then the generic photo', async () => {
    config.featureFlags.destinationPhotoSearch = false;
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
    expect(await resolveBannerUrl('somewhere quiet', place('Somewhere'))).toBe(FALLBACK_BANNER);
    expect(axios.get).not.toHaveBeenCalled();
    expect(db.query.mock.calls.some(([sql]) => /destination_photos/.test(sql))).toBe(false);
  });

  it('createTrip stores the theme photo and makes no Unsplash call', async () => {
    config.featureFlags.destinationPhotoSearch = false;
    await createTrip({ locations: [{ name: 'Jaipur city' }] });
    expect(tripInserts[0][7]).toBe(THEME_URL);
    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe('search query from the primary location', () => {
  const q = (locationName, tripName) => photoUtil.buildDestinationQuery({ locationName, tripName })?.query;

  it('place + country, filler words removed, location preferred over the trip name', () => {
    expect(q('Jaipur, Rajasthan, India', 'Family trip')).toBe('jaipur india');
    expect(q('Paris, France', 'Paris weekend')).toBe('paris france');
    expect(q('Goa', 'Summer vacation')).toBe('goa');
    expect(q('Goa weekend trip')).toBe('goa');
    expect(q('Pink City')).toBe('pink city');
    expect(q('Rajasthan')).toBe('rajasthan');
    expect(q('Kyōto, Japan')).toBe('kyoto japan');
  });

  it('falls back to the trip name only when the location says nothing', () => {
    expect(q('Trip', 'Our Lisbon holiday')).toBe('lisbon');
    expect(q('', 'Trip to Bali')).toBe('bali');
    expect(q('', 'Weekend trip')).toBeUndefined();
  });
});

describe('odd inputs', () => {
  const q = (locationName, tripName) => photoUtil.buildDestinationQuery({ locationName, tripName })?.query;

  it('keeps places in any script, not just Latin letters', () => {
    expect(q('京都, 日本')).toBe('京都 日本');
    expect(q('जयपुर, भारत')).toBe('जयपुर भारत');
    expect(q('İstanbul, Türkiye')).toBe('istanbul turkiye');
  });

  it('does not eat a real place that looks like a filler word', () => {
    expect(q('Tours, France')).toBe('tours france');
    expect(q('Break')).toBe('break');
  });

  it('empty location and empty/filler-only name → no query, no calls, theme fallback', async () => {
    expect(photoUtil.buildDestinationQuery({ locationName: '', tripName: '' })).toBeNull();
    expect(photoUtil.buildDestinationQuery({ locationName: ' , ', tripName: 'Weekend trip' })).toBeNull();
    expect(photoUtil.buildDestinationQuery({})).toBeNull();
    expect(await resolveBannerUrl('a city', place('', ''))).toBe(THEME_URL);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('a very long name is capped, quotes/& are plain text and the request URL stays encoded', async () => {
    axios.get.mockResolvedValue(searchOk(photo({ alt_description: 'x' })));
    const nasty = `Ben & "Jerry's" <script> #x ?utm=1 ${'a'.repeat(400)}`;
    await resolveBannerUrl('x', place(nasty));
    const { params } = searchCalls()[0][1];
    expect(params.query.length).toBeLessThanOrEqual(200);
    expect(params.query).not.toMatch(/["&<>#?]/);
    const url = jest.requireActual('axios').getUri({ url: 'https://api.unsplash.com/search/photos', params });
    const parsed = new URL(url);
    expect(parsed.host).toBe('api.unsplash.com');
    expect([...parsed.searchParams.keys()].sort()).toEqual(['content_filter', 'orientation', 'per_page', 'query']);
  });

  it('cache keys are one entry for "Jaipur", "jaipur " and "JAIPUR"', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await resolveBannerUrl('x', place('Jaipur'));
    await flush();
    await resolveBannerUrl('x', place('jaipur '));
    await resolveBannerUrl('x', place('JAIPUR'));
    await resolveBannerUrl('x', place('  Jaipur\t'));
    expect(searchCalls()).toHaveLength(1);
    expect(cache.size).toBe(1);
  });
});

describe('cache miss → one Unsplash search, stored', () => {
  it('searches with the right parameters, picks the photo, caches it and reports the download', async () => {
    axios.get.mockResolvedValueOnce(searchOk(photo()));
    axios.get.mockResolvedValueOnce({ status: 200, data: { url: 'x' } }); // download tracking

    const url = await resolveBannerUrl('x', place('Jaipur, Rajasthan, India'));
    await flush();

    expect(searchCalls()).toHaveLength(1);
    const [, opts] = searchCalls()[0];
    expect(opts.params).toEqual({
      query: 'jaipur india', per_page: 5, orientation: 'landscape', content_filter: 'high',
    });
    expect(opts.headers.Authorization).toBe('Client-ID test-unsplash-key');
    expect(opts.timeout).toBe(2000);

    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe('https://images.unsplash.com/photo-abc123');
    expect(Object.fromEntries(parsed.searchParams)).toMatchObject({
      ixid: 'IXID1', auto: 'format', fit: 'crop', w: '1600', q: '80',
    });

    expect(cache.get('jaipur india')).toMatchObject({ photo_url: url, photographer_name: 'Asha Rao' });
    expect(downloadCalls()).toHaveLength(1);
    expect(downloadCalls()[0][0]).toBe(DOWNLOAD);
  });

  it('a repeat destination (any spelling that normalizes the same) makes no further call', async () => {
    axios.get.mockResolvedValueOnce(searchOk(photo()));
    axios.get.mockResolvedValueOnce({ status: 200, data: {} });
    const first = await resolveBannerUrl('x', place('Jaipur, Rajasthan, India'));
    await flush();
    axios.get.mockClear();

    expect(await resolveBannerUrl('x', place('JAIPUR, India', 'Another trip'))).toBe(first);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('concurrent creates for the same new destination share one search', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    const [a, b] = await Promise.all([
      resolveBannerUrl('x', place('Kyoto, Japan')),
      resolveBannerUrl('x', place('Kyoto, Japan')),
    ]);
    await flush();
    expect(a).toBe(b);
    expect(searchCalls()).toHaveLength(1);
  });

  it('never sends the key to a download_location that is not api.unsplash.com', async () => {
    axios.get.mockResolvedValueOnce(searchOk(photo({ links: { download_location: 'https://evil.example.com/steal' } })));
    axios.get.mockResolvedValueOnce({ status: 200, data: {} });
    await resolveBannerUrl('x', place('Bali, Indonesia'));
    await flush();
    expect(downloadCalls()).toHaveLength(1);
    expect(downloadCalls()[0][0]).toBe('https://api.unsplash.com/photos/abc123/download');
  });
});

describe('every use of a cached photo is reported (DESTINATION_PHOTO_TRACK_USES)', () => {
  const CACHED_URL = 'https://images.unsplash.com/photo-abc123?ixid=IXID1&auto=format&fit=crop&w=1600&q=80';
  const seed = (over = {}) => cache.set('paris france', {
    photo_url: CACHED_URL, photographer_name: 'P', unsplash_photo_id: 'abc123', created_at: new Date(), ...over,
  });
  beforeEach(() => { config.featureFlags.destinationPhotoTrackUses = true; });

  it('the photo id is stored with the cached photo', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await resolveBannerUrl('x', place('Jaipur'));
    expect(cache.get('jaipur').unsplash_photo_id).toBe('abc123');
  });

  it('a cache hit makes exactly one call: the download endpoint with the photo ixid — never a search', async () => {
    seed();
    axios.get.mockResolvedValue({ status: 200, data: {} });
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe(CACHED_URL);
    await flush();
    expect(searchCalls()).toHaveLength(0);
    expect(axios.get).toHaveBeenCalledTimes(1);
    const [url, opts] = axios.get.mock.calls[0];
    expect(url).toBe('https://api.unsplash.com/photos/abc123/download?ixid=IXID1');
    expect(opts.headers.Authorization).toBe('Client-ID test-unsplash-key');
    expect(opts.maxRedirects).toBe(0);
  });

  it('each later trip is one more report; the first trip (the search) is reported once, not twice', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await createTrip({ name: 'First' });
    await flush();
    expect(downloadCalls()).toHaveLength(1);

    await createTrip({ name: 'Second' });
    await createTrip({ name: 'Third' });
    await flush();
    expect(searchCalls()).toHaveLength(1);
    expect(downloadCalls()).toHaveLength(3);
  });

  it('two trips created at once: one search, and both uses are reported', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await Promise.all([resolveBannerUrl('x', place('Kyoto')), resolveBannerUrl('x', place('Kyoto'))]);
    await flush();
    expect(searchCalls()).toHaveLength(1);
    expect(downloadCalls()).toHaveLength(2);
  });

  it('never delays or breaks trip creation: a tracking call that hangs or fails is ignored', async () => {
    seed();
    axios.get.mockImplementation(() => new Promise(() => {})); // never settles
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe(CACHED_URL);
    axios.get.mockReset();
    axios.get.mockRejectedValue(axiosError(500));
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe(CACHED_URL);
    await flush();
    expect(logger.warn).toHaveBeenCalled();
  });

  it('backs off after a 403/429 like every other Unsplash call', async () => {
    seed();
    axios.get.mockRejectedValue(axiosError(429));
    await resolveBannerUrl('x', place('Paris, France'));
    await flush();
    await resolveBannerUrl('x', place('Paris, France'));
    await resolveBannerUrl('x', place('Paris, France'));
    await flush();
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a row cached before the column existed (no photo id)', () => seed({ unsplash_photo_id: null }), 'Paris, France'],
    ['a remembered "no result"', () => cache.set('paris france', { photo_url: null, created_at: new Date() }), 'Paris, France'],
  ])('%s → no call', async (name, setup, loc) => {
    setup();
    axios.get.mockResolvedValue({ status: 200, data: {} });
    await resolveBannerUrl('x', place(loc));
    await flush();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('no key → no call', async () => {
    seed();
    config.unsplash.accessKey = '';
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe(CACHED_URL);
    await flush();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('flag off (default): a cache hit makes zero calls', async () => {
    config.featureFlags.destinationPhotoTrackUses = false;
    seed();
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe(CACHED_URL);
    await flush();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('with DESTINATION_PHOTO_SEARCH off, TRACK_USES alone does nothing', async () => {
    config.featureFlags.destinationPhotoSearch = false;
    seed();
    await resolveBannerUrl('x', place('Paris, France'));
    await flush();
    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe('cache hit', () => {
  it('serves the cached photo with no API call (even with no key)', async () => {
    cache.set('paris france', { photo_url: 'https://images.unsplash.com/cached', photographer_name: 'P', created_at: new Date() });
    config.unsplash.accessKey = '';
    expect(await resolveBannerUrl('x', place('Paris, France'))).toBe('https://images.unsplash.com/cached');
    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe('failures fall back and never throw', () => {
  it('timeout (2s cap enforced by an abort) → theme match; nothing cached', async () => {
    config.unsplash.timeoutMs = 25;
    axios.get.mockImplementation((url, opts) => new Promise((resolve, reject) => {
      opts.signal.addEventListener('abort', () => reject(Object.assign(new Error('canceled'), { code: 'ERR_CANCELED' })));
    }));
    const started = Date.now();
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
    expect(Date.now() - started).toBeLessThan(1000);
    expect(cache.size).toBe(0);
    expect(logger.warn).toHaveBeenCalled();
  });

  it('429 → theme match, nothing cached, and Unsplash is left alone for a while', async () => {
    axios.get.mockRejectedValue(axiosError(429));
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
    expect(cache.size).toBe(0);
    expect(await resolveBannerUrl('goa city', place('Goa, India'))).toBe(THEME_URL);
    expect(axios.get).toHaveBeenCalledTimes(1); // second trip skipped the API (cooldown)
  });

  it('empty result → theme match, then generic photo; the "no result" is remembered', async () => {
    axios.get.mockResolvedValue(searchOk());
    expect(await resolveBannerUrl('a city', place('Zzzzville'))).toBe(THEME_URL);
    expect(await resolveBannerUrl('nothing', place('Zzzzville'))).toBe(FALLBACK_BANNER);
    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(cache.get('zzzzville').photo_url).toBeNull();
  });

  it('a remembered "no result" is retried once it is a week old', async () => {
    cache.set('zzzzville', { photo_url: null, created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000) });
    axios.get.mockResolvedValueOnce(searchOk(photo({ alt_description: 'zzzzville' })));
    axios.get.mockResolvedValueOnce({ status: 200, data: {} });
    expect(await resolveBannerUrl('x', place('Zzzzville'))).toMatch(/photo-abc123/);
    expect(cache.get('zzzzville').photo_url).toMatch(/photo-abc123/);
  });

  it('no key → theme match without calling Unsplash', async () => {
    config.unsplash.accessKey = '';
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('only portrait/unusable results → falls back', async () => {
    axios.get.mockResolvedValue(searchOk(photo({ width: 3000, height: 5000 }), { id: 'z', urls: {} }));
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
  });

  it('cache read failing (DB error) → fallback, never throws', async () => {
    db.query.mockImplementation(async (sql, params) => {
      if (/destination_photos/.test(sql)) throw new Error('relation "destination_photos" does not exist');
      return handle(sql, params);
    });
    expect(await resolveBannerUrl('jaipur city', place('Jaipur, India'))).toBe(THEME_URL);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('cache write failing still returns the photo', async () => {
    db.query.mockImplementation(async (sql, params) => {
      if (/INSERT INTO destination_photos/.test(sql)) throw new Error('disk full');
      return handle(sql, params);
    });
    axios.get.mockResolvedValue(searchOk(photo()));
    expect(await resolveBannerUrl('x', place('Jaipur, India'))).toMatch(/photo-abc123/);
  });

  it('a failing download-tracking call is only logged', async () => {
    axios.get.mockResolvedValueOnce(searchOk(photo()));
    axios.get.mockRejectedValueOnce(axiosError(500));
    expect(await resolveBannerUrl('x', place('Jaipur, India'))).toMatch(/photo-abc123/);
    await flush();
    expect(logger.warn).toHaveBeenCalled();
  });
});

describe('slow or failing Unsplash does not add delay to every trip', () => {
  it('after a timeout the next trips skip Unsplash for a short while', async () => {
    config.unsplash.timeoutMs = 20;
    axios.get.mockImplementation((url, opts) => new Promise((resolve, reject) => {
      opts.signal.addEventListener('abort', () => reject(Object.assign(new Error('canceled'), { code: 'ERR_CANCELED' })));
    }));
    await resolveBannerUrl('jaipur city', place('Jaipur'));
    await resolveBannerUrl('goa city', place('Goa'));
    await resolveBannerUrl('paris city', place('Paris'));
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it('a 503 also backs off; a plain 404 does not', async () => {
    axios.get.mockRejectedValueOnce(axiosError(503));
    await resolveBannerUrl('a city', place('Jaipur'));
    await resolveBannerUrl('a city', place('Goa'));
    expect(axios.get).toHaveBeenCalledTimes(1);

    photoUtil.resetForTests();
    axios.get.mockReset();
    axios.get.mockRejectedValue(axiosError(404));
    await resolveBannerUrl('a city', place('Jaipur'));
    await resolveBannerUrl('a city', place('Goa'));
    expect(axios.get).toHaveBeenCalledTimes(2);
  });

  it('never follows a redirect (the key must not leave api.unsplash.com)', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await resolveBannerUrl('x', place('Jaipur'));
    expect(searchCalls()[0][1].maxRedirects).toBe(0);
    expect(searchCalls()[0][0]).toBe('https://api.unsplash.com/search/photos');
  });
});

describe('photo URL safety', () => {
  const withRaw = (raw) => searchOk(photo({ urls: { raw } }));

  it.each([
    'https://evil.example.com/photo-abc?ixid=1',
    'http://images.unsplash.com/photo-abc?ixid=1',
    'https://images.unsplash.com.evil.example.com/photo-abc',
    'https://user@evil.example.com/photo-abc',
    'javascript:alert(1)',
    'not a url',
  ])('a result whose URL is %s is never stored or returned', async (raw) => {
    axios.get.mockResolvedValue(withRaw(raw));
    expect(await resolveBannerUrl('jaipur city', place('Jaipur'))).toBe(THEME_URL);
    expect([...cache.values()].some((r) => r.photo_url && !/^https:\/\/images\.unsplash\.com\//.test(r.photo_url))).toBe(false);
  });

  it('whatever is stored is always https://images.unsplash.com/…', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    const url = await resolveBannerUrl('x', place('Jaipur'));
    expect(new URL(url).hostname).toBe('images.unsplash.com');
    expect(new URL(url).protocol).toBe('https:');
  });

  it('a photographer name longer than the column is trimmed so the cache write still succeeds', async () => {
    axios.get.mockResolvedValue(searchOk(photo({ user: { name: 'N'.repeat(500), links: {} } })));
    await resolveBannerUrl('x', place('Jaipur'));
    expect(cache.get('jaipur').photographer_name).toHaveLength(200);
  });

  it('the access key is never logged', async () => {
    axios.get.mockRejectedValue(Object.assign(new Error('Request failed with status code 403'), { response: { status: 403 } }));
    await resolveBannerUrl('x', place('Jaipur'));
    expect(JSON.stringify(logger.warn.mock.calls)).not.toContain('test-unsplash-key');
  });
});

describe('result selection', () => {
  it('matches the place as a whole word ("goa" is not "goal")', () => {
    const goal = photo({ id: 'goal', alt_description: 'football goal at sunset', urls: { raw: 'https://images.unsplash.com/goal?ixid=1' } });
    const goa = photo({ id: 'goa', alt_description: 'beach in Goa, India', urls: { raw: 'https://images.unsplash.com/goa?ixid=2' } });
    expect(photoUtil.pickBest([goal, goa], 'goa').id).toBe('goa');
  });

  it('prefers a landscape result that names the place over a more relevant one that does not', () => {
    const generic = photo({ id: 'g', alt_description: 'pink building', urls: { raw: 'https://images.unsplash.com/g?ixid=1' } });
    const named = photo({ id: 'n', alt_description: 'Hawa Mahal in Jaipur', urls: { raw: 'https://images.unsplash.com/n?ixid=2' } });
    expect(photoUtil.pickBest([generic, named], 'jaipur').id).toBe('n');
    expect(photoUtil.pickBest([generic, named], 'delhi').id).toBe('g');
  });
});

describe('createTrip', () => {
  it('a Swee-style trip (no banner) gets the destination photo', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await createTrip();
    expect(tripInserts[0][7]).toMatch(/images\.unsplash\.com\/photo-abc123/);
    expect(searchCalls()[0][1].params.query).toBe('jaipur india');
  });

  it('a second trip to the same place makes ZERO Unsplash calls (cache), and reports one download in total', async () => {
    axios.get.mockResolvedValue(searchOk(photo()));
    await createTrip({ name: 'First trip' });
    await flush();
    expect(searchCalls()).toHaveLength(1);
    expect(downloadCalls()).toHaveLength(1);
    axios.get.mockClear();

    await createTrip({ name: 'Second trip', locations: [{ name: 'jaipur, rajasthan, india ' }] });
    await flush();
    expect(axios.get).not.toHaveBeenCalled();
    expect(tripInserts[1][7]).toBe(tripInserts[0][7]);
  });

  it('the lookup finishes before the transaction starts (no external call while holding a connection)', async () => {
    const order = [];
    axios.get.mockImplementation(async () => { order.push('unsplash'); return searchOk(photo()); });
    db.getClient.mockImplementation(async () => { order.push('getClient'); return { query: handle, release: jest.fn() }; });
    await createTrip();
    expect(order.indexOf('unsplash')).toBeGreaterThanOrEqual(0);
    expect(order.indexOf('unsplash')).toBeLessThan(order.indexOf('getClient'));
  });

  it('a user-picked bannerImageUrl is left alone (no lookup at all)', async () => {
    await createTrip({ bannerImageUrl: USER_BANNER });
    expect(tripInserts[0][7]).toBe(USER_BANNER);
    expect(axios.get).not.toHaveBeenCalled();
    expect(db.query.mock.calls.some(([sql]) => /destination_photos/.test(sql))).toBe(false);
  });

  it('Unsplash down → the trip is still created with the theme photo', async () => {
    axios.get.mockRejectedValue(axiosError(503));
    await createTrip({ locations: [{ name: 'Jaipur city' }] });
    expect(tripInserts[0][7]).toBe(THEME_URL);
  });
});
