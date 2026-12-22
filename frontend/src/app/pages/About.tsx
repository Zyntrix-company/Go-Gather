import React from 'react';
import * as m from 'motion/react-m';
import { Users, Target, Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { buildMeta, DEFINITION } from '../lib/meta';
import { team } from '../lib/team';
import { teamPhoto } from '../lib/teamPhotos';

export const meta = () =>
  buildMeta({
    title: 'About Us and Our Team – GatherrGo',
    description:
      'GatherrGo is a group travel app built by a small team. Read why we started it, what we value, and who Ankan Nandi and Akash Yadav are.',
    path: '/about',
  });

export default function About() {
  return (
    <div className="pt-8 pb-16 px-6 max-w-7xl mx-auto space-y-16">
      {/* Header Section */}
      <section className="text-center space-y-4">
        <m.h1 
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-4xl md:text-5xl font-bold text-slate-900"
        >
          About <span className="text-teal-600">GatherrGo</span>
        </m.h1>
        <m.p 
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-base md:text-lg text-slate-600 font-normal max-w-3xl mx-auto"
        >
          We are a small, passionate team committed to making gatherings special and easy to reflect on. After all, the greatest memories aren't made solo.
        </m.p>
      </section>

      <section className="max-w-4xl mx-auto text-center space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">What is <span className="text-teal-600">GatherrGo</span>?</h2>
        <p className="text-base md:text-lg text-slate-600 font-normal leading-relaxed">{DEFINITION}</p>
      </section>

      {/* Story Section - Moved to Top */}
      <section className="relative rounded-3xl overflow-hidden bg-white/60 border border-white/60 shadow-lg shadow-teal-900/5">
        <div className="p-8 md:p-12 flex flex-col justify-center items-center text-center space-y-6 max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-teal-600">Our Story</h2>
          <div className="space-y-4 text-base md:text-lg text-slate-600 font-normal">
            <p>
              GatherrGo was born from a simple observation: planning trips with friends often becomes messy and scattered across multiple chats and documents. We built a collaborative space where travel groups can seamlessly plan, coordinate, and relive their journeys together in one place.
            </p>
            <p>
              Our founders bring close to 30 years of combined experience, having been associated with leading MAANG companies. They truly understand what it means to build customer-obsessed products that deliver exceptional experiences. Our focus is on creating a simple, trustworthy platform that makes shared moments easier to organize. We are committed to keeping GatherrGo free for as long as possible while prioritizing user privacy, protecting personal data, and earning the trust of every traveler.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Target className="w-8 h-8 text-teal-600" />, title: "Our Vision", text: "To make group travel planning effortless by bringing people, plans, and memories together in one trusted digital space." },
          { icon: <Users className="w-8 h-8 text-teal-600" />, title: "Our Culture", text: "We believe in curiosity, simplicity, and building thoughtfully—creating tools that genuinely improve how people travel together." },
          { icon: <Heart className="w-8 h-8 text-teal-600" />, title: "Our Values", text: "We value customer trust, respect user privacy and data security, and strive to build technology that people can rely on with confidence." }
        ].map((item, index) => (
          <m.div
            key={index}
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="px-6 py-5 md:px-8 md:py-6 rounded-3xl bg-white/60 border border-white/60 hover:bg-white/80 hover:border-teal-200 transition-all group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="p-2.5 rounded-2xl bg-teal-50 shrink-0 group-hover:bg-teal-100 transition-colors">
                {item.icon}
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900">{item.title}</h3>
            </div>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed">{item.text}</p>
          </m.div>
        ))}
      </section>

      {/* Team Grid */}
      <section>
        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-12 text-center">Meet the <span className="text-teal-600">Team</span></h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {team.map((member, index) => (
            <m.div
              key={member.slug}
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative rounded-3xl overflow-hidden bg-white/60 border border-white/60 shadow-sm hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={teamPhoto(member)}
                  alt={`${member.name}, ${member.role} of GatherrGo`}
                  width={860}
                  height={645}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-6 flex flex-col items-center text-center">
                <h3 className="text-xl font-bold text-slate-900">
                  <Link to={`/authors/${member.slug}`} className="hover:text-teal-700 transition-colors">{member.name}</Link>
                </h3>
                <p className="text-teal-600 text-sm mb-1 font-medium">{member.role}</p>
                <div className="flex items-center justify-center gap-1.5 text-slate-500 text-sm">
                  <MapPin size={14} className="text-teal-500" />
                  <span>{member.location}</span>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      </section>

    </div>
  );
}