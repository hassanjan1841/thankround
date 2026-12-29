import { DAY_MS } from '@/logic/round';

import type { Person, Reason, Shift, TeamData, Thanks } from './schema';

const SAMPLE_ID = 'sample-';

export const isSamplePerson = (person: Person) => person.id.startsWith(SAMPLE_ID);

type SamplePerson = {
  name: string;
  role: string;
  shift: Shift;
  thanks: { daysAgo: number; reason: Reason; message: string }[];
};

/** Invented people, so the app can be tried before adding a real team. */
const SAMPLE_PEOPLE: SamplePerson[] = [
  {
    name: 'Ana Sample',
    role: 'Charge nurse',
    shift: 'day',
    thanks: [
      { daysAgo: 1, reason: 'taught', message: 'Thank you for walking the new starter through handover.' },
      { daysAgo: 16, reason: 'helped', message: 'Thank you for covering the desk at lunch.' },
    ],
  },
  {
    name: 'Ben Sample',
    role: 'Care assistant',
    shift: 'day',
    thanks: [{ daysAgo: 5, reason: 'stepped-up', message: 'Thank you for staying calm on a very busy morning.' }],
  },
  {
    name: 'Chidi Sample',
    role: 'Porter',
    shift: 'evening',
    thanks: [{ daysAgo: 19, reason: 'solved', message: 'Thank you for finding a spare wheelchair so fast.' }],
  },
  {
    name: 'Dana Sample',
    role: 'Night nurse',
    shift: 'night',
    thanks: [{ daysAgo: 41, reason: 'cared', message: 'Thank you for the quiet way you looked after everyone.' }],
  },
  { name: 'Eli Sample', role: 'Cleaner', shift: 'night', thanks: [] },
  {
    name: 'Farah Sample',
    role: 'Receptionist',
    shift: 'weekend',
    thanks: [{ daysAgo: 12, reason: 'helped', message: 'Thank you for sorting the visitor queue on Sunday.' }],
  },
];

export function createSampleTeam(now: number): Pick<TeamData, 'people' | 'thanks'> {
  const daysAgo = (days: number) => new Date(now - days * DAY_MS).toISOString();

  const people: Person[] = SAMPLE_PEOPLE.map(({ name, role, shift }, index) => ({
    id: `${SAMPLE_ID}${index}`,
    name,
    role,
    shift,
    addedAt: daysAgo(60),
  }));

  const thanks: Thanks[] = SAMPLE_PEOPLE.flatMap((person, index) =>
    person.thanks.map((entry, entryIndex) => ({
      id: `${SAMPLE_ID}${index}-${entryIndex}`,
      personId: `${SAMPLE_ID}${index}`,
      reason: entry.reason,
      message: entry.message,
      createdAt: daysAgo(entry.daysAgo),
    })),
  );

  return { people, thanks };
}
