import type { Config } from '@react-router/dev/config';
import { loadEnv } from 'vite';
import { finishBuild } from './scripts/finish-build.mjs';
import { team } from './src/app/lib/team';

/**
 * Paths of every published post. A missing or empty list fails the build: deploying without the
 * posts would drop them from the site and the sitemap. ALLOW_NO_BLOGS=1 skips them, and the legal
 * text (local work only).
 */
async function blogPaths(): Promise<string[]> {
  // Shell variables win over .env files.
  const { VITE_API_URL = '' } = loadEnv('production', process.cwd(), 'VITE_');
  const url = `${VITE_API_URL.replace(/\/$/, '')}/blogs?client=web`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const posts: { slug: string }[] = await res.json();
    if (posts.length === 0) throw new Error('the list is empty');
    return posts.map((post) => `/blogs/${post.slug}`);
  } catch (error) {
    // React Router insists on at least one page for a route with a loader. finishBuild deletes it.
    if (process.env.ALLOW_NO_BLOGS === '1') return ['/blogs/none'];
    throw new Error(`Could not load the blog posts from ${url}. Set ALLOW_NO_BLOGS=1 to build without them.`, {
      cause: error,
    });
  }
}

export default {
  appDirectory: 'src/app',
  ssr: false,
  // getStaticPaths() is every route without a parameter. /404 matches the catch-all route.
  prerender: async ({ getStaticPaths }) => [
    ...getStaticPaths(),
    '/404',
    ...team.map((member) => `/authors/${member.slug}`),
    ...(await blogPaths()),
  ],
  buildEnd: ({ buildManifest, reactRouterConfig }) =>
    finishBuild({
      clientDir: `${reactRouterConfig.buildDirectory}/client`,
      appDir: reactRouterConfig.appDirectory,
      routes: Object.values(buildManifest?.routes ?? {}),
    }),
} satisfies Config;
