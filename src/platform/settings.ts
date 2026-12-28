import { useEffect, useState, useSyncExternalStore } from 'react';
import { isTeamId, type TeamId } from '../domain/teams';

/* Small device settings only. Plans, records and photos are in store.ts. */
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

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage blocked: shown again next time
  }
};

export const hasOnboarded = () => read('bingoring.onboarded') === '1';
export const finishOnboarding = () => write('bingoring.onboarded', '1');

/** A hint stops showing once people have seen it on 3 visits. */
export function useHint(name: string) {
  const key = `bingoring.hint.${name}`;
  const [seen] = useState(() => Number(read(key) ?? 0));
  useEffect(() => {
    if (seen < 3) write(key, String(seen + 1));
  }, [key, seen]);
  return seen < 3;
}
