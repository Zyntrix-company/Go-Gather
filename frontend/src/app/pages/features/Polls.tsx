import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/features/polls',
  title: 'Group Trip Poll App – GatherrGo',
  description:
    'Settle dates, places and dinner with a group trip poll. Ask a question, add up to 10 options and watch the votes come in, inside your trip.',
  breadcrumb: 'Polls',
  faqs: [
    {
      q: 'Can I vote for more than one option?',
      a: 'No. Each member has one vote per poll. You can change it or take it back while the poll is active.',
    },
    {
      q: 'Is voting anonymous?',
      a: 'A poll shows how many votes each option has, not a list of names. In a small group people can often guess, so ask sensitive questions privately, such as how much each person can spend.',
    },
    {
      q: 'Can a poll close by itself?',
      a: 'No, there is no automatic deadline. Say in the question when you’ll close it, then mark the poll as complete. You can make it active again if something changes.',
    },
    {
      q: 'Can people vote without the app?',
      a: 'No. Voting is for members of the trip or event, so they need the app and an account. An invite link shows the trip’s basic details, not its polls.',
    },
  ],
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'Where the winning option goes next.' },
    { to: '/features/split-expenses', name: 'Split expenses', text: 'Share the cost of what you decided.' },
    { to: '/plan/bachelor-bachelorette-trip', name: 'Bachelor and bachelorette trips', text: 'A trip with a lot of votes.' },
    { to: '/help', name: 'Help', text: 'Short answers on polls and voting.' },
  ],
};

export const meta = () => contentPageMeta(page);

// TODO(person): add a real screenshot of a poll with votes to this page.
export default function Polls() {
  return (
    <ContentPage
      page={page}
      heading={<>A group trip poll <span className="text-teal-600">that ends the debate</span></>}
      intro="A poll turns “I’m easy, whatever you all want” into a decision. In GatherrGo, any member can ask a question inside the trip, everyone gets one vote, and the group sees the result as votes come in."
    >
      <Section title="How do you create a poll?">
        <p>Open Polls in a trip or event, ask one question and add the options. It takes less time than reading the chat about it.</p>
        <Steps
          items={[
            { title: 'Ask one question', text: '“Which weekend in May?” works. “When and where should we go?” is two polls.' },
            { title: 'Add 2 to 10 options', text: 'Three or four are best. More options split the vote.' },
            { title: 'Let people vote', text: 'Each member taps an option. Tapping another one moves the vote, and tapping the same one again removes it.' },
            { title: 'Complete the poll', text: 'Close it when enough people have voted. The result stays in the trip for anyone who asks later.' },
          ]}
        />
      </Section>

      <Section title="What should a group vote on?">
        <p>Vote on choices that affect everyone and have a few realistic answers. Let one person decide the rest.</p>
        <Table
          head={['Vote on it', 'Let one person decide']}
          rows={[
            ['Travel dates', 'Which airline website to use'],
            ['Destination, from a shortlist', 'The order of museum rooms'],
            ['The type of stay: house, hotel or hostel', 'Which supermarket to visit'],
            ['The one big activity', 'Who sits where in the car'],
            ['Where to have the special dinner', 'Where to have Tuesday’s lunch'],
          ]}
        />
      </Section>

      <Section title="In which order should you decide?">
        <p>
          Decide on dates first, then budget, then the destination. Each answer narrows the next question. It’s painful to fall in love with a
          place and learn that half the group can’t come that week.
        </p>
        <p>
          Budget is the exception to polling. People rarely say in front of friends that a price is too high. Ask everyone privately for the
          most they want to spend, take the lowest comfortable number and offer only options that fit it. Then the vote is about taste and
          not about money.
        </p>
      </Section>

      <Section title="How do you write a poll people answer?">
        <p>Make every option something the group could book tomorrow.</p>
        <Checklist
          items={[
            'Be specific: “Lisbon, 12–15 June, stay in Alfama” and not “somewhere sunny”.',
            'Add a rough cost to each option when cost is part of the choice.',
            'Leave out options you already know are impossible for someone.',
            'Say when you’ll close it: “Voting ends Thursday night.”',
            'Say what happens in a tie. The organizer’s vote counting double is a fair rule.',
          ]}
        />
      </Section>

      <Section title="What if someone doesn’t vote?">
        <p>
          Close the poll anyway. Silence until the deadline means “I’m fine with either”, as long as you said so at the start. A trip that
          waits for the last vote usually waits until the good places are booked.
        </p>
        <p>
          Give people a fair chance first: two or three days for a normal question, a week for the dates. If one person’s answer really
          matters, such as the bride’s or the only driver’s, call them.
        </p>
      </Section>

      <Section title="What happens after the vote?">
        <p>
          Turn the result into a plan the same day. Add the winner to the{' '}
          <TextLink to="/features/shared-itinerary">shared itinerary</TextLink>, book it, and add the cost to the trip so that it can be split.
          The poll is only useful if something follows from it.
        </p>
        <p>
          Polls work the same way in events. Use one to choose the restaurant for a birthday, the gift for a wedding or the evening that suits
          the family best.
        </p>
      </Section>
    </ContentPage>
  );
}
