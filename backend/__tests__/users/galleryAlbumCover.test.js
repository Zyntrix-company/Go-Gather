/**
 * Album cover fallbacks: a custom album with no chosen cover shows its first image, and the
 * photo-grouping query takes a trip's cover from banner_image_url before the legacy cover_photo_url.
 */
require('../setup');

jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  pool: { connect: jest.fn(), end: jest.fn() },
}));
jest.mock('../../src/config/aws', () => ({ s3Client: {}, sesClient: { send: jest.fn() }, snsClient: { send: jest.fn() } }));
jest.mock('../../src/utils/s3.util', () => ({
  batchDeleteFromS3: jest.fn(), getPresignedDownloadUrl: jest.fn(), deleteFromS3: jest.fn(),
}));

const db = require('../../src/config/database');
const albums = require('../../src/modules/users/galleryAlbums.service');
const users = require('../../src/modules/users/service');

const row = (over = {}) => ({
  id: 'a1', name: 'Album', section: 'trip', banner_image_url: null, first_photo_url: null,
  subtitle: null, photoCount: 0, ...over,
});

describe('custom album cover', () => {
  beforeEach(() => jest.resetAllMocks());

  it('asks for the first image of each album, oldest first', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });
    await albums.listAlbumsForUser('u1');
    const sql = db.query.mock.calls[0][0];
    expect(sql).toContain('AS first_photo_url');
    expect(sql).toContain("p.mime_type LIKE 'image/%'");
    expect(sql).toContain('ORDER BY p.created_at ASC LIMIT 1');
  });

  it('uses the chosen cover when there is one', async () => {
    db.query.mockResolvedValueOnce({ rows: [row({
      banner_image_url: 'https://cdn.example.com/chosen.jpg', first_photo_url: 'https://cdn.example.com/first.jpg',
    })] });
    const { trip } = await albums.listAlbumsForUser('u1');
    expect(trip[0].bannerImageUrl).toBe('https://cdn.example.com/chosen.jpg');
  });

  it('falls back to the first image when no cover was chosen', async () => {
    db.query.mockResolvedValueOnce({ rows: [row({ first_photo_url: 'https://cdn.example.com/first.jpg' })] });
    const { trip } = await albums.listAlbumsForUser('u1');
    expect(trip[0].bannerImageUrl).toBe('https://cdn.example.com/first.jpg');
  });

  it('stays null for an empty album with no cover', async () => {
    db.query.mockResolvedValueOnce({ rows: [row()] });
    const { trip } = await albums.listAlbumsForUser('u1');
    expect(trip[0].bannerImageUrl).toBeNull();
  });
});

describe('trip album cover in the photo grouping', () => {
  beforeEach(() => jest.resetAllMocks());

  it("prefers the trip's banner over the legacy cover_photo_url", async () => {
    db.query.mockResolvedValueOnce({ rows: [] });
    await users.getUserPhotos('u1', 'trip', 't1');
    const sql = db.query.mock.calls[0][0];
    expect(sql).toContain('COALESCE(t.banner_image_url, t.cover_photo_url)');
  });
});
