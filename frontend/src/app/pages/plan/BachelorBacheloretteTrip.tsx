import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, SourceLink, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/plan/bachelor-bachelorette-trip',
  title: 'Bachelor and Bachelorette Trip Planner – GatherrGo',
  description:
    'Plan a bachelor or bachelorette trip step by step: agree the budget, vote on dates, book the stay, split the costs and keep the photos together.',
  breadcrumb: 'Bachelor and bachelorette trip',
  faqs: [
    {
      q: 'Who pays for the bride or groom?',
      a: 'There’s no fixed rule. Often the group shares the cost of the person getting married, and sometimes everyone pays their own way. Decide before anything is booked. In GatherrGo you can leave the guest of honor out of a split.',
    },
    {
      q: 'Should this be a trip or an event in GatherrGo?',
      a: 'Create a trip if you’re away for a night or longer, because trips have an itinerary. Create an event for a single evening or day.',
    },
    {
      q: 'Can I hide a surprise from the bride or groom?',
      a: 'Not inside a trip they’ve joined: every member sees the same activities, polls and expenses. Invite them after the planning is finished, or keep the surprise out of the trip.',
    },
  ],
  related: [
    { to: '/features/polls', name: 'Polls', text: 'Vote on the weekend and the big activity.' },
    { to: '/features/split-expenses', name: 'Split expenses', text: 'Share costs, with or without the guest of honor.' },
    { to: '/features/group-photos', name: 'Group photos', text: 'Collect the pictures you want to keep.' },
    { to: '/plan/friends-road-trip', name: 'Road trip with friends', text: 'If the party is on wheels.' },
  ],
};

export const meta = () => contentPageMeta(page);

export default function BachelorBacheloretteTrip() {
  return (
    <ContentPage
      page={page}
      heading={<>Plan a bachelor or bachelorette trip <span className="text-teal-600">everyone can afford</span></>}
      intro="To plan a bachelor or bachelorette trip, settle four things in this order: what the person getting married wants, who is coming, what everyone can spend, and the dates. Book after that, not before."
    >
      <Section title="When should you start planning?">
        <p>
          Start about six months ahead if people need flights, and about three months ahead for a weekend nearby.{' '}
          <SourceLink href="https://www.theknot.com/content/bachelorette-parties-planning-checklist">The Knot’s checklist</SourceLink> also
          begins six months out.
        </p>
        <Table
          head={['When', 'What to finish']}
          rows={[
            ['6 months before', 'Talk to the bride or groom, make the guest list, ask about budgets'],
            ['5 months before', 'Vote on the dates and choose the destination'],
            ['4 months before', 'Book the place to stay and tell people to book their travel'],
            ['2 months before', 'Reserve the main activity and the group dinner'],
            ['2 weeks before', 'Share the itinerary, the address and arrival times'],
            ['1 week after', 'Settle the costs and collect the photos'],
          ]}
        />
      </Section>

      <Section title="How do you plan it step by step?">
        <p>One person leads, and the group decides the things that cost money.</p>
        <Steps
          items={[
            { title: 'Ask the guest of honor three questions', text: 'What would you love to do? What would you hate? Who has to be there? Plan around those answers and not around a theme from the internet.' },
            { title: 'Ask about money in private', text: 'Message each person and ask for their comfortable maximum, including travel. Plan for the lowest number, or make the expensive parts optional.' },
            { title: 'Create the trip and invite the group', text: 'Make a trip in GatherrGo and invite people by SMS, email or WhatsApp. The guests often don’t know each other, so one shared place helps more than usual.' },
            { title: 'Vote on dates, then on the place', text: <>Use one <TextLink to="/features/polls">poll</TextLink> for each question, with three or four real options. Set a day when voting ends.</> },
            { title: 'Book the stay first', text: 'A house for ten sells out long before a table for ten does. Add the confirmation to the trip’s documents so everyone has the address.' },
            { title: 'Plan one big thing a day', text: 'Add it to the itinerary with a meeting time. Leave the rest open for naps, pools and late breakfasts.' },
          ]}
        />
      </Section>

      <Section title="How do you split the costs fairly?">
        <p>
          Agree on what is shared before the first booking, and write it in a note in the trip. Usually the house, group transport, groceries
          and the main activity are shared. Flights, shopping and bar tabs are personal.
        </p>
        <p>
          When the group treats the bride or groom, leave them out of those expenses. Here is an example with made-up numbers: seven people
          stay in a house that costs 840 in total. Split seven ways, it’s 120 each. If six people cover the guest of honor, it’s 140 each. Put
          both numbers in front of the group early, because an extra 20 is easy to accept in March and annoying to discover in June.
        </p>
        <p>
          Not everyone joins every activity either. In <TextLink to="/features/split-expenses">GatherrGo expenses</TextLink> you choose who
          shares each cost, so the person who skips the boat doesn’t pay for the boat.
        </p>
      </Section>

      <Section title="What should be on your checklist?">
        <p>Use this list in the last month, when small things get forgotten.</p>
        <Checklist
          items={[
            'Final guest list, with phone numbers and an emergency contact for each person',
            'Allergies, diets and anyone who doesn’t drink',
            'Arrival and departure times, and who shares a ride',
            'The house rules about noise and extra visitors',
            'A plan for getting home at night that doesn’t depend on a sober friend',
            'Passports and entry rules, if you’re crossing a border',
            'What may be posted online, and what may not',
          ]}
        />
      </Section>

      <Section title="What about the photos?">
        <p>
          Agree on it at the first dinner. Trip photos in GatherrGo can be seen by the members of the trip and, later, by friends who open a
          member’s gallery. Add the ones the couple will be happy to see again, and keep the others off the internet altogether. The{' '}
          <TextLink to="/features/group-photos">group photos page</TextLink> explains who can see what.
        </p>
      </Section>
    </ContentPage>
  );
}
