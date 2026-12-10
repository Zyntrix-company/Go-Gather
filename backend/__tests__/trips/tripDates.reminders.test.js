/**
 * With the flag on, activity reminders are not created for a day outside the trip.
 * Flag off keeps the existing query sequence (no trip-range read).
 */
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));

jest.mock('../../src/utils/fcm.util', () => ({
  createAndSendNotifications: jest.fn(),
  sendFCMNotification: jest.fn(),
  isInQuietHours: jest.fn(() => false),
}));

const db = require('../../src/config/database');
const config = require('../../src/config');
const { scheduleActivityReminders } = require('../../src/utils/reminders.cron');

describe('scheduleActivityReminders and trip dates', () => {
  const saved = config.featureFlags.tripDateItinerarySync;
  beforeEach(() => {
    jest.clearAllMocks();
    config.featureFlags.tripDateItinerarySync = false;
    config.featureFlags.tripTimezones = false;
  });
  afterAll(() => { config.featureFlags.tripDateItinerarySync = saved; });

  it('flag off does not read the trip range', async () => {
    db.query.mockImplementation(async (sql) => {
      if (/FROM trip_members/.test(sql)) return { rows: [] };
      return { rows: [], rowCount: 0 };
    });
    await scheduleActivityReminders('act-1', 'trip-1', '2027-01-10', '09:00:00');
    const sqls = db.query.mock.calls.map(([sql]) => sql);
    expect(sqls.some((sql) => /SELECT start_date, end_date FROM trips/.test(sql))).toBe(false);
  });

  it('flag on deletes unsent reminders and inserts none when the day is outside', async () => {
    config.featureFlags.tripDateItinerarySync = true;
    db.query.mockImplementation(async (sql) => {
      if (/SELECT start_date, end_date FROM trips/.test(sql)) {
        return { rows: [{ start_date: '2027-01-15', end_date: '2027-01-19' }] };
      }
      return { rows: [], rowCount: 1 };
    });
    await scheduleActivityReminders('act-1', 'trip-1', '2027-01-10', '09:00:00');
    const sqls = db.query.mock.calls.map(([sql]) => sql);
    const deleted = sqls.find((sql) => /DELETE FROM activity_reminders/.test(sql));
    expect(deleted).toMatch(/sent_at IS NULL/);
    expect(sqls.some((sql) => /INSERT INTO activity_reminders/.test(sql))).toBe(false);
  });

  it('flag on still schedules a day that sits inside the trip', async () => {
    config.featureFlags.tripDateItinerarySync = true;
    db.query.mockImplementation(async (sql) => {
      if (/SELECT start_date, end_date FROM trips/.test(sql)) {
        return { rows: [{ start_date: '2027-01-10', end_date: '2027-01-19' }] };
      }
      if (/FROM trip_members/.test(sql)) return { rows: [{ id: 'user-1' }] };
      return { rows: [], rowCount: 0 };
    });
    await scheduleActivityReminders('act-1', 'trip-1', '2027-01-16', '09:00:00');
    const sqls = db.query.mock.calls.map(([sql]) => sql);
    expect(sqls.some((sql) => /INSERT INTO activity_reminders/.test(sql))).toBe(true);
  });

  it('a time-zone trip schedules the new local time, and a sent row is not in the delete', async () => {
    config.featureFlags.tripDateItinerarySync = true;
    config.featureFlags.tripTimezones = true;
    db.query.mockImplementation(async (sql) => {
      if (/SELECT start_date, end_date FROM trips/.test(sql)) {
        return { rows: [{ start_date: '2027-01-15', end_date: '2027-01-19' }] };
      }
      if (/SELECT timezone FROM trips/.test(sql)) return { rows: [{ timezone: 'Europe/London' }] };
      if (/FROM trip_members/.test(sql)) return { rows: [{ id: 'user-1' }] };
      return { rows: [], rowCount: 0 };
    });
    await scheduleActivityReminders('act-1', 'trip-1', '2027-01-16', '09:00:00');
    const calls = db.query.mock.calls.map(([sql, params]) => ({ sql, params }));
    const deleted = calls.find(({ sql }) => /DELETE FROM activity_reminders/.test(sql));
    expect(deleted.sql).toMatch(/sent_at IS NULL/);
    const inserted = calls.find(({ sql }) => /INSERT INTO activity_reminders/.test(sql));
    expect(inserted.params).toEqual(expect.arrayContaining(['2027-01-16T08:50:00.000Z']));
    expect(inserted.params).not.toEqual(expect.arrayContaining(['2027-01-16T03:20:00.000Z']));
  });
});
