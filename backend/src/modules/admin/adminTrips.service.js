/**
 * Admin-created trips. The trip, its activities and the people rows commit
 * together. Pushes and emails run only after that commit. One person failing
 * is reported and does not undo the trip.
 */

const crypto = require('crypto');
const { query: db, getClient } = require('../../config/database');
const config = require('../../config');
const logger = require('../../utils/logger');
const { sendEmail, wrapEmail } = require('../../utils/mailer');
const { createAndSendNotification, notifySafely } = require('../../utils/fcm.util');
const { phoneKey } = require('../../utils/phone.util');
const { normalizeAuthEmail } = require('../../utils/email.util');
const { generateInviteShareText } = require('../../utils/shareText.util');
const { getOrCreateShareLink, buildShareUrl } = require('../invites/shareLinks.service');
const { scheduleActivityReminders } = require('../../utils/reminders.cron');
const tripsService = require('../trips/trips.service');
const activitiesService = require('../trips/submodules/activities/activities.service');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function oneLine(value) {
  return String(value ?? '').replace(/[\r\n\t]+/g, ' ').trim();
}

function httpError(statusCode, error, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.error = error;
  return err;
}

function assertTripFields({ name, startDate, endDate, locations }) {
  const trimmed = String(name || '').trim();
  if (trimmed.length < 3 || trimmed.length > 255) {
    throw httpError(422, 'VALIDATION_ERROR', 'Trip name must be between 3 and 255 characters.');
  }
  if (!ISO.test(startDate || '') || !ISO.test(endDate || '')) {
    throw httpError(422, 'VALIDATION_ERROR', 'startDate and endDate must be YYYY-MM-DD.');
  }
  if (endDate < startDate) {
    throw httpError(422, 'VALIDATION_ERROR', 'endDate must be on or after startDate.');
  }
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (start < today) {
    throw httpError(422, 'VALIDATION_ERROR', 'startDate cannot be in the past.');
  }
  const max = new Date();
  max.setFullYear(max.getFullYear() + 1);
  if (start > max || end > max) {
    throw httpError(422, 'VALIDATION_ERROR', 'Dates cannot be more than 1 year from today.');
  }
  if (!Array.isArray(locations) || !locations.some((loc) => loc && String(loc.name || '').trim())) {
    throw httpError(422, 'VALIDATION_ERROR', 'At least one destination is required.');
  }
  return trimmed;
}

function normalizePeople(people = {}) {
  const mode = people && people.mode === 'request' ? 'request' : 'add';
  const list = (value) => (Array.isArray(value) ? value : []);
  const existingUserIds = list(people.existingUserIds).map((id) => String(id || '').trim()).filter(Boolean);
  const emails = list(people.emails).map((email) => String(email || '').trim()).filter(Boolean);
  const phones = list(people.phones).map((phone) => String(phone || '').trim()).filter(Boolean);
  if (existingUserIds.length > 100 || emails.length > 100 || phones.length > 100) {
    throw httpError(422, 'VALIDATION_ERROR', 'Add at most 100 people of each kind at once.');
  }
  return { mode, existingUserIds, emails, phones };
}

function allowedBannerHosts() {
  const hosts = [];
  if (config.s3.cloudfrontDomain) hosts.push(String(config.s3.cloudfrontDomain).toLowerCase());
  if (config.s3.bucket) {
    const region = config.aws.region || 'ap-south-1';
    hosts.push(`${config.s3.bucket}.s3.${region}.amazonaws.com`.toLowerCase());
  }
  return hosts;
}

function assertBannerUrl(url) {
  if (!url) return null;
  let parsed;
  try {
    parsed = new URL(String(url));
  } catch {
    throw httpError(422, 'VALIDATION_ERROR', 'Upload the banner again. That image address is not valid.');
  }
  if (parsed.protocol !== 'https:' || !allowedBannerHosts().includes(parsed.hostname.toLowerCase())) {
    throw httpError(422, 'VALIDATION_ERROR', 'Upload the banner with the form. A link from another site is not accepted.');
  }
  return String(url);
}

function activityInput(activity) {
  let time = null;
  if (activity.time && typeof activity.time === 'object') {
    time = { hour: Number(activity.time.hour), minute: Number(activity.time.minute) };
  } else if (typeof activity.time === 'string' && activity.time.trim()) {
    const match = activity.time.trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match) throw httpError(422, 'VALIDATION_ERROR', `Activity "${activity.title || ''}" has an invalid time.`);
    time = { hour: Number(match[1]), minute: Number(match[2]) };
  }
  return {
    title: String(activity.title || '').trim(),
    date: String(activity.date || '').trim(),
    time,
    locationName: activity.locationName || activity.location || null,
    description: activity.description || null,
  };
}

async function resolveHost(adminUserId) {
  const configured = config.adminTripHostUserId;
  if (!configured) return adminUserId;
  if (!UUID.test(configured)) {
    throw httpError(422, 'HOST_NOT_FOUND', 'ADMIN_TRIP_HOST_USER_ID is not a user id.');
  }
  const found = await db('SELECT id FROM users WHERE id = $1', [configured]);
  if (!found.rowCount) {
    throw httpError(422, 'HOST_NOT_FOUND', 'ADMIN_TRIP_HOST_USER_ID does not match a user. The trip was not created.');
  }
  return configured;
}

async function hostName(hostUserId) {
  const result = await db('SELECT full_name FROM profiles WHERE user_id = $1', [hostUserId]);
  return result.rows[0]?.full_name || 'GatherGo';
}

async function withSavepoint(client, fn) {
  await client.query('SAVEPOINT admin_person');
  try {
    const value = await fn();
    await client.query('RELEASE SAVEPOINT admin_person');
    return value;
  } catch (err) {
    await client.query('ROLLBACK TO SAVEPOINT admin_person');
    throw err;
  }
}

/**
 * Writes member and invite rows on `client`. A failed person is recorded in
 * `skipped` and the savepoint is rolled back, so the trip itself still commits.
 */
async function addPeople(client, {
  tripId, tripName, hostUserId, inviterName, shareUrl, people,
  added, requested, invited, skipped,   pendingNotifies, pendingEmails,
}) {
  // A person who already has an account follows the chosen mode, whether they
  // were picked from search or matched from an email or phone.
  async function placeExistingUser(userId, name) {
    if (people.mode === 'add') {
      const inserted = await client.query(
        `INSERT INTO trip_members (trip_id, user_id, role)
         VALUES ($1, $2, 'member')
         ON CONFLICT (trip_id, user_id) DO NOTHING
         RETURNING user_id`,
        [tripId, userId],
      );
      if (!inserted.rowCount) skipped.push({ userId, name, reason: 'already_member' });
      else added.push({ userId, name });
      return;
    }
    await tripsService.createTripRequest({
      tripId, tripName, invitedBy: hostUserId, inviterName, userId, requested, skipped,
      skipFriendRequest: true, executor: client, deferNotify: true, pendingNotifies,
    });
  }

  const seenUsers = new Set();
  for (const userId of people.existingUserIds) {
    if (!UUID.test(userId)) {
      skipped.push({ userId, reason: 'invalid' });
      continue;
    }
    const userKey = userId.toLowerCase();
    if (seenUsers.has(userKey)) {
      skipped.push({ userId, reason: 'duplicate' });
      continue;
    }
    seenUsers.add(userKey);
    try {
      await withSavepoint(client, async () => {
        const found = await client.query(
          `SELECT u.id, p.full_name AS name
           FROM users u
           LEFT JOIN profiles p ON p.user_id = u.id
           WHERE u.id = $1`,
          [userId],
        );
        if (!found.rowCount) {
          skipped.push({ userId, reason: 'not_found' });
          return;
        }
        await placeExistingUser(found.rows[0].id, found.rows[0].name || null);
      });
    } catch (err) {
      logger.error('admin trip person failed', { tripId, userId, error: err.message });
      skipped.push({ userId, reason: 'failed' });
    }
  }

  const seenEmails = new Set();
  for (const email of people.emails) {
    const normalized = normalizeAuthEmail(email);
    if (!normalized) {
      skipped.push({ email, reason: 'invalid' });
      continue;
    }
    if (seenEmails.has(normalized)) {
      skipped.push({ email, reason: 'duplicate' });
      continue;
    }
    seenEmails.add(normalized);
    try {
      await withSavepoint(client, async () => {
        const existing = await client.query(
          `SELECT u.id, p.full_name AS display_name
           FROM users u
           LEFT JOIN profiles p ON p.user_id = u.id
           WHERE u.email_normalized = $1`,
          [normalized],
        );
        if (existing.rows[0]) {
          await placeExistingUser(existing.rows[0].id, existing.rows[0].display_name || null);
          return;
        }
        const token = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 7 * 24 * 3600000);
        await client.query(
          `INSERT INTO trip_invites (trip_id, invited_by, email, phone, token, expires_at, branch_url)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (token) DO NOTHING`,
          [tripId, hostUserId, email, null, token, expiresAt.toISOString(), shareUrl],
        );
        invited.push({ email, branchUrl: shareUrl });
        pendingEmails.push({ email });
      });
    } catch (err) {
      logger.error('admin trip email invite failed', { tripId, email, error: err.message });
      skipped.push({ email, reason: 'failed' });
    }
  }

  const seenPhones = new Set();
  for (const phone of people.phones) {
    const key = phoneKey(phone);
    if (!key) {
      skipped.push({ phone, reason: 'invalid' });
      continue;
    }
    if (seenPhones.has(key)) {
      skipped.push({ phone, reason: 'duplicate' });
      continue;
    }
    seenPhones.add(key);
    try {
      await withSavepoint(client, async () => {
        const existing = await client.query(
          `SELECT u.id, p.full_name AS display_name
           FROM users u
           LEFT JOIN profiles p ON p.user_id = u.id
           WHERE u.phone_key = $1`,
          [key],
        );
        if (existing.rows[0]) {
          await placeExistingUser(existing.rows[0].id, existing.rows[0].display_name || null);
          return;
        }
        const token = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 7 * 24 * 3600000);
        await client.query(
          `INSERT INTO trip_invites (trip_id, invited_by, email, phone, token, expires_at, branch_url)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (token) DO NOTHING`,
          [tripId, hostUserId, null, phone, token, expiresAt.toISOString(), shareUrl],
        );
        invited.push({ phone, branchUrl: shareUrl });
      });
    } catch (err) {
      logger.error('admin trip phone invite failed', { tripId, phone, error: err.message });
      skipped.push({ phone, reason: 'failed' });
    }
  }
}

function deliverAfterCommit({
  tripId, tripName, inviterName, shareUrl, added, pendingNotifies, pendingEmails, createdActivities,
}) {
  const safeName = oneLine(tripName);
  const safeInviter = oneLine(inviterName);
  const safeUrl = escapeHtml(shareUrl);
  for (const person of added) {
    notifySafely(() => createAndSendNotification(
      person.userId,
      {
        title: `You've been added to "${safeName}"`,
        body: 'Open the trip to see the plan.',
      },
      'TRIP_ADDED',
      { tripId, tripName, screen: 'trip' },
    ), 'TRIP_ADDED');
  }
  for (const note of pendingNotifies) {
    notifySafely(() => createAndSendNotification(
      note.userId,
      {
        title: `${oneLine(note.inviterName)} invited you to "${oneLine(note.tripName)}"`,
        body: 'Open Requests to approve or decline',
      },
      'TRIP_REQUEST',
      { tripId: note.tripId, inviteId: note.inviteId, screen: 'requests' },
    ), 'TRIP_REQUEST');
  }
  for (const item of pendingEmails) {
    sendEmail({
      to: item.email,
      subject: `${safeInviter} invited you to "${safeName}" on ${config.brandName}`,
      html: wrapEmail(`<p>${escapeHtml(safeInviter)} invited you to join "${escapeHtml(safeName)}".</p><p><a href="${safeUrl}">Accept invite</a></p>`),
      text: `${safeInviter} invited you to join "${safeName}". Accept: ${shareUrl}`,
      tags: ['transactional', 'invite'],
    }).catch((err) => logger.error('admin trip invite email failed', { email: item.email, error: err.message }));
  }
  for (const activity of createdActivities) {
    const time = activity.time
      ? `${String(activity.time.hour).padStart(2, '0')}:${String(activity.time.minute).padStart(2, '0')}:00`
      : null;
    scheduleActivityReminders(activity.id, tripId, activity.date, time).catch((err) => {
      logger.error('admin trip activity reminder failed', { activityId: activity.id, error: err.message });
    });
  }
}

async function loadAdminTrip(tripId) {
  const result = await db(
    `SELECT t.*, sl.token AS share_token
     FROM trips t
     LEFT JOIN share_links sl
       ON sl.parent_type = 'trip' AND sl.parent_id = t.id AND sl.created_by = t.created_by
     WHERE t.id = $1 AND t.source = 'admin'`,
    [tripId],
  );
  return result.rows[0] || null;
}

function shareFor(row) {
  if (!row?.share_token) return { shareUrl: null, shareToken: null };
  return { shareToken: row.share_token, shareUrl: buildShareUrl('trip', row.share_token) };
}

async function createAdminTrip(adminUserId, body) {
  const locations = Array.isArray(body.locations) && body.locations.length
    ? body.locations
    : (body.location ? [body.location] : []);
  const name = assertTripFields({ ...body, locations });
  const bannerImageUrl = assertBannerUrl(body.bannerImageUrl || null);
  const { startDate, endDate } = body;
  const activities = Array.isArray(body.activities) ? body.activities : [];
  if (activities.length > 50) throw httpError(422, 'VALIDATION_ERROR', 'A trip can be created with at most 50 activities.');
  const people = normalizePeople(body.people);
  const hostUserId = await resolveHost(adminUserId);
  const inviterName = await hostName(hostUserId);

  const client = await getClient();
  const added = [];
  const requested = [];
  const invited = [];
  const skipped = [];
  const pendingNotifies = [];
  const pendingEmails = [];
  const createdActivities = [];
  let created;
  let share;
  try {
    await client.query('BEGIN');
    created = await tripsService.createTrip(hostUserId, {
      name,
      startDate,
      endDate,
      locations,
      bannerImageUrl,
      friendIds: [],
      emails: [],
    }, { executor: client });

    await client.query(
      `UPDATE trips SET source = 'admin', admin_created_by = $2 WHERE id = $1`,
      [created.id, adminUserId],
    );

    for (const activity of activities) {
      const input = activityInput(activity);
      if (!input.title) throw httpError(422, 'VALIDATION_ERROR', 'Each activity needs a title.');
      if (!ISO.test(input.date)) {
        throw httpError(422, 'VALIDATION_ERROR', `Activity "${input.title}" needs a YYYY-MM-DD date.`);
      }
      if (input.date < startDate || input.date > endDate) {
        throw httpError(
          422,
          'ACTIVITIES_OUTSIDE_DATES',
          `Activity "${input.title}" on ${input.date} is outside the trip dates. Move it or remove it.`,
        );
      }
      const row = await activitiesService.createActivity(created.id, hostUserId, input, { notify: false, executor: client });
      createdActivities.push({ id: row.id, date: input.date, time: input.time });
    }

    share = await getOrCreateShareLink('trip', created.id, hostUserId, client);
    await addPeople(client, {
      tripId: created.id, tripName: name, hostUserId, inviterName, shareUrl: share.url, people,
      added, requested, invited, skipped, pendingNotifies, pendingEmails,
    });
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  deliverAfterCommit({
    tripId: created.id, tripName: name, hostUserId, inviterName, shareUrl: share.url,
    added, pendingNotifies, pendingEmails, createdActivities,
  });

  const shareText = generateInviteShareText({
    inviterName, branchUrl: share.url, type: 'trip', context: name,
  });
  return {
    trip: {
      ...created,
      source: 'admin',
      adminCreatedBy: adminUserId,
      createdBy: hostUserId,
      memberCount: 1 + added.length,
    },
    shareUrl: share.url,
    shareText,
    added,
    requested,
    invited,
    skipped,
  };
}

async function addTripMembers(_adminUserId, tripId, body) {
  const trip = await loadAdminTrip(tripId);
  if (!trip) throw httpError(404, 'NOT_FOUND', 'Admin trip not found.');
  const people = normalizePeople(body.people || body);
  const hostUserId = trip.created_by;
  const inviterName = await hostName(hostUserId);
  const share = shareFor(trip);
  let shareUrl = share.shareUrl;
  if (!shareUrl) {
    const minted = await getOrCreateShareLink('trip', tripId, hostUserId);
    shareUrl = minted.url;
  }

  const client = await getClient();
  const added = [];
  const requested = [];
  const invited = [];
  const skipped = [];
  const pendingNotifies = [];
  const pendingEmails = [];
  try {
    await client.query('BEGIN');
    await addPeople(client, {
      tripId, tripName: trip.name, hostUserId, inviterName, shareUrl, people,
      added, requested, invited, skipped, pendingNotifies, pendingEmails,
    });
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  deliverAfterCommit({
    tripId, tripName: trip.name, hostUserId, inviterName, shareUrl,
    added, pendingNotifies, pendingEmails, createdActivities: [],
  });
  return { added, requested, invited, skipped, shareUrl };
}

async function listAdminTrips() {
  const result = await db(
    `SELECT t.id, t.name, t.start_date, t.end_date, t.created_by, t.admin_created_by,
            t.join_link_paused_at, t.created_at, t.banner_image_url,
            (SELECT COUNT(*)::int FROM trip_members tm WHERE tm.trip_id = t.id) AS member_count,
            (SELECT COUNT(*)::int FROM trip_invites ti WHERE ti.trip_id = t.id AND ti.status = 'accepted') AS joined_via_link,
            sl.token AS share_token
     FROM trips t
     LEFT JOIN share_links sl
       ON sl.parent_type = 'trip' AND sl.parent_id = t.id AND sl.created_by = t.created_by
     WHERE t.source = 'admin'
     ORDER BY t.created_at DESC
     LIMIT 200`,
  );
  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date,
    createdBy: row.created_by,
    adminCreatedBy: row.admin_created_by,
    memberCount: row.member_count,
    joinedViaLink: row.joined_via_link,
    linkPaused: Boolean(row.join_link_paused_at),
    linkPausedAt: row.join_link_paused_at,
    bannerImageUrl: row.banner_image_url,
    createdAt: row.created_at,
    ...shareFor(row),
  }));
}

async function getAdminTrip(tripId) {
  const trip = await loadAdminTrip(tripId);
  if (!trip) throw httpError(404, 'NOT_FOUND', 'Admin trip not found.');
  const [members, invites] = await Promise.all([
    db(
      `SELECT tm.user_id, tm.role, tm.joined_at, p.full_name AS name, u.email
       FROM trip_members tm
       LEFT JOIN profiles p ON p.user_id = tm.user_id
       LEFT JOIN users u ON u.id = tm.user_id
       WHERE tm.trip_id = $1
       ORDER BY tm.joined_at ASC`,
      [tripId],
    ),
    db(
      `SELECT id, email, phone, user_id, status, created_at
       FROM trip_invites
       WHERE trip_id = $1
       ORDER BY created_at DESC
       LIMIT 200`,
      [tripId],
    ),
  ]);
  const share = shareFor(trip);
  return {
    id: trip.id,
    name: trip.name,
    startDate: trip.start_date,
    endDate: trip.end_date,
    locationName: trip.location_name,
    createdBy: trip.created_by,
    adminCreatedBy: trip.admin_created_by,
    bannerImageUrl: trip.banner_image_url,
    linkPaused: Boolean(trip.join_link_paused_at),
    linkPausedAt: trip.join_link_paused_at,
    ...share,
    members: members.rows.map((m) => ({
      userId: m.user_id,
      name: m.name,
      email: m.email,
      role: m.role,
      joinedAt: m.joined_at,
      isHost: m.user_id === trip.created_by,
    })),
    invites: invites.rows.map((row) => ({
      id: row.id,
      email: row.email,
      phone: row.phone,
      userId: row.user_id,
      status: row.status,
      createdAt: row.created_at,
    })),
  };
}

async function setLinkPaused(tripId, paused) {
  const result = await db(
    `UPDATE trips
     SET join_link_paused_at = CASE WHEN $2::boolean THEN NOW() ELSE NULL END
     WHERE id = $1 AND source = 'admin'
     RETURNING id, join_link_paused_at`,
    [tripId, paused],
  );
  if (!result.rowCount) throw httpError(404, 'NOT_FOUND', 'Admin trip not found.');
  return {
    id: result.rows[0].id,
    linkPaused: Boolean(result.rows[0].join_link_paused_at),
    linkPausedAt: result.rows[0].join_link_paused_at,
  };
}

async function searchUsers(q) {
  const term = String(q || '').trim();
  if (term.length < 2) return [];
  const like = `%${term.slice(0, 80).replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
  const result = await db(
    `SELECT u.id, u.email, p.full_name AS name
     FROM users u
     LEFT JOIN profiles p ON p.user_id = u.id
     WHERE p.full_name ILIKE $1 ESCAPE '\\' OR u.email ILIKE $1 ESCAPE '\\'
     ORDER BY p.full_name NULLS LAST
     LIMIT 20`,
    [like],
  );
  return result.rows.map((row) => ({ id: row.id, email: row.email, name: row.name }));
}

module.exports = {
  createAdminTrip,
  addTripMembers,
  listAdminTrips,
  getAdminTrip,
  setLinkPaused,
  searchUsers,
};
