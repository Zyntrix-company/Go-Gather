import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/features/shared-itinerary',
  title: 'Shared Trip Itinerary App – GatherrGo',
  description:
    'Build a shared trip itinerary everyone can edit. Add activities with dates, times, places, photos and costs, and the whole group sees every change.',
  breadcrumb: 'Shared itinerary',
  faqs: [
    {
      q: 'Can everyone edit the itinerary?',
      a: 'Yes. Every member of the trip can add, edit and delete activities. Only the trip admin can change the trip’s name, dates and places or delete the trip.',
    },
    {
      q: 'Can a trip have more than one destination?',
      a: 'Yes. You can add several locations to one trip, which suits road trips and multi-city routes.',
    },
    {
      q: 'Does it show our activities on a map or plan routes?',
      a: 'No. GatherrGo keeps the plan by date, not on a route map. If maps and driving distances matter most, our Wanderlog comparison explains when to pick that instead.',
    },
    {
      q: 'Do events have an itinerary too?',
      a: 'No. An event has one date, time and place. If your gathering runs over several days, create it as a trip and add an activity for each part.',
    },
  ],
  related: [
    { to: '/features/polls', name: 'Polls', text: 'Vote first, then add the winner to the plan.' },
    { to: '/features/trip-documents', name: 'Trip documents', text: 'Tickets and bookings next to the itinerary.' },
    { to: '/features/swee-ai-assistant', name: 'Swee AI assistant', text: 'Get a first draft of the plan to edit.' },
    { to: '/compare/wanderlog', name: 'GatherrGo vs Wanderlog', text: 'Group tools or route maps?' },
  ],
};

export const meta = () => contentPageMeta(page);

// TODO(person): add a real screenshot of a trip's activities to this page.
export default function SharedItinerary() {
  return (
    <ContentPage
      page={page}
      heading={<>One shared trip itinerary <span className="text-teal-600">for the whole group</span></>}
      intro="A shared trip itinerary is one plan that every traveler can open and edit. In GatherrGo it’s a list of dated activities inside the trip, so nobody is working from an old screenshot or last week’s message."
    >
      <Section title="What goes into an activity?">
        <p>An activity holds what the group needs to know about one thing you’ll do. Only the basics are required.</p>
        <Table
          head={['Detail', 'What it’s for']}
          rows={[
            ['Title, date and time', 'Where the activity sits in the plan'],
            ['Location (optional)', 'The meeting point, restaurant or trailhead'],
            ['Description', 'Booking numbers, dress code, who is driving'],
            ['Photos', 'Pictures from that activity, kept with it'],
            ['Expense', 'What it cost, split with the people who joined'],
          ]}
        />
      </Section>

      <Section title="How do you build a group itinerary?">
        <p>Start with the fixed points and fill the gaps together. This order works for most groups.</p>
        <Steps
          items={[
            { title: 'Create the trip', text: 'Add a name, the start and end dates and one or more locations. You can change them later.' },
            { title: 'Invite the group', text: 'Invite friends from GatherrGo, or send a link by SMS, email or WhatsApp. People can add ideas as soon as they join.' },
            { title: 'Add what can’t move', text: 'Flights, check-in times and anything with a ticket go in first.' },
            { title: 'Vote on the rest', text: <>Use a <TextLink to="/features/polls">poll</TextLink> for the choices people care about, then add the winner as an activity.</> },
            { title: 'Leave space', text: 'One or two planned things a day is plenty. The best evenings usually aren’t on the list.' },
          ]}
        />
      </Section>

      <Section title="How does everyone stay up to date?">
        <p>
          Everyone looks at the same itinerary, and members are notified when the trip is updated. If Priya moves the museum from Tuesday to
          Wednesday, the plan on your phone shows Wednesday.
        </p>
        <p>
          During the trip, upcoming activities stay at the top and completed ones move to their own list. You can also switch on trip
          reminders when you create the trip. They arrive one week, three days and one day before it starts, and on the first day.
        </p>
      </Section>

      <Section title="Who can change what?">
        <p>Members run the plan, and the admin protects the trip. The person who creates the trip is its admin.</p>
        <Table
          head={['Action', 'Members', 'Admin']}
          rows={[
            ['Add, edit or delete activities', 'Yes', 'Yes'],
            ['Add expenses, polls, notes, photos and documents', 'Yes', 'Yes'],
            ['Change the trip’s name, dates or places', 'No', 'Yes'],
            ['Remove members or delete the trip', 'No', 'Yes'],
          ]}
        />
      </Section>

      <Section title="Can AI write the first draft?">
        <p>
          Yes. <TextLink to="/features/swee-ai-assistant">Swee</TextLink>, the assistant in GatherrGo, can suggest activities for the morning,
          afternoon and evening of each day that is still empty. You read the draft first and choose whether to add it. After that, the
          activities are yours to change like any others.
        </p>
      </Section>

      <Section title="What makes a group itinerary work?">
        <p>A good group plan is clear about times and relaxed about everything else.</p>
        <Checklist
          items={[
            'Write the meeting time, not only the start time. “Meet in the lobby at 8:40” beats “Tour at 9”.',
            'Put the address in the location, so nobody has to ask in the chat.',
            'Mark optional activities as optional in the title. People enjoy a trip more when they can skip something.',
            'Plan one meal together each day and leave the others open.',
            'Check opening days before you add a place. Many museums close one day a week.',
            'Give one person the final say when the group can’t decide.',
          ]}
        />
      </Section>
    </ContentPage>
  );
}
