import React from 'react';
import { FileText, MapPin, MessageCircle, Settings, Wallet } from 'lucide-react';
import { Link } from 'react-router';
import { Faq } from '../components/Faq';
import { buildMeta, webPageSchemas, type FaqItem } from '../lib/meta';

const trips: FaqItem[] = [
  {
    q: 'How do I create a trip?',
    a: 'Open the Trips tab and tap Create Trip. Enter a name, the start and end dates and one or more locations. In the same form you can upload documents, import them from email, switch on reminders, invite members and choose a banner image. Then create the trip. You become its admin.',
  },
  {
    q: 'How do I create an event?',
    a: 'Open the Events tab and tap Create Event. Enter a name, choose a type such as Wedding, Birthday, Party or Family, and set the date and place. Events have one date and no day-by-day itinerary. If your gathering lasts several days, create a trip instead.',
  },
  {
    q: 'How do I invite people?',
    a: 'Open the trip or event and tap Members. Use Invite Friends for people you’re already connected with in GatherrGo. Use Invite New for everybody else: send the invite by SMS, email or WhatsApp. People who open the link see the basic details of the trip, and they need the app and an account to join.',
  },
  {
    q: 'I was invited. How do I join?',
    a: 'Open the link you received and follow it to the app, or open Requests in your notifications if you already have an account. Accept the request to join. If you’re new, sign up with the same email address or phone number that was invited, so the app can match the invite to you.',
  },
  {
    q: 'How do I add something to the itinerary?',
    a: 'Open the trip and tap Activity. Enter a title, date and time, and add a location, description, photos or an expense if you like. Any member can add, edit or delete activities. The group is notified when the plan changes.',
  },
  {
    q: 'How do I archive or delete a trip?',
    a: 'Archive a trip to move it out of your list; you’ll find it later under Archive in the menu. Only the admin can delete a trip, and that removes it for everybody. The admin can also remove members, from Members in the trip.',
  },
];

const money: FaqItem[] = [
  {
    q: 'How do I add and split an expense?',
    a: 'Open Expenses in the trip or event and add an expense. Enter the description, amount and currency, choose who paid and who shares it, and split it equally, by amount or by percent. To tie a cost to one part of the plan, link it to an activity.',
  },
  {
    q: 'How do I settle up?',
    a: 'Pay the person outside the app first. Then open Expenses, go to the settlements, tap Settle next to the right person, check the amount and confirm. You can enter a smaller amount for a partial payment. GatherrGo records the payment but doesn’t move any money.',
  },
  {
    q: 'Why do I see more than one balance?',
    a: 'Because your group used more than one currency. Each currency has its own balance and its own settlements, and nothing is converted.',
  },
];

const files: FaqItem[] = [
  {
    q: 'How do I import tickets from Gmail or Outlook?',
    a: 'Open Docs in the trip, choose Gmail or Outlook and sign in. The app lists PDF, JPEG and PNG attachments from the last 30 days. Select the ones you want and add them. You can check or change the connection in Settings, under Connect to your mail.',
  },
  {
    q: 'How do I add photos?',
    a: 'Open Media in the trip to add photos and videos from your phone, the camera or Google Drive. To add photos to one activity, open that activity. Past trips and events also appear in your Gallery tab, where you can create your own albums.',
  },
  {
    q: 'Can I export photos, documents or expenses?',
    a: 'No. You can view everything in the app, but there is no export or bulk download. Keep your own copy of important files.',
  },
];

const more: FaqItem[] = [
  {
    q: 'How do I run a poll?',
    a: 'Open Polls and tap Create Poll. Write one question and add 2 to 10 options. Each member has one vote and can change it. Mark the poll as complete when you’re done, and make it active again if you need another round.',
  },
  {
    q: 'How do I use Swee?',
    a: 'Open the Swee tab, or tap the Swee button on a trip or event. Ask a question or describe what you want to plan. When Swee suggests a trip, an event or an itinerary, check it and confirm to save it. Nothing is saved without your confirmation.',
  },
  {
    q: 'How do I change notifications or delete my account?',
    a: 'Open the menu and go to Settings. Push and email preferences include quiet hours and an email digest. Delete account is there too. It removes your profile, personal documents and albums. Expenses, photos and notes you added to shared trips stay for the others, shown as “Deleted user”.',
  },
];

const topics = [
  { id: 'trips', icon: <MapPin className="w-6 h-6" />, color: 'bg-cyan-100 text-cyan-600', title: 'Trips and invites', items: trips },
  { id: 'expenses', icon: <Wallet className="w-6 h-6" />, color: 'bg-emerald-100 text-emerald-600', title: 'Expenses', items: money },
  { id: 'files', icon: <FileText className="w-6 h-6" />, color: 'bg-orange-100 text-orange-600', title: 'Documents and photos', items: files },
  { id: 'more', icon: <Settings className="w-6 h-6" />, color: 'bg-violet-100 text-violet-600', title: 'Polls, Swee and settings', items: more },
];

const page = {
  path: '/help',
  title: 'Help and How-To Answers – GatherrGo',
  description:
    'Step-by-step help for GatherrGo: create a trip, invite people, split and settle expenses, import documents, run polls, use Swee and more.',
  breadcrumb: 'Help',
  faqs: topics.flatMap((topic) => topic.items),
};

export const meta = () => buildMeta({ ...page, jsonLd: webPageSchemas(page) });

export default function Help() {
  return (
    <div className="px-6 pt-10 md:pt-16 pb-16 max-w-4xl mx-auto space-y-16">
      <header className="md:text-center space-y-5">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight">
          How can we <span className="text-teal-600">help</span>?
        </h1>
        <p className="text-lg md:text-xl text-slate-600">Pick a topic, or scroll through the answers.</p>
        <nav aria-label="Help topics" className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5">
          {topics.map(({ id, icon, color, title }) => (
            <a
              key={id}
              href={`#${id}`}
              className="flex flex-col items-center text-center gap-3 p-5 rounded-3xl bg-white/70 border border-white/60 hover:border-teal-300 shadow-sm hover:shadow-md transition-all"
            >
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>{icon}</span>
              <span className="font-bold text-sm md:text-base text-slate-900 leading-tight">{title}</span>
            </a>
          ))}
        </nav>
      </header>

      {topics.map(({ id, title, items }) => (
        <section key={id} id={id} className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">{title}</h2>
          <Faq items={items} />
        </section>
      ))}

      <section className="p-8 md:p-10 rounded-3xl bg-gradient-to-br from-teal-50 to-white border border-teal-100 shadow-sm flex flex-col md:flex-row md:items-center gap-6">
        <span className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
          <MessageCircle className="w-6 h-6" />
        </span>
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-1">Still stuck?</h2>
          <p className="text-slate-600">Tell us what you were trying to do and which phone you use. We’ll reply by email.</p>
        </div>
        <Link
          to="/contact"
          className="text-center px-8 py-4 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-bold transition-all shadow-[0_4px_14px_0_rgba(20,184,166,0.39)] hover:-translate-y-0.5"
        >
          Contact us
        </Link>
      </section>
    </div>
  );
}
