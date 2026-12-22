import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/features/swee-ai-assistant',
  title: 'AI Group Trip Planner – GatherrGo',
  description:
    "Meet Swee, the AI assistant in GatherrGo. Describe your group trip and Swee drafts a day-by-day itinerary that you check before it's saved.",
  breadcrumb: 'Swee AI assistant',
  faqs: [
    {
      q: 'Does Swee cost anything?',
      a: 'Swee is free to use today. It has hourly and daily usage limits, and the app tells you when you can continue.',
    },
    {
      q: 'Can Swee book flights or hotels?',
      a: 'No. Swee suggests and plans, but it doesn’t book or pay for anything. Book on the site you prefer, then add the confirmation to the trip’s documents.',
    },
    {
      q: 'Is Swee in our group chat?',
      a: 'No. Swee talks to one person at a time. When you save its plan to the trip, everybody on the trip sees the activities.',
    },
    {
      q: 'Which languages does Swee speak?',
      a: 'Swee replies in the language you write in. The rest of the app is in English.',
    },
    {
      q: 'Can Swee be wrong?',
      a: 'Yes. Like any AI, it can get opening hours, distances or facts wrong. Check anything you’ll depend on with the place itself.',
    },
  ],
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'Where Swee’s plan is saved.' },
    { to: '/features/polls', name: 'Polls', text: 'Let the group choose between Swee’s ideas.' },
    { to: '/compare/wanderlog', name: 'GatherrGo vs Wanderlog', text: 'Two approaches to planning a trip.' },
    { to: '/help', name: 'Help', text: 'Short answers on using Swee.' },
  ],
};

export const meta = () => contentPageMeta(page);

// TODO(person): add a real screenshot of a Swee itinerary draft to this page.
export default function SweeAiAssistant() {
  return (
    <ContentPage
      page={page}
      heading={<>Swee, the <span className="text-teal-600">AI group trip planner</span> in GatherrGo</>}
      intro="Swee is an AI assistant that helps you plan a group trip. Tell it where you’re going, when and with whom, and it drafts a day-by-day itinerary. You read the draft first, and it goes into your trip only when you say yes."
    >
      <Section title="What can Swee do?">
        <p>Swee answers travel questions and prepares things for you to approve.</p>
        <Checklist
          items={[
            'Answer questions about a destination: the best season, sights, local food, customs, packing.',
            'Set up a new trip or event from what you tell it.',
            'Plan each empty day of a trip, with something for the morning, afternoon and evening.',
            'Add activities you list, with dates and times.',
            'Change a trip’s name, dates or destination when you ask.',
            'Save a note to a trip or event.',
            'Read a PDF, photo or text file you attach, such as an itinerary from a travel agent.',
          ]}
        />
      </Section>

      <Section title="What can’t Swee do?">
        <p>Swee doesn’t book, buy or decide for you. It’s better to know that before you start.</p>
        <Table
          head={['Swee doesn’t', 'Do this instead']}
          rows={[
            ['Book flights, hotels or tables', 'Book on your usual site and add the confirmation to the trip'],
            ['Give exact prices', 'Treat its price ranges as a rough guide and check the current price'],
            ['Move or delete activities you already have', 'Edit them yourself in the itinerary'],
            ['Invite people', 'Use Members in the trip'],
            ['Help with things outside travel and events', 'Ask another assistant'],
          ]}
        />
      </Section>

      <Section title="How do you plan a trip with Swee?">
        <p>Open the Swee tab, or tap the Swee button on a trip or event, and write what you want in your own words.</p>
        <Steps
          items={[
            { title: 'Describe the trip', text: '“Five of us want four days in Porto in June. We like food and don’t want to rush.” You can type or dictate.' },
            { title: 'Fill in the short form', text: 'Swee asks for the dates, the number of adults, kids and seniors, your group type, budget level and focus, such as food, nature or nightlife.' },
            { title: 'Read the draft', text: 'You see the plan before anything is saved. Ask questions, or ask for different ideas.' },
            { title: 'Add it to the trip', text: 'Confirm, and the activities appear in the shared itinerary for the whole group.' },
          ]}
        />
      </Section>

      <Section title="Why does Swee ask before it saves?">
        <p>
          Because the trip belongs to the whole group. An assistant that changes a shared plan by itself would surprise five other people. So
          Swee shows a card with what it’s about to create, and nothing happens until you confirm.
        </p>
        <p>
          It also leaves your existing activities alone. If Tuesday already has a plan, Swee fills the days that are still empty.
        </p>
      </Section>

      <Section title="What should you ask to get a good plan?">
        <p>Give Swee the facts that a friend who knows the city would ask you for.</p>
        <Checklist
          items={[
            'Who is coming: ages, small children, anyone who can’t walk far.',
            'The pace: “two things a day” or “we want to see everything”.',
            'What you’ve already booked, and when you arrive and leave.',
            'What you don’t want: early mornings, long drives, crowds.',
            'The budget level, so it doesn’t suggest five fine-dining evenings.',
          ]}
        />
        <p>
          Then treat the answer as a first draft. Check opening times, take out half of it if it feels full, and put the big choices to a{' '}
          <TextLink to="/features/polls">poll</TextLink>. The group knows things that an AI doesn’t, like who needs coffee before anyone may
          speak to them.
        </p>
      </Section>
    </ContentPage>
  );
}
