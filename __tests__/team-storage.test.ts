import AsyncStorage from '@react-native-async-storage/async-storage';

import { createSampleTeam } from '@/data/sample-team';
import { EMPTY_TEAM, type TeamData } from '@/data/schema';
import { deviceStorage, UnreadableDataError } from '@/data/team-storage';

const KEY = 'thankround/team';

beforeEach(() => AsyncStorage.clear());

it('starts with an empty team', async () => {
  await expect(deviceStorage.load()).resolves.toEqual(EMPTY_TEAM);
});

it('gives back exactly what was saved', async () => {
  const team: TeamData = { ...EMPTY_TEAM, ...createSampleTeam(Date.now()), roundDays: 30 };
  await deviceStorage.save(team);
  await expect(deviceStorage.load()).resolves.toEqual(team);
});

it.each([
  ['broken text', '{"version":1,'],
  ['an unknown version', JSON.stringify({ ...EMPTY_TEAM, version: 2 })],
  ['a missing list', JSON.stringify({ version: 1, people: [], roundDays: 14 })],
  ['a wrong value', JSON.stringify({ ...EMPTY_TEAM, roundDays: 5 })],
])('refuses %s and leaves it on the phone', async (_, text) => {
  await AsyncStorage.setItem(KEY, text);
  await expect(deviceStorage.load()).rejects.toBeInstanceOf(UnreadableDataError);
  await expect(AsyncStorage.getItem(KEY)).resolves.toBe(text);
});
