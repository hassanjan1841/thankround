import { EMPTY_TEAM, type TeamData } from '@/data/schema';
import type { TeamStorage } from '@/data/team-storage';
import { createTeamStore } from '@/state/team-store';

function memoryStorage(saved: TeamData = EMPTY_TEAM) {
  const disk = { saved };
  return Object.assign(disk, {
    load: jest.fn<Promise<TeamData>, []>(async () => disk.saved),
    save: jest.fn<Promise<void>, [TeamData]>(async (data) => {
      disk.saved = data;
    }),
  } satisfies TeamStorage);
}

async function readyStore(storage = memoryStorage()) {
  const store = createTeamStore(storage);
  await store.load();
  const data = () => {
    const state = store.getState();
    if (state.status !== 'ready') throw new Error(state.status);
    return state.data;
  };
  return { store, storage, data };
}

const ANA = { name: 'Ana', role: 'Nurse', shift: 'night' } as const;
const NOTE = { reason: 'helped', message: 'Thank you for helping.' } as const;

it('adds, edits and removes a teammate, and saves each time', async () => {
  const { store, storage, data } = await readyStore();
  await store.addPerson(ANA);
  const { id, addedAt } = data().people[0]!;

  await store.updatePerson(id, { ...ANA, name: 'Ana Maria', shift: 'day' });
  expect(data().people).toEqual([{ id, addedAt, name: 'Ana Maria', role: 'Nurse', shift: 'day' }]);

  await store.removePerson(id);
  expect(data().people).toEqual([]);
  expect(storage.save).toHaveBeenCalledTimes(3);
  expect(storage.saved).toEqual(data());
});

it('removes a person’s notes with them and keeps everyone else’s', async () => {
  const { store, data } = await readyStore();
  await store.addPerson(ANA);
  await store.addPerson({ ...ANA, name: 'Ben' });
  const [ana, ben] = data().people;
  await store.addThanks(ana!.id, NOTE);
  await store.addThanks(ben!.id, NOTE);

  await store.removePerson(ana!.id);
  expect(data().thanks.map((entry) => entry.personId)).toEqual([ben!.id]);
});

it('keeps both changes when two are made at the same moment', async () => {
  const { store, storage, data } = await readyStore();
  await Promise.all([store.addPerson(ANA), store.addPerson({ ...ANA, name: 'Ben' })]);
  expect(data().people.map((person) => person.name)).toEqual(['Ana', 'Ben']);
  expect(storage.saved.people).toHaveLength(2);
});

it('shows nothing new when saving fails, and still accepts the next change', async () => {
  const { store, storage, data } = await readyStore();
  storage.save.mockRejectedValueOnce(new Error('disk full'));
  await expect(store.addPerson(ANA)).rejects.toThrow('disk full');
  expect(data().people).toEqual([]);

  await store.addPerson(ANA);
  expect(data().people).toHaveLength(1);
});

it('removes only the sample people', async () => {
  const { store, data } = await readyStore();
  await store.addSampleTeam();
  await store.addPerson(ANA);
  await store.addThanks(data().people.at(-1)!.id, NOTE);

  await store.removeSampleTeam();
  expect(data().people.map((person) => person.name)).toEqual(['Ana']);
  expect(data().thanks).toHaveLength(1);
});

it('reports a failed load, then recovers with a retry or a fresh start', async () => {
  const storage = memoryStorage();
  storage.load.mockRejectedValue(new Error('unreadable'));
  const store = createTeamStore(storage);
  await store.load();
  expect(store.getState()).toEqual({ status: 'failed' });
  await expect(store.addPerson(ANA)).rejects.toThrow('not loaded');

  await store.startFresh();
  expect(store.getState()).toEqual({ status: 'ready', data: EMPTY_TEAM });
});

it('tells listeners about changes until they leave', async () => {
  const { store } = await readyStore();
  const listener = jest.fn();
  const leave = store.subscribe(listener);
  await store.setRoundDays(7);
  expect(listener).toHaveBeenCalledTimes(1);
  leave();
  await store.setRoundDays(30);
  expect(listener).toHaveBeenCalledTimes(1);
});
