import React from 'react';
import { useLoaderData, type ClientLoaderFunctionArgs } from 'react-router';
import * as m from 'motion/react-m';
import { Scale } from 'lucide-react';
import { buildMeta } from '../lib/meta';
import { formatEffective, loadLegalDocument } from '../lib/legalApi';

export const meta = () =>
  buildMeta({
    title: 'Terms and Conditions – GatherrGo',
    description:
      'Read the GatherrGo Terms and Conditions: the rules for using our group travel app and website, your responsibilities, and how to contact us.',
    path: '/terms',
  });

/** Runs at build time. */
export const loader = () => loadLegalDocument('terms');

// See Blogs.tsx: needed when the HTML the browser starts from is another page's.
export const clientLoader = ({ serverLoader }: ClientLoaderFunctionArgs) => serverLoader<typeof loader>();

export default function Terms() {
  const doc = useLoaderData<typeof loader>();

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 md:pt-28 pb-20">
      <m.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 text-center"
      >
        <div className="flex items-center justify-center gap-3 md:gap-4 mb-6">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 shadow-inner shrink-0">
            <Scale className="w-6 h-6 md:w-8 md:h-8 text-teal-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-slate-900 whitespace-nowrap">
            Terms & <span className="text-teal-600">Conditions</span>
          </h1>
        </div>
        <p className="text-base text-slate-600 font-normal">
          {doc && (
            <>
              Version <span className="font-semibold text-slate-800">{doc.version}</span>
              {' · '}
              Effective {formatEffective(doc.effectiveAt)}
            </>
          )}
        </p>
      </m.div>

      <m.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-8 md:p-12 rounded-3xl bg-white/70 border border-white/60 shadow-xl shadow-teal-900/5"
      >
        {doc && (
          <div
            className="legal-html prose prose-slate max-w-none text-base text-slate-600 [&_a]:text-teal-600 [&_a:hover]:text-teal-700 [&_p]:mb-3 [&_h1]:text-2xl [&_h2]:text-xl [&_h2:first-child]:text-2xl [&_h3]:text-lg [&_h1,&_h2,&_h3]:font-bold [&_h1,&_h2,&_h3]:text-slate-900"
            dangerouslySetInnerHTML={{ __html: doc.contentHtml }}
          />
        )}
      </m.div>
    </div>
  );
}
