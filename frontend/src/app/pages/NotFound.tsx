import React from 'react';
import { Link } from 'react-router';
import { buildMeta } from '../lib/meta';

export const meta = () =>
  buildMeta({
    title: 'Page not found – GatherrGo',
    description:
      "This page doesn't exist on GatherrGo.",
    noIndex: true,
  });

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <p className="text-6xl md:text-7xl font-bold text-teal-600">404</p>
      <h1 className="text-3xl md:text-5xl font-bold text-slate-900">Page not found</h1>
      <p className="text-base md:text-lg text-slate-600 max-w-md">
        The link may be old, or the address may have a typo.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          to="/"
          className="px-8 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold transition-colors"
        >
          Go to Home
        </Link>
        <Link
          to="/blogs"
          className="px-8 py-3 rounded-xl bg-white border border-teal-200 hover:border-teal-400 text-teal-700 font-semibold transition-colors"
        >
          Read the blog
        </Link>
      </div>
    </div>
  );
}
