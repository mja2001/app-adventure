import { describe, expect, it } from 'vitest';
import { findMatches, emptyProfile } from './matching';
import { sampleBuddies } from './samples';
describe('Original buddy matching rules', () => {
  it('shows all five sample profiles without a profile', () => { expect(findMatches(sampleBuddies, null, '', 'All')).toHaveLength(5); });
  it('requires a shared interest after creating a profile', () => { expect(findMatches(sampleBuddies, { ...emptyProfile, interests: ['Chess'] }, '', 'All').map(p => p.name)).toEqual(['Ethan Brooks']); });
  it('ranks people by shared interest count', () => { expect(findMatches(sampleBuddies, { ...emptyProfile, interests: ['Study', 'Science', 'Reading'] }, '', 'All').map(p => p.name)).toEqual(['Aisha Khan', 'Ethan Brooks', 'Sofia Rivera']); });
  it('filters by the selected activity', () => { expect(findMatches(sampleBuddies, null, '', 'Gaming buddy').map(p => p.name)).toEqual(['Maya Chen', 'Noah Williams']); });
  it('searches names, cities, bios and interests without case sensitivity', () => { expect(findMatches(sampleBuddies, null, 'TORONTO', 'All').map(p => p.name)).toEqual(['Maya Chen']); });
});
