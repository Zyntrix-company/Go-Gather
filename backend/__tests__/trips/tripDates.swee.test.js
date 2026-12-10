/**
 * Swee update_trip does not send itineraryMode, so a date change is recorded as pending.
 * With the flag off the call stays exactly as before.
 */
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

jest.mock('../../src/modules/shared/notes/notes.service', () => ({
  createNote: jest.fn().mockResolvedValue({ id: 'note-id' }),
}));

jest.mock('../../src/modules/trips/trips.service', () => ({
  updateTrip: jest.fn().mockResolvedValue({}),
}));

jest.mock('../../src/modules/events/events.service', () => ({
  createEvent: jest.fn(),
  updateEvent: jest.fn().mockResolvedValue({}),
}));

const config = require('../../src/config');
const db = require('../../src/config/database');
const tripsService = require('../../src/modules/trips/trips.service');
const { executeAction } = require('../../src/modules/ai/ai.service');

const USER = '123e4567-e89b-12d3-a456-426614174000';
const TRIP = 'aaaa0001-0000-4000-8000-000000000001';

describe('Swee update_trip date changes', () => {
  const original = { ...config.featureFlags };
  beforeEach(() => {
    jest.clearAllMocks();
    db.query.mockReset();
    db.query.mockResolvedValue({ rows: [{ id: TRIP, name: 'Goa', start_date: '2027-01-10', end_date: '2027-01-14', location_name: 'Goa', role: 'admin' }], rowCount: 1 });
    Object.assign(config.featureFlags, original);
  });
  afterEach(() => { Object.assign(config.featureFlags, original); });

  it('flag on: dates are saved with the actor and without an itinerary mode', async () => {
    config.featureFlags.tripDateItinerarySync = true;
    config.featureFlags.tripTimezones = false;
    await executeAction(USER, {
      intent: 'update_trip',
      readyToCreate: true,
      tripId: TRIP,
      draft: { startDate: '2027-01-15', endDate: '2027-01-19' },
    });
    expect(tripsService.updateTrip).toHaveBeenCalledWith(
      TRIP,
      { startDate: '2027-01-15', endDate: '2027-01-19' },
      { actorId: USER },
    );
    expect(tripsService.updateTrip.mock.calls[0][1].itineraryMode).toBeUndefined();
  });

  it('flag off: the call has no third argument', async () => {
    config.featureFlags.tripDateItinerarySync = false;
    config.featureFlags.tripTimezones = false;
    await executeAction(USER, {
      intent: 'update_trip',
      readyToCreate: true,
      tripId: TRIP,
      draft: { startDate: '2027-01-15', endDate: '2027-01-19' },
    });
    expect(tripsService.updateTrip.mock.calls[0]).toEqual([
      TRIP,
      { startDate: '2027-01-15', endDate: '2027-01-19' },
    ]);
  });
});
