import { useSyncExternalStore } from 'react';
import { isTeamId, type TeamId } from '../domain/teams';

/* Small device settings only. Plans and records get their own store in stage 2. */
const TEAM_KEY = 'bingoring.team';
const listeners = new Set<() => void>();
let team = readTeam();

function readTeam(): TeamId | null {
  try {
    const saved = localStorage.getItem(TEAM_KEY);
    return isTeamId(saved) ? saved : null;
  } catch {
    return null; // storage blocked: the choice lasts until the page closes
  }
}

export function setTeam(next: TeamId | null) {
  team = next;
  try {
    if (next) localStorage.setItem(TEAM_KEY, next);
    else localStorage.removeItem(TEAM_KEY);
  } catch {
    // same as above
  }
  listeners.forEach((notify) => notify());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTeam = () => useSyncExternalStore(subscribe, () => team);
