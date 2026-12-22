import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router';
import { buildMeta, webPageSchemas, type FaqItem } from '../lib/meta';
import { HAS_STORE_LINK } from '../lib/links';
import { DownloadSection } from './DownloadSection';
import { Faq } from './Faq';

/** Everything about a feature, planning, comparison or help page except its text. */
export type ContentPageInfo = {
  path: string;
  title: string;
  description: string;
  /** Short name, for the breadcrumb and its JSON-LD. */
  breadcrumb: string;
  faqs?: FaqItem[];
  related: { to: string; name: string; text: string }[];
};

export const contentPageMeta = (page: ContentPageInfo) =>
  buildMeta({ title: page.title, description: page.description, path: page.path, jsonLd: webPageSchemas(page) });

export function ContentPage({
  page,
  heading,
  intro,
  children,
}: {
  page: ContentPageInfo;
  heading: React.ReactNode;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="pt-8 pb-16 px-6 max-w-4xl mx-auto space-y-12">
      <header className="space-y-6">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link to="/" className="hover:text-teal-600 transition-colors">Home</Link>
          <span aria-hidden className="mx-2">/</span>
          <span aria-current="page">{page.breadcrumb}</span>
        </nav>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">{heading}</h1>
        <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">{intro}</p>
        <a
          href="#download"
          className="inline-block text-center px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-bold transition-all shadow-[0_4px_14px_0_rgba(20,184,166,0.39)] hover:shadow-[0_6px_20px_rgba(20,184,166,0.23)] hover:-translate-y-0.5"
        >
          {HAS_STORE_LINK ? 'Get the app' : 'Get notified'}
        </a>
      </header>

      {children}

      {page.faqs && (
        <Section title="Frequently asked questions">
          <Faq items={page.faqs} />
        </Section>
      )}

      <Section title="Keep reading">
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {page.related.map(({ to, name, text }) => (
            <li key={to}>
              <Link
                to={to}
                className="group block h-full p-6 rounded-2xl bg-white/60 border border-white/60 hover:border-teal-300 shadow-sm transition-colors"
              >
                <span className="flex items-center gap-2 font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                  {name}
                  <ArrowRight aria-hidden className="w-4 h-4 text-teal-600 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="block text-sm text-slate-500 mt-1">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <DownloadSection />
    </div>
  );
}

export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-4 text-base md:text-lg text-slate-600 leading-relaxed">
    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">{title}</h2>
    {children}
  </section>
);

export const TextLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="text-teal-700 hover:text-teal-600 underline underline-offset-4 decoration-teal-600/30 transition-colors">
    {children}
  </Link>
);

export const SourceLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:text-teal-600 underline underline-offset-4 decoration-teal-600/30 transition-colors">
    {children}
  </a>
);

export const Checklist = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="space-y-3">
    {items.map((item, i) => (
      <li key={i} className="flex gap-3">
        <CheckCircle2 aria-hidden className="w-5 h-5 mt-1 text-teal-600 shrink-0" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export const Steps = ({ items }: { items: { title: string; text: React.ReactNode }[] }) => (
  <ol className="space-y-4">
    {items.map(({ title, text }, i) => (
      <li key={title} className="flex gap-4 p-5 rounded-2xl bg-white/60 border border-white/60 shadow-sm">
        <span aria-hidden className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold text-sm flex items-center justify-center shrink-0">
          {i + 1}
        </span>
        <div>
          <h3 className="font-bold text-slate-900">{title}</h3>
          <p className="text-base mt-1">{text}</p>
        </div>
      </li>
    ))}
  </ol>
);

export const Table = ({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) => (
  <div className="overflow-x-auto rounded-2xl bg-white/60 border border-white/60 shadow-sm" tabIndex={0} role="region" aria-label={`Table: ${head.join(', ')}`}>
    <table className="w-full text-left text-sm md:text-base">
      <thead>
        <tr className="border-b border-teal-100">
          {head.map((cell) => (
            <th key={cell} scope="col" className="px-3 md:px-5 py-3 font-bold text-slate-900">{cell}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-slate-100 last:border-0 align-top">
            {row.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row" className="px-3 md:px-5 py-3 font-semibold text-slate-800">{cell}</th>
              ) : (
                <td key={j} className="px-3 md:px-5 py-3">{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** A phone screenshot in the frame Home uses. */
export const PhoneShot = ({ src, width, height, alt }: { src: string; width: number; height: number; alt: string }) => (
  <img
    src={src}
    width={width}
    height={height}
    alt={alt}
    loading="lazy"
    decoding="async"
    className="w-[45%] max-w-[260px] h-auto rounded-[2rem] shadow-2xl border-[3px] border-slate-900"
  />
);
