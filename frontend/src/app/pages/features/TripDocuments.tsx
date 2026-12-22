import React from 'react';
import { Checklist, ContentPage, contentPageMeta, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';

const page: ContentPageInfo = {
  path: '/features/trip-documents',
  title: 'Trip Document Organizer – GatherrGo',
  description:
    'Keep tickets, bookings and PDFs with the trip they belong to. Upload files or import them from Gmail, Outlook and Google Drive for the group.',
  breadcrumb: 'Trip documents',
  faqs: [
    {
      q: 'Does GatherrGo read my whole inbox?',
      a: 'It looks for attachments to import, only after you connect Gmail or Outlook. It lists PDF, JPEG and PNG attachments from the last 30 days, and you choose which ones to add.',
    },
    {
      q: 'Can I open documents without a connection?',
      a: 'Don’t rely on it. GatherrGo needs an internet connection, so save boarding passes and tickets to your phone or wallet app before you travel.',
    },
    {
      q: 'Can I download the documents again?',
      a: 'You can view documents in the app, but there is no export. Keep the original email or file as well.',
    },
    {
      q: 'Who can delete a document?',
      a: 'The person who uploaded it and the trip admin. Other members can open it but not rename or delete it.',
    },
  ],
  related: [
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'The plan that the bookings belong to.' },
    { to: '/features/group-photos', name: 'Group photos', text: 'A separate place for pictures and videos.' },
    { to: '/plan/family-reunion', name: 'Family reunion trip', text: 'Bookings from several households in one trip.' },
    { to: '/help', name: 'Help', text: 'Short answers on uploads and imports.' },
  ],
};

export const meta = () => contentPageMeta(page);

// TODO(person): add a real screenshot of a trip's Documents screen to this page.
export default function TripDocuments() {
  return (
    <ContentPage
      page={page}
      heading={<>A trip document organizer <span className="text-teal-600">your group can use</span></>}
      intro="GatherrGo keeps a trip’s documents inside the trip. Tickets, hotel confirmations and rental agreements sit next to the itinerary, and every member can open them, not only the person who booked."
    >
      <Section title="How do you add a document?">
        <p>Open Docs in the trip and choose where the file is. There are four ways to add one.</p>
        <Table
          head={['From', 'Good for']}
          rows={[
            ['Your phone', 'PDFs and files you’ve already saved'],
            ['Camera', 'Paper tickets, parking slips, a printed voucher'],
            ['Gmail or Outlook', 'Booking confirmations that came as attachments'],
            ['Google Drive', 'Files the group already keeps in Drive'],
          ]}
        />
        <p>
          You can also add documents while you create the trip, so the bookings you’ve already made are there when the others join. PDF, Word,
          Excel, PowerPoint, text, CSV, JPEG and PNG files are accepted.
        </p>
      </Section>

      <Section title="How does the email import work?">
        <p>You connect your mailbox, GatherrGo lists recent attachments, and you pick the ones to add.</p>
        <Steps
          items={[
            { title: 'Connect Gmail or Outlook', text: 'You sign in with Google or Microsoft and approve the access.' },
            { title: 'See recent attachments', text: 'The app lists PDF, JPEG and PNG attachments from the last 30 days.' },
            { title: 'Choose what to add', text: 'Select the boarding pass and leave the electricity bill. Nothing is added without you.' },
          ]}
        />
        <p>
          The import attaches files. It doesn’t read flight numbers or dates out of them, so add the important times to the{' '}
          <TextLink to="/features/shared-itinerary">shared itinerary</TextLink> yourself. If a booking is older than 30 days, or the details are
          in the email text and not in an attachment, save it as a PDF and upload it.
        </p>
      </Section>

      <Section title="Who can see and change trip documents?">
        <p>
          Every member of the trip can open its documents. Only the person who uploaded a file, or the trip admin, can rename or delete it.
          Members are notified when a document is added, so the group knows the train tickets are there.
        </p>
      </Section>

      <Section title="What should you keep in the trip, and what shouldn’t you?">
        <p>Share what the group needs and keep identity documents to yourself.</p>
        <Checklist
          items={[
            'Share: tickets for the group, the address and check-in instructions, the rental agreement, tour vouchers.',
            'Share: the travel insurance emergency number, if the group has one policy.',
            'Think first: passport and ID scans. Everyone on the trip can open what you add there.',
            'Keep separate: your own papers. GatherrGo has a personal Documents area in the menu that isn’t part of any trip.',
          ]}
        />
      </Section>

      <Section title="How do you keep documents easy to find?">
        <p>Name each file for the person who will look for it at a check-in desk with a queue behind them.</p>
        <p>
          “Hotel Porto 12–15 June” is easier to find than “confirmation_8841.pdf”. Put the date or place first, then what it is. Rename the
          file right after you upload it, because only you and the admin can do it later. Delete old versions when a booking changes. Two
          tickets with different times cause more trouble than no ticket at all.
        </p>
        <p>
          One more habit helps: the person who makes a booking adds the document the same day. If the job waits until the night before you
          leave, it falls to whoever is still awake.
        </p>
      </Section>

      <Section title="Which documents does a group trip need?">
        <p>Most groups need fewer than ten shared files. This list covers a typical trip.</p>
        <Checklist
          items={[
            'Flight, train or ferry tickets, one file per booking',
            'The confirmation for each place you stay, with the address and check-in time',
            'Car rental agreement and the names of the allowed drivers',
            'Tickets with a time slot, such as museums and tours',
            'Restaurant bookings for large tables',
            'Emergency contacts and any insurance details the group shares',
          ]}
        />
      </Section>
    </ContentPage>
  );
}
