/**
 * Prints a table of sample destinations → the search query used → the Unsplash photo chosen,
 * so relevance can be judged before DESTINATION_PHOTO_SEARCH is turned on.
 *
 * SAFE BY CONSTRUCTION: it never touches the database named in backend/.env (production). It points the
 * app at a LOCAL scratch database and refuses to run against anything that is not localhost.
 *
 *   docker run -d --rm --name gg-photo-scratch -e POSTGRES_PASSWORD=scratch -e POSTGRES_DB=scratch \
 *     -p 127.0.0.1:55432:5432 postgres:18.7-alpine
 *   UNSPLASH_ACCESS_KEY=... node scripts/destination-photo-samples.js          # live Unsplash (≈2 requests per place)
 *   node scripts/destination-photo-samples.js --stub                           # dry run, no network
 *
 * Optional env: SAMPLES_DB_HOST (localhost only), SAMPLES_DB_PORT (55432), SAMPLES_DB_NAME (scratch),
 * SAMPLES_DB_USER (postgres), SAMPLES_DB_PASSWORD (scratch).
 */
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const host = process.env.SAMPLES_DB_HOST || 'localhost';
if (!['localhost', '127.0.0.1', '::1'].includes(host)) {
  console.error(`Refusing to run: SAMPLES_DB_HOST must be localhost, got "${host}".`);
  process.exit(1);
}
// Set BEFORE the app config loads: dotenv never overrides variables that are already set.
process.env.AWS_RDS_HOST = host;
process.env.AWS_RDS_PORT = process.env.SAMPLES_DB_PORT || '55432';
process.env.AWS_RDS_DB = process.env.SAMPLES_DB_NAME || 'scratch';
process.env.AWS_RDS_USER = process.env.SAMPLES_DB_USER || 'postgres';
process.env.AWS_RDS_PASSWORD = process.env.SAMPLES_DB_PASSWORD || 'scratch';
process.env.NODE_ENV = 'development';

const axios = require('axios');
const config = require('../src/config');
const { query: db, pool } = require('../src/config/database');
const { getDestinationPhoto, buildDestinationQuery } = require('../src/utils/destinationPhoto.util');

if (!['localhost', '127.0.0.1', '::1'].includes(config.db.host)) {
  console.error(`Refusing to run: config resolved DB host "${config.db.host}".`);
  process.exit(1);
}

const stub = process.argv.includes('--stub');
const DESTINATIONS = ['Jaipur', 'Goa', 'Paris', 'Kyoto', 'Bali', 'Manali', 'Dubai', 'Lisbon', 'Pink City', 'Rajasthan'];

let apiCalls = 0;
const described = new Map(); // photo path → Unsplash's description
const realGet = axios.get.bind(axios);
axios.get = async (url, opts) => {
  apiCalls += 1;
  if (!stub) {
    const res = await realGet(url, opts);
    // Remember Unsplash's own description of every result, to show what the chosen photo is of.
    for (const r of res?.data?.results || []) {
      try { described.set(new URL(r.urls.raw).pathname, r.alt_description || r.description || ''); } catch { /* skip */ }
    }
    return res;
  }
  if (/\/search\/photos/.test(url)) {
    const id = `stub-${opts.params.query.replace(/\W+/g, '-')}`;
    return { status: 200, data: { results: [{
      id, width: 4000, height: 3000, alt_description: opts.params.query,
      urls: { raw: `https://images.unsplash.com/${id}?ixid=STUB` },
      user: { name: 'Stub Photographer', links: { html: 'https://unsplash.com/@stub' } },
      links: { download_location: `https://api.unsplash.com/photos/${id}/download` },
    }] } };
  }
  return { status: 200, data: {} };
};

(async () => {
  if (!stub) config.unsplash.accessKey = process.env.UNSPLASH_ACCESS_KEY || '';
  if (!stub && !config.unsplash.accessKey) {
    console.error('Set UNSPLASH_ACCESS_KEY (or pass --stub for a dry run).');
    process.exit(1);
  }
  if (stub) config.unsplash.accessKey = 'stub';

  await db(fs.readFileSync(path.resolve(__dirname, '../migrations/079_destination_photos.sql'), 'utf8'));
  await db('DELETE FROM destination_photos');

  const rows = [];
  for (const name of DESTINATIONS) {
    const url = await getDestinationPhoto({ locationName: name, tripName: `${name} trip` });
    const { query } = buildDestinationQuery({ locationName: name, tripName: `${name} trip` });
    const cached = (await db('SELECT photographer_name FROM destination_photos WHERE query_key = $1', [query])).rows[0];
    rows.push({ name, query, url, photographer: cached?.photographer_name });
  }
  const afterFirstPass = apiCalls;
  for (const name of DESTINATIONS) await getDestinationPhoto({ locationName: name, tripName: `${name} trip` });

  console.log('| Destination | Query used | Unsplash says the photo shows | Photographer | Photo |');
  console.log('|---|---|---|---|---|');
  for (const r of rows) {
    const photo = r.url ? `[open](${r.url})` : 'none → falls back to theme/generic photo';
    const what = (r.url && described.get(new URL(r.url).pathname)) || '—';
    console.log(`| ${r.name} | \`${r.query}\` | ${what} | ${r.photographer || '—'} | ${photo} |`);
  }
  console.log(`\nUnsplash API calls: ${afterFirstPass} for the first pass; ${apiCalls - afterFirstPass} for the second pass (cache).`);
  await pool.end();
})().catch(async (err) => {
  console.error(err);
  await pool.end().catch(() => {});
  process.exit(1);
});
