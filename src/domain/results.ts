import type { TeamId } from './teams';

export type GameStatus = 'scheduled' | 'final' | 'cancelled' | 'suspended';

export type Game = {
  homeTeam: TeamId;
  awayTeam: TeamId;
  status: GameStatus;
  homeScore: number | null;
  awayScore: number | null;
};

/** Score the user typed in. It always wins over the collected one. */
export type ManualScore = { homeScore: number; awayScore: number };

export type Outcome = 'win' | 'loss' | 'draw' | 'cancelled' | 'pending';

export function resolveOutcome(game: Game, myTeam: TeamId, manual: ManualScore | null = null): Outcome {
  if (myTeam !== game.homeTeam && myTeam !== game.awayTeam) return 'pending';
  if (!manual) {
    if (game.status === 'cancelled') return 'cancelled';
    if (game.status !== 'final') return 'pending';
  }
  const { homeScore, awayScore } = manual ?? game;
  if (homeScore === null || awayScore === null) return 'pending';
  if (homeScore === awayScore) return 'draw';
  return homeScore > awayScore === (myTeam === game.homeTeam) ? 'win' : 'loss';
}

export type WinRate = { wins: number; losses: number; draws: number; decided: number; rate: number | null };

/** wins / (wins + losses + draws). Cancelled and pending games are left out, never guessed. */
export function winRate(outcomes: readonly Outcome[]): WinRate {
  const count = (outcome: Outcome) => outcomes.filter((o) => o === outcome).length;
  const wins = count('win');
  const losses = count('loss');
  const draws = count('draw');
  const decided = wins + losses + draws;
  return { wins, losses, draws, decided, rate: decided === 0 ? null : wins / decided };
}

/** Baseball notation: .667, 1.000 */
export const formatRate = (rate: number | null) => (rate === null ? '—' : rate.toFixed(3).replace(/^0/, ''));
