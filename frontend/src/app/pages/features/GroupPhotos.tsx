import React from 'react';
import { Checklist, ContentPage, contentPageMeta, PhoneShot, Section, Steps, Table, TextLink, type ContentPageInfo } from '../../components/ContentPage';
import albumImage1 from '../../../assets/images/trip-album-profile-tokyo-kyoto.webp';
import albumImage2 from '../../../assets/images/trip-album-profile-dubai-petra.webp';

const page: ContentPageInfo = {
  path: '/features/group-photos',
  title: 'Group Trip Photo Sharing – GatherrGo',
  description:
    "Collect everyone's trip photos and videos in one place, sorted by trip and activity, then look back on them in your gallery after you get home.",
  breadcrumb: 'Group photos',
  faqs: [
    {
      q: 'Can I download everyone’s photos?',
      a: 'No. You can view photos in GatherrGo, but the app has no export or bulk download. If you want the original files, ask the group to share those through a cloud folder too.',
    },
    {
      q: 'Can I add videos?',
      a: 'Yes, to the trip or event. An activity in the itinerary takes photos only.',
    },
    {
      q: 'Are my photos public?',
      a: 'No. Trip members see the trip’s photos, and friends you’ve accepted can open your gallery. People who aren’t your friends can’t.',
    },
    {
      q: 'Is there a limit?',
      a: 'Yes, there is a limit on photos and videos for each trip and event, and the app shows it when you add media. Choose your favorites and leave the 40 near-identical sunsets on your phone.',
    },
  ],
  related: [
    { to: '/features/trip-documents', name: 'Trip documents', text: 'Tickets and bookings have their own place.' },
    { to: '/features/shared-itinerary', name: 'Shared itinerary', text: 'The activities your photos belong to.' },
    { to: '/plan/bachelor-bachelorette-trip', name: 'Bachelor and bachelorette trips', text: 'A plan from budget to photos.' },
    { to: '/help', name: 'Help', text: 'Short answers on photos and albums.' },
  ],
};

export const meta = () => contentPageMeta(page);

export default function GroupPhotos() {
  return (
    <ContentPage
      page={page}
      heading={<>Group trip photo sharing <span className="text-teal-600">that stays organized</span></>}
      intro="GatherrGo gives a trip one place for everyone’s photos and videos. Each member adds their own, the pictures stay with the trip, and you can find them again long after the group chat has moved on."
    >
      <Section title="How do you collect photos from everyone?">
        <p>Each person adds their own pictures to the same trip, so nobody has to gather and resend them.</p>
        <Steps
          items={[
            { title: 'Open Media in the trip', text: 'Everybody who has joined the trip can add to it.' },
            { title: 'Add photos and videos', text: 'Take one with the camera, choose from your phone or import from Google Drive.' },
            { title: 'Put them in order', text: 'Rearrange the pictures, and set a favorite as the trip’s banner.' },
          ]}
        />
      </Section>

      <Section title="Where can photos go?">
        <p>Photos can belong to the whole trip, to one activity or to an album of your own.</p>
        <Table
          head={['Place', 'What fits there', 'Videos']}
          rows={[
            ['Trip or event', 'The best of the whole trip, from everyone', 'Yes'],
            ['Activity', 'Pictures of one thing you did, such as the cooking class', 'No'],
            ['Your own album', 'A personal selection, even from several trips', 'Yes'],
          ]}
        />
      </Section>

      <div className="flex items-start justify-center gap-4 md:gap-8">
        <PhoneShot src={albumImage1} width={520} height={1120} alt="GatherrGo profile with albums from trips to Tokyo and Kyoto" />
        <PhoneShot src={albumImage2} width={520} height={1132} alt="GatherrGo profile with albums from trips to Dubai and Petra" />
      </div>

      <Section title="What happens to the photos after the trip?">
        <p>
          The trip moves to your Gallery tab, which groups the photos of past trips and events. You can open one and look back at it, or
          create your own albums there.
        </p>
        <p>
          Friends you’ve accepted in GatherrGo can visit your gallery, like an album and leave a comment. It’s a quiet way to share a trip
          with the people who ask “how was it?”, without posting it to everyone you’ve ever met.
        </p>
      </Section>

      <Section title="Who can see them?">
        <p>
          Two groups can: the members of the trip, and the friends of the people who were on it. Your gallery is closed to anyone who isn’t
          an accepted friend.
        </p>
        <p>
          That means a photo in the trip can be seen by more people than those who traveled. If a picture should stay within the group, don’t
          add it. This matters most for <TextLink to="/plan/bachelor-bachelorette-trip">bachelor and bachelorette trips</TextLink>, and for
          pictures of other people’s children.
        </p>
      </Section>

      <Section title="How is this different from a chat or a cloud album?">
        <p>
          The photos sit with the rest of the trip: the itinerary, the people and the costs. A chat is quick, but pictures disappear under
          the next hundred messages. A cloud album holds more files and lets you download them, but it knows nothing about the trip.
        </p>
        <p>
          Many groups use both. Put the pictures you’ll want to look at again in GatherrGo, and use a cloud folder when someone needs every
          original file in full size, for example to print a photo book.
        </p>
      </Section>

      <Section title="How do you end up with photos worth keeping?">
        <p>Choose while you travel, not months later. A few small habits are enough.</p>
        <Checklist
          items={[
            'Pick your best three to five pictures each evening and add only those.',
            'Take one photo of the whole group every day, even on the boring days.',
            'Hand the camera around. The person who always takes the photos is never in them.',
            'Photograph small things too: the menu, the train ticket, the view from the kitchen.',
            'Ask before you add a picture of someone. It takes five seconds and saves an argument.',
            'Give everyone a deadline after the trip. A week works well.',
          ]}
        />
      </Section>
    </ContentPage>
  );
}
