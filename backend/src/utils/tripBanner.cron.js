/**
 * Trip banner sweep (TRIP_BANNER_SWEEP): gives every live trip that has no photo one, the same way
 * trip creation does (destination photo → keyword photo → generic). Fill-empty-only: a trip that
 * already has a banner (user upload, earlier pick, or cover_photo_url) is never touched.
 *
 * Trip albums in the gallery read COALESCE(banner_image_url, cover_photo_url), so filling the trip
 * fills its album cover too.
 *
 * Runs every 6 hours (4x/day) in small batches so a backlog drains without spending Unsplash's 50 requests/hour
 * (the destination_photos cache makes repeat destinations free). Safe to re-run.
 */
const cron = require('node-cron');
const { query: db } = require('../config/database');
const config = require('../config');
const logger = require('./logger');
const { resolveBannerUrl } = require('./banner.util');
const { getDestinationPhoto, isCoolingDown } = require('./destinationPhoto.util');

const BATCH_SIZE = 20;
const PAUSE_MS = 500;
// With destination search on, a trip is left empty (and retried on the next run) when Unsplash gave no photo,
// so an outage never stamps trips with a generic picture. After this many clean misses ("Unsplash has
// nothing for this place") it settles for the keyword/generic photo. In memory: resets on restart.
const MAX_MISSES = 3;
const misses = new Map();

const EMPTY = "(banner_image_url IS NULL OR btrim(banner_image_url) = '') AND (cover_photo_url IS NULL OR btrim(cover_photo_url) = '')";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Photo for one empty trip, or null to leave it empty for now.
 * Search off: creation's usual chain. Search on: the destination photo; on a miss, wait for a retry
 * unless Unsplash is down (then it isn't the trip's fault and the miss isn't counted).
 */
async function pickPhoto(trip) {
  const text = [trip.location_name, trip.name].filter(Boolean).join(' ');
  if (!config.featureFlags.destinationPhotoSearch) return resolveBannerUrl(text);

  const photo = await getDestinationPhoto({ locationName: trip.location_name, tripName: trip.name });
  if (photo) { misses.delete(trip.id); return photo; }
  if (isCoolingDown()) return null; // outage / rate limit: try again later, don't count it
  const count = (misses.get(trip.id) || 0) + 1;
  if (count < MAX_MISSES) { misses.set(trip.id, count); return null; }
  misses.delete(trip.id);
  return resolveBannerUrl(text); // keyword → generic; the destination lookup already came up empty
}

/** One pass. Returns { found, filled }. Never throws. */
async function sweepTripBanners({ batchSize = BATCH_SIZE, pauseMs = PAUSE_MS } = {}) {
  let found = 0;
  let filled = 0;
  try {
    const { rows } = await db(
      `SELECT id, name, location_name FROM trips
        WHERE archived_at IS NULL AND ${EMPTY}
        ORDER BY created_at DESC
        LIMIT $1`,
      [batchSize],
    );
    found = rows.length;

    for (const trip of rows) {
      if (config.featureFlags.destinationPhotoSearch && isCoolingDown()) {
        logger.warn('Trip banner sweep: Unsplash cooling down, stopping this run early');
        break;
      }
      try {
        const url = await pickPhoto(trip);
        if (!url) { if (pauseMs) await sleep(pauseMs); continue; }
        // Re-check emptiness in the UPDATE so a banner the user set meanwhile is never overwritten.
        const res = await db(
          `UPDATE trips SET banner_image_url = $2
            WHERE id = $1 AND ${EMPTY}`,
          [trip.id, url],
        );
        filled += res.rowCount || 0;
      } catch (err) {
        logger.warn('Trip banner sweep: trip skipped', { tripId: trip.id, error: err.message });
      }
      if (pauseMs) await sleep(pauseMs);
    }
    if (found) logger.info('Trip banner sweep done', { found, filled });
  } catch (err) {
    logger.error('Trip banner sweep failed', { error: err.message });
  }
  return { found, filled };
}

const startTripBannerCron = () => {
  if (!config.featureFlags.tripBannerSweep) {
    logger.info('Trip banner sweep cron disabled (set TRIP_BANNER_SWEEP=on to enable)');
    return;
  }
  cron.schedule('15 */6 * * *', () => { sweepTripBanners(); }, {
    scheduled: true,
    timezone: 'Asia/Kolkata',
  });
  logger.info('Trip banner sweep cron started (every 6 hours, 4x/day)');
};

const resetForTests = () => misses.clear();

module.exports = { startTripBannerCron, sweepTripBanners, resetForTests };
