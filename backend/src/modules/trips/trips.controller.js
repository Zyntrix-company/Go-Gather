const tripsService = require('./trips.service');
const sharedPhotosService = require('../shared/photos/photos.service');
const sharedDocsService = require('../shared/docs/docs.service');
const logger = require('../../utils/logger');

// ── POST /trips ───────────────────────────────────────────────
const createTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.createTrip(req.user.id, req.body);

    // Upload any photos/videos attached at creation time → photos table
    const uploadedPhotos = [];
    const photoFiles = req.files?.photos;
    if (photoFiles?.length > 0) {
      logger.info('Uploading photos during trip creation', { tripId: trip.id, count: photoFiles.length });
      try {
        const photos = await sharedPhotosService.uploadPhotos(
          { parentType: 'trip', parentId: trip.id },
          req.user.id,
          photoFiles,
        );
        uploadedPhotos.push(...photos);
      } catch (err) {
        logger.error('Failed to upload photos during trip creation', {
          tripId: trip.id, error: err.message,
        });
      }
    } else if (!req.files) {
      // Request was sent as application/json — files can only be uploaded via multipart/form-data
      logger.warn('Trip created without files: request was not multipart/form-data', { tripId: trip.id });
    }

    // Upload any documents attached at creation time → docs table
    const uploadedDocs = [];
    const docFiles = req.files?.docs;
    if (docFiles?.length > 0) {
      logger.info('Uploading docs during trip creation', { tripId: trip.id, count: docFiles.length });
      for (const file of docFiles) {
        try {
          const doc = await sharedDocsService.uploadDoc(
            { parentType: 'trip', parentId: trip.id },
            req.user.id,
            file,
          );
          uploadedDocs.push(doc);
        } catch (err) {
          logger.warn('Failed to upload doc during trip creation', {
            tripId: trip.id, file: file.originalname, error: err.message,
          });
        }
      }
    }

    res.status(201).json({ trip, uploadedPhotos, uploadedDocs });
  } catch (error) {
    logger.error('POST /trips', { userId: req.user.id, error: error.message });
    next(error);
  }
};

// ── GET /trips ────────────────────────────────────────────────
const getTrips = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const result = await tripsService.getTrips(req.user.id, {
      status, page: parseInt(page), limit: parseInt(limit),
    });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// ── GET /trips/:id ────────────────────────────────────────────
const getTripById = async (req, res, next) => {
  try {
    const data = await tripsService.getTripById(req.params.id, req.user.id);
    if (!data) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Trip not found', statusCode: 404 });
    }
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

// ── PUT /trips/:id ────────────────────────────────────────────
const updateTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.updateTrip(req.params.id, req.body, { actorId: req.user.id });
    const dateChange = trip && trip.dateChange;
    if (dateChange) delete trip.dateChange;
    res.status(200).json(dateChange ? { trip, dateChange } : { trip });
  } catch (error) {
    next(error);
  }
};

const previewDates = async (req, res, next) => {
  try {
    const tripDates = require('./tripDates.service');
    const preview = await tripDates.previewDateChange(req.params.id, req.body);
    res.status(200).json(preview);
  } catch (error) {
    next(error);
  }
};

const applyDateChange = async (req, res, next) => {
  try {
    const tripDates = require('./tripDates.service');
    const result = await tripDates.applyPendingDateChange(req.params.id, req.params.cid, req.body.mode);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const undoDateChange = async (req, res, next) => {
  try {
    const tripDates = require('./tripDates.service');
    const result = await tripDates.undoDateChange(req.params.id, req.params.cid);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const dismissDateChange = async (req, res, next) => {
  try {
    const tripDates = require('./tripDates.service');
    const result = await tripDates.dismissDateChange(req.params.id, req.params.cid, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// ── DELETE /trips/:id ─────────────────────────────────────────
const deleteTrip = async (req, res, next) => {
  try {
    await tripsService.deleteTrip(req.params.id, req.user.id);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

// ── POST /trips/:id/confirm ───────────────────────────────────
const confirmTrip = async (req, res, next) => {
  try {
    const result = await tripsService.confirmTrip(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.error, message: error.message, statusCode: error.statusCode });
    }
    next(error);
  }
};

// ── POST /trips/:id/archive ───────────────────────────────────
const archiveTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.archiveTrip(req.params.id);
    res.status(200).json({ trip });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.error, message: error.message, statusCode: error.statusCode });
    }
    next(error);
  }
};

// ── POST /trips/:id/unarchive ─────────────────────────────────
const unarchiveTrip = async (req, res, next) => {
  try {
    const trip = await tripsService.unarchiveTrip(req.params.id);
    res.status(200).json({ trip });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.error, message: error.message, statusCode: error.statusCode });
    }
    next(error);
  }
};

// ── POST /trips/:id/invite ────────────────────────────────────
const inviteMembers = async (req, res, next) => {
  try {
    const result = await tripsService.inviteToTrip(req.params.id, req.user.id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// ── GET /trips/invite/:token ──────────────────────────────────
const getInvite = async (req, res, next) => {
  try {
    const invite = await tripsService.getInviteByToken(req.params.token);
    if (!invite) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Invite not found', statusCode: 404 });
    }
    if (new Date(invite.expires_at) < new Date()) {
      return res.status(410).json({ error: 'TOKEN_EXPIRED', message: 'Invite token has expired', statusCode: 410 });
    }
    if (invite.accepted_at) {
      return res.status(409).json({ error: 'CONFLICT', message: 'Invite already accepted', statusCode: 409 });
    }
    res.status(200).json({
      tripId: invite.trip_id,
      tripName: invite.trip_name,
      inviterName: invite.inviter_name,
      expiresAt: invite.expires_at,
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /trips/invite/:token/accept ─────────────────────────
const acceptInvite = async (req, res, next) => {
  try {
    const result = await tripsService.acceptInvite(req.params.token, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.error, message: error.message, statusCode: error.statusCode });
    }
    next(error);
  }
};

// ── GET /trips/:id/reminders ──────────────────────────────────
const getTripReminders = async (req, res, next) => {
  try {
    const { query: db } = require('../../config/database');
    const result = await db(
      `SELECT id, reminder_type, scheduled_at, sent_at, created_at
       FROM trip_reminders
       WHERE trip_id = $1 AND sent_at IS NULL
       ORDER BY scheduled_at ASC`,
      [req.params.id],
    );
    res.status(200).json({ reminders: result.rows });
  } catch (error) {
    logger.error('GET /trips/:id/reminders', { tripId: req.params.id, error: error.message });
    next(error);
  }
};

// ── POST /trips/:id/mute ──────────────────────────────────────
const muteTrip = async (req, res, next) => {
  try {
    const { query: db } = require('../../config/database');
    await db(
      `INSERT INTO trip_notification_mutes (user_id, trip_id)
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [req.user.id, req.params.id],
    );
    res.status(200).json({ muted: true });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /trips/:id/mute ────────────────────────────────────
const unmuteTrip = async (req, res, next) => {
  try {
    const { query: db } = require('../../config/database');
    await db(
      'DELETE FROM trip_notification_mutes WHERE user_id = $1 AND trip_id = $2',
      [req.user.id, req.params.id],
    );
    res.status(200).json({ muted: false });
  } catch (error) {
    next(error);
  }
};

// ── GET /trips/:id/mute ───────────────────────────────────────
const getTripMuteStatus = async (req, res, next) => {
  try {
    const { query: db } = require('../../config/database');
    const result = await db(
      'SELECT 1 FROM trip_notification_mutes WHERE user_id = $1 AND trip_id = $2',
      [req.user.id, req.params.id],
    );
    res.status(200).json({ muted: result.rowCount > 0 });
  } catch (error) {
    next(error);
  }
};

const markSectionViewed = async (req, res, next) => {
  try {
    await tripsService.markSectionViewed(req.params.id, req.user.id, req.params.section);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  previewDates,
  applyDateChange,
  undoDateChange,
  dismissDateChange,
  deleteTrip,
  archiveTrip,
  unarchiveTrip,
  confirmTrip,
  inviteMembers,
  getInvite,
  acceptInvite,
  getTripReminders,
  muteTrip,
  unmuteTrip,
  getTripMuteStatus,
  markSectionViewed,
};
