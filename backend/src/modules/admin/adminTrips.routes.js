const express = require('express');
const crypto = require('crypto');
const config = require('../../config');
const { requireFullAdminRole } = require('./admin.middleware');
const { adminTripDocUpload, dealImageUpload, handleMulterError } = require('../../middleware/upload.middleware');
const { uploadToS3, sanitiseFilename } = require('../../utils/s3.util');
const { parseAdminTripDocument } = require('./adminTrips.parse');
const adminTrips = require('./adminTrips.service');

const router = express.Router();

function requireAdminTrips(req, res, next) {
  if (!config.featureFlags.adminTrips) {
    return res.status(404).json({
      error: 'NotFound',
      message: 'The requested resource was not found',
      statusCode: 404,
    });
  }
  return requireFullAdminRole(req, res, next);
}

router.use(requireAdminTrips);

function bannerMime(buffer) {
  if (!buffer) return null;
  if (buffer.length >= 3 && buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) return 'image/jpeg';
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function handleDocUpload(req, res, next) {
  adminTripDocUpload.single('file')(req, res, (err) => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'FILE_TOO_LARGE',
        message: 'This file is larger than 10 MB. Upload a smaller PDF, Word or text file, or fill the form by hand.',
        statusCode: 400,
      });
    }
    return handleMulterError(err, req, res, next);
  });
}

router.post('/trips/parse-document', handleDocUpload, async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'INVALID_FILE_TYPE',
      message: 'Choose a PDF, Word (.docx) or text (.txt) file.',
      statusCode: 400,
    });
  }
  try {
    const draft = await parseAdminTripDocument({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      adminId: req.user.id,
    });
    res.json(draft);
  } catch (err) {
    next(err);
  }
});

router.post('/trips/upload-banner',
  dealImageUpload.single('image'),
  handleMulterError,
  async (req, res, next) => {
    if (!req.file) return res.status(400).json({ error: 'INVALID_FILE_TYPE', message: 'Choose a JPEG, PNG or WebP image.', statusCode: 400 });
    const mime = bannerMime(req.file.buffer);
    if (!mime) {
      return res.status(400).json({
        error: 'INVALID_FILE_TYPE',
        message: 'This file is not a JPEG, PNG or WebP image.',
        statusCode: 400,
      });
    }
    try {
      const safeName = sanitiseFilename(req.file.originalname || 'banner.jpg');
      const key = `trip-banners/${crypto.randomUUID()}-${safeName}`;
      await uploadToS3(req.file.buffer, key, mime);
      const url = config.s3.cloudfrontDomain
        ? `https://${config.s3.cloudfrontDomain}/${key}`
        : `https://${config.s3.bucket}.s3.${config.aws.region}.amazonaws.com/${key}`;
      res.json({ url });
    } catch (err) {
      next(err);
    }
  },
);

router.get('/users/search', async (req, res, next) => {
  try {
    const users = await adminTrips.searchUsers(req.query.q);
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.get('/trips', async (_req, res, next) => {
  try {
    const trips = await adminTrips.listAdminTrips();
    res.json({ trips });
  } catch (err) {
    next(err);
  }
});

router.post('/trips', async (req, res, next) => {
  try {
    const result = await adminTrips.createAdminTrip(req.user.id, req.body || {});
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/trips/:id', async (req, res, next) => {
  try {
    const trip = await adminTrips.getAdminTrip(req.params.id);
    res.json({ trip });
  } catch (err) {
    next(err);
  }
});

router.post('/trips/:id/members', async (req, res, next) => {
  try {
    const result = await adminTrips.addTripMembers(req.user.id, req.params.id, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/trips/:id/link/pause', async (req, res, next) => {
  try {
    const result = await adminTrips.setLinkPaused(req.params.id, true);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/trips/:id/link/resume', async (req, res, next) => {
  try {
    const result = await adminTrips.setLinkPaused(req.params.id, false);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
