import { createSampleTeam, isSamplePerson } from '@/data/sample-team';
import { EMPTY_TEAM, type PersonForm, type RoundLength, type TeamData, type ThanksForm } from '@/data/schema';
import type { TeamStorage } from '@/data/team-storage';

/**
 * The one place that changes the team. Screens read `getState()` through the
 * `useTeam` hook and call the functions below. They never touch storage.
 */

export type TeamState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; data: TeamData };

export type TeamStore = ReturnType<typeof createTeamStore>;

export function createTeamStore(storage: TeamStorage, clock: () => number = Date.now) {
  let state: TeamState = { status: 'loading' };
  let lastChange: Promise<unknown> = Promise.resolve();
  const listeners = new Set<() => void>();

  function setState(next: TeamState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  /**
   * Saves first and shows second, so the screen never claims something that
   * isn't on the phone. Changes wait for each other: two quick taps can't
   * overwrite one another.
   */
  function change(update: (data: TeamData) => TeamData): Promise<void> {
    const run = lastChange.then(async () => {
      if (state.status !== 'ready') throw new Error('The team is not loaded yet.');
      const next = update(state.data);
      await storage.save(next);
      setState({ status: 'ready', data: next });
    });
    lastChange = run.catch(() => undefined);
    return run;
  }

  const newId = () => `${clock().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const timestamp = () => new Date(clock()).toISOString();

  return {
    getState: () => state,

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    async load() {
      setState({ status: 'loading' });
      try {
        setState({ status: 'ready', data: await storage.load() });
      } catch {
        setState({ status: 'failed' });
      }
    },

    /** Replaces whatever is saved, also when it can't be read any more. */
    async startFresh() {
      await storage.save(EMPTY_TEAM);
      setState({ status: 'ready', data: EMPTY_TEAM });
    },

    addSampleTeam: () =>
      change((data) => {
        const sample = createSampleTeam(clock());
        return {
          ...data,
          people: [...data.people, ...sample.people],
          thanks: [...data.thanks, ...sample.thanks],
        };
      }),

    /** Leaves everyone the user added themselves. */
    removeSampleTeam: () =>
      change((data) => {
        const people = data.people.filter((person) => !isSamplePerson(person));
        const keptIds = new Set(people.map((person) => person.id));
        return { ...data, people, thanks: data.thanks.filter((entry) => keptIds.has(entry.personId)) };
      }),

    addPerson: (form: PersonForm) =>
      change((data) => ({
        ...data,
        people: [...data.people, { ...form, id: newId(), addedAt: timestamp() }],
      })),

    updatePerson: (id: string, form: PersonForm) =>
      change((data) => ({
        ...data,
        people: data.people.map((person) => (person.id === id ? { ...person, ...form } : person)),
      })),

    /** Also removes the notes written to that person. */
    removePerson: (id: string) =>
      change((data) => ({
        ...data,
        people: data.people.filter((person) => person.id !== id),
        thanks: data.thanks.filter((entry) => entry.personId !== id),
      })),

    addThanks: (personId: string, form: ThanksForm) =>
      change((data) => ({
        ...data,
        thanks: [...data.thanks, { ...form, id: newId(), personId, createdAt: timestamp() }],
      })),

    removeThanks: (id: string) =>
      change((data) => ({ ...data, thanks: data.thanks.filter((entry) => entry.id !== id) })),

    setRoundDays: (roundDays: RoundLength) => change((data) => ({ ...data, roundDays })),
  };
}
