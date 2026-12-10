/**
 * Date-change service: transaction order, rollback, stale edits, retry, undo guards.
 * The database client and FCM are mocked.
 */
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));

jest.mock('../../src/utils/fcm.util', () => ({
  createAndSendNotifications: jest.fn().mockResolvedValue(undefined),
  createAndSendNotification: jest.fn(),
  notifySafely: (fn) => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); } catch (_) { /* ignore */ } },
}));

jest.mock('../../src/utils/reminders.cron', () => ({
  scheduleTripReminders: jest.fn().mockResolvedValue(undefined),
  scheduleActivityReminders: jest.fn().mockResolvedValue(undefined),
}));

const db = require('../../src/config/database');
const config = require('../../src/config');
const { createAndSendNotifications } = require('../../src/utils/fcm.util');
const { scheduleTripReminders, scheduleActivityReminders } = require('../../src/utils/reminders.cron');
const tripDates = require('../../src/modules/trips/tripDates.service');

const TRIP = 'aaaa0001-0000-4000-8000-000000000001';
const ACTOR = '123e4567-e89b-12d3-a456-426614174000';
const OTHER = '223e4567-e89b-12d3-a456-426614174001';
const CHANGE = 'cccc0001-0000-4000-8000-000000000001';
const UPDATED = '2026-12-01T10:00:00.000Z';

const flat = (sql) => sql.replace(/\s+/g, ' ').trim();

const tripRow = (over = {}) => ({
  id: TRIP,
  name: 'Goa with friends',
  start_date: '2027-01-10',
  end_date: '2027-01-14',
  location_name: 'Goa',
  timezone: 'Asia/Kolkata',
  updated_at: UPDATED,
  created_by: ACTOR,
  ...over,
});

const fiveDays = () => [10, 11, 12, 13, 14].map((day) => ({
  id: `act-${day}`,
  title: `Act ${day}`,
  activity_date: `2027-01-${day}`,
  activity_time: day === 10 ? '09:00:00' : null,
  is_completed: false,
  kind: day === 14 ? 'travel' : 'activity',
}));

const stepsOf = (calls) => calls.map(({ text }) => {
  if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') return text;
  if (/FOR UPDATE/.test(text) && /FROM trips/.test(text)) return 'LOCK';
  if (/FROM trip_activities/.test(text) && /^SELECT/.test(text)) return 'ACTS';
  if (/^UPDATE trips/.test(text)) return 'UPDATE_TRIP';
  if (/^UPDATE trip_activities/.test(text)) return 'SHIFT';
  if (/INSERT INTO trip_date_changes/.test(text)) return 'INSERT';
  if (/UPDATE trip_date_changes/.test(text)) return 'MARK';
  return text.slice(0, 24);
});

function useClient(impl) {
  const calls = [];
  const client = {
    query: jest.fn(async (sql, params) => {
      const text = flat(sql);
      calls.push({ text, params });
      if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') return { rows: [], rowCount: 0 };
      return impl(text, params);
    }),
    release: jest.fn(),
  };
  db.getClient.mockResolvedValue(client);
  return { calls, client };
}

describe('trip date changes', () => {
  const savedFlag = config.featureFlags.tripDateItinerarySync;
  beforeEach(() => {
    jest.clearAllMocks();
    config.featureFlags.tripDateItinerarySync = true;
    config.tripDateUndoMinutes = 10;
  });
  afterAll(() => { config.featureFlags.tripDateItinerarySync = savedFlag; });

  describe('applyTripDateChange', () => {
    it('shifts in one transaction and never deletes activities', async () => {
      const activities = fiveDays();
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) return { rows: activities };
        if (/^UPDATE trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/^UPDATE trip_activities/.test(text)) {
          return {
            rows: activities.map((row) => ({
              id: row.id,
              from_date: row.activity_date,
              to_date: tripDates.addDays(row.activity_date, 5),
            })),
          };
        }
        if (/INSERT INTO trip_date_changes/.test(text)) {
          return { rows: [{ id: CHANGE, created_at: '2026-12-06T07:00:00.000Z' }] };
        }
        return { rows: [], rowCount: 0 };
      });

      const result = await tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15',
        endDate: '2027-01-19',
        itineraryMode: 'shift',
        expectedUpdatedAt: UPDATED,
      }, { actorId: ACTOR });

      expect(stepsOf(calls)).toEqual(['BEGIN', 'LOCK', 'ACTS', 'UPDATE_TRIP', 'SHIFT', 'INSERT', 'COMMIT']);
      expect(calls.some(({ text }) => /DELETE FROM trip_activities/i.test(text))).toBe(false);
      expect(calls.some(({ text }) => /\b(docs|expenses|photos|polls|notes)\b/i.test(text))).toBe(false);
      const shift = calls.find(({ text }) => text.startsWith('UPDATE trip_activities'));
      expect(shift.text).toMatch(/is_completed = false/);
      expect(shift.text).not.toMatch(/activity_time/);
      expect(result.dateChange).toMatchObject({ id: CHANGE, moveCount: 5, outsideCount: 0 });
      expect(result.effects.moved).toHaveLength(5);
      expect(result.effects.moved.find((item) => item.id === 'act-10').time).toBe('09:00:00');
      const inserted = calls.find(({ text }) => text.startsWith('INSERT INTO trip_date_changes'));
      expect(inserted.params[6]).toBe('shift');
      expect(inserted.params[7]).toBe('applied');
    });

    it('rolls back the date write when the activity shift fails', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) return { rows: fiveDays() };
        if (/^UPDATE trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/^UPDATE trip_activities/.test(text)) throw new Error('shift failed');
        return { rows: [] };
      });
      await expect(tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15', endDate: '2027-01-19', itineraryMode: 'shift',
      }, { actorId: ACTOR })).rejects.toThrow('shift failed');
      expect(stepsOf(calls)).toEqual(['BEGIN', 'LOCK', 'ACTS', 'UPDATE_TRIP', 'SHIFT', 'ROLLBACK']);
      expect(stepsOf(calls)).not.toContain('COMMIT');
      expect(stepsOf(calls)).not.toContain('INSERT');
    });

    it('a second admin with a stale updatedAt does not shift', async () => {
      let saved = tripRow();
      const first = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [saved] };
        if (/FROM trip_activities/.test(text)) return { rows: fiveDays() };
        if (/^UPDATE trips/.test(text)) {
          saved = tripRow({ start_date: '2027-01-15', end_date: '2027-01-19', updated_at: '2026-12-06T12:00:00.000Z' });
          return { rows: [saved] };
        }
        if (/^UPDATE trip_activities/.test(text)) return { rows: [] };
        if (/INSERT INTO trip_date_changes/.test(text)) return { rows: [{ id: CHANGE, created_at: new Date().toISOString() }] };
        return { rows: [] };
      });
      await tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15',
        endDate: '2027-01-19',
        itineraryMode: 'shift',
        expectedUpdatedAt: UPDATED,
      }, { actorId: ACTOR });
      expect(stepsOf(first.calls)).toContain('COMMIT');

      const second = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [saved] };
        return { rows: [] };
      });
      await expect(tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-20',
        endDate: '2027-01-24',
        itineraryMode: 'shift',
        expectedUpdatedAt: UPDATED,
      }, { actorId: OTHER })).rejects.toMatchObject({ statusCode: 409, error: 'STALE_TRIP' });
      expect(stepsOf(second.calls)).toEqual(['BEGIN', 'LOCK', 'ROLLBACK']);
    });

    it('rolls back when the history insert fails', async () => {
      const { calls, client } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) return { rows: fiveDays() };
        if (/^UPDATE trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/^UPDATE trip_activities/.test(text)) return { rows: [] };
        if (/INSERT INTO trip_date_changes/.test(text)) throw new Error('insert failed');
        return { rows: [] };
      });

      await expect(tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15', endDate: '2027-01-19', itineraryMode: 'shift',
      }, { actorId: ACTOR })).rejects.toThrow('insert failed');
      expect(stepsOf(calls)).toContain('ROLLBACK');
      expect(stepsOf(calls)).not.toContain('COMMIT');
      expect(client.release).toHaveBeenCalled();
    });

    it('refuses a stale edit before writing', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        return { rows: [] };
      });
      await expect(tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15',
        endDate: '2027-01-19',
        itineraryMode: 'shift',
        expectedUpdatedAt: '2026-12-02T10:00:00.000Z',
      }, { actorId: ACTOR })).rejects.toMatchObject({ statusCode: 409, error: 'STALE_TRIP' });
      expect(stepsOf(calls)).toEqual(['BEGIN', 'LOCK', 'ROLLBACK']);
    });

    it('a retry whose dates already match does not shift again', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        return { rows: [] };
      });
      const result = await tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15', endDate: '2027-01-19', itineraryMode: 'shift',
      }, { actorId: ACTOR });
      expect(result.datesChanged).toBe(false);
      expect(result.dateChange).toBeNull();
      expect(stepsOf(calls)).toEqual(['BEGIN', 'LOCK', 'COMMIT']);
    });

    it('no itineraryMode on a question records a pending change and leaves activities', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) return { rows: fiveDays() };
        if (/^UPDATE trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/INSERT INTO trip_date_changes/.test(text)) return { rows: [{ id: CHANGE, created_at: new Date().toISOString() }] };
        return { rows: [] };
      });
      const result = await tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-15', endDate: '2027-01-19',
      }, { actorId: ACTOR });
      expect(stepsOf(calls)).not.toContain('SHIFT');
      const inserted = calls.find(({ text }) => text.startsWith('INSERT INTO trip_date_changes'));
      expect(inserted.params[6]).toBe('none');
      expect(inserted.params[7]).toBe('pending');
      expect(JSON.parse(inserted.params[9])).toEqual([]);
      expect(result.dateChange.moveCount).toBe(0);
      expect(result.dateChange.outsideCount).toBe(5);
    });

    it('blocks dates that would drop a completed activity', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) {
          return { rows: [{ id: 'done', title: 'Breakfast', activity_date: '2027-01-10', activity_time: null, is_completed: true, kind: 'activity' }] };
        }
        return { rows: [] };
      });
      await expect(tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-12', endDate: '2027-01-14', itineraryMode: 'keep',
      }, { actorId: ACTOR })).rejects.toMatchObject({ statusCode: 422, error: 'DATES_CONFLICT_COMPLETED' });
      expect(stepsOf(calls)).not.toContain('UPDATE_TRIP');
      expect(stepsOf(calls)).toContain('ROLLBACK');
    });

    it('keep records the outside count and does not move rows', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow()] };
        if (/FROM trip_activities/.test(text)) return { rows: fiveDays() };
        if (/^UPDATE trips/.test(text)) return { rows: [tripRow({ end_date: '2027-01-12' })] };
        if (/INSERT INTO trip_date_changes/.test(text)) return { rows: [{ id: CHANGE, created_at: new Date().toISOString() }] };
        return { rows: [] };
      });
      const result = await tripDates.applyTripDateChange(TRIP, {
        startDate: '2027-01-10', endDate: '2027-01-12', itineraryMode: 'keep',
      }, { actorId: ACTOR });
      expect(stepsOf(calls)).not.toContain('SHIFT');
      const inserted = calls.find(({ text }) => text.startsWith('INSERT INTO trip_date_changes'));
      expect(inserted.params[6]).toBe('keep');
      expect(inserted.params[7]).toBe('applied');
      expect(inserted.params[10]).toBe(2);
      expect(result.dateChange.outsideCount).toBe(2);
    });
  });

  describe('undoDateChange', () => {
    beforeEach(() => {
      db.query.mockResolvedValue({ rows: [] });
    });

    const freshChange = (over = {}) => ({
      id: CHANGE,
      trip_id: TRIP,
      old_start: '2027-01-10',
      old_end: '2027-01-14',
      new_start: '2027-01-15',
      new_end: '2027-01-19',
      undone_at: null,
      created_at: new Date().toISOString(),
      moved: [
        { id: 'act-10', from: '2027-01-10', to: '2027-01-15' },
        { id: 'act-11', from: '2027-01-11', to: '2027-01-16' },
      ],
      ...over,
    });

    it('restores dates and only activities still sitting on the shifted day', async () => {
      const { calls } = useClient((text, params) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/FROM trip_date_changes WHERE id/.test(text)) return { rows: [freshChange()] };
        if (/ORDER BY created_at DESC/.test(text)) return { rows: [{ id: CHANGE }] };
        if (/^UPDATE trips/.test(text)) return { rows: [], rowCount: 1 };
        if (/^UPDATE trip_activities/.test(text)) {
          return params[0] === 'act-11'
            ? { rows: [], rowCount: 0 }
            : { rows: [{ id: 'act-10', activity_date: '2027-01-10', activity_time: '09:00:00' }], rowCount: 1 };
        }
        if (/SET undone_at/.test(text)) return { rows: [], rowCount: 1 };
        return { rows: [] };
      });
      const result = await tripDates.undoDateChange(TRIP, CHANGE);
      expect(result).toMatchObject({ undone: true, datesRestored: true, restoredCount: 1 });
      const dateUpdate = calls.find(({ text }) => text.startsWith('UPDATE trips'));
      expect(dateUpdate.params[1]).toBe('2027-01-10');
      const skipped = calls.find(({ text, params }) => text.startsWith('UPDATE trip_activities') && params[0] === 'act-11');
      expect(skipped.params[3]).toBe('2027-01-16');
    });

    it.each([
      ['already undone', { undone_at: new Date().toISOString() }, CHANGE],
      ['outside the window', { created_at: new Date(Date.now() - 11 * 60 * 1000).toISOString() }, CHANGE],
      ['not the latest change', {}, 'dddd0001-0000-4000-8000-000000000002'],
    ])('rejects when %s', async (_label, over, latestId) => {
      useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-15', end_date: '2027-01-19' })] };
        if (/FROM trip_date_changes WHERE id/.test(text)) return { rows: [freshChange(over)] };
        if (/ORDER BY created_at DESC/.test(text)) return { rows: [{ id: latestId }] };
        return { rows: [] };
      });
      await expect(tripDates.undoDateChange(TRIP, CHANGE)).rejects.toMatchObject({ statusCode: 409, error: 'UNDO_UNAVAILABLE' });
    });

    it('restores reminders for activities a keep had left outside', async () => {
      db.query.mockResolvedValue({
        rows: [
          { id: 'act-10', title: 'Inside', activity_date: '2027-01-10', activity_time: '09:00:00', is_completed: false, kind: 'activity' },
          { id: 'act-13', title: 'Outside', activity_date: '2027-01-13', activity_time: '11:00:00', is_completed: false, kind: 'activity' },
          { id: 'act-14', title: 'Done', activity_date: '2027-01-14', activity_time: '12:00:00', is_completed: true, kind: 'activity' },
        ],
      });
      useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow({ start_date: '2027-01-10', end_date: '2027-01-12', timezone: 'Europe/London' })] };
        if (/FROM trip_date_changes WHERE id/.test(text)) {
          return { rows: [freshChange({ new_start: '2027-01-10', new_end: '2027-01-12', moved: [] })] };
        }
        if (/ORDER BY created_at DESC/.test(text)) return { rows: [{ id: CHANGE }] };
        if (/^UPDATE trips/.test(text)) return { rows: [], rowCount: 1 };
        if (/SET undone_at/.test(text)) return { rows: [], rowCount: 1 };
        return { rows: [] };
      });
      await tripDates.undoDateChange(TRIP, CHANGE);
      await new Promise((resolve) => setImmediate(resolve));
      expect(scheduleTripReminders).toHaveBeenCalledWith(
        expect.objectContaining({ query: expect.any(Function) }),
        TRIP,
        '2027-01-10',
        'Europe/London',
      );
      expect(scheduleActivityReminders).toHaveBeenCalledWith('act-13', TRIP, '2027-01-13', '11:00:00');
      expect(scheduleActivityReminders).not.toHaveBeenCalledWith('act-10', TRIP, '2027-01-10', '09:00:00');
      expect(scheduleActivityReminders).not.toHaveBeenCalledWith('act-14', expect.anything(), expect.anything(), expect.anything());
    });

    it('does not move the trip dates back when they have changed again', async () => {
      const { calls } = useClient((text) => {
        if (/FROM trips/.test(text)) return { rows: [tripRow({ start_date: '2027-02-01', end_date: '2027-02-05' })] };
        if (/FROM trip_date_changes WHERE id/.test(text)) return { rows: [freshChange({ moved: [] })] };
        if (/ORDER BY created_at DESC/.test(text)) return { rows: [{ id: CHANGE }] };
        if (/SET undone_at/.test(text)) return { rows: [] };
        return { rows: [] };
      });
      const result = await tripDates.undoDateChange(TRIP, CHANGE);
      expect(result.datesRestored).toBe(false);
      expect(calls.some(({ text }) => text.startsWith('UPDATE trips'))).toBe(false);
      expect(calls.some(({ text }) => /SET undone_at/.test(text))).toBe(true);
    });
  });

  describe('preview, nudge, notification', () => {
    it('preview is disabled and reads nothing when the flag is off', async () => {
      config.featureFlags.tripDateItinerarySync = false;
      const preview = await tripDates.previewDateChange(TRIP, { startDate: '2027-01-15', endDate: '2027-01-19' });
      expect(preview).toEqual({ enabled: false });
      expect(db.query).not.toHaveBeenCalled();
    });

    it('notifies every member except the actor, and does not batch', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: OTHER }] });
      await tripDates.runDateChangeEffects({
        tripId: TRIP,
        tripName: 'Goa with friends',
        actorId: ACTOR,
        timezone: 'Asia/Kolkata',
        oldStart: '2027-01-10',
        oldEnd: '2027-01-14',
        newStart: '2027-01-15',
        newEnd: '2027-01-19',
        startChanged: true,
        moved: [{ id: 'act-10', to: '2027-01-15', time: '09:00:00' }],
        outside: [{ id: 'act-14', date: '2027-01-22', time: null }],
      });
      expect(scheduleTripReminders).toHaveBeenCalledWith(
        expect.objectContaining({ query: expect.any(Function) }),
        TRIP,
        '2027-01-15',
        'Asia/Kolkata',
      );
      expect(scheduleActivityReminders).toHaveBeenCalledWith('act-10', TRIP, '2027-01-15', '09:00:00');
      expect(scheduleActivityReminders).toHaveBeenCalledWith('act-14', TRIP, '2027-01-22', null);
      expect(createAndSendNotifications).toHaveBeenCalledTimes(1);
      const [users, note, type, data, options] = createAndSendNotifications.mock.calls[0];
      expect(users).toEqual([{ id: OTHER }]);
      expect(type).toBe('TRIP_DATES_CHANGED');
      expect(note.body).toBe('"Goa with friends" moved from 10–14 Jan to 15–19 Jan');
      expect(data).toEqual({ tripId: TRIP, tripName: 'Goa with friends' });
      expect(options).toBeUndefined();
    });

    it('hides a dismissed pending change and shows type A while activities are outside', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [{
          id: CHANGE,
          itinerary_status: 'pending',
          shift_days: 5,
          old_start: '2027-01-10',
          old_end: '2027-01-14',
          new_start: '2027-01-15',
          new_end: '2027-01-19',
        }] })
        .mockResolvedValueOnce({ rowCount: 0, rows: [] })
        .mockResolvedValueOnce({ rows: fiveDays() });
      const nudge = await tripDates.loadItineraryNudge(TRIP, ACTOR);
      expect(nudge).toMatchObject({ changeId: CHANGE, type: 'A', moveDays: 5, outsideCount: 5 });
      expect(nudge.plan.variant).toBe('once');

      db.query.mockReset();
      db.query
        .mockResolvedValueOnce({ rows: [{ id: CHANGE, itinerary_status: 'pending', shift_days: 5, old_start: '2027-01-10', old_end: '2027-01-14', new_start: '2027-01-15', new_end: '2027-01-19' }] })
        .mockResolvedValueOnce({ rowCount: 1, rows: [{ '?': 1 }] });
      expect(await tripDates.loadItineraryNudge(TRIP, ACTOR)).toBeNull();
    });
  });
});
