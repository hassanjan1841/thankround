import { SHIFTS, type Person, type Shift, type TeamData, type Thanks } from '@/data/schema';

/**
 * The rules of the app, as plain functions: no screens, no storage, no clock.
 * The current time always comes in as `now`, which keeps every rule easy to test.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;

export type RoundStatus = 'never' | 'due' | 'thanked';

export type RoundEntry = {
  person: Person;
  status: RoundStatus;
  /** Whole calendar days since the last thank-you, or null if there is none yet. */
  daysSince: number | null;
};

export type Progress = { thanked: number; total: number };

/** Counts midnights crossed, so 11 pm yesterday is "yesterday" and not "today". */
export function calendarDaysBetween(earlier: string, now: number): number {
  const from = new Date(earlier);
  const to = new Date(now);
  const fromDay = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toDay = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.max(0, Math.round((toDay - fromDay) / DAY_MS));
}

function latestThanksByPerson(thanks: Thanks[]): Map<string, string> {
  const latest = new Map<string, string>();
  for (const { personId, createdAt } of thanks) {
    const known = latest.get(personId);
    if (known === undefined || createdAt > known) latest.set(personId, createdAt);
  }
  return latest;
}

/** The whole team, with whoever has waited longest at the top. */
export function buildRound(
  { people, thanks, roundDays }: Pick<TeamData, 'people' | 'thanks' | 'roundDays'>,
  now: number,
): RoundEntry[] {
  const latest = latestThanksByPerson(thanks);

  const entries = people.map((person): RoundEntry => {
    const lastThankedAt = latest.get(person.id);
    if (lastThankedAt === undefined) return { person, status: 'never', daysSince: null };

    const daysSince = calendarDaysBetween(lastThankedAt, now);
    return { person, status: daysSince >= roundDays ? 'due' : 'thanked', daysSince };
  });

  return entries.sort(
    (a, b) =>
      (b.daysSince ?? Infinity) - (a.daysSince ?? Infinity) ||
      a.person.name.localeCompare(b.person.name),
  );
}

export function measureProgress(entries: RoundEntry[]): Progress {
  return {
    thanked: entries.filter((entry) => entry.status === 'thanked').length,
    total: entries.length,
  };
}

/** Shifts that have people on them, but where nobody was thanked this round. */
export function findMissedShifts(entries: RoundEntry[]): Shift[] {
  return SHIFTS.filter((shift) => {
    const { thanked, total } = measureProgress(entries.filter(({ person }) => person.shift === shift));
    return total > 0 && thanked === 0;
  });
}

export function sortNewestFirst(thanks: Thanks[]): Thanks[] {
  return [...thanks].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function describeDaysAgo(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

export function describeEntry({ daysSince }: RoundEntry): string {
  return daysSince === null ? 'Not thanked yet' : `Thanked ${describeDaysAgo(daysSince)}`;
}

/** "Ana Sample" becomes "AS", "Ana" becomes "A". */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0] ?? '';
  const last = words.length > 1 ? (words.at(-1) ?? '') : '';
  return [first, last].map((word) => Array.from(word)[0] ?? '').join('').toUpperCase();
}
