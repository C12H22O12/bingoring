import { z } from 'zod';
import { TEAM_IDS } from './teams';

export const STADIUM_IDS = ['jamsil', 'gocheok', 'munhak', 'suwon', 'daejeon', 'daegu', 'gwangju', 'changwon', 'sajik'] as const;
export type StadiumId = (typeof STADIUM_IDS)[number];

const stadiumSchema = z.strictObject({
  id: z.enum(STADIUM_IDS),
  name: z.string().min(1),
  shortName: z.string().min(1),
  city: z.string().min(1),
  mapQuery: z.string().min(1), // what to search in a map app
  homeTeams: z.array(z.enum(TEAM_IDS)).min(1),
});
export type Stadium = z.infer<typeof stadiumSchema>;

/** Every stadium and every home team must appear exactly once. */
export const stadiumFileSchema = z
  .strictObject({ season: z.number().int(), stadiums: z.array(stadiumSchema) })
  .superRefine(({ stadiums }, ctx) => {
    const sameSet = (actual: string[], expected: readonly string[]) =>
      actual.length === expected.length && new Set(actual).size === expected.length;
    if (!sameSet(stadiums.map((s) => s.id), STADIUM_IDS)) {
      ctx.addIssue({ code: 'custom', message: 'Each of the 9 stadiums must appear exactly once' });
    }
    if (!sameSet(stadiums.flatMap((s) => s.homeTeams), TEAM_IDS)) {
      ctx.addIssue({ code: 'custom', message: 'Each of the 10 teams must have exactly one home stadium' });
    }
  });

export const CITY_LATIN: Record<StadiumId, string> = {
  jamsil: 'SEOUL', gocheok: 'SEOUL', munhak: 'INCHEON', suwon: 'SUWON', daejeon: 'DAEJEON',
  daegu: 'DAEGU', gwangju: 'GWANGJU', changwon: 'CHANGWON', sajik: 'BUSAN',
};
