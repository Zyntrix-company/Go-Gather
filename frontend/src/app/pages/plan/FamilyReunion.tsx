import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, SourceLink, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/plan/family-reunion',
  title: 'Family Reunion Trip Planner – GatherrGo',
  description:
    'Plan a family reunion trip across households: choose dates by poll, share one itinerary, keep bookings together and split the costs fairly.',
  breadcrumb: 'Family reunion',
  faqs: [
    {
      q: 'Does every family member need the app?',
      a: 'No. One adult per household is enough to follow the plan, vote and add costs. Anyone who wants to see or change the trip themselves needs the app and an account.',
    },
    {
      q: 'Our reunion is one afternoon. Can we still use GatherrGo?',
      a: 'Yes. Create an event and choose Family as the type. Events have a date, time, place, members, expenses, polls, documents, photos and notes, but no day-by-day itinerary.',
    },
    {
      q: 'Can we split costs by household?',
      a: 'There’s no household setting. Add one adult per household to the split and use amounts or percentages, so that a family of five pays more than a couple.',
    },
  ],
  related: [
    { to: '/features/trip-documents', name: 'Trip documents', text: 'Every household’s bookings in one trip.' },
    { to: '/features/polls', name: 'Polls', text: 'Find the weekend that suits most people.' },
    { to: '/features/split-expenses', name: 'Split expenses', text: 'Share costs by amount or percent.' },
    { to: '/features/swee-ai-assistant', name: 'Swee AI assistant', text: 'Draft a plan for adults, kids and seniors.' },
  ],
};

export const meta = () => contentPageMeta(page);

export default function FamilyReunion() {
  return (
    <ContentPage
      page={page}
      heading={<>A family reunion trip <span className="text-teal-600">without the 200-message chat</span></>}
      intro="To plan a family reunion trip, choose the date first, agree on a budget per household, book one place with room for everybody and plan one shared activity a day. Start 6 to 12 months ahead, because school holidays and big houses fill up early."
    >
      <Section title="Is your reunion a trip or an event?">
        <p>If people stay overnight, plan it as a trip. If it’s one gathering on one day, plan it as an event.</p>
        <Table
          head={['In GatherrGo', 'Trip', 'Event']}
          rows={[
            ['Dates', 'Start and end date', 'One date and time'],
            ['Day-by-day itinerary', 'Yes', 'No'],
            ['Members, polls and notes', 'Yes', 'Yes'],
            ['Expenses and documents', 'Yes', 'Yes'],
            ['Photos and videos', 'Yes', 'Yes'],
            ['Good for', 'A long weekend in a rented house', 'A picnic, dinner or anniversary party'],
          ]}
        />
      </Section>

      <Section title="How do you plan a family reunion step by step?">
        <p>Think in households, not in people. Six decision makers are easier to handle than twenty-six.</p>
        <Steps
          items={[
            { title: 'Choose one contact per household', text: 'That person answers for their family and passes news on. Invite them to the trip by SMS, email or WhatsApp.' },
            { title: 'Find the date', text: <>Offer three or four weekends in a <TextLink to="/features/polls">poll</TextLink>. Check school holidays first, and call the oldest relatives yourself.</> },
            { title: 'Agree on a budget per household', text: 'Ask each contact privately what is comfortable. A student and a couple with two salaries shouldn’t have to argue about it in public.' },
            { title: 'Pick a place in the middle', text: 'Look at the longest journey, not the average one. Grandparents and toddlers notice every extra hour.' },
            { title: 'Book the stay', text: 'Check ground-floor bedrooms, bathrooms, parking and a table where everyone fits. Add the confirmation to the trip.' },
            { title: 'Share the plan', text: 'Add arrivals, meals and one shared activity a day to the itinerary, so nobody has to ask an aunt who has to ask an uncle.' },
          ]}
        />
      </Section>

      <Section title="How much should you plan for each day?">
        <p>
          Plan one thing for everybody each day and leave the rest free.{' '}
          <SourceLink href="https://www.aarp.org/travel/vacation-ideas/family/family-reunion-planning-tips/">AARP</SourceLink> and{' '}
          <SourceLink href="https://mwg.aaa.com/via/travel-tips/plan-family-reunion">AAA</SourceLink> both have good lists of ideas if you
          need inspiration.
        </p>
        <Checklist
          items={[
            'Morning: something optional for early risers, such as a walk or a trip to the bakery.',
            'Midday: quiet time. Small children and grandparents need it, and everyone else enjoys it.',
            'Afternoon: the shared activity. Choose something with a role for those who can’t walk far.',
            'Evening: one long meal together. Give each household one evening to cook or to order.',
          ]}
        />
        <p>
          If you want a first draft, <TextLink to="/features/swee-ai-assistant">Swee</TextLink> asks how many adults, kids and seniors are
          coming and suggests activities for each day. Check the walking distances yourself.
        </p>
      </Section>

      <Section title="How do you split the costs between households?">
        <p>
          Split the house by rooms or by people, split food by the number who eat, and let each household pay its own travel. Write the rule
          in a note before you book.
        </p>
        <p>
          For example, with made-up numbers: a house costs 1,200 for the weekend. A family of four takes two rooms, and two couples take one
          room each. Split by rooms, the family pays 600 and each couple 300. In GatherrGo, add one expense, choose one adult from each
          household and enter those amounts. The app then keeps the balance for the rest of the weekend, including the groceries.
        </p>
        <p>
          If some relatives travel from abroad, each currency stays separate. The flights somebody paid in dollars don’t get mixed up with the
          house you paid in euros.
        </p>
      </Section>

      <Section title="What do people forget?">
        <p>Usually the small things that only one person knows. Put them in a note that everybody on the trip can read.</p>
        <Checklist
          items={[
            'Allergies, medication that must stay cold, and the nearest pharmacy',
            'High chairs, travel cots and car seats: who brings which one',
            'Wi-Fi name, door code and the parking rules',
            'A rain plan for the shared activity',
            'A list of who is related to whom, for the new partners',
            'One photo of everybody, taken on the first day, before someone has to leave early',
          ]}
        />
      </Section>
    </ContentPage>
  );
}
