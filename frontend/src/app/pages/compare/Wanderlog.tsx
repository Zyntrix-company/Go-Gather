import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, SourceLink, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/compare/wanderlog',
  title: 'Wanderlog Alternative for Groups – GatherrGo',
  description:
    'GatherrGo vs Wanderlog for group trips: a sourced feature table, what each app does better, and when Wanderlog is the one you should pick.',
  breadcrumb: 'GatherrGo vs Wanderlog',
  faqs: [
    {
      q: 'Does GatherrGo have a map view?',
      a: 'No. Activities can have a location, but there is no route map, distance or driving time. If you plan on a map, Wanderlog is the better choice.',
    },
    {
      q: 'Can Wanderlog split expenses too?',
      a: 'Yes. Its App Store listing says you can set a budget, track expenses and split bills with a group. The difference between the apps is in polls, events and maps, not in whether they can split a bill.',
    },
    {
      q: 'Can I import a Wanderlog trip into GatherrGo?',
      a: 'There is no direct import. If you have the plan as a PDF, photo or text file, you can attach it in a chat with Swee and ask for the activities to be added to your trip. Check the result before you save it.',
    },
  ],
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'How group planning works in GatherrGo.' },
    { to: '/features/polls', name: 'Polls', text: 'Decide together inside the trip.' },
    { to: '/features/swee-ai-assistant', name: 'Swee AI assistant', text: 'What the AI can and can’t do.' },
    { to: '/compare/splitwise', name: 'GatherrGo vs Splitwise', text: 'If expenses are your main concern.' },
  ],
};

export const meta = () => contentPageMeta(page);

const APP_STORE = 'https://apps.apple.com/us/app/wanderlog-travel-planner/id1476732439';

export default function Wanderlog() {
  return (
    <ContentPage
      page={page}
      heading={<>GatherrGo vs Wanderlog <span className="text-teal-600">for group trips</span></>}
      intro="Wanderlog is built around the places on your route. GatherrGo is built around the people on your trip. Pick Wanderlog for maps, stops and driving times, and GatherrGo if the hard part is getting a group to decide, pay and stay informed."
    >
      <Section title="How do they compare?">
        <p>
          Both apps have a shared itinerary, expense splitting and an AI assistant, so the details decide. We checked the Wanderlog column on 22
          December 2026 against its <SourceLink href={APP_STORE}>App Store listing</SourceLink> and{' '}
          <SourceLink href="https://wanderlog.com/">website</SourceLink>. “Not listed” means those pages don’t mention it.
        </p>
        <Table
          head={['Feature', 'GatherrGo', 'Wanderlog']}
          rows={[
            ['Shared itinerary', 'Yes, every member can edit', 'Yes, with real-time editing'],
            ['View-only access', 'No', 'Yes, you choose edit or view'],
            ['Map with route and distances', 'No', 'Yes'],
            ['Route optimization', 'No', 'Yes, listed under Pro'],
            ['Import places from travel guides', 'No', 'Yes'],
            ['Polls', 'Yes', 'Not listed'],
            ['Split expenses', 'Yes, each currency separate', 'Yes, plus a trip budget'],
            ['Bookings from email', 'Attachments from Gmail and Outlook', 'Forwarded emails, or a linked Gmail account'],
            ['Reads booking details', 'No, it attaches the file', 'Yes, imports reservations'],
            ['Files with the trip', 'Yes', 'Yes, unlimited attachments listed under Pro'],
            ['AI assistant', 'Yes, Swee, with usage limits', 'Yes, listed under Pro'],
            ['Offline access', 'No', 'Yes, its website lists it under Pro'],
            ['Birthdays, weddings and other events', 'Yes, as their own type', 'Not listed'],
          ]}
        />
      </Section>

      <Section title="What does Wanderlog do better?">
        <p>Wanderlog is stronger at building the route. If you think in places and distances, you’ll feel at home there.</p>
        <Checklist
          items={[
            'Each place you add appears on a map, with lines between the stops.',
            'It shows times and distances between places, and can reorder stops to save travel time.',
            'It gives you opening hours, ratings and descriptions for places, and ideas from travel guides.',
            'It imports flights and hotels from emails as reservations, not only as files.',
            'Your plan is available offline, which matters abroad and on the road.',
          ]}
        />
      </Section>

      <Section title="What does GatherrGo do better?">
        <p>GatherrGo is built for the group, not just the itinerary. It helps with the part before the route: agreeing on anything at all.</p>
        <Checklist
          items={[
            <>Polls are part of the trip. Ask “which weekend?” or “which house?”, and the <TextLink to="/features/polls">votes</TextLink> are there for everyone.</>,
            'Money stays clear across borders. Each currency has its own balance, and the app works out fewer payments to settle.',
            'Documents come from Gmail, Outlook, Google Drive, your phone or the camera, and every member can open them.',
            'The same app handles the birthday dinner and the wedding weekend, not only the holiday.',
            'After the trip, the photos stay in a gallery that your friends in the app can visit.',
          ]}
        />
      </Section>

      <Section title="When should you pick Wanderlog instead?">
        <p>Pick Wanderlog if the route is the difficult part of your trip.</p>
        <Checklist
          items={[
            'You’re planning a long road trip with many stops and want to see the driving times.',
            'You travel alone or as a couple, and there’s nobody to vote with.',
            'You like to research dozens of places and sort them on a map.',
            'You’ll be without a signal for days and need the plan offline.',
            'You want some people to see the plan without being able to change it.',
          ]}
        />
      </Section>

      <Section title="When does GatherrGo fit better?">
        <p>
          Choose GatherrGo when the group is the difficult part. Eight people, three opinions about the destination, two currencies and one
          person who booked everything on their own card: that’s the trip we have in mind.
        </p>
        <p>
          You can also use both. Plan the route in Wanderlog, and keep the votes, shared costs and photos in GatherrGo. If you do, decide which
          app has the final itinerary, so that nobody waits at the wrong station.
        </p>
      </Section>

      <Section title="What about the price?">
        <p>
          GatherrGo is free to download, and all of its features are free to use today. Wanderlog describes itself as a free app with an optional
          Pro subscription. Its website lists live flight updates, the AI assistant, offline access, route optimization, unlimited attachments and
          Google Maps export under Pro. We couldn’t find a price on the pages we read, so we don’t quote one.
        </p>
      </Section>
    </ContentPage>
  );
}
