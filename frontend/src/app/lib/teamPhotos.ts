import type { TeamMember } from './team';

const photos = import.meta.glob<string>('../../assets/images/team-*.webp', { eager: true, import: 'default' });

/** URL of a team photo. All are 860x645. */
export const teamPhoto = (member: TeamMember) => photos[`../../assets/images/${member.photo}`];
