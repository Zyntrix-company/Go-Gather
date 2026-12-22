import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, SourceLink, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/compare/splitwise',
  title: 'Splitwise Alternative for Group Trips – GatherrGo',
  description:
    'GatherrGo vs Splitwise for group trips: a sourced feature table, what each app does better, and when Splitwise is the one you should pick.',
  breadcrumb: 'GatherrGo vs Splitwise',
  faqs: [
    {
      q: 'Is GatherrGo a full replacement for Splitwise?',
      a: 'For the shared costs of a trip, it can be. For rent, monthly bills or paying friends through the app, no. GatherrGo has no recurring expenses, no payment integrations and no export.',
    },
    {
      q: 'Can I move my Splitwise groups to GatherrGo?',
      a: 'No, there is no import. Finish and settle the current trip in Splitwise, and start the next one in GatherrGo.',
    },
    {
      q: 'Can we use both?',
      a: 'Yes. Some groups plan in GatherrGo and keep their long-running Splitwise group for money. Choose one app for the expenses, so that no cost is counted twice.',
    },
  ],
  related: [
    { to: '/features/split-expenses', name: 'Split expenses', text: 'How splitting works in GatherrGo.' },
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'The part Splitwise doesn’t cover.' },
    { to: '/plan/friends-road-trip', name: 'Road trip with friends', text: 'A worked example of shared costs.' },
    { to: '/compare/wanderlog', name: 'GatherrGo vs Wanderlog', text: 'The other app people ask about.' },
  ],
};

export const meta = () => contentPageMeta(page);

const APP_STORE = 'https://apps.apple.com/us/app/splitwise/id458023433';
const PRO = 'https://www.splitwise.com/pro';

export default function Splitwise() {
  return (
    <ContentPage
      page={page}
      heading={<>GatherrGo vs Splitwise <span className="text-teal-600">for group trips</span></>}
      intro="Splitwise is an expense app that also works for trips. GatherrGo is a trip app that also splits expenses. Pick Splitwise if the money is the whole job, and GatherrGo if your group also needs the plan, the documents and the votes in the same place."
    >
      <Section title="How do they compare?">
        <p>
          The biggest difference is scope. This table covers what matters on a trip. We checked the Splitwise column on 22 December 2026 against its{' '}
          <SourceLink href={APP_STORE}>App Store listing</SourceLink>, <SourceLink href="https://www.splitwise.com/">website</SourceLink> and{' '}
          <SourceLink href={PRO}>Pro page</SourceLink>. “Not listed” means those pages don’t mention it.
        </p>
        <Table
          head={['Feature', 'GatherrGo', 'Splitwise']}
          rows={[
            ['Ways to split', 'Equally, by amount, by percent', 'Equally, by exact amounts, percentages or shares'],
            ['Several payers on one expense', 'No', 'Yes'],
            ['Fewer payments to settle', 'Yes, per currency', 'Yes (“Simplify debts”)'],
            ['Several currencies', 'Yes, each kept separate', 'Yes, 100+ currencies'],
            ['Currency conversion', 'No', 'Yes, with Splitwise Pro'],
            ['Receipt scanning', 'No', 'Yes, with Splitwise Pro'],
            ['Recurring bills', 'No', 'Yes'],
            ['Payments from the app', 'No, records only', 'Venmo and PayPal (US), Paytm (India)'],
            ['Export', 'No', 'CSV'],
            ['Offline entry', 'No', 'Yes'],
            ['Web version', 'No', 'Yes'],
            ['Shared itinerary', 'Yes', 'Not listed'],
            ['Trip documents', 'Yes, with Gmail, Outlook and Drive import', 'Not listed'],
            ['Polls', 'Yes', 'Not listed'],
            ['Trip photos and videos', 'Yes', 'Not listed'],
            ['AI trip planning', 'Yes, Swee', 'Not listed'],
          ]}
        />
      </Section>

      <Section title="What does Splitwise do better?">
        <p>
          Splitwise is stronger at everything that is only about money. It has been built around shared expenses, and it shows.
        </p>
        <Checklist
          items={[
            'It handles more cases: several payers, shares, recurring bills and balances with one person across many groups.',
            'It works on the web and takes new expenses offline, which is useful in the mountains.',
            'You can pay some friends directly, if you’re in the US or India.',
            'You can export your data as a CSV file.',
            'With Splitwise Pro, it scans receipts, converts currencies, shows charts and searches your expense history.',
          ]}
        />
      </Section>

      <Section title="What does GatherrGo do better?">
        <p>
          GatherrGo keeps the costs next to the trip they belong to. The expense for the kayak tour can be linked to the kayak tour in the{' '}
          <TextLink to="/features/shared-itinerary">itinerary</TextLink>, and the voucher sits in the same trip.
        </p>
        <Checklist
          items={[
            'The group plans, votes and pays its share in one app and not in three.',
            'Add as many expenses as your trip needs: fuel, coffees, tolls and tickets, on the day you pay for them.',
            'Currencies are never mixed. What you owe in yen stays in yen, with no exchange rate to argue about.',
            'Bookings can be imported from Gmail, Outlook or Google Drive and opened by every member.',
            'After the trip, the photos and the plan stay together.',
          ]}
        />
      </Section>

      <Section title="When should you pick Splitwise instead?">
        <p>Pick Splitwise if one of these describes you. It’s the better tool for the job.</p>
        <Checklist
          items={[
            'You share rent, utilities or groceries at home, month after month.',
            'You want one total with a friend across trips, dinners and loans.',
            'You need everything converted into one currency.',
            'You need a file for your records or for an employer.',
            'Somebody in the group wants to use a computer and not a phone.',
          ]}
        />
      </Section>

      <Section title="When does GatherrGo fit better?">
        <p>
          Choose GatherrGo when the money is only one of the things you have to organize. A typical case: six friends, five days, two cities,
          a house, train tickets, and nobody who wants to be the travel agent.
        </p>
        <p>
          In that group, the question “who owes whom?” comes up once a day. “What time is the train, and who has the ticket?” comes up every
          hour. An expense app answers the first one. GatherrGo is built to answer both. The{' '}
          <TextLink to="/features/split-expenses">split expenses page</TextLink> shows how the money part works, including what it can’t do.
        </p>
      </Section>

      <Section title="What about the price?">
        <p>
          GatherrGo is free to download, and all of its features are free to use today. Splitwise is free on iPhone, Android and the web, with an
          optional subscription called Splitwise Pro. Its Pro page lists adding “as many expenses as you like each day” as a Pro benefit. We
          don’t quote a price here, because the App Store says it varies by plan and country.
        </p>
      </Section>
    </ContentPage>
  );
}
