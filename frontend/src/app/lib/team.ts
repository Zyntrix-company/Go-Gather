/** The people named on the site. About shows them, and blog posts by one of them link to About. */
export type TeamMember = {
  name: string;
  role: string;
  location: string;
  /** File in src/assets/images (see teamPhotos.ts). */
  photo: string;
};

export const team: TeamMember[] = [
  {
    name: 'Ankan Nandi',
    role: 'Founder',
    location: 'Bangalore, India',
    photo: 'team-ankan-nandi.webp',
  },
  {
    name: 'Akash Yadav',
    role: 'Head of Technology',
    location: 'Seattle, United States',
    photo: 'team-akash-yadav.webp',
  },
];

/** The team member behind an author name from the blogs API, if there is one. */
export const findAuthor = (name: string) =>
  team.find((member) => member.name.toLowerCase() === name.trim().toLowerCase());
