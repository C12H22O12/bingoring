import { t } from '../locales';
import { BOARD_SIZE } from './board';
import { daysUntil, today, toMinutes } from './dates';
import { resolveOutcome, type Outcome } from './results';
import type { StadiumId } from './stadiums';
import type { TeamId } from './teams';

export type Cell = {
  title: string | null; // null = empty
  memo: string;
  checkedAt: string | null;
  updatedAt: string;
};

export type Supply = { id: string; name: string; checked: boolean; updatedAt: string; deletedAt: string | null };

export type ShareSettings = {
  ratio: '4:5' | '9:16';
  photoId: string | null;
  zoom: number;
  photoX: number; // 0-100, which part of the photo shows
  photoY: number;
  dim: boolean;
  stamp: boolean;
  stampAt: { x: number; y: number } | null; // null = default place
  art: boolean;
};

export type Plan = {
  id: string;
  stadiumId: StadiumId;
  visitDate: string;
  startTime: string | null;
  homeTeam: TeamId;
  awayTeam: TeamId;
  team: TeamId | null; // my team at the time, so old records keep their result
  arriveTime: string | null;
  origin: string;
  cells: Cell[];
  order: number[]; // visiting order, a permutation of cell positions
  supplies: Supply[];
  result: { homeScore: number; awayScore: number } | 'cancelled' | null; // typed by the user
  finishedAt: string | null; // the user closed the day before midnight
  share: ShareSettings;
  updatedAt: string;
  deletedAt: string | null;
};

export const defaultCells = () => t('default.cells').split(', ');
const defaultSupplies = () => t('default.supplies').split(', ');
export const DEFAULT_SHARE: ShareSettings = {
  ratio: '4:5', photoId: null, zoom: 1, photoX: 50, photoY: 50, dim: true, stamp: true, stampAt: null, art: true,
};

/** People need this long between reaching the ballpark and first pitch. */
export const ENTRY_MINUTES = 60;

const now = () => new Date().toISOString();
const emptyCell = (title: string | null = null): Cell => ({ title, memo: '', checkedAt: null, updatedAt: now() });
export const newSupply = (name: string): Supply => ({
  id: crypto.randomUUID(), name, checked: false, updatedAt: now(), deletedAt: null,
});

export type NewPlan = Pick<Plan, 'stadiumId' | 'visitDate' | 'startTime' | 'homeTeam' | 'awayTeam' | 'team'>;

/** `copyFrom` reuses the board, `supplies` the last packing list. Checks, memos and photos are never copied. */
export function createPlan(input: NewPlan, copyFrom?: Plan, lastSupplies?: Supply[]): Plan {
  const titles = copyFrom ? copyFrom.cells.map((c) => c.title) : defaultCells();
  const supplies = (copyFrom?.supplies ?? lastSupplies)?.filter((s) => !s.deletedAt).map((s) => s.name) ?? defaultSupplies();
  return {
    ...input,
    id: crypto.randomUUID(),
    arriveTime: null,
    origin: '',
    cells: Array.from({ length: BOARD_SIZE }, (_, i) => emptyCell(titles[i] ?? null)),
    order: copyFrom ? [...copyFrom.order] : Array.from({ length: BOARD_SIZE }, (_, i) => i),
    supplies: supplies.map(newSupply),
    result: null,
    finishedAt: null,
    share: DEFAULT_SHARE,
    updatedAt: now(),
    deletedAt: null,
  };
}

const editCell = (plan: Plan, position: number, change: Partial<Cell>): Plan => ({
  ...plan,
  cells: plan.cells.map((cell, i) => (i === position ? { ...cell, ...change, updatedAt: now() } : cell)),
});

export function setCellTitle(plan: Plan, position: number, title: string | null) {
  const next = title?.trim().slice(0, 60) || null;
  // A different mission is a new cell: the old check and memo do not belong to it.
  return plan.cells[position].title === next ? plan : editCell(plan, position, { title: next, memo: '', checkedAt: null });
}
export const toggleCell = (plan: Plan, position: number) =>
  plan.cells[position].title === null
    ? plan
    : editCell(plan, position, { checkedAt: plan.cells[position].checkedAt ? null : now() });
export const setMemo = (plan: Plan, position: number, memo: string) => editCell(plan, position, { memo: memo.slice(0, 1000) });

/** Puts missions from an earlier trip into empty cells only, skipping ones already on the board. */
export function fillEmptyCells(plan: Plan, from: Plan): Plan {
  const have = new Set(plan.cells.map((c) => c.title));
  const queue = from.cells.map((c) => c.title).filter((title) => title !== null && !have.has(title));
  return { ...plan, cells: plan.cells.map((cell) => (cell.title === null && queue.length ? emptyCell(queue.shift()!) : cell)) };
}

export const editSupply = (plan: Plan, id: string, change: Partial<Supply>): Plan => ({
  ...plan,
  supplies: plan.supplies.map((s) => (s.id === id ? { ...s, ...change, updatedAt: now() } : s)),
});
export const liveSupplies = (plan: Plan) => plan.supplies.filter((s) => !s.deletedAt);

export function progress(plan: Plan) {
  const filled = plan.cells.filter((c) => c.title !== null);
  const done = filled.filter((c) => c.checkedAt).length;
  return { filled: filled.length, done, complete: filled.length > 0 && done === filled.length };
}

/** Filled cells in visiting order. */
export const visitStops = (plan: Plan) =>
  plan.order.filter((i) => plan.cells[i].title !== null).map((position) => ({ position, title: plan.cells[position].title! }));

/** Reorders filled cells and keeps empty ones where they were. */
export function reorderStops(plan: Plan, positions: number[]): Plan {
  const queue = [...positions];
  return { ...plan, order: plan.order.map((i) => (plan.cells[i].title === null ? i : queue.shift()!)) };
}

/** Minutes free before the ballpark, or null when a time is missing. Negative = too late. */
export const freeMinutes = (plan: Pick<Plan, 'startTime' | 'arriveTime'>) =>
  plan.startTime && plan.arriveTime ? toMinutes(plan.startTime) - ENTRY_MINUTES - toMinutes(plan.arriveTime) : null;

/** A plan becomes a record once its day has passed, or when the user closes it on the day. */
export const isRecord = (plan: Plan, day = today()) => plan.finishedAt !== null || daysUntil(plan.visitDate, day) < 0;

/** null = no plans. */
export const nearestVisitDate = (plans: Pick<Plan, 'visitDate'>[]) =>
  plans.reduce<string | null>((nearest, { visitDate }) => (nearest !== null && nearest <= visitDate ? nearest : visitDate), null);

export const isHomeGame = (plan: Pick<Plan, 'team' | 'homeTeam'>) => plan.team === plan.homeTeam;
/** Without a team the visitor's side is shown first. */
export const mySide = (plan: Plan) => (isHomeGame(plan) ? 'home' : 'away');
export const opponent = (plan: Plan) => (isHomeGame(plan) ? plan.awayTeam : plan.homeTeam);

export function scores(plan: Plan): { mine: number; theirs: number } | null {
  if (!plan.result || plan.result === 'cancelled') return null;
  const { homeScore, awayScore } = plan.result;
  return mySide(plan) === 'home' ? { mine: homeScore, theirs: awayScore } : { mine: awayScore, theirs: homeScore };
}

export function outcomeOf(plan: Plan): Outcome {
  if (plan.result === 'cancelled') return 'cancelled';
  if (!plan.team) return 'pending';
  const game = { homeTeam: plan.homeTeam, awayTeam: plan.awayTeam, status: 'scheduled' as const, homeScore: null, awayScore: null };
  return resolveOutcome(game, plan.team, plan.result);
}
