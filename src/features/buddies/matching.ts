export interface Buddy {
  id: string; name: string; age?: number; city: string; timezone: string; bio: string;
  interests: string[]; looking: string; emoji: string; color: string;
}
export interface ProfileForm { name: string; city: string; timezone: string; bio: string; looking: string; interests: string[] }
export const emptyProfile: ProfileForm = { name: '', city: '', timezone: 'UTC+2', bio: '', looking: 'Study partner', interests: ['Study', 'Music'] };
export const allInterests = ['Study', 'Gaming', 'Coding', 'Music', 'Reading', 'Design', 'Chess', 'Fitness', 'Languages', 'Science'];
export function findMatches(people: Buddy[], profile: ProfileForm | null, query: string, filter: string) {
  return people.filter(p => {
    const shared = profile ? p.interests.filter(i => profile.interests.includes(i)).length : 0;
    const text = `${p.name} ${p.city} ${p.bio} ${p.interests.join(' ')}`.toLowerCase();
    return (!profile || shared > 0) && (filter === 'All' || p.looking === filter) && text.includes(query.toLowerCase());
  }).sort((a,b) => profile ? b.interests.filter(i => profile.interests.includes(i)).length - a.interests.filter(i => profile.interests.includes(i)).length : 0);
}
