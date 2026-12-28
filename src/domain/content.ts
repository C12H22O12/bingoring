import { z } from 'zod';
import { STADIUM_IDS } from './stadiums';
import { TEAM_IDS } from './teams';

const date = z.iso.date();

/** The season's schedule. Empty until KBO announces it; people can type a game in meanwhile. */
export const gameFileSchema = z.strictObject({
  season: z.number().int(),
  games: z.array(
    z.strictObject({
      date,
      time: z.string().regex(/^\d{2}:\d{2}$/),
      stadiumId: z.enum(STADIUM_IDS),
      homeTeam: z.enum(TEAM_IDS),
      awayTeam: z.enum(TEAM_IDS),
    }),
  ),
});
export type ScheduledGame = z.infer<typeof gameFileSchema>['games'][number];

export const CATEGORIES = ['seats', 'food', 'delivery', 'goods', 'facilities'] as const;
export type Category = (typeof CATEGORIES)[number];

/** Only facts with a source and a check date can be written down at all. */
export const factFileSchema = z.array(
  z.strictObject({
    id: z.string().min(1),
    stadiumId: z.enum(STADIUM_IDS),
    category: z.enum(CATEGORIES),
    zone: z.string().min(1), // filter chip
    title: z.string().min(1),
    description: z.string().min(1),
    source: z.strictObject({ label: z.string().min(1), url: z.url({ protocol: /^https$/ }).optional() }),
    checkedAt: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  }),
);
export type Fact = z.infer<typeof factFileSchema>[number];

export const missionFileSchema = z.array(
  z.strictObject({ when: z.enum(['before', 'inside', 'after']), title: z.string().min(1).max(60) }),
);
export type Mission = z.infer<typeof missionFileSchema>[number];
