export const BOARD_SIZE = 9;

export type BoardCell = { title: string | null; checkedAt: string | null };

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

export type Line = (typeof LINES)[number];

/** A line counts only when all three cells are filled and checked. */
export function completedLines(cells: readonly BoardCell[]): Line[] {
  if (cells.length !== BOARD_SIZE) throw new Error(`A board has ${BOARD_SIZE} cells, got ${cells.length}`);
  return LINES.filter((line) => line.every((i) => cells[i].title !== null && cells[i].checkedAt !== null));
}
