import React from 'react';
import { MapPin } from 'lucide-react';
import { Link, type MetaArgs, useParams } from 'react-router';
import { authorSchemas, buildMeta } from '../lib/meta';
import { team } from '../lib/team';
import { teamPhoto } from '../lib/teamPhotos';
import NotFound, { meta as notFoundMeta } from './NotFound';

const findMember = (slug?: string) => team.find((member) => member.slug === slug);

export function meta({ params }: MetaArgs) {
  const member = findMember(params.slug);
  if (!member) return notFoundMeta();
  const isOrAt = member.role === 'Founder' ? 'the Founder of' : `${member.role} at`;
  return buildMeta({
    title: `${member.name}, ${member.role} – GatherrGo`,
    description: `${member.name} is ${isOrAt} GatherrGo, the group travel app for planning trips together. Read a short bio and see the articles by this author.`,
    path: `/authors/${member.slug}`,
    jsonLd: authorSchemas(member, teamPhoto(member)),
  });
}

export default function Author() {
  const member = findMember(useParams().slug);
  if (!member) return <NotFound />;

  return (
    <div className="pt-8 pb-16 px-6 max-w-4xl mx-auto space-y-12">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link to="/" className="hover:text-teal-600 transition-colors">Home</Link>
        <span aria-hidden className="mx-2">/</span>
        <Link to="/about" className="hover:text-teal-600 transition-colors">About</Link>
        <span aria-hidden className="mx-2">/</span>
        <span aria-current="page">{member.name}</span>
      </nav>

      <article className="rounded-3xl overflow-hidden bg-white/60 border border-white/60 shadow-sm md:flex">
        <img
          src={teamPhoto(member)}
          alt={`${member.name}, ${member.role} of GatherrGo`}
          width={860}
          height={645}
          className="w-full md:w-2/5 aspect-[4/3] md:aspect-auto object-cover"
          {...{ fetchpriority: 'high' }}
        />
        <div className="p-8 space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">{member.name}</h1>
          <p className="text-teal-600 font-medium">{member.role}</p>
          <p className="flex items-center gap-1.5 text-slate-500 text-sm">
            <MapPin size={14} aria-hidden className="text-teal-500" />
            {member.location}
          </p>
          {member.bio.map((paragraph) => (
            <p key={paragraph} className="text-base text-slate-600 leading-relaxed">{paragraph}</p>
          ))}
          {member.linkedIn && (
            <a href={member.linkedIn} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-teal-700 hover:text-teal-600 transition-colors">
              {member.name} on LinkedIn
            </a>
          )}
        </div>
      </article>

      <p className="text-center text-slate-600">
        Read the{' '}
        <Link to="/blogs" className="font-semibold text-teal-700 hover:text-teal-600 transition-colors">group travel guides</Link>{' '}
        or find out more{' '}
        <Link to="/about" className="font-semibold text-teal-700 hover:text-teal-600 transition-colors">about GatherrGo</Link>.
      </p>
    </div>
  );
}
