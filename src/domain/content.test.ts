import { expect, it } from 'vitest';
import facts from '../../content/facts.json';
import games from '../../content/games.json';
import missions from '../../content/missions.json';
import stadiums from '../../content/stadiums.json';
import { factFileSchema, gameFileSchema, missionFileSchema } from './content';
import { DEFAULT_CELLS } from './plan';
import { stadiumFileSchema } from './stadiums';

it.each([
  ['stadiums', stadiumFileSchema, stadiums],
  ['games', gameFileSchema, games],
  ['facts', factFileSchema, facts],
  ['missions', missionFileSchema, missions],
] as const)('content/%s.json is valid', (_, schema, file) => {
  expect(schema.safeParse(file).error?.issues ?? []).toEqual([]);
});

it('rejects a missing stadium and a duplicated one', () => {
  const rest = stadiums.stadiums.slice(1);
  expect(stadiumFileSchema.safeParse({ ...stadiums, stadiums: rest }).success).toBe(false);
  expect(stadiumFileSchema.safeParse({ ...stadiums, stadiums: [...rest, rest[0]] }).success).toBe(false);
});

it('rejects a fact without a source or a check date', () => {
  const { source: _source, ...noSource } = facts[0];
  const { checkedAt: _checkedAt, ...noDate } = facts[0];
  expect(factFileSchema.safeParse([noSource]).success).toBe(false);
  expect(factFileSchema.safeParse([noDate]).success).toBe(false);
});

it('has unique fact ids, and the default board uses listed missions', () => {
  expect(new Set(facts.map((f) => f.id)).size).toBe(facts.length);
  expect(missions.map((m) => m.title)).toEqual(expect.arrayContaining(DEFAULT_CELLS));
});
