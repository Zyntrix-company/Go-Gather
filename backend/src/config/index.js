const dotenv = require('dotenv');
const path = require('path');

// Load .env from project root. Never under Jest: backend/.env can hold
// production credentials, and tests must only see __tests__/setup.js values.
if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

module.exports = {
  // ─── Server ──────────────────────────────────
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Background crons: on in production unless CRON_ENABLED=false; off in dev unless CRON_ENABLED=true
  cronEnabled:
    process.env.CRON_ENABLED === 'true'
    || (process.env.NODE_ENV === 'production' && process.env.CRON_ENABLED !== 'false'),

  // ─── JWT ─────────────────────────────────────
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: '15m',
    refreshExpiresIn: '30d',
    resetExpiresIn: '15m',
  },

  // ─── AWS General ─────────────────────────────
  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },

  // ─── AWS RDS (PostgreSQL) ────────────────────
  db: {
    host: process.env.AWS_RDS_HOST,
    port: parseInt(process.env.AWS_RDS_PORT, 10) || 5432,
    database: process.env.AWS_RDS_DB,
    user: process.env.AWS_RDS_USER,
    password: process.env.AWS_RDS_PASSWORD,
  },

  // ─── AWS S3 + CloudFront ─────────────────────
  s3: {
    bucket: process.env.AWS_S3_BUCKET,
    cloudfrontDomain: process.env.AWS_CLOUDFRONT_DOMAIN,
  },

  // ─── AWS SES ─────────────────────────────────
  ses: {
    fromEmail: process.env.AWS_SES_FROM_EMAIL,
    supportEmail: process.env.SUPPORT_EMAIL,
    accessKeyId: process.env.AWS_SES_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY,
  },

  // ─── AWS SNS ─────────────────────────────────
  sns: {
    platformAppArnIos: process.env.AWS_SNS_PLATFORM_APP_ARN_IOS,
    platformAppArnAndroid: process.env.AWS_SNS_PLATFORM_APP_ARN_ANDROID,
  },

  // ─── Brevo (transactional email) ─────────────
  brevo: {
    apiKey: process.env.BREVO_API_KEY,
    fromEmail: process.env.BREVO_FROM_EMAIL,
    fromName: process.env.BREVO_FROM_NAME || 'Gatherrgo',
  },

  // ─── Google OAuth ────────────────────────────
  google: {
    clientId:         process.env.GOOGLE_CLIENT_ID,
    clientSecret:     process.env.GOOGLE_CLIENT_SECRET,
    redirectUri:      process.env.GOOGLE_REDIRECT_URI,
    driveRedirectUri: process.env.GOOGLE_DRIVE_REDIRECT_URI,
    // Places API (Legacy) key from the gatherrgo GCP project — server-side only
    placesApiKey:     process.env.GOOGLE_PLACES_API_KEY,
  },

  // ─── Sign in with Apple (iOS) ────────────────
  // keyId/privateKey: a .p8 key with "Sign in with Apple" enabled. Only needed to
  // revoke the Apple grant on account deletion; sign-in itself works without it.
  apple: {
    bundleId:   process.env.APPLE_BUNDLE_ID || 'com.gathergo.app',
    teamId:     process.env.APPLE_TEAM_ID,
    keyId:      process.env.APPLE_KEY_ID,
    // APPLE_PRIVATE_KEY_B64 (set by the CI deploy) or APPLE_PRIVATE_KEY with \n escapes (local)
    privateKey: process.env.APPLE_PRIVATE_KEY_B64
      ? Buffer.from(process.env.APPLE_PRIVATE_KEY_B64, 'base64').toString('utf8')
      : process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  // ─── Microsoft / Outlook OAuth ───────────────
  microsoft: {
    clientId:     process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    redirectUri:  process.env.MICROSOFT_REDIRECT_URI,
    tenantId:     process.env.MICROSOFT_TENANT_ID || 'common',
  },

  // ─── Token Encryption (AES-256-GCM) ──────────
  tokenEncryptionKey: process.env.TOKEN_ENCRYPTION_KEY,

  // ─── Brand ───────────────────────────────────
  // Canonical user-facing spelling. Two r's: Gathe-rr-Go. The bundle id
  // (com.gathergo.app) keeps one r and is an identifier, not brand text.
  brandName: 'GatherrGo',

  // ─── App URLs ────────────────────────────────
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3001',
  websiteUrl: process.env.WEBSITE_URL || 'https://www.gatherrgo.com',
  passwordResetUrl: process.env.PASSWORD_RESET_URL || 'http://localhost:3001/reset-password',
  appDeepLinkBaseUrl: process.env.APP_DEEP_LINK_BASE_URL || 'https://gatherrgo.com',

  // ─── Firebase / FCM v1 ───────────────────────
  // GOOGLE_APPLICATION_CREDENTIALS = path to Firebase service account JSON
  // FIREBASE_PROJECT_ID = Firebase project id (default: gatherrgo)
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || 'gatherrgo',
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  },

  // ─── Google Gemini ────────────────────────────
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    // Google retires model ids without warning; keep this overridable from .env
    // so a rename is a config change, not a redeploy.
    model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
  },

  // ─── Swee scope guard ─────────────────────────
  // off = disabled · shadow = classify + log only · enforce = block out-of-scope turns
  sweeScopeGuard: {
    mode: ['off', 'shadow', 'enforce'].includes(process.env.SWEE_SCOPE_GUARD)
      ? process.env.SWEE_SCOPE_GUARD
      : 'shadow',
    // Hard cap for the classifier call itself.
    timeoutMs: parseInt(process.env.SWEE_SCOPE_GUARD_TIMEOUT_MS, 10) || 10000,
    // How long to keep waiting for the classifier after Swee's main reply is ready.
    graceMs: parseInt(process.env.SWEE_SCOPE_GUARD_GRACE_MS, 10) || 1500,
  },

  // ─── Feature flags (on | off, default off; switching off is the rollback) ─
  featureFlags: {
    // Phase 1: reminders + "today" in the trip's/event's own time zone
    tripTimezones: process.env.TRIP_TIMEZONES === 'on',
    // Phase 2: Swee planning journey (Planner v2) — declared, not used yet
    sweePlannerV2: process.env.SWEE_PLANNER_V2 === 'on',
    // Phase 3: profile travel details in Swee — declared, not used yet
    profileTravelPrefs: process.env.PROFILE_TRAVEL_PREFS === 'on',
    // New trips get a live-searched Unsplash photo of their primary location (cached in destination_photos)
    destinationPhotoSearch: process.env.DESTINATION_PHOTO_SEARCH === 'on',
    // With the search on: also report every later use of a cached photo to Unsplash's download-tracking
    // endpoint (1 API call per trip). Off = only the first use is reported. Needs the production rate limit.
    destinationPhotoTrackUses: process.env.DESTINATION_PHOTO_TRACK_USES === 'on',
    // Date changes keep the itinerary in step (preview, shift/keep, undo, Swee reminder).
    // Off = updateTrip behaves exactly as before: dates save, activities are not touched.
    tripDateItinerarySync: process.env.TRIP_DATE_ITINERARY_SYNC === 'on',
    // Admin panel can create a trip, read a document into a draft, and share one join link.
    // Off = those /admin/trips routes respond 404 and invites behave exactly as before.
    adminTrips: process.env.ADMIN_TRIPS === 'on',
    // Job (every 6 hours) that gives trips with no banner a photo (fill-empty-only), which also becomes their gallery album cover.
    tripBannerSweep: process.env.TRIP_BANNER_SWEEP === 'on',
  },

  // How long a trip date change can be undone (minutes). Used only when TRIP_DATE_ITINERARY_SYNC=on.
  tripDateUndoMinutes: (() => {
    const n = parseInt(process.env.TRIP_DATE_UNDO_MINUTES, 10);
    return Number.isFinite(n) && n > 0 ? n : 10;
  })(),

  // Host of every admin-created trip. Empty = the logged-in admin is the host.
  adminTripHostUserId: (process.env.ADMIN_TRIP_HOST_USER_ID || '').trim(),

  // Document parses per admin per hour. The Gemini key is free tier and shared with Swee.
  adminParsePerHour: (() => {
    const n = parseInt(process.env.ADMIN_PARSE_PER_HOUR, 10);
    return Number.isFinite(n) && n > 0 ? n : 10;
  })(),

  // ─── Unsplash (DESTINATION_PHOTO_SEARCH) — server-side only, never sent to clients ─
  unsplash: {
    accessKey: process.env.UNSPLASH_ACCESS_KEY || '',
    // Hard cap per Unsplash call; trip creation never waits longer than this.
    timeoutMs: parseInt(process.env.UNSPLASH_TIMEOUT_MS, 10) || 2000,
  },

  // Local time ("HH:MM") of trip/event day reminders in the trip's/event's time zone.
  // Used when TRIP_TIMEZONES=on; when off, REMINDER_HOUR_UTC/REMINDER_MIN_UTC still apply.
  reminderLocalTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(process.env.REMINDER_LOCAL_TIME || '')
    ? process.env.REMINDER_LOCAL_TIME
    : '09:00',

  // ─── Invite & App Store Links ─────────────────
  invite: {
    baseUrl:          process.env.APP_INVITE_BASE_URL || 'https://gatherrgo.com/invite',
    appIsLive:        process.env.APP_IS_LIVE === 'true',
    androidApkUrl:    process.env.ANDROID_APK_URL,
    iosTfUrl:         process.env.IOS_TESTFLIGHT_URL,
    androidStoreUrl:  process.env.ANDROID_STORE_URL,
    iosStoreUrl:      process.env.IOS_STORE_URL,
    ogImageUrl:       process.env.OG_INVITE_IMAGE_URL,
  },

  // ─── Upload limits (see config/uploadLimits.js) ─
  uploadLimits: require('./uploadLimits'),

  // ─── Rate Limits ─────────────────────────────
  rateLimits: {
    friendInvitePerHour: parseInt(process.env.FRIEND_INVITE_RATE_LIMIT_PER_HOUR, 10) || 10,
    friendRequestPerDay: parseInt(process.env.FRIEND_REQUEST_RATE_LIMIT_PER_DAY, 10) || 20,
    sweeChatPerHour: parseInt(process.env.SWEE_CHAT_RATE_LIMIT_PER_HOUR, 10) || 30,
    sweeChatPerDay: parseInt(process.env.SWEE_CHAT_RATE_LIMIT_PER_DAY, 10) || 200,
    placesAutocompletePerMinute: parseInt(process.env.PLACES_AUTOCOMPLETE_RATE_LIMIT_PER_MINUTE, 10) || 60,

    // Auth abuse limits (SEC-07). Per-IP caps stay generous because mobile
    // carriers put many users behind one CGNAT address; the per-email caps
    // and the per-code attempt counter are the real brute-force defence.
    authLoginFailuresPerIp:    parseInt(process.env.AUTH_LOGIN_LIMIT_PER_IP, 10) || 30,     // / 15 min, failures only
    authLoginFailuresPerEmail: parseInt(process.env.AUTH_LOGIN_LIMIT_PER_EMAIL, 10) || 10,  // / 15 min, failures only
    authSignupPerIp:           parseInt(process.env.AUTH_SIGNUP_LIMIT_PER_IP, 10) || 20,    // / hour
    authOtpSendPerIp:          parseInt(process.env.AUTH_OTP_SEND_LIMIT_PER_IP, 10) || 20,  // / hour
    authOtpSendPerEmail:       parseInt(process.env.AUTH_OTP_SEND_LIMIT_PER_EMAIL, 10) || 5, // / hour
    authOtpVerifyPerIp:        parseInt(process.env.AUTH_OTP_VERIFY_LIMIT_PER_IP, 10) || 30,    // / 15 min, failures only
    authOtpVerifyPerEmail:     parseInt(process.env.AUTH_OTP_VERIFY_LIMIT_PER_EMAIL, 10) || 10, // / 15 min, failures only
    authSocialPerIp:           parseInt(process.env.AUTH_SOCIAL_LIMIT_PER_IP, 10) || 100,   // / 15 min
    contactPerIp:              parseInt(process.env.CONTACT_LIMIT_PER_IP, 10) || 5,         // / hour
    userSearchPerMinute:       parseInt(process.env.USER_SEARCH_LIMIT_PER_MINUTE, 10) || 60, // per signed-in user
  },

  // Hops of reverse proxy in front of the API (nginx = 1). Never `true`:
  // that trusts any client-supplied X-Forwarded-For and defeats IP limits.
  trustProxy: parseInt(process.env.TRUST_PROXY_HOPS, 10) || 1,

  // ─── Universal Links ─────────────────────────
  universalLinks: {
    appBundleId:      process.env.APP_BUNDLE_ID      || 'com.gathergo.app',
    appTeamId:        process.env.APP_TEAM_ID        || 'XXXXXXXXXX',
    androidSha256:    process.env.ANDROID_SHA256_CERT,
  },
};
