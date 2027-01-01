/**
 * Date-change routes. Flag off: preview is {enabled:false} and PUT keeps today's shape.
 * Flag on: admin only, preview returns the case, PUT adds dateChange.
 */
const request = require('supertest');
const app = require('../../src/app');
const { generateAccessToken } = require('../../src/utils/token');

jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));

jest.mock('../../src/config/aws', () => ({
  s3Client: {},
  sesClient: { send: jest.fn() },
  snsClient: { send: jest.fn() },
}));

jest.mock('../../src/utils/s3.util', () => ({
  uploadToS3: jest.fn(),
  deleteFromS3: jest.fn(),
  batchDeleteFromS3: jest.fn(),
  getPresignedDownloadUrl: jest.fn(),
  sanitiseFilename: jest.fn((name) => name),
}));

jest.mock('../../src/utils/fcm.util', () => ({
  sendFCMNotification: jest.fn(),
  notifyUsers: jest.fn(),
  createAndSendNotifications: jest.fn().mockResolvedValue(undefined),
  createAndSendNotification: jest.fn(),
  notifySafely: jest.fn(),
}));

jest.mock('../../src/utils/mailer', () => ({
  sendEmail: jest.fn(),
  sendVerificationOTPEmail: jest.fn(),
  sendPasswordResetOTPEmail: jest.fn(),
  sendTripCancelledEmail: jest.fn(),
  wrapEmail: jest.fn((html) => html),
}));

const db = require('../../src/config/database');
const config = require('../../src/config');

const USER_ID = '123e4567-e89b-12d3-a456-426614174000';
const TRIP_ID = 'aaaa0001-0000-4000-8000-000000000001';
const token = generateAccessToken({ id: USER_ID, email: 'alice@test.com' });

const tripRow = {
  id: TRIP_ID,
  name: 'Goa 2026',
  start_date: '2027-03-10',
  end_date: '2027-03-14',
  location_name: 'Goa, India',
  location_lat: '15.2993',
  location_lng: '74.1240',
  cover_photo_url: null,
  banner_image_url: null,
  created_by: USER_ID,
  created_at: new Date().toISOString(),
  updated_at: '2026-12-01T10:00:00.000Z',
  timezone: 'Asia/Kolkata',
};

const flat = (sql) => String(sql).replace(/\s+/g, ' ');

describe('trip date routes', () => {
  const saved = config.featureFlags.tripDateItinerarySync;
  beforeEach(() => {
    jest.clearAllMocks();
    config.featureFlags.tripDateItinerarySync = false;
    config.featureFlags.tripTimezones = false;
    db.query.mockImplementation(async (sql) => {
      const text = flat(sql);
      if (/SELECT id, source FROM trips/.test(text)) return { rowCount: 1, rows: [{ id: TRIP_ID }] };
      if (/SELECT role FROM trip_members/.test(text)) return { rowCount: 1, rows: [{ role: 'admin' }] };
      if (/SELECT start_date, end_date FROM trips/.test(text)) {
        return { rows: [{ start_date: '2027-03-10', end_date: '2027-03-14' }] };
      }
      if (/^UPDATE trips/.test(text) || /UPDATE trips SET/.test(text)) return { rows: [{ ...tripRow, start_date: '2027-03-15', end_date: '2027-03-19' }] };
      if (/trip_locations/.test(text)) return { rows: [] };
      if (/FROM trip_activities/.test(text)) return { rows: [] };
      return { rows: [], rowCount: 0 };
    });
    db.getClient.mockResolvedValue({
      query: jest.fn().mockResolvedValue({ rows: [], rowCount: 0 }),
      release: jest.fn(),
    });
  });
  afterAll(() => { config.featureFlags.tripDateItinerarySync = saved; });

  const authed = (method, url) => request(app)[method](url).set('Authorization', `Bearer ${token}`);

  it('preview on a hosted trip is admin only', async () => {
    db.query.mockImplementation(async (sql) => {
      const text = flat(sql);
      if (/SELECT id, source FROM trips/.test(text)) return { rowCount: 1, rows: [{ id: TRIP_ID, source: 'admin' }] };
      if (/SELECT role FROM trip_members/.test(text)) return { rowCount: 1, rows: [{ role: 'member' }] };
      return { rows: [], rowCount: 0 };
    });
    const res = await authed('post', `/trips/${TRIP_ID}/dates/preview`).send({
      startDate: '2027-03-15', endDate: '2027-03-19',
    });
    expect(res.statusCode).toBe(403);
    expect(res.body.error).toBe('FORBIDDEN');
  });

  it('flag off preview is exactly {enabled:false}', async () => {
    const res = await authed('post', `/trips/${TRIP_ID}/dates/preview`).send({
      startDate: '2027-03-15', endDate: '2027-03-19',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ enabled: false });
  });

  it('flag off PUT with new dates has no dateChange and does not touch the history table', async () => {
    const client = { query: jest.fn().mockResolvedValue({ rows: [], rowCount: 0 }), release: jest.fn() };
    db.getClient.mockResolvedValue(client);
    const res = await authed('put', `/trips/${TRIP_ID}`).send({
      startDate: '2027-03-15', endDate: '2027-03-19',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.trip).toBeTruthy();
    expect(res.body.dateChange).toBeUndefined();
    const sqls = [
      ...db.query.mock.calls.map(([sql]) => flat(sql)),
      ...client.query.mock.calls.map(([sql]) => flat(sql)),
    ];
    expect(sqls.some((sql) => /trip_date_changes/.test(sql))).toBe(false);
    expect(sqls.some((sql) => /UPDATE trip_activities/.test(sql))).toBe(false);
  });

  it('rejects a start more than a year ahead', async () => {
    const res = await authed('put', `/trips/${TRIP_ID}`).send({ startDate: '2035-01-01', endDate: '2035-01-05' });
    expect(res.statusCode).toBe(422);
  });

  it('flag on preview returns the shift case, and PUT adds dateChange', async () => {
    config.featureFlags.tripDateItinerarySync = true;
    const preview = await authed('post', `/trips/${TRIP_ID}/dates/preview`).send({
      startDate: '2027-03-15', endDate: '2027-03-19',
    });
    expect(preview.statusCode).toBe(200);
    expect(preview.body).toMatchObject({ enabled: true, case: 'none', needsChoice: false });

    const clientQuery = jest.fn(async (sql) => {
      const text = flat(sql);
      if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') return { rows: [] };
      if (/FOR UPDATE/.test(text)) return { rows: [tripRow] };
      if (/FROM trip_activities/.test(text)) {
        return { rows: [{ id: 'act-1', title: 'Beach', activity_date: '2027-03-10', activity_time: null, is_completed: false, kind: 'activity' }] };
      }
      if (/UPDATE trips/.test(text)) return { rows: [{ ...tripRow, start_date: '2027-03-15', end_date: '2027-03-19' }] };
      if (/UPDATE trip_activities/.test(text)) {
        return { rows: [{ id: 'act-1', from_date: '2027-03-10', to_date: '2027-03-15' }] };
      }
      if (/INSERT INTO trip_date_changes/.test(text)) return { rows: [{ id: 'change-1', created_at: new Date().toISOString() }] };
      return { rows: [], rowCount: 0 };
    });
    db.getClient.mockResolvedValue({ query: clientQuery, release: jest.fn() });

    const saved = await authed('put', `/trips/${TRIP_ID}`).send({
      startDate: '2027-03-15',
      endDate: '2027-03-19',
      itineraryMode: 'shift',
      expectedUpdatedAt: tripRow.updated_at,
    });
    expect(saved.statusCode).toBe(200);
    expect(saved.body.dateChange).toMatchObject({ id: 'change-1', moveCount: 1 });
    expect(saved.body.trip.id).toBe(TRIP_ID);
    expect(clientQuery.mock.calls.some(([sql]) => /INSERT INTO trip_date_changes/.test(flat(sql)))).toBe(true);
  });
});
