import AsyncStorage from '@react-native-async-storage/async-storage';

import { EMPTY_TEAM, teamDataSchema, type TeamData } from './schema';

const STORAGE_KEY = 'thankround/team';

/** What the rest of the app needs from storage. Tests pass in their own version. */
export interface TeamStorage {
  load(): Promise<TeamData>;
  save(data: TeamData): Promise<void>;
}

/** Thrown when something is saved on the phone but it can't be understood. */
export class UnreadableDataError extends Error {
  constructor() {
    super('The saved team could not be read.');
    this.name = 'UnreadableDataError';
  }
}

export const deviceStorage: TeamStorage = {
  async load() {
    const text = await AsyncStorage.getItem(STORAGE_KEY);
    if (text === null) return EMPTY_TEAM;

    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      throw new UnreadableDataError();
    }

    // Never trust what comes back from disk: an older or damaged save must not crash a screen.
    const result = teamDataSchema.safeParse(value);
    if (!result.success) throw new UnreadableDataError();
    return result.data;
  },

  async save(data) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
};
