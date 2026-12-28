import { expect, it } from 'vitest';
import { completedLines, type BoardCell } from './board';

const board = (checked: number[], empty: number[] = []): BoardCell[] =>
  Array.from({ length: 9 }, (_, i) => ({
    title: empty.includes(i) ? null : `cell ${i}`,
    checkedAt: checked.includes(i) ? '2027-03-27T05:00:00Z' : null,
  }));

it('finds rows, columns and diagonals', () => {
  expect(completedLines(board([0, 1, 2]))).toEqual([[0, 1, 2]]);
  expect(completedLines(board([2, 4, 6, 8, 0]))).toEqual([[0, 4, 8], [2, 4, 6]]);
  expect(completedLines(board([0, 1, 2, 3, 4, 5, 6, 7, 8]))).toHaveLength(8);
});

it('does not complete a line through an empty cell', () => {
  expect(completedLines(board([0, 1, 2], [1]))).toEqual([]);
});

it('rejects a board of the wrong size', () => {
  expect(() => completedLines([])).toThrow();
});
