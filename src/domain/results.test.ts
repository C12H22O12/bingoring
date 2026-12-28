import { describe, expect, it } from 'vitest';
import { formatRate, resolveOutcome, winRate, type Game } from './results';

const game: Game = { homeTeam: 'samsung', awayTeam: 'lotte', status: 'final', homeScore: 3, awayScore: 5 };

describe('resolveOutcome', () => {
  it('reads the score from my side', () => {
    expect(resolveOutcome(game, 'lotte')).toBe('win');
    expect(resolveOutcome(game, 'samsung')).toBe('loss');
    expect(resolveOutcome({ ...game, homeScore: 5 }, 'lotte')).toBe('draw');
  });
  it('never guesses an unfinished game', () => {
    expect(resolveOutcome({ ...game, status: 'suspended' }, 'lotte')).toBe('pending');
    expect(resolveOutcome({ ...game, status: 'cancelled' }, 'lotte')).toBe('cancelled');
    expect(resolveOutcome({ ...game, homeScore: null }, 'lotte')).toBe('pending');
  });
  it('keeps the score the user typed over the collected one', () => {
    expect(resolveOutcome(game, 'lotte', { homeScore: 6, awayScore: 5 })).toBe('loss');
    expect(resolveOutcome({ ...game, status: 'scheduled' }, 'lotte', { homeScore: 0, awayScore: 1 })).toBe('win');
  });
  it('has no outcome for a team that did not play', () => {
    expect(resolveOutcome(game, 'kia')).toBe('pending');
  });
});

describe('winRate', () => {
  it('counts draws as decided and leaves cancelled and pending games out', () => {
    const result = winRate(['win', 'win', 'loss', 'draw', 'cancelled', 'pending']);
    expect(result).toEqual({ wins: 2, losses: 1, draws: 1, decided: 4, rate: 0.5 });
    expect(formatRate(result.rate)).toBe('.500');
  });
  it('shows a dash instead of zero when nothing is decided', () => {
    expect(formatRate(winRate(['pending', 'cancelled']).rate)).toBe('—');
    expect(formatRate(1)).toBe('1.000');
    expect(formatRate(0)).toBe('.000');
  });
});
