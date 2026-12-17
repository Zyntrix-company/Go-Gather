require('../setup');

const FLAGS = {
  TRIP_TIMEZONES: 'tripTimezones',
  SWEE_PLANNER_V2: 'sweePlannerV2',
  PROFILE_TRAVEL_PREFS: 'profileTravelPrefs',
  DESTINATION_PHOTO_SEARCH: 'destinationPhotoSearch',
  DESTINATION_PHOTO_TRACK_USES: 'destinationPhotoTrackUses',
  TRIP_DATE_ITINERARY_SYNC: 'tripDateItinerarySync',
  ADMIN_TRIPS: 'adminTrips',
  TRIP_BANNER_SWEEP: 'tripBannerSweep',
};

const loadConfig = () => {
  let config;
  jest.isolateModules(() => { config = require('../../src/config'); });
  return config;
};

describe('feature flags', () => {
  const saved = {};
  beforeEach(() => {
    for (const env of Object.keys(FLAGS)) { saved[env] = process.env[env]; delete process.env[env]; }
  });
  afterEach(() => {
    for (const env of Object.keys(FLAGS)) {
      if (saved[env] === undefined) delete process.env[env]; else process.env[env] = saved[env];
    }
  });

  it('every flag defaults off when unset', () => {
    const { featureFlags } = loadConfig();
    for (const key of Object.values(FLAGS)) expect(featureFlags[key]).toBe(false);
  });

  it('ADMIN_PARSE_PER_HOUR defaults to 10 and ADMIN_TRIP_HOST_USER_ID defaults to empty', () => {
    const savedLimit = process.env.ADMIN_PARSE_PER_HOUR;
    const savedHost = process.env.ADMIN_TRIP_HOST_USER_ID;
    delete process.env.ADMIN_PARSE_PER_HOUR;
    delete process.env.ADMIN_TRIP_HOST_USER_ID;
    expect(loadConfig().adminParsePerHour).toBe(10);
    expect(loadConfig().adminTripHostUserId).toBe('');
    process.env.ADMIN_PARSE_PER_HOUR = '4';
    process.env.ADMIN_TRIP_HOST_USER_ID = '  host-1  ';
    expect(loadConfig().adminParsePerHour).toBe(4);
    expect(loadConfig().adminTripHostUserId).toBe('host-1');
    process.env.ADMIN_PARSE_PER_HOUR = '0';
    expect(loadConfig().adminParsePerHour).toBe(10);
    if (savedLimit === undefined) delete process.env.ADMIN_PARSE_PER_HOUR;
    else process.env.ADMIN_PARSE_PER_HOUR = savedLimit;
    if (savedHost === undefined) delete process.env.ADMIN_TRIP_HOST_USER_ID;
    else process.env.ADMIN_TRIP_HOST_USER_ID = savedHost;
  });

  it('TRIP_DATE_UNDO_MINUTES defaults to 10 and reads a positive integer', () => {
    const saved = process.env.TRIP_DATE_UNDO_MINUTES;
    delete process.env.TRIP_DATE_UNDO_MINUTES;
    expect(loadConfig().tripDateUndoMinutes).toBe(10);
    process.env.TRIP_DATE_UNDO_MINUTES = '15';
    expect(loadConfig().tripDateUndoMinutes).toBe(15);
    process.env.TRIP_DATE_UNDO_MINUTES = '0';
    expect(loadConfig().tripDateUndoMinutes).toBe(10);
    if (saved === undefined) delete process.env.TRIP_DATE_UNDO_MINUTES;
    else process.env.TRIP_DATE_UNDO_MINUTES = saved;
  });

  it.each(Object.entries(FLAGS))('%s=on turns %s on; anything else keeps it off', (env, key) => {
    process.env[env] = 'on';
    expect(loadConfig().featureFlags[key]).toBe(true);
    for (const v of ['off', 'true', '1', 'ON', '']) {
      process.env[env] = v;
      expect(loadConfig().featureFlags[key]).toBe(false);
    }
  });
});
