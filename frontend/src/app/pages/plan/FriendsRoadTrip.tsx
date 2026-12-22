import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, SourceLink, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/plan/friends-road-trip',
  title: 'Road Trip With Friends Planner – GatherrGo',
  description:
    'Plan a road trip with friends: pick the stops together, share the driving, split fuel and stays, and keep every booking in one shared trip.',
  breadcrumb: 'Road trip with friends',
  faqs: [
    {
      q: 'Does GatherrGo plan the driving route?',
      a: 'No. Use a maps app for the route, distances and traffic. GatherrGo holds what the group shares: the stops by day, bookings, costs, votes and photos.',
    },
    {
      q: 'Should the car owner pay for fuel?',
      a: 'Usually not. Most groups split fuel, tolls and parking equally among everyone in the car, and some pay the owner a little extra for wear. Agree on it before you leave.',
    },
    {
      q: 'Will the app work where there’s no signal?',
      a: 'Don’t count on it. GatherrGo needs a connection. Save maps and tickets on your phone, and carry the addresses for the night on paper or as a screenshot.',
    },
  ],
  related: [
    { to: '/features/split-expenses', name: 'Split expenses', text: 'Fuel, tolls, stays and snacks.' },
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'Stops by day, open to everyone.' },
    { to: '/features/trip-documents', name: 'Trip documents', text: 'Rental papers and booking confirmations.' },
    { to: '/compare/splitwise', name: 'GatherrGo vs Splitwise', text: 'If the money is the main thing.' },
  ],
};

export const meta = () => contentPageMeta(page);

export default function FriendsRoadTrip() {
  return (
    <ContentPage
      page={page}
      heading={<>A road trip with friends, <span className="text-teal-600">planned by all of you</span></>}
      intro="To plan a road trip with friends, agree on the days you have, choose the stops you can’t miss, limit the driving per day, and decide how to split fuel and stays before you leave. The rest can happen on the road."
    >
      <Section title="How do you plan a road trip with friends?">
        <p>Work from the time you have to the places you want to see, not the other way around.</p>
        <Steps
          items={[
            { title: 'Fix the days', text: 'Count full days, not the evening you leave. A long weekend has two real days in it.' },
            { title: 'Let everyone name one stop', text: <>Each person picks one place they really want. Put the extras in a <TextLink to="/features/polls">poll</TextLink>.</> },
            { title: 'Put the stops on a map', text: 'Use a maps app to check the order and the driving time. Drop whatever makes you zigzag.' },
            { title: 'Add each stop to the trip', text: 'Create the trip in GatherrGo, add the locations, and give each stop a date. Everybody in both cars sees the same plan.' },
            { title: 'Book the nights that matter', text: 'Reserve the first night, the last night and anything in a small town. Keep one night flexible if your group likes surprises.' },
            { title: 'Agree on the money', text: 'Decide what is shared: fuel, tolls, parking, stays and groceries are the usual list.' },
          ]}
        />
      </Section>

      <Section title="How far should you drive each day?">
        <p>
          Four to five hours of driving is a full day once you add lunch, photos and the wrong exit. Plan one long day at most, and put a short
          one after it.
        </p>
        <p>
          Stop about every two hours or 100 miles (160 km). That is the advice of road safety offices such as{' '}
          <SourceLink href="https://trafficsafety.ny.gov/tips-prevent-drowsy-driving">New York State’s</SourceLink>, which also suggests changing
          drivers when you stop. A tired driver isn’t helped by loud music.
        </p>
        <Table
          head={['Role', 'What they do']}
          rows={[
            ['Driver', 'Drives, and has the last word on stopping'],
            ['Navigator', 'Watches the route, answers the driver’s phone'],
            ['Music', 'One person per leg, no votes, no skipping'],
            ['Snacks', 'Keeps water and food within reach'],
          ]}
        />
      </Section>

      <Section title="How do you split fuel and other costs?">
        <p>
          Split fuel, tolls and parking equally among the people in the car, and split stays among the people who sleep there. Add each cost when
          you pay it, because nobody can reconstruct four fuel stops from memory.
        </p>
        <p>
          An example with made-up numbers: four friends spend 160 on fuel, 24 on tolls and 16 on parking. That is 200, or 50 each. If one friend
          joins only for the second half, leave them out of the fuel stops before they got in. In{' '}
          <TextLink to="/features/split-expenses">GatherrGo expenses</TextLink> you pick who shares each one, and the balance shows who still owes
          what.
        </p>
        <p>
          Crossing a border? Each currency keeps its own balance, so fuel in Swiss francs and fuel in euros stay apart. Take turns paying if you
          can. The balances stay small, and one person’s card doesn’t carry the whole trip.
        </p>
      </Section>

      <Section title="What should you sort out before you leave?">
        <p>Do this a week before, while there’s still time to fix something.</p>
        <Checklist
          items={[
            'Insurance: is every driver covered? With a rental car, is every driver named in the contract?',
            'Licenses: does anybody need an international permit?',
            'The car: tires, oil, lights, spare wheel, and the documents that belong in it.',
            'Road rules where you’re going: toll stickers, winter tires, low-emission zones.',
            'Phone chargers for the car, and downloaded maps for areas without signal.',
            <>The rental agreement and the booking confirmations in the trip’s <TextLink to="/features/trip-documents">documents</TextLink>, so they aren’t only on the driver’s phone.</>,
            'Luggage: one bag each, and soft bags fit better than suitcases.',
          ]}
        />
      </Section>

      <Section title="How do you stay friends in a small car?">
        <p>
          Take a break from each other. A stop where everybody walks off alone for an hour does more for the mood than any playlist. Say what bothers
          you while it’s still small, change seats every day, and let the person who is hungry decide when to stop for food.
        </p>
      </Section>
    </ContentPage>
  );
}
