import { createContext, use, useEffect, useState, useSyncExternalStore, type PropsWithChildren } from 'react';

import type { TeamData } from '@/data/schema';
import { deviceStorage, type TeamStorage } from '@/data/team-storage';

import { createTeamStore, type TeamStore } from './team-store';

const TeamStoreContext = createContext<TeamStore | null>(null);

export function TeamProvider({
  storage = deviceStorage,
  children,
}: PropsWithChildren<{ storage?: TeamStorage }>) {
  const [store] = useState(() => createTeamStore(storage));

  useEffect(() => {
    void store.load();
  }, [store]);

  return <TeamStoreContext value={store}>{children}</TeamStoreContext>;
}

/** The functions that change the team. */
export function useTeamStore(): TeamStore {
  const store = use(TeamStoreContext);
  if (!store) throw new Error('useTeamStore must be used inside <TeamProvider>.');
  return store;
}

/** The current state, including loading and failed. Used once, by the root layout. */
export function useTeamState() {
  const store = useTeamStore();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

/** The team itself. The root layout only shows screens once it is loaded. */
export function useTeam(): TeamData {
  const state = useTeamState();
  if (state.status !== 'ready') throw new Error('useTeam was called before the team was loaded.');
  return state.data;
}
