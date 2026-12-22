import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../lib/meta';

/** Native <details>, so it works with the keyboard and before (or without) JavaScript. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-3 text-left">
      {items.map(({ q, a }) => (
        <details
          key={q}
          className="group rounded-2xl bg-white/60 border border-white/60 hover:border-teal-200 transition-all overflow-hidden shadow-sm"
        >
          <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600 rounded-2xl">
            <h3 className="text-sm md:text-base font-semibold text-slate-800">{q}</h3>
            <ChevronDown aria-hidden className="w-4 h-4 text-teal-500 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-6 pb-5 text-sm md:text-base text-slate-600 leading-relaxed border-t border-slate-100 pt-3">{a}</p>
        </details>
      ))}
    </div>
  );
}
