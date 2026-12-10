const cron = require('node-cron');
const { DateTime } = require('luxon');
const { query: db } = require('../config/database');
const config = require('../config');
const { createAndSendNotifications, sendFCMNotification, isInQuietHours } = require('./fcm.util');
const { DEFAULT_TIME_ZONE, localToUtc, toIsoDate } = require('./localTime');
const logger = require('./logger');

// ── Reminder message maps ─────────────────────────────────────────────────────

const TRIP_NOTIF_MAP = {
  trip_start:      { title: '🚀 Trip starts today!',  body: (name) => `Your trip "${name}" starts today. Have a great trip!` },
  '1_day_before':  { title: '✈️ Trip tomorrow!',      body: (name) => `"${name}" starts tomorrow. Time to pack!` },
  '3_days_before': { title: '📅 3 days to go!',       body: (name) => `"${name}" is just 3 days away. Start packing!` },
  '1_week_before': { title: '📅 1 week to go!',       body: (name) => `"${name}" is just 1 week away. Get ready!` },
};

const EVENT_NOTIF_MAP = {
  event_start:     { title: '🎉 Event starts today!', body: (name) => `Your event "${name}" starts today. Enjoy!` },
  '1_day_before':  { title: '📆 Event tomorrow!',     body: (name) => `"${name}" is tomorrow. Don't forget!` },
  '3_days_before': { title: '📅 3 days to go!',       body: (name) => `Your event "${name}" is in 3 days. Get ready!` },
  '1_week_before': { title: '📅 1 week to go!',       body: (name) => `Your event "${name}" is in 1 week. Get ready!` },
};

// ── Trip reminders ────────────────────────────────────────────────────────────

const processTripReminders = async () => {
  const claimResult = await db(
    `WITH due AS (
       SELECT tr.id, tr.trip_id, tr.reminder_type, t.name AS trip_name
       FROM trip_reminders tr
       JOIN trips t ON t.id = tr.trip_id
       WHERE tr.scheduled_at <= NOW() AND tr.sent_at IS NULL
       ORDER BY tr.scheduled_at
       FOR UPDATE OF tr SKIP LOCKED
       LIMIT 50
     )
     UPDATE trip_reminders tr
     SET sent_at = NOW()
     FROM due
     WHERE tr.id = due.id
     RETURNING tr.id, tr.trip_id, tr.reminder_type, due.trip_name`,
    [],
  );

  for (const reminder of claimResult.rows) {
    try {
      const membersResult = await db(
        `SELECT u.id, u.fcm_token FROM trip_members tm
         JOIN users u ON u.id = tm.user_id
         WHERE tm.trip_id = $1`,
        [reminder.trip_id],
      );

      const map = TRIP_NOTIF_MAP[reminder.reminder_type] || {
        title: 'Trip Reminder',
        body: (name) => `Reminder for your trip "${name}"`,
      };

      await createAndSendNotifications(
        membersResult.rows,
        { title: map.title, body: map.body(reminder.trip_name) },
        'TRIP_REMINDER',
        { reminderType: reminder.reminder_type, tripId: reminder.trip_id },
      );

      logger.info('Trip reminder sent', { reminderId: reminder.id, type: reminder.reminder_type, tokens: membersResult.rowCount });
    } catch (err) {
      logger.error('Failed to process trip reminder', { reminderId: reminder.id, error: err.message });
    }
  }

  return claimResult.rowCount;
};

// ── Event reminders ───────────────────────────────────────────────────────────

const processEventReminders = async () => {
  const claimResult = await db(
    `WITH due AS (
       SELECT er.id, er.event_id, er.reminder_type, e.name AS event_name
       FROM event_reminders er
       JOIN events e ON e.id = er.event_id
       WHERE er.scheduled_at <= NOW() AND er.sent_at IS NULL
       ORDER BY er.scheduled_at
       FOR UPDATE OF er SKIP LOCKED
       LIMIT 50
     )
     UPDATE event_reminders er
     SET sent_at = NOW()
     FROM due
     WHERE er.id = due.id
     RETURNING er.id, er.event_id, er.reminder_type, due.event_name`,
    [],
  );

  for (const reminder of claimResult.rows) {
    try {
      const membersResult = await db(
        `SELECT u.id, u.fcm_token FROM event_members em
         JOIN users u ON u.id = em.user_id
         WHERE em.event_id = $1`,
        [reminder.event_id],
      );

      const map = EVENT_NOTIF_MAP[reminder.reminder_type] || {
        title: 'Event Reminder',
        body: (name) => `Reminder for your event "${name}"`,
      };

      await createAndSendNotifications(
        membersResult.rows,
        { title: map.title, body: map.body(reminder.event_name) },
        'EVENT_REMINDER',
        { reminderType: reminder.reminder_type, eventId: reminder.event_id },
      );

      logger.info('Event reminder sent', { reminderId: reminder.id, type: reminder.reminder_type, tokens: membersResult.rowCount });
    } catch (err) {
      logger.error('Failed to process event reminder', { reminderId: reminder.id, error: err.message });
    }
  }

  return claimResult.rowCount;
};

// ── Trip / event day reminders (scheduling) ──────────────────────────────────
// One shared implementation for trips and events (replaces 3 + 2 inline copies).

const START_REMINDER_OFFSETS = [
  { type: null, days: 0 }, // trip_start / event_start
  { type: '1_day_before', days: 1 },
  { type: '3_days_before', days: 3 },
  { type: '1_week_before', days: 7 },
];

/**
 * When each day reminder is due: [{ type, date }] (date = null when the start date is invalid).
 * - local (TRIP_TIMEZONES=on): REMINDER_LOCAL_TIME (default 09:00) on each day, in `timeZone`
 * - legacy (off): fixed UTC hour on each day — REMINDER_HOUR_UTC:REMINDER_MIN_UTC, default 03:30 UTC = 09:00 IST
 */
const startReminderTimes = (startDate, timeZone, startType, { useLocalTime = config.featureFlags.tripTimezones } = {}) => {
  if (!useLocalTime) {
    const HOUR = parseInt(process.env.REMINDER_HOUR_UTC ?? '3');
    const MIN  = parseInt(process.env.REMINDER_MIN_UTC  ?? '30');
    const start = new Date(startDate);
    start.setUTCHours(HOUR, MIN, 0, 0);
    return START_REMINDER_OFFSETS.map(({ type, days }) => ({
      type: type || startType,
      date: new Date(start.getTime() - days * 86400000),
    }));
  }
  const isoDate = toIsoDate(startDate);
  return START_REMINDER_OFFSETS.map(({ type, days }) => ({
    type: type || startType,
    date: isoDate
      ? localToUtc(DateTime.fromISO(isoDate).minus({ days }).toISODate(), config.reminderLocalTime, timeZone || DEFAULT_TIME_ZONE)
      : null,
  }));
};

const scheduleStartReminders = async (executor, table, idColumn, startType, id, startDate, timeZone, { onlyExisting = false } = {}) => {
  let changed = 0;
  for (const r of startReminderTimes(startDate, timeZone, startType)) {
    if (!(r.date > new Date())) {
      // TRIP_TIMEZONES: dates or time zone moved so this reminder's time has passed — drop
      // the stale unsent row so it can't fire late at its old time (flag off keeps today's behaviour).
      if (r.date && config.featureFlags.tripTimezones) {
        await executor.query(
          `DELETE FROM ${table} WHERE ${idColumn} = $1 AND reminder_type = $2 AND sent_at IS NULL`,
          [id, r.type],
        );
      }
      continue; // invalid date, or already in the past
    }
    if (onlyExisting) {
      // Time zone changed: move only reminders that already exist, are unsent and still ahead.
      const result = await executor.query(
        `UPDATE ${table} SET scheduled_at = $3
         WHERE ${idColumn} = $1 AND reminder_type = $2
           AND sent_at IS NULL AND scheduled_at > NOW() AND scheduled_at <> $3`,
        [id, r.type, r.date.toISOString()],
      );
      changed += result.rowCount || 0;
    } else {
      await executor.query(
        `INSERT INTO ${table} (${idColumn}, reminder_type, scheduled_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (${idColumn}, reminder_type) WHERE sent_at IS NULL
         DO UPDATE SET scheduled_at = EXCLUDED.scheduled_at`,
        [id, r.type, r.date.toISOString()],
      );
      changed += 1;
    }
  }
  return changed;
};

/**
 * Create/refresh a trip's start, 1-day, 3-day and 1-week reminders.
 * @param executor  db client or pool-like object with .query(sql, params)
 * @param {string} timeZone  trip's IANA zone (used only when TRIP_TIMEZONES=on; null → Asia/Kolkata)
 * @param {{onlyExisting?: boolean}} opts  true = only move existing unsent future rows (time zone change)
 */
const scheduleTripReminders = (executor, tripId, startDate, timeZone, opts) =>
  scheduleStartReminders(executor, 'trip_reminders', 'trip_id', 'trip_start', tripId, startDate, timeZone, opts);

/** Same as scheduleTripReminders, for an event's day reminders. */
const scheduleEventReminders = (executor, eventId, eventDate, timeZone, opts) =>
  scheduleStartReminders(executor, 'event_reminders', 'event_id', 'event_start', eventId, eventDate, timeZone, opts);

// ── Activity reminders ────────────────────────────────────────────────────────

const REMINDER_MINUTES = [10, 30, 60];

/**
 * Create (or replace) activity_reminders rows for all trip members.
 * Called whenever an activity is created or updated.
 * Activity reminders are lock-screen pushes only — NOT stored in notifications table.
 *
 * @param {string} activityId
 * @param {string} tripId
 * @param {string} activityDate   ISO date string: "YYYY-MM-DD"
 * @param {string} activityTime   Time string: "HH:MM:00" (null = skip scheduling)
 */
const calendarDate = (value) => {
  if (value == null || value === '') return null;
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return null;
};

const scheduleActivityReminders = async (activityId, tripId, activityDate, activityTime) => {
  if (!activityDate || !activityTime) return;

  // Outside the trip range there is nothing to remind about. Sent rows stay.
  if (config.featureFlags.tripDateItinerarySync) {
    const tripResult = await db('SELECT start_date, end_date FROM trips WHERE id = $1', [tripId]);
    const start = calendarDate(tripResult.rows[0]?.start_date);
    const end = calendarDate(tripResult.rows[0]?.end_date);
    const date = calendarDate(activityDate);
    if (start && end && date && (date < start || date > end)) {
      await db('DELETE FROM activity_reminders WHERE activity_id = $1 AND sent_at IS NULL', [activityId]);
      return;
    }
  }

  let startMs;
  if (config.featureFlags.tripTimezones) {
    // Activity date + time are the destination's local time → interpret in the trip's time zone
    const tripResult = await db('SELECT timezone FROM trips WHERE id = $1', [tripId]);
    const start = localToUtc(activityDate, activityTime, tripResult.rows[0]?.timezone || DEFAULT_TIME_ZONE);
    startMs = start ? start.getTime() : NaN;
  } else {
    // Combine date + time as IST (UTC+5:30)
    startMs = new Date(`${activityDate}T${activityTime}+05:30`).getTime();
  }
  if (isNaN(startMs)) return;

  const now = Date.now();

  // Clear existing unsent reminders for this activity (handles updates)
  await db('DELETE FROM activity_reminders WHERE activity_id = $1 AND sent_at IS NULL', [activityId]);

  // Fetch trip members who have lock_screen_reminders enabled (default: true)
  const membersResult = await db(
    `SELECT u.id FROM trip_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE tm.trip_id = $1
       AND (u.notification_settings->>'lock_screen_reminders')::text IS DISTINCT FROM 'false'`,
    [tripId],
  );
  if (membersResult.rows.length === 0) return;

  // Build rows to insert: one per (member × reminder interval) where remind_at is in the future
  const toInsert = [];
  for (const member of membersResult.rows) {
    for (const minutes of REMINDER_MINUTES) {
      const remindAt = startMs - minutes * 60 * 1000;
      if (remindAt > now) {
        toInsert.push({ userId: member.id, remindAt: new Date(remindAt).toISOString(), minutes });
      }
    }
  }

  if (toInsert.length === 0) return;

  const valueClauses = toInsert
    .map((_, i) => `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5})`)
    .join(', ');
  const params = toInsert.flatMap((r) => [activityId, r.userId, tripId, r.remindAt, r.minutes]);

  await db(
    `INSERT INTO activity_reminders (activity_id, user_id, trip_id, remind_at, reminder_minutes)
     VALUES ${valueClauses}`,
    params,
  );

  logger.info('Activity reminders scheduled', { activityId, count: toInsert.length });
};

const processActivityReminders = async () => {
  const claimResult = await db(
    `WITH due AS (
       SELECT ar.id, ar.user_id, ar.trip_id, ar.activity_id, ar.reminder_minutes,
              a.title AS activity_name, t.name AS trip_name,
              u.fcm_token, u.notification_settings, u.timezone
       FROM activity_reminders ar
       JOIN trip_activities a ON a.id = ar.activity_id
       JOIN trips t ON t.id = ar.trip_id
       JOIN users u ON u.id = ar.user_id
       WHERE ar.remind_at <= NOW() AND ar.sent_at IS NULL
       ORDER BY ar.remind_at
       FOR UPDATE OF ar SKIP LOCKED
       LIMIT 100
     )
     UPDATE activity_reminders ar
     SET sent_at = NOW()
     FROM due
     WHERE ar.id = due.id
     RETURNING due.id, due.user_id, due.trip_id, due.activity_id, due.reminder_minutes,
               due.activity_name, due.trip_name, due.fcm_token, due.notification_settings, due.timezone`,
    [],
  );

  for (const row of claimResult.rows) {
    try {
      if (row.fcm_token) {
        if (isInQuietHours(row.notification_settings, row.timezone)) {
          logger.info('Activity reminder suppressed due to quiet hours', { userId: row.user_id });
        } else {
          // Push only — do NOT insert into notifications table
          await sendFCMNotification(
            row.fcm_token,
            {
              title: '⏰ Activity Reminder',
              body: `"${row.activity_name}" starts in ${row.reminder_minutes} min — ${row.trip_name}`,
            },
            { tripId: row.trip_id, activityId: row.activity_id, type: 'ACTIVITY_REMINDER' },
            'default',
          );
        }
      }
    } catch (err) {
      logger.error('Failed to process activity reminder', { id: row.id, error: err.message });
    }
  }

  return claimResult.rowCount;
};

// ── Main cron entry point ─────────────────────────────────────────────────────

const processReminders = async () => {
  logger.info('Running reminders cron job');
  try {
    const [trips, events, activities] = await Promise.all([
      processTripReminders(),
      processEventReminders(),
      processActivityReminders(),
    ]);
    if (trips === 0 && events === 0 && activities === 0) {
      logger.info('No pending reminders');
    }
  } catch (err) {
    logger.error('Reminders cron job failed', { error: err.message });
  }
};

// Every 5 minutes — needed for 10-min activity reminders; trip/event reminders
// re-use the same job (they check scheduled_at, so running more often is safe)
const startRemindersCron = () => {
  cron.schedule('*/5 * * * *', processReminders, {
    scheduled: true,
    timezone: 'Asia/Kolkata',
  });
  logger.info('Reminders cron started (every 5 min, IST)');
};

module.exports = {
  startRemindersCron,
  processReminders,
  scheduleActivityReminders,
  scheduleTripReminders,
  scheduleEventReminders,
  startReminderTimes,
  REMINDER_MINUTES,
};
