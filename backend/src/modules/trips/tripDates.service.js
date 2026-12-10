/**
 * Trip date changes (TRIP_DATE_ITINERARY_SYNC).
 *
 * planDateChange is pure. preview / apply / undo are the only writers.
 * Activities are never deleted. "Outside your dates" is computed:
 * not completed AND activity_date is outside the trip's start/end.
 * Completed activities never move (R6).
 */
const { DateTime } = require('luxon');
const { query: db, getClient } = require('../../config/database');
const config = require('../../config');
const logger = require('../../utils/logger');
const { createAndSendNotifications } = require('../../utils/fcm.util');
const { scheduleTripReminders, scheduleActivityReminders } = require('../../utils/reminders.cron');
const {
  normalizeLocationInput,
  primaryFromLocations,
  replaceLocations,
} = require('../../utils/locations.util');

const fail = (statusCode, error, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.error = error;
  return err;
};

/** Calendar date (YYYY-MM-DD). node-pg returns DATE as local midnight, so use local parts. */
const toIsoDate = (value) => {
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

const daysBetween = (from, to) => Math.round(
  DateTime.fromISO(to, { zone: 'utc' }).diff(DateTime.fromISO(from, { zone: 'utc' }), 'days').days,
);

const addDays = (date, n) => DateTime.fromISO(date, { zone: 'utc' }).plus({ days: n }).toISODate();

const normalizeActivity = (row) => ({
  id: row.id,
  title: row.title || '',
  date: toIsoDate(row.date ?? row.activity_date),
  time: row.time ?? row.activity_time ?? null,
  isCompleted: Boolean(row.isCompleted ?? row.is_completed),
  kind: row.kind || 'activity',
});

const isOutside = (date, start, end) => date < start || date > end;

/**
 * Classify old [S,E] → new [S',E'] in rule order R0–R4.
 * offerShift is the scenario-7 alternative: both ends changed and the new range
 * is not contained in the old one. A shrink that stays inside the old range
 * (scenarios 4–6) only confirms the count.
 */
const classify = (S, E, Sp, Ep, movableCount) => {
  if (movableCount === 0) return { case: 'none', defaultMode: 'none', offerShift: false };
  if (Sp <= S && Ep >= E) return { case: 'grow', defaultMode: 'none', offerShift: false };
  const sameLength = daysBetween(S, E) === daysBetween(Sp, Ep);
  const shiftDays = daysBetween(S, Sp);
  if (sameLength && shiftDays !== 0) return { case: 'shift', defaultMode: 'shift', offerShift: false };
  const overlaps = Sp <= E && S <= Ep;
  if (!overlaps) return { case: 'disjoint', defaultMode: 'shift', offerShift: false };
  const contained = Sp >= S && Ep <= E;
  return { case: 'partial', defaultMode: 'keep', offerShift: !contained };
};

const project = (movable, mode, shiftDays) => movable.map((activity) => ({
  ...activity,
  to: mode === 'shift' ? addDays(activity.date, shiftDays) : activity.date,
}));

const tally = (projected, start, end) => {
  const outside = projected.filter((activity) => isOutside(activity.to, start, end));
  return {
    stay: projected.length - outside.length,
    outsideCount: outside.length,
    moveCount: projected.filter((activity) => activity.to !== activity.date).length,
    outside: outside.map((activity) => ({
      id: activity.id,
      title: activity.title,
      date: activity.to,
      time: activity.time || null,
      kind: activity.kind || 'activity',
    })),
  };
};

const publicActivity = (activity) => ({
  id: activity.id,
  title: activity.title,
  date: activity.date,
  time: activity.time || null,
});

/**
 * Pure planner. No database.
 * A question is asked only when keeping activities on their calendar dates would
 * leave at least one non-completed activity outside (R5). Same-length and disjoint
 * moves still ask, because keeping them would leave them outside.
 *
 * @returns {{case, needsChoice, defaultMode, variant, shiftDays, stay, outside, options, blocked}}
 */
const planDateChange = (oldRange, newRange, activities = []) => {
  const S = toIsoDate(oldRange.start);
  const E = toIsoDate(oldRange.end);
  const Sp = toIsoDate(newRange.start);
  const Ep = toIsoDate(newRange.end);
  const shiftDays = daysBetween(S, Sp);
  const rows = activities.map(normalizeActivity);
  const movable = rows.filter((activity) => !activity.isCompleted);

  // Unchanged dates are not a date change. R6 applies only when the range moves,
  // so a save that resends the current dates is not blocked by an activity that
  // was already outside.
  if (S === Sp && E === Ep) {
    return {
      case: 'none',
      needsChoice: false,
      defaultMode: 'none',
      variant: null,
      shiftDays: 0,
      stay: movable.length,
      outside: [],
      options: [],
      blocked: null,
    };
  }

  const completedOutside = rows.filter((activity) => activity.isCompleted && isOutside(activity.date, Sp, Ep));
  const classified = classify(S, E, Sp, Ep, movable.length);

  if (completedOutside.length > 0) {
    return {
      case: classified.case,
      needsChoice: false,
      defaultMode: 'none',
      variant: null,
      shiftDays,
      stay: 0,
      outside: [],
      options: [],
      blocked: {
        code: 'DATES_CONFLICT_COMPLETED',
        message: 'Completed activities have to stay inside the trip dates.',
        activities: completedOutside.map(publicActivity),
      },
    };
  }

  // R5: nothing falls outside if left on its calendar date → save, no question, no shift.
  const keepOutside = movable.filter((activity) => isOutside(activity.date, Sp, Ep));
  const needsChoice = classified.case !== 'none'
    && classified.case !== 'grow'
    && keepOutside.length > 0;

  const defaultMode = needsChoice ? classified.defaultMode : 'none';
  let variant = null;
  let modes = [];
  if (needsChoice) {
    if (classified.case === 'shift' || classified.case === 'disjoint') {
      variant = 'once';
      modes = ['shift', 'keep'];
    } else if (classified.offerShift) {
      variant = 'two';
      modes = ['keep', 'shift'];
    } else {
      variant = 'count';
      modes = ['keep'];
    }
  }

  const shownMode = defaultMode === 'shift' ? 'shift' : 'keep';
  const shown = tally(project(movable, shownMode, shiftDays), Sp, Ep);

  return {
    case: classified.case,
    needsChoice,
    defaultMode,
    variant,
    shiftDays,
    stay: shown.stay,
    outside: shown.outside,
    options: modes.map((mode) => {
      const counts = tally(project(movable, mode, shiftDays), Sp, Ep);
      return {
        mode,
        stay: counts.stay,
        outsideCount: counts.outsideCount,
        moveCount: counts.moveCount,
        shiftDays: mode === 'shift' ? shiftDays : 0,
      };
    }),
    blocked: null,
  };
};

const presentPlan = (plan) => ({
  case: plan.case,
  needsChoice: plan.needsChoice,
  defaultMode: plan.defaultMode,
  variant: plan.variant,
  shiftDays: plan.shiftDays,
  stay: plan.stay,
  outside: plan.outside,
  options: plan.options,
  blocked: plan.blocked,
});

const loadActivities = async (executor, tripId) => {
  const result = await executor.query(
    `SELECT id, title, activity_date, activity_time, is_completed, kind
     FROM trip_activities
     WHERE trip_id = $1
     ORDER BY activity_date ASC, activity_time ASC NULLS LAST`,
    [tripId],
  );
  return result.rows.map(normalizeActivity);
};

const previewDateChange = async (tripId, { startDate, endDate }) => {
  if (!config.featureFlags.tripDateItinerarySync) return { enabled: false };
  const trip = await db('SELECT start_date, end_date FROM trips WHERE id = $1', [tripId]);
  if (trip.rowCount === 0 || trip.rows.length === 0) throw fail(404, 'NOT_FOUND', 'Trip not found');
  const activities = await loadActivities({ query: db }, tripId);
  const plan = planDateChange(
    { start: trip.rows[0].start_date, end: trip.rows[0].end_date },
    { start: startDate, end: endDate },
    activities,
  );
  return { enabled: true, ...presentPlan(plan) };
};

const sameInstant = (a, b) => new Date(a).getTime() === new Date(b).getTime();

const formatRange = (start, end) => {
  const s = DateTime.fromISO(start, { zone: 'utc' });
  const e = DateTime.fromISO(end, { zone: 'utc' });
  const dash = '\u2013';
  if (s.month === e.month && s.year === e.year) return `${s.day}${dash}${e.day} ${s.toFormat('LLL')}`;
  if (s.year === e.year) return `${s.day} ${s.toFormat('LLL')}${dash}${e.day} ${e.toFormat('LLL')}`;
  return `${s.toFormat('d LLL yyyy')}${dash}${e.toFormat('d LLL yyyy')}`;
};

/**
 * Dates plus any other fields in the same save, one transaction.
 * New dates equal to the locked row → no shift and no history row (a retry never shifts twice).
 */
const applyTripDateChange = async (tripId, updates, { actorId = null } = {}) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const locked = await client.query('SELECT * FROM trips WHERE id = $1 FOR UPDATE', [tripId]);
    if (locked.rows.length === 0) throw fail(404, 'NOT_FOUND', 'Trip not found');
    const trip = locked.rows[0];

    if (updates.expectedUpdatedAt) {
      if (!trip.updated_at || !sameInstant(trip.updated_at, updates.expectedUpdatedAt)) {
        throw fail(409, 'STALE_TRIP', 'This trip was updated. Review the dates and save again.');
      }
    }

    const oldStart = toIsoDate(trip.start_date);
    const oldEnd = toIsoDate(trip.end_date);
    const newStart = updates.startDate !== undefined ? toIsoDate(updates.startDate) : oldStart;
    const newEnd = updates.endDate !== undefined ? toIsoDate(updates.endDate) : oldEnd;
    if (!newStart || !newEnd || newEnd < newStart) {
      throw fail(422, 'VALIDATION_ERROR', 'endDate must be on or after startDate');
    }

    const hasLocationsArray = Array.isArray(updates.locations);
    const hasLegacyLocation = updates.location && typeof updates.location === 'object';
    const normalizedLocations = (hasLocationsArray || hasLegacyLocation)
      ? normalizeLocationInput(updates)
      : null;
    if (normalizedLocations && normalizedLocations.length === 0) {
      throw fail(422, 'VALIDATION_ERROR', 'At least one location is required');
    }
    const locationChanged = Boolean(normalizedLocations)
      || updates.location?.lat !== undefined
      || updates.location?.lng !== undefined;

    const datesChanged = newStart !== oldStart || newEnd !== oldEnd;
    if (!datesChanged) {
      const updated = await writeTripFields(client, tripId, trip, updates, normalizedLocations, {
        start: oldStart,
        end: oldEnd,
        writeDates: false,
      });
      await client.query('COMMIT');
      return {
        trip: updated || trip,
        dateChange: null,
        datesChanged: false,
        locationChanged,
        before: { location_name: trip.location_name, timezone: trip.timezone },
        effects: null,
      };
    }

    const activities = await loadActivities(client, tripId);
    const plan = planDateChange(
      { start: oldStart, end: oldEnd },
      { start: newStart, end: newEnd },
      activities,
    );
    if (plan.blocked) {
      throw fail(422, plan.blocked.code, plan.blocked.message);
    }

    const requested = updates.itineraryMode;
    let mode = 'none';
    let status = 'not_needed';
    if (plan.needsChoice && requested !== 'keep' && requested !== 'shift') {
      mode = 'none';
      status = 'pending';
    } else if (plan.needsChoice) {
      mode = requested;
      status = 'applied';
    }

    const saved = await writeTripFields(client, tripId, trip, updates, normalizedLocations, {
      start: newStart,
      end: newEnd,
      writeDates: true,
    });

    let moved = [];
    if (mode === 'shift' && plan.shiftDays !== 0) {
      const shifted = await client.query(
        `UPDATE trip_activities
         SET activity_date = activity_date + $2::int,
             updated_at = NOW()
         WHERE trip_id = $1
           AND is_completed = false
         RETURNING id,
                   (activity_date - $2::int) AS from_date,
                   activity_date AS to_date`,
        [tripId, plan.shiftDays],
      );
      const timeById = new Map(activities.map((activity) => [activity.id, activity.time]));
      moved = shifted.rows.map((row) => ({
        id: row.id,
        from: toIsoDate(row.from_date),
        to: toIsoDate(row.to_date),
        time: timeById.get(row.id) || null,
      }));
    }

    const placed = activities.map((activity) => {
      if (activity.isCompleted || mode !== 'shift') return activity;
      const hit = moved.find((item) => item.id === activity.id);
      return hit ? { ...activity, date: hit.to } : activity;
    });
    const outside = placed.filter((activity) => !activity.isCompleted && isOutside(activity.date, newStart, newEnd));

    const inserted = await client.query(
      `INSERT INTO trip_date_changes (
         trip_id, changed_by, old_start, old_end, new_start, new_end,
         itinerary_mode, itinerary_status, shift_days, moved, outside_count
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
       RETURNING *`,
      [
        tripId,
        actorId,
        oldStart,
        oldEnd,
        newStart,
        newEnd,
        mode,
        status,
        plan.shiftDays,
        JSON.stringify(moved.map(({ id, from, to }) => ({ id, from, to }))),
        outside.length,
      ],
    );
    const row = inserted.rows[0];
    await client.query('COMMIT');

    const undoMs = config.tripDateUndoMinutes * 60 * 1000;
    return {
      trip: saved,
      datesChanged: true,
      locationChanged,
      before: { location_name: trip.location_name, timezone: trip.timezone },
      dateChange: {
        id: row.id,
        moveCount: moved.length,
        outsideCount: outside.length,
        undoUntil: new Date(new Date(row.created_at).getTime() + undoMs).toISOString(),
      },
      effects: {
        tripId,
        tripName: saved.name,
        actorId,
        timezone: saved.timezone,
        oldStart,
        oldEnd,
        newStart,
        newEnd,
        startChanged: newStart !== oldStart,
        moved,
        outside: outside.map((activity) => ({
          id: activity.id,
          date: activity.date,
          time: activity.time,
        })),
      },
    };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* already closed */ }
    throw error;
  } finally {
    client.release();
  }
};

const writeTripFields = async (client, tripId, trip, updates, normalizedLocations, { start, end, writeDates }) => {
  const fields = [];
  const values = [];
  let idx = 1;
  const push = (sql, value) => {
    fields.push(`${sql} = $${idx}`);
    values.push(value);
    idx += 1;
  };

  if (updates.name !== undefined) push('name', updates.name);
  if (writeDates) {
    push('start_date', start);
    push('end_date', end);
  }
  if (normalizedLocations) {
    const primary = primaryFromLocations(normalizedLocations);
    push('location_name', primary.name);
    push('location_lat', primary.lat);
    push('location_lng', primary.lng);
  } else {
    if (updates.location?.name !== undefined) push('location_name', updates.location.name);
    if (updates.location?.lat !== undefined) push('location_lat', updates.location.lat);
    if (updates.location?.lng !== undefined) push('location_lng', updates.location.lng);
  }
  if (updates.bannerImageUrl !== undefined) push('banner_image_url', updates.bannerImageUrl);
  if (updates.bannerCropFraction !== undefined) {
    push('banner_crop_fraction', updates.bannerCropFraction ? JSON.stringify(updates.bannerCropFraction) : null);
  }

  let saved = null;
  if (fields.length > 0) {
    values.push(tripId);
    const result = await client.query(
      `UPDATE trips SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values,
    );
    saved = result.rows[0];
  }
  if (normalizedLocations) {
    await replaceLocations(client, 'trip_locations', 'trip_id', tripId, normalizedLocations);
  }
  return saved || trip;
};

/** Rebuild trip and activity reminders after a committed date change. */
const rebuildReminders = async ({ tripId, newStart, timezone, startChanged, moved = [], outside = [] }) => {
  if (startChanged && newStart) {
    await scheduleTripReminders({ query: db }, tripId, newStart, timezone);
  }
  const seen = new Set();
  const touch = [];
  for (const item of moved) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    touch.push({ id: item.id, date: item.to, time: item.time });
  }
  for (const item of outside) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    touch.push(item);
  }
  for (const item of touch) {
    await scheduleActivityReminders(item.id, tripId, item.date, item.time);
  }
};

/** After commit: reminders, then the member notice. Never throws to the caller. */
const runDateChangeEffects = async (effects) => {
  if (!effects) return;
  const { tripId, newStart, timezone, startChanged, moved, outside, actorId, tripName, oldStart, oldEnd, newEnd } = effects;
  await rebuildReminders({ tripId, newStart, timezone, startChanged, moved, outside });
  if (!oldStart || !oldEnd || !newStart || !newEnd) return;
  if (oldStart === newStart && oldEnd === newEnd) return;

  const members = await db(
    `SELECT u.id
     FROM trip_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE tm.trip_id = $1
       AND ($2::uuid IS NULL OR u.id <> $2::uuid)`,
    [tripId, actorId],
  );
  if (members.rows.length === 0) return;
  const name = tripName || 'Your trip';
  await createAndSendNotifications(
    members.rows,
    {
      title: 'Dates changed',
      body: `"${name}" moved from ${formatRange(oldStart, oldEnd)} to ${formatRange(newStart, newEnd)}`,
    },
    'TRIP_DATES_CHANGED',
    { tripId, tripName: name },
  );
};

const assertFlag = () => {
  if (!config.featureFlags.tripDateItinerarySync) throw fail(404, 'NOT_FOUND', 'Not found');
};

const loadChangeForUpdate = async (client, tripId, changeId) => {
  const trip = await client.query('SELECT * FROM trips WHERE id = $1 FOR UPDATE', [tripId]);
  if (trip.rows.length === 0) throw fail(404, 'NOT_FOUND', 'Trip not found');
  const change = await client.query(
    'SELECT * FROM trip_date_changes WHERE id = $1 AND trip_id = $2 FOR UPDATE',
    [changeId, tripId],
  );
  if (change.rows.length === 0) throw fail(404, 'NOT_FOUND', 'Date change not found');
  const latest = await client.query(
    `SELECT id FROM trip_date_changes WHERE trip_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [tripId],
  );
  return { trip: trip.rows[0], change: change.rows[0], latestId: latest.rows[0]?.id };
};

const undoDateChange = async (tripId, changeId) => {
  assertFlag();
  const client = await getClient();
  const restored = [];
  let datesRestored = false;
  let restoredStart = null;
  let timezone = null;
  let reminderJob = null;
  try {
    await client.query('BEGIN');
    const { trip, change, latestId } = await loadChangeForUpdate(client, tripId, changeId);
    timezone = trip.timezone;
    const ageMs = Date.now() - new Date(change.created_at).getTime();
    const within = ageMs <= config.tripDateUndoMinutes * 60 * 1000;
    if (change.undone_at || latestId !== change.id || !within) {
      throw fail(409, 'UNDO_UNAVAILABLE', 'This date change can no longer be undone');
    }

    if (toIsoDate(trip.start_date) === toIsoDate(change.new_start) && toIsoDate(trip.end_date) === toIsoDate(change.new_end)) {
      await client.query(
        'UPDATE trips SET start_date = $2, end_date = $3, updated_at = NOW() WHERE id = $1',
        [tripId, change.old_start, change.old_end],
      );
      datesRestored = true;
      restoredStart = toIsoDate(change.old_start);
    }

    const moved = Array.isArray(change.moved) ? change.moved : JSON.parse(change.moved || '[]');
    for (const item of moved) {
      const result = await client.query(
        `UPDATE trip_activities
         SET activity_date = $3, updated_at = NOW()
         WHERE id = $1 AND trip_id = $2 AND activity_date = $4 AND is_completed = false
         RETURNING id, activity_date, activity_time`,
        [item.id, tripId, item.from, item.to],
      );
      if (result.rows[0]) restored.push(result.rows[0]);
    }

    await client.query('UPDATE trip_date_changes SET undone_at = NOW() WHERE id = $1', [changeId]);
    await client.query('COMMIT');
    reminderJob = {
      datesRestored,
      restoredStart,
      timezone,
      restored: restored.map((row) => ({
        id: row.id,
        to: toIsoDate(row.activity_date),
        time: row.activity_time,
      })),
      newStart: toIsoDate(change.new_start),
      newEnd: toIsoDate(change.new_end),
    };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* already closed */ }
    throw error;
  } finally {
    client.release();
  }

  // Keep (and a pending change) deletes unsent reminders for activities left
  // outside, and does not record those rows in `moved`. Once the dates are
  // restored, those activities are inside again and need their reminders back.
  // Sent reminders are never touched: scheduleActivityReminders only deletes
  // rows with sent_at IS NULL.
  if (reminderJob) {
    const byId = new Map(reminderJob.restored.map((item) => [item.id, item]));
    if (reminderJob.datesRestored) {
      try {
        const activities = await loadActivities({ query: db }, tripId);
        for (const activity of activities) {
          if (activity.isCompleted || byId.has(activity.id)) continue;
          if (!isOutside(activity.date, reminderJob.newStart, reminderJob.newEnd)) continue;
          byId.set(activity.id, { id: activity.id, to: activity.date, time: activity.time });
        }
      } catch (error) {
        logger.error('undo reminder lookup failed', { tripId, error: error.message });
      }
    }
    rebuildReminders({
      tripId,
      newStart: reminderJob.restoredStart,
      timezone: reminderJob.timezone,
      startChanged: reminderJob.datesRestored,
      moved: [...byId.values()],
      outside: [],
    }).catch((error) => logger.error('undo reminder rebuild failed', { tripId, error: error.message }));
  }
  return { undone: true, datesRestored, restoredCount: restored.length };
};


const applyPendingDateChange = async (tripId, changeId, mode) => {
  assertFlag();
  if (mode !== 'keep' && mode !== 'shift') {
    throw fail(422, 'VALIDATION_ERROR', 'mode must be keep or shift');
  }
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const { trip, change, latestId } = await loadChangeForUpdate(client, tripId, changeId);
    if (change.undone_at || latestId !== change.id) {
      throw fail(409, 'DATE_CHANGE_UNAVAILABLE', 'This date change can no longer be applied');
    }
    if (change.itinerary_status === 'applied' && change.itinerary_mode === mode) {
      await client.query('COMMIT');
      const moved = Array.isArray(change.moved) ? change.moved : [];
      return { applied: true, moveCount: moved.length, outsideCount: change.outside_count, alreadyApplied: true };
    }
    if (change.itinerary_status !== 'pending') {
      throw fail(409, 'DATE_CHANGE_UNAVAILABLE', 'This date change can no longer be applied');
    }

    const newStart = toIsoDate(change.new_start);
    const newEnd = toIsoDate(change.new_end);
    const activities = await loadActivities(client, tripId);
    let moved = [];
    if (mode === 'shift' && change.shift_days !== 0) {
      const shifted = await client.query(
        `UPDATE trip_activities
         SET activity_date = activity_date + $2::int,
             updated_at = NOW()
         WHERE trip_id = $1
           AND is_completed = false
         RETURNING id,
                   (activity_date - $2::int) AS from_date,
                   activity_date AS to_date`,
        [tripId, change.shift_days],
      );
      const timeById = new Map(activities.map((activity) => [activity.id, activity.time]));
      moved = shifted.rows.map((row) => ({
        id: row.id,
        from: toIsoDate(row.from_date),
        to: toIsoDate(row.to_date),
        time: timeById.get(row.id) || null,
      }));
    }

    const placed = activities.map((activity) => {
      if (activity.isCompleted || mode !== 'shift') return activity;
      const hit = moved.find((item) => item.id === activity.id);
      return hit ? { ...activity, date: hit.to } : activity;
    });
    const outside = placed.filter((activity) => !activity.isCompleted && isOutside(activity.date, newStart, newEnd));

    await client.query(
      `UPDATE trip_date_changes
       SET itinerary_mode = $2,
           itinerary_status = 'applied',
           moved = $3::jsonb,
           outside_count = $4
       WHERE id = $1`,
      [changeId, mode, JSON.stringify(moved.map(({ id, from, to }) => ({ id, from, to }))), outside.length],
    );
    await client.query('COMMIT');

    rebuildReminders({
      tripId,
      newStart,
      timezone: trip.timezone,
      startChanged: false,
      moved,
      outside: outside.map((activity) => ({ id: activity.id, date: activity.date, time: activity.time })),
    }).catch((error) => logger.error('apply reminder rebuild failed', { tripId, error: error.message }));
    return { applied: true, moveCount: moved.length, outsideCount: outside.length };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* already closed */ }
    throw error;
  } finally {
    client.release();
  }
};

const dismissDateChange = async (tripId, changeId, userId) => {
  assertFlag();
  const change = await db(
    'SELECT id FROM trip_date_changes WHERE id = $1 AND trip_id = $2',
    [changeId, tripId],
  );
  if (change.rows.length === 0) throw fail(404, 'NOT_FOUND', 'Date change not found');
  await db(
    `INSERT INTO trip_date_change_dismissals (change_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [changeId, userId],
  );
  return { dismissed: true };
};

/**
 * Latest non-undone pending change, not dismissed by this member, and only while
 * something is still outside the dates. Clears itself once the itinerary matches.
 * A = trip moved, plan left behind. B = activities outside. C = both (two choices).
 */
const loadItineraryNudge = async (tripId, userId) => {
  if (!config.featureFlags.tripDateItinerarySync) return null;
  const changeRes = await db(
    `SELECT * FROM trip_date_changes
     WHERE trip_id = $1 AND undone_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [tripId],
  );
  const change = changeRes.rows[0];
  if (!change || change.itinerary_status !== 'pending') return null;

  const dismissed = await db(
    'SELECT 1 FROM trip_date_change_dismissals WHERE change_id = $1 AND user_id = $2',
    [change.id, userId],
  );
  if (dismissed.rowCount > 0) return null;

  const activities = await loadActivities({ query: db }, tripId);
  const oldStart = toIsoDate(change.old_start);
  const oldEnd = toIsoDate(change.old_end);
  const newStart = toIsoDate(change.new_start);
  const newEnd = toIsoDate(change.new_end);
  const plan = planDateChange({ start: oldStart, end: oldEnd }, { start: newStart, end: newEnd }, activities);
  const outsideCount = activities.filter((activity) => !activity.isCompleted && isOutside(activity.date, newStart, newEnd)).length;
  if (outsideCount === 0 || plan.blocked) return null;

  let type = 'B';
  if (plan.case === 'shift' || plan.case === 'disjoint') type = 'A';
  else if (plan.variant === 'two') type = 'C';

  return {
    changeId: change.id,
    type,
    moveDays: change.shift_days,
    outsideCount,
    oldStart,
    oldEnd,
    newStart,
    newEnd,
    plan: presentPlan(plan),
  };
};

module.exports = {
  toIsoDate,
  addDays,
  daysBetween,
  formatRange,
  planDateChange,
  previewDateChange,
  applyTripDateChange,
  runDateChangeEffects,
  undoDateChange,
  applyPendingDateChange,
  dismissDateChange,
  loadItineraryNudge,
};
