import type { Person, Shift, Thanks } from '@/data/schema';
import {
  buildRound,
  calendarDaysBetween,
  describeEntry,
  findMissedShifts,
  initialsOf,
  measureProgress,
  sortNewestFirst,
} from '@/logic/round';

// Local time on purpose: the app counts days the way the person holding the phone does.
const at = (day: number, hour = 12, minute = 0) => new Date(2026, 5, day, hour, minute);
const NOW = at(20).getTime();

const person = (name: string, shift: Shift = 'day'): Person => ({
  id: name,
  name,
  role: '',
  shift,
  addedAt: at(1).toISOString(),
});
const thanks = (personId: string, when: Date): Thanks => ({
  id: `${personId}-${when.getTime()}`,
  personId,
  reason: 'helped',
  message: 'Thank you for helping.',
  createdAt: when.toISOString(),
});

describe('calendarDaysBetween', () => {
  it('counts midnights, not hours', () => {
    expect(calendarDaysBetween(at(19, 23, 59).toISOString(), at(20, 0, 1).getTime())).toBe(1);
    expect(calendarDaysBetween(at(20, 0, 1).toISOString(), at(20, 23, 59).getTime())).toBe(0);
  });

  it('never goes below zero when the phone clock was moved back', () => {
    expect(calendarDaysBetween(at(25).toISOString(), NOW)).toBe(0);
  });
});

describe('buildRound', () => {
  it('puts people never thanked first, then the longest wait', () => {
    const round = buildRound(
      {
        people: [person('Recent'), person('Old'), person('Never B'), person('Never A')],
        thanks: [thanks('Recent', at(19)), thanks('Old', at(2))],
        roundDays: 14,
      },
      NOW,
    );
    expect(round.map((entry) => [entry.person.name, entry.status, entry.daysSince])).toEqual([
      ['Never A', 'never', null],
      ['Never B', 'never', null],
      ['Old', 'due', 18],
      ['Recent', 'thanked', 1],
    ]);
  });

  it('uses the latest note, whatever order they were saved in', () => {
    const [entry] = buildRound(
      { people: [person('Ana')], thanks: [thanks('Ana', at(18)), thanks('Ana', at(3))], roundDays: 7 },
      NOW,
    );
    expect(entry).toMatchObject({ status: 'thanked', daysSince: 2 });
  });

  it('becomes due on the last day of the round, not a day later', () => {
    const team = { people: [person('Ana')], roundDays: 7 as const };
    expect(buildRound({ ...team, thanks: [thanks('Ana', at(14))] }, NOW)[0]?.status).toBe('thanked');
    expect(buildRound({ ...team, thanks: [thanks('Ana', at(13))] }, NOW)[0]?.status).toBe('due');
  });
});

it('names only the shifts where nobody was thanked', () => {
  const round = buildRound(
    {
      people: [person('Ana', 'day'), person('Ben', 'day'), person('Dana', 'night')],
      thanks: [thanks('Ana', at(19))],
      roundDays: 14,
    },
    NOW,
  );
  expect(findMissedShifts(round)).toEqual(['night']);
  expect(measureProgress(round)).toEqual({ thanked: 1, total: 3 });
});

it('sorts notes newest first without changing the saved order', () => {
  const saved = [thanks('Ana', at(2)), thanks('Ana', at(9)), thanks('Ana', at(5))];
  expect(sortNewestFirst(saved).map((entry) => entry.createdAt)).toEqual(
    [at(9), at(5), at(2)].map((date) => date.toISOString()),
  );
  expect(saved[0]?.createdAt).toBe(at(2).toISOString());
});

it.each([
  [null, 'Not thanked yet'],
  [0, 'Thanked today'],
  [1, 'Thanked yesterday'],
  [9, 'Thanked 9 days ago'],
])('describes %s days as "%s"', (daysSince, words) => {
  expect(describeEntry({ person: person('Ana'), status: 'due', daysSince })).toBe(words);
});

it.each([
  ['Ana Sample', 'AS'],
  ['  ana   maria  lopez ', 'AL'],
  ['Zoë', 'Z'],
  ['', ''],
])('makes initials from "%s"', (name, initials) => {
  expect(initialsOf(name)).toBe(initials);
});
