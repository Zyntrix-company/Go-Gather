import React from 'react';
import * as m from 'motion/react-m';
import { BookOpen, ArrowRight, Calendar } from 'lucide-react';
import { Link, useLoaderData, type ClientLoaderFunctionArgs } from 'react-router';
import { buildMeta } from '../lib/meta';
import { fetchBlogs, formatBlogDate } from '../lib/blogsApi';

export const meta = () =>
  buildMeta({
    title: 'Group Travel Tips and Guides – GatherrGo',
    description:
      'Guides from the GatherrGo team on planning group trips: choosing a destination, agreeing on a budget, splitting costs and keeping plans together.',
    path: '/blogs',
  });

/** Runs at build time. ALLOW_NO_BLOGS: see react-router.config.ts. */
export async function loader() {
  try {
    return await fetchBlogs();
  } catch (error) {
    if (process.env.ALLOW_NO_BLOGS === '1') return [];
    throw error;
  }
}

// Without this, React Router doesn't fetch the posts when the HTML it starts from is another page's.
export const clientLoader = ({ serverLoader }: ClientLoaderFunctionArgs) => serverLoader<typeof loader>();

export default function Blogs() {
  const posts = useLoaderData<typeof loader>();

  return (
    <div className="pt-8 md:pt-16 pb-20 px-6 max-w-4xl mx-auto">
      <m.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="mb-12 text-center"
      >
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 shadow-inner">
            <BookOpen className="w-6 h-6 text-teal-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900">
            Our <span className="text-teal-600">Blog</span>
          </h1>
        </div>
        <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto">
          Travel tips, product updates, and stories from the GatherrGo team.
        </p>
      </m.section>

      {posts.length === 0 && (
        <p className="text-center text-slate-500 text-sm py-12">No posts yet.</p>
      )}

      <m.div
        initial={{ y: 8 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-6"
      >
        {posts.map((post, i) => (
          <m.article
            key={post.id}
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="group relative rounded-3xl bg-white/60 border border-white/60 shadow-lg shadow-teal-900/5 overflow-hidden hover:shadow-xl hover:shadow-teal-900/10 transition-all"
          >
            <div className="flex flex-col md:flex-row md:items-stretch gap-0">
              <div className="md:w-2/5 shrink-0">
                <img
                  src={post.image}
                  alt={`Cover image for ${post.title}`}
                  width={800}
                  height={533}
                  className="h-48 md:h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#008080]/10 text-[#008080] uppercase tracking-wide">
                    {post.category}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatBlogDate(post.publishedAt)}
                  </span>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3 group-hover:text-teal-700 transition-colors">
                  {post.title}
                </h2>
                <p className="text-slate-600 text-base leading-relaxed mb-6 flex-1">
                  {post.excerpt}
                </p>

                <Link
                  to={`/blogs/${post.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors mt-auto"
                >
                  Read more
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </m.article>
        ))}
      </m.div>
    </div>
  );
}
