import React from 'react';
import { HAS_STORE_LINK } from '../lib/links';
import { NotifyForm } from './NotifyForm';
import { StoreBadges } from './StoreBadges';

/** Store badges, or the notify-me form until a store is live. One per page: it owns id="download". */
export function DownloadSection({ className = '' }: { className?: string }) {
  return (
    <section id="download" className={`scroll-mt-20 ${className}`}>
      <div className="max-w-5xl mx-auto text-center relative p-12 rounded-3xl overflow-hidden border border-teal-100 shadow-2xl shadow-teal-900/10">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-white" />

        <div className="relative z-10">
          <h2 className="text-[30px] sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4 md:mb-6 tracking-tight">Ready to <span className="text-teal-600">GatherrGo</span>?</h2>
          <p className="text-sm md:text-lg text-slate-600 mb-8 mx-auto leading-relaxed max-w-[280px] md:max-w-none">
            {HAS_STORE_LINK
              ? 'Get the app and start your next trip with your group.'
              : "Leave your email and we'll tell you when the app is ready to download."}
          </p>
          {HAS_STORE_LINK ? (
            <StoreBadges className="flex flex-col sm:flex-row items-center justify-center gap-4" />
          ) : (
            <NotifyForm />
          )}
        </div>
      </div>
    </section>
  );
}
