import facts from '../../content/facts.json';
import games from '../../content/games.json';
import missions from '../../content/missions.json';
import stadiumFile from '../../content/stadiums.json';
import type { Fact, Mission, ScheduledGame } from '../domain/content';
import type { Stadium } from '../domain/stadiums';

/* Bundled for now; the backend stage serves the same files so they can change without an app release.
   Their shape is checked by src/domain/content.test.ts, so the app does not parse them again. */
export const stadiums = stadiumFile.stadiums as Stadium[];
export const findStadium = (id: string | undefined) => stadiums.find((s) => s.id === id);
export const schedule = games.games as ScheduledGame[];
export const allFacts = facts as Fact[];
export const allMissions = missions as Mission[];
