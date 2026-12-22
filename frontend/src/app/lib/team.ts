/**
 * The people named on the site: About, /authors/:slug and blog author links all read this list.
 * Plain data, because react-router.config.ts also loads it to know which author pages to build.
 */
export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  location: string;
  /** File in src/assets/images (see teamPhotos.ts). */
  photo: string;
  /** Only what the About page says. */
  bio: string[];
  /** Personal LinkedIn profile, used as sameAs in the Person JSON-LD. */
  linkedIn?: string;
};

export const team: TeamMember[] = [
  {
    slug: 'ankan-nandi',
    name: 'Ankan Nandi',
    role: 'Founder',
    location: 'Bangalore, India',
    photo: 'team-ankan-nandi.webp',
    bio: [
      'Ankan Nandi is the Founder of GatherrGo and is based in Bangalore, India.',
      'GatherrGo was born from a simple observation: planning trips with friends often becomes messy and scattered across multiple chats and documents. Ankan and the team build one shared space where travel groups can plan, coordinate and relive their journeys together.',
    ],
    // TODO(person): add linkedIn once Ankan has agreed and sent the URL.
  },
  {
    slug: 'akash-yadav',
    name: 'Akash Yadav',
    role: 'Head of Technology',
    location: 'Seattle, United States',
    photo: 'team-akash-yadav.webp',
    bio: [
      'Akash Yadav is Head of Technology at GatherrGo and is based in Seattle, United States.',
      'The team focuses on a simple, trustworthy platform that makes shared moments easier to organize, with respect for user privacy and data security.',
    ],
    // TODO(person): add linkedIn once Akash has agreed and sent the URL.
  },
];

/** The team member behind an author name from the blogs API, if there is one. */
export const findAuthor = (name: string) =>
  team.find((member) => member.name.toLowerCase() === name.trim().toLowerCase());
