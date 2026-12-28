import { expect, it } from 'vitest';
import file from '../../content/stadiums.json';
import { stadiumFileSchema } from './stadiums';

it('content/stadiums.json is valid', () => {
  expect(stadiumFileSchema.safeParse(file).error?.issues ?? []).toEqual([]);
});

it('rejects a missing stadium and a duplicated one', () => {
  expect(stadiumFileSchema.safeParse({ ...file, stadiums: file.stadiums.slice(1) }).success).toBe(false);
  expect(stadiumFileSchema.safeParse({ ...file, stadiums: [...file.stadiums.slice(1), file.stadiums[1]] }).success).toBe(false);
});
