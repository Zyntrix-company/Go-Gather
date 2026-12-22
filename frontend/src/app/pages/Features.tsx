import React from 'react';
import { Calendar, Camera, CheckCircle2, CheckSquare, DollarSign, FileText } from 'lucide-react';
import { Link } from 'react-router';
import { DownloadSection } from '../components/DownloadSection';
import { Faq } from '../components/Faq';
import { PhoneMockup } from '../components/PhoneMockup';
import { SweeIcon } from '../components/SweeIcon';
import { HAS_STORE_LINK } from '../lib/links';
import { buildMeta, webPageSchemas, type FaqItem } from '../lib/meta';
import expensesImage from '../../assets/images/group-expense-split-screen.webp';
import balancesImage from '../../assets/images/group-trip-balances-screen.webp';
import albumImage1 from '../../assets/images/trip-album-profile-tokyo-kyoto.webp';
import albumImage2 from '../../assets/images/trip-album-profile-dubai-petra.webp';

// Every claim on this page has a row in marketing/16-content-plan.md, section 5.
// TODO(person): real app screenshots of the itinerary, documents, polls and Swee.

const cards = [
  {
    id: 'itinerary',
    icon: <Calendar className="w-6 h-6" />,
    color: 'bg-cyan-100 text-cyan-600',
    title: 'Shared itinerary',
    text: 'One plan that every member can open and edit.',
    points: ['Activities with date, time and place', 'Several destinations in one trip', 'The group is notified of changes'],
  },
  {
    id: 'expenses',
    icon: <DollarSign className="w-6 h-6" />,
    color: 'bg-emerald-100 text-emerald-600',
    title: 'Split expenses',
    text: 'Add what was paid and see who owes whom.',
    points: ['Split equally, by amount or by percent', 'Every currency kept separate', 'Fewer payments to settle up'],
  },
  {
    id: 'documents',
    icon: <FileText className="w-6 h-6" />,
    color: 'bg-orange-100 text-orange-600',
    title: 'Trip documents',
    text: 'Tickets and bookings, where everyone finds them.',
    points: ['Import from Gmail, Outlook or Drive', 'Upload a file or take a photo', 'Open to every member of the trip'],
  },
  {
    id: 'polls',
    icon: <CheckSquare className="w-6 h-6" />,
    color: 'bg-violet-100 text-violet-600',
    title: 'Group polls',
    text: 'Settle dates, places and dinner with a vote.',
    points: ['2 to 10 options per poll', 'One vote each, and you can change it', 'The result stays in the trip'],
  },
  {
    id: 'photos',
    icon: <Camera className="w-6 h-6" />,
    color: 'bg-pink-100 text-pink-600',
    title: 'Group photos',
    text: 'Everyone’s photos and videos in one place.',
    points: ['Add photos to the trip or an activity', 'Make your own albums', 'Never public: members and friends only'],
  },
  {
    id: 'swee',
    icon: <SweeIcon className="w-7 h-7" />,
    color: 'bg-teal-100',
    title: 'Swee, the AI assistant',
    text: 'Describe your trip and get a day-by-day draft.',
    points: ['Plans around your group and budget', 'Answers travel questions', 'Saves nothing until you confirm'],
  },
];

const steps = [
  { title: 'Create a trip', text: 'Add a name, the dates and one or more places.' },
  { title: 'Invite your group', text: 'Send a link by SMS, email or WhatsApp.' },
  { title: 'Plan it together', text: 'Vote, add activities and split the costs as you go.' },
];

const faqs: FaqItem[] = [
  {
    q: 'Is GatherrGo free?',
    a: 'Yes. It’s free to download, and all of its features are free to use today. Swee, the AI assistant, has hourly and daily usage limits.',
  },
  {
    q: 'Does everyone need the app?',
    a: 'To join the trip, yes. An invite link opens in any browser and shows the trip’s name, dates and place. To see the plan and take part, people need the app and an account.',
  },
  {
    q: 'Does GatherrGo convert currencies?',
    a: 'No. Each expense keeps the currency you paid in, and each currency has its own balance and settlements.',
  },
  {
    q: 'Can Swee book flights or hotels?',
    a: 'No. Swee suggests and plans, but it doesn’t book or pay for anything. Book on the site you prefer, then add the confirmation to the trip’s documents.',
  },
  {
    q: 'Does it work for events too?',
    a: 'Yes. Birthdays, weddings and other events get the same documents, expenses, polls, notes and photos, for one date and place. The day-by-day itinerary is only for trips.',
  },
];

const page = {
  path: '/features',
  title: 'Group Travel App Features – GatherrGo',
  description:
    'See what GatherrGo does for a group trip: a shared itinerary, split expenses, trip documents, polls, group photos and Swee, the AI assistant.',
  breadcrumb: 'Features',
  faqs,
};

export const meta = () => buildMeta({ ...page, jsonLd: webPageSchemas(page) });

/** Two overlapping phones on one side, text on the other. */
const Highlight = ({
  title,
  text,
  points,
  images,
  flip = false,
}: {
  title: React.ReactNode;
  text: string;
  points: string[];
  images: { src: string; width: number; height: number; alt: string }[];
  flip?: boolean;
}) => (
  <section className="px-6">
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div className={`space-y-6 ${flip ? 'md:order-2' : ''}`}>
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">{title}</h2>
        <p className="text-lg text-slate-600 leading-relaxed">{text}</p>
        <Points items={points} />
      </div>
      <div className="flex items-start justify-center">
        {images.map(({ alt, ...image }, i) => (
          <img
            key={alt}
            {...image}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`w-[48%] max-w-[230px] h-auto rounded-[2rem] shadow-2xl border-[3px] border-slate-900 ${i === 1 ? 'mt-12 -ml-6' : 'relative z-10'}`}
          />
        ))}
      </div>
    </div>
  </section>
);

const Points = ({ items }: { items: string[] }) => (
  <ul className="space-y-2.5">
    {items.map((item) => (
      <li key={item} className="flex gap-2.5 text-slate-600">
        <CheckCircle2 aria-hidden className="w-5 h-5 mt-0.5 text-teal-600 shrink-0" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default function Features() {
  return (
    <div className="pb-16 space-y-20 md:space-y-28">
      <header className="px-6 pt-10 md:pt-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight leading-[1.1]">
              Your whole trip, <span className="text-teal-600">in one app</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
              GatherrGo keeps the plan, the costs, the tickets, the votes and the photos of a group trip together.
            </p>
            <a
              href="#download"
              className="inline-block text-center px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-bold transition-all shadow-[0_4px_14px_0_rgba(20,184,166,0.39)] hover:shadow-[0_6px_20px_rgba(20,184,166,0.23)] hover:-translate-y-0.5"
            >
              {HAS_STORE_LINK ? 'Get the app' : 'Get notified'}
            </a>
          </div>
          <PhoneMockup />
        </div>
      </header>

      <section className="px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 md:text-center mb-10 md:mb-14">
            Six tools, <span className="text-teal-600">one trip</span>
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cards.map(({ id, icon, color, title, text, points }) => (
              <li
                key={id}
                id={id}
                className="scroll-mt-24 p-7 rounded-3xl bg-white/70 border border-white/60 hover:border-teal-300 target:border-teal-400 shadow-sm hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${color}`}>{icon}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 mb-5">{text}</p>
                <div className="text-sm">
                  <Points items={points} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Highlight
        title={<>No more <span className="text-teal-600">“who owes whom?”</span></>}
        text="Add a cost when it happens and pick who shares it. The balances are ready when the trip is over."
        points={['Leave out the people who didn’t join', 'Record full or partial payments', 'Link a cost to its activity']}
        images={[
          { src: expensesImage, width: 396, height: 850, alt: 'GatherrGo expenses screen with dinner, surfing and car rental split between friends' },
          { src: balancesImage, width: 405, height: 850, alt: 'GatherrGo balances screen showing who owes whom on a group trip' },
        ]}
      />

      <Highlight
        flip
        title={<>Every trip becomes <span className="text-teal-600">an album</span></>}
        text="When you’re home, the trip moves to your gallery with the photos your group added."
        points={['Past trips and events in one gallery', 'Friends you’ve accepted can like and comment', 'Closed to everyone else']}
        images={[
          { src: albumImage1, width: 520, height: 1120, alt: 'GatherrGo profile with albums from trips to Tokyo and Kyoto' },
          { src: albumImage2, width: 520, height: 1132, alt: 'GatherrGo profile with albums from trips to Dubai and Petra' },
        ]}
      />

      <section className="px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 md:text-center mb-10 md:mb-14">
            Start in <span className="text-teal-600">three steps</span>
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map(({ title, text }, i) => (
              <li key={title} className="flex md:flex-col gap-5 p-6 rounded-3xl bg-white/70 border border-white/60 shadow-sm">
                <span aria-hidden className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{title}</h3>
                  <p className="text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 md:text-center mb-8">Good to know</h2>
          <Faq items={faqs} />
          <p className="mt-8 text-center text-slate-600">
            Looking for how-to answers? Go to{' '}
            <Link to="/help" className="font-semibold text-teal-700 hover:text-teal-600 transition-colors">Help</Link>.
          </p>
        </div>
      </section>

      <DownloadSection className="px-6" />
    </div>
  );
}
