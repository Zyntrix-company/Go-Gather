import React from 'react';
import { Checklist, ContentPage, contentPageMeta, PhoneShot, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';
import balancesImage from '../../../assets/images/group-trip-balances-screen.webp';
import expensesImage from '../../../assets/images/group-expense-split-screen.webp';

const page: ContentPageInfo = {
  path: '/features/split-expenses',
  title: 'Split Travel Expenses App – GatherrGo',
  description:
    'Split travel expenses with your group: share costs equally, by amount or by percent, keep each currency separate and see who owes whom.',
  breadcrumb: 'Split expenses',
  faqs: [
    {
      q: 'Does GatherrGo convert currencies?',
      a: 'No. Each expense keeps the currency you paid in, and each currency has its own balance and settlements. If you want to settle everything in one currency, agree on a rate with your group and record the settlements yourselves.',
    },
    {
      q: 'Can I pay my friends inside the app?',
      a: 'No. GatherrGo records who paid whom, but it doesn’t move money. Pay by bank transfer, cash or any payment app, then record the settlement so the balance is right for everyone.',
    },
    {
      q: 'Can two people pay for one expense?',
      a: 'An expense has one payer. If two people shared a bill at the counter, add it as two expenses, one for the part each of them paid.',
    },
    {
      q: 'Who can add or change an expense?',
      a: 'Any member of the trip can add, edit or delete an expense, so nobody has to be the treasurer.',
    },
  ],
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'Link a cost to the activity it belongs to.' },
    { to: '/compare/splitwise', name: 'GatherrGo vs Splitwise', text: 'Which one fits your trip, with sources.' },
    { to: '/plan/friends-road-trip', name: 'Road trip with friends', text: 'How to split fuel, tolls and stays.' },
    { to: '/help', name: 'Help', text: 'Short answers on expenses and settling up.' },
  ],
};

export const meta = () => contentPageMeta(page);

export default function SplitExpenses() {
  return (
    <ContentPage
      page={page}
      heading={<>Split travel expenses <span className="text-teal-600">without the spreadsheet</span></>}
      intro="GatherrGo splits travel expenses inside the trip itself. Add what was paid and who shares it, and the app keeps a running balance of who owes whom until everyone has settled up."
    >
      <Section title="How do you split a travel expense?">
        <p>You add it once, choose who shares it, and the balances update for the whole group. It takes four steps.</p>
        <Steps
          items={[
            { title: 'Open Expenses in the trip', text: 'Every trip has its own expenses, so a weekend in Lisbon never mixes with last year’s ski trip.' },
            { title: 'Enter the cost', text: 'Add a description, the amount, the currency and a category such as food, transportation or accommodation.' },
            { title: 'Choose who paid and who shares it', text: 'Pick the payer, then select only the people who took part. Someone who skipped the boat tour doesn’t pay for it.' },
            { title: 'Choose the split', text: 'Split equally, by amount or by percent, and save. Everyone on the trip sees the expense.' },
          ]}
        />
      </Section>

      <div className="flex items-start justify-center gap-4 md:gap-8">
        <PhoneShot src={expensesImage} width={396} height={850} alt="GatherrGo expenses screen with dinner, surfing and car rental split between friends" />
        <PhoneShot src={balancesImage} width={405} height={850} alt="GatherrGo balances screen showing who owes whom on a group trip" />
      </div>

      <Section title="Which split should you use?">
        <p>Use an equal split for most things, and switch only when an equal split would feel unfair.</p>
        <Table
          head={['Split', 'Use it for', 'Example']}
          rows={[
            ['Equally', 'Costs everyone shared about the same', 'A taxi, groceries, a guide'],
            ['By amount', 'Bills where each person’s part is known', 'A dinner where one person had no wine'],
            ['By percent', 'Shares agreed in advance', 'A house where the couple in the big room pays more'],
          ]}
        />
      </Section>

      <Section title="How does GatherrGo work out who owes whom?">
        <p>
          It adds up what each person paid and what each person owes, then reduces the result to fewer payments.
        </p>
        <p>
          Here is an example with made-up numbers. Three friends share everything equally. Maya pays 90 euros for dinner, Tom pays 30 euros
          for taxis and Lena pays nothing. The total is 120 euros, so each share is 40. Maya is owed 50, Tom owes 10 and Lena owes 40. Two
          payments settle the trip: Lena pays Maya 40 and Tom pays Maya 10. Nobody has to work through every receipt.
        </p>
        <p>In the Balance tab, each person sees what they will pay and what they will receive.</p>
      </Section>

      <Section title="What happens when you spend in several currencies?">
        <p>
          Each currency keeps its own balance, and nothing is converted. A trip through France and the UK can end with one balance in euros
          and one in pounds.
        </p>
        <p>
          We do it this way because exchange rates cause arguments. The rate on your bank statement, the rate your friend got at the airport
          and the rate online today are all different. Keeping currencies apart means the numbers in the app match the numbers on the
          receipts. The currency list covers all standard world currencies, with common ones first.
        </p>
      </Section>

      <Section title="How do you settle up?">
        <p>
          Pay the person outside the app, then record it: open Expenses, go to the settlements for that member, tap Settle and confirm the
          amount. You can record part of the amount if that is all that was paid. Any member can record a settlement, so the balance doesn’t
          wait for one organizer.
        </p>
      </Section>

      <Section title="Tips for fewer money talks">
        <p>Most awkward moments come from surprises, so agree on a few things before you leave.</p>
        <Checklist
          items={[
            'Add each expense when it happens. Nobody remembers on Sunday what Friday’s snacks cost.',
            'Decide which costs are shared (stay, fuel, groceries) and which aren’t (shopping, extra drinks).',
            'Link a cost to its activity in the itinerary, so it’s clear what it was for.',
            <>Book something big early? Add it to the trip right away, and keep the receipt with your <TextLink to="/features/trip-documents">trip documents</TextLink>.</>,
            'Settle within a week of getting home, while everybody still has the trip in mind.',
          ]}
        />
      </Section>
    </ContentPage>
  );
}
