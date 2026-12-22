/** Public blog endpoints: `updatedAt` is what the website uses for dateModified and the sitemap. */
const request = require('supertest');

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

const app = require('../../src/app');
const db = require('../../src/config/database');

const ROW = {
  id: 7,
  slug: 'group-trip-budget',
  image: 'https://example.com/cover.webp',
  title: 'Group Trip Budget',
  excerpt: 'How to plan one.',
  category: 'BUDGET',
  author: 'Ankan Nandi',
  content: '<p>Text</p>',
  published_at: '2026-12-20T00:00:00.000Z',
  updated_at: '2026-12-22T09:30:00.000Z',
};

beforeEach(() => db.query.mockReset());

describe('GET /blogs', () => {
  it('selects and returns updatedAt, without the content', async () => {
    const { content, ...listRow } = ROW;
    db.query.mockResolvedValueOnce({ rows: [listRow] });

    const res = await request(app).get('/blogs?client=web');

    expect(res.status).toBe(200);
    expect(db.query.mock.calls[0][0]).toMatch(/SELECT[^;]*\bupdated_at\b[^;]*FROM blogs/);
    expect(res.body[0]).toMatchObject({ publishedAt: ROW.published_at, updatedAt: ROW.updated_at });
    expect(res.body[0]).not.toHaveProperty('content');
  });
});

describe('GET /blogs/:idOrSlug', () => {
  it('returns updatedAt and the content', async () => {
    db.query.mockResolvedValueOnce({ rows: [ROW] });

    const res = await request(app).get('/blogs/group-trip-budget');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ updatedAt: ROW.updated_at, content: ROW.content });
  });

  it('answers 404 for an unknown post', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/blogs/nope');
    expect(res.status).toBe(404);
  });
});
