import React from 'react';
import { ContentPage, contentPageMeta, Section, TextLink, type ContentPageInfo } from '../components/ContentPage';
import { Faq } from '../components/Faq';
import type { FaqItem } from '../lib/meta';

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

const page: ContentPageInfo = {
  path: '/help',
  title: 'Help and How-To Answers – GatherrGo',
  description:
    'Step-by-step help for GatherrGo: create a trip, invite people, split and settle expenses, import documents, run polls, use Swee and more.',
  breadcrumb: 'Help',
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'Build the plan together.' },
    { to: '/features/split-expenses', name: 'Split expenses', text: 'Splits, balances and settling up.' },
    { to: '/features/trip-documents', name: 'Trip documents', text: 'Uploads and email import.' },
    { to: '/features/group-photos', name: 'Group photos', text: 'Albums and who can see them.' },
    { to: '/features/polls', name: 'Polls', text: 'How to ask a question people answer.' },
    { to: '/features/swee-ai-assistant', name: 'Swee AI assistant', text: 'What it can and can’t do.' },
  ],
};

export const meta = () => contentPageMeta({ ...page, faqs: [...trips, ...money, ...files, ...more] });

export default function Help() {
  return (
    <ContentPage
      page={page}
      heading={<>How can we <span className="text-teal-600">help</span>?</>}
      intro="Here are short answers to the things people do most in GatherrGo: starting a trip, inviting the group, sharing costs, adding documents and photos, and planning with Swee."
    >
      <Section title="Trips, events and invites">
        <p>Everything starts with a trip or an event. The rest of the app lives inside it.</p>
        <Faq items={trips} />
      </Section>
      <Section title="Expenses">
        <p>Any member can add expenses and record settlements.</p>
        <Faq items={money} />
      </Section>
      <Section title="Documents and photos">
        <p>Files and pictures belong to the trip, so every member can open them.</p>
        <Faq items={files} />
      </Section>
      <Section title="Polls, Swee and settings">
        <p>Decide together, get a first draft of the plan, and choose what the app tells you.</p>
        <Faq items={more} />
      </Section>
      <Section title="Still stuck?">
        <p>
          Write to us through the <TextLink to="/contact">contact page</TextLink> and tell us what you were trying to do, which phone you use and
          what you saw. In the app, you can also open Support in the menu.
        </p>
      </Section>
    </ContentPage>
  );
}
