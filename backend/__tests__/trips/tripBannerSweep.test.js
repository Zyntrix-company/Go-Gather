/**
 * Trip banner sweep (TRIP_BANNER_SWEEP): fills trips that have no photo, never touches ones that do.
 * Database and banner resolver are mocked — nothing here touches the network.
 */
require('../setup');

jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));
jest.mock('../../src/utils/banner.util', () => ({ resolveBannerUrl: jest.fn() }));
jest.mock('../../src/utils/destinationPhoto.util', () => ({ getDestinationPhoto: jest.fn(), isCoolingDown: jest.fn() }));

const db = require('../../src/config/database');
const { resolveBannerUrl } = require('../../src/utils/banner.util');
const { getDestinationPhoto, isCoolingDown } = require('../../src/utils/destinationPhoto.util');
const config = require('../../src/config');
const { sweepTripBanners, resetForTests } = require('../../src/utils/tripBanner.cron');

describe('sweepTripBanners', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    resetForTests();
    config.featureFlags.destinationPhotoSearch = false;
  });
  afterAll(() => { config.featureFlags.destinationPhotoSearch = false; });

  it('selects only live trips with no banner and no cover photo', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });
    const res = await sweepTripBanners({ pauseMs: 0 });
    const sql = db.query.mock.calls[0][0];
    expect(sql).toContain('archived_at IS NULL');
    expect(sql).toContain('banner_image_url IS NULL');
    expect(sql).toContain('cover_photo_url IS NULL');
    expect(res).toEqual({ found: 0, filled: 0 });
  });

  it('fills each empty trip with the resolved photo, guarded against a banner set meanwhile', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [
        { id: 't1', name: 'Goa weekend', location_name: 'Goa, India' },
        { id: 't2', name: 'Paris', location_name: 'Paris, France' },
      ] })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 0 }); // t2 got a banner from the user in the meantime
    resolveBannerUrl.mockResolvedValue('https://images.unsplash.com/p');

    const res = await sweepTripBanners({ pauseMs: 0 });

    expect(resolveBannerUrl).toHaveBeenCalledWith('Goa, India Goa weekend');
    const update = db.query.mock.calls[1];
    expect(update[0]).toContain('UPDATE trips SET banner_image_url');
    expect(update[0]).toContain('banner_image_url IS NULL'); // re-checked inside the UPDATE
    expect(update[1]).toEqual(['t1', 'https://images.unsplash.com/p']);
    expect(res).toEqual({ found: 2, filled: 1 });
  });

  it('keeps going when one trip fails, and never throws', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 't1', name: 'A', location_name: null }, { id: 't2', name: 'B', location_name: null }] })
      .mockResolvedValueOnce({ rowCount: 1 });
    resolveBannerUrl.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('https://x/y.jpg');
    await expect(sweepTripBanners({ pauseMs: 0 })).resolves.toEqual({ found: 2, filled: 1 });
  });

  it('returns zeros when the query itself fails', async () => {
    db.query.mockRejectedValueOnce(new Error('db down'));
    await expect(sweepTripBanners({ pauseMs: 0 })).resolves.toEqual({ found: 0, filled: 0 });
  });

  describe('with destination photo search on', () => {
    const TRIP = { id: 't1', name: 'Goa weekend', location_name: 'Goa, India' };
    beforeEach(() => { config.featureFlags.destinationPhotoSearch = true; });

    it('fills the trip with the destination photo', async () => {
      db.query.mockResolvedValueOnce({ rows: [TRIP] }).mockResolvedValueOnce({ rowCount: 1 });
      getDestinationPhoto.mockResolvedValue('https://images.unsplash.com/goa');
      isCoolingDown.mockReturnValue(false);

      await expect(sweepTripBanners({ pauseMs: 0 })).resolves.toEqual({ found: 1, filled: 1 });
      expect(getDestinationPhoto).toHaveBeenCalledWith({ locationName: 'Goa, India', tripName: 'Goa weekend' });
      expect(resolveBannerUrl).not.toHaveBeenCalled();
      expect(db.query.mock.calls[1][1]).toEqual(['t1', 'https://images.unsplash.com/goa']);
    });

    it('leaves the trip empty during an Unsplash outage instead of stamping a generic photo', async () => {
      db.query.mockResolvedValueOnce({ rows: [TRIP] });
      getDestinationPhoto.mockResolvedValue(null);
      isCoolingDown.mockReturnValueOnce(false).mockReturnValue(true); // goes down during the lookup

      await expect(sweepTripBanners({ pauseMs: 0 })).resolves.toEqual({ found: 1, filled: 0 });
      expect(resolveBannerUrl).not.toHaveBeenCalled();
      expect(db.query).toHaveBeenCalledTimes(1); // no UPDATE
    });

    it('stops the run early when Unsplash is already cooling down', async () => {
      db.query.mockResolvedValueOnce({ rows: [TRIP, { ...TRIP, id: 't2' }] });
      isCoolingDown.mockReturnValue(true);

      await expect(sweepTripBanners({ pauseMs: 0 })).resolves.toEqual({ found: 2, filled: 0 });
      expect(getDestinationPhoto).not.toHaveBeenCalled();
    });

    it('retries a place with no photo twice, then settles for the keyword/generic photo', async () => {
      getDestinationPhoto.mockResolvedValue(null);
      isCoolingDown.mockReturnValue(false);
      resolveBannerUrl.mockResolvedValue('https://images.example.com/theme.jpg');

      db.query.mockResolvedValue({ rows: [TRIP], rowCount: 1 });
      const r1 = await sweepTripBanners({ pauseMs: 0 });
      const r2 = await sweepTripBanners({ pauseMs: 0 });
      expect(r1.filled + r2.filled).toBe(0);
      expect(resolveBannerUrl).not.toHaveBeenCalled();

      const r3 = await sweepTripBanners({ pauseMs: 0 });
      expect(r3.filled).toBe(1);
      expect(resolveBannerUrl).toHaveBeenCalledWith('Goa, India Goa weekend');
    });

    it('does not count outage misses toward the retry limit', async () => {
      getDestinationPhoto.mockResolvedValue(null);
      db.query.mockResolvedValue({ rows: [TRIP], rowCount: 1 });
      isCoolingDown.mockReturnValueOnce(false).mockReturnValue(true);
      await sweepTripBanners({ pauseMs: 0 }); // outage miss
      isCoolingDown.mockReturnValue(false);
      await sweepTripBanners({ pauseMs: 0 }); // clean miss 1
      await sweepTripBanners({ pauseMs: 0 }); // clean miss 2
      expect(resolveBannerUrl).not.toHaveBeenCalled();
      await sweepTripBanners({ pauseMs: 0 }); // clean miss 3 → fallback
      expect(resolveBannerUrl).toHaveBeenCalledTimes(1);
    });
  });
});
