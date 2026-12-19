import { randomRgb } from './color.js';

/** @typedef {{ id: string, index: number, row: number, col: number, color: import('./color.js').Rgb }} Cell */

/**
 * Build a rows x cols grid of numbered cells, each with a random colour.
 * Cell numbers start at 1 and run left to right, top to bottom
 * (same as the original table exercise).
 * @param {number} rows
 * @param {number} cols
 * @param {() => number} [rng]
 * @returns {Cell[][]}
 */
export function generateGrid(rows, cols, rng = Math.random) {
  for (const [name, value] of [
    ['rows', rows],
    ['cols', cols],
  ]) {
    if (!Number.isInteger(value) || value < 1 || value > 200) {
      throw new RangeError(`${name} must be an integer between 1 and 200`);
    }
  }
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => {
      const index = row * cols + col + 1;
      return { id: `cell-${index}`, index, row, col, color: randomRgb(rng) };
    }),
  );
}

/**
 * Average colour of all cells, rounded to integers.
 * @param {Cell[][]} grid
 */
export function averageColor(grid) {
  const cells = grid.flat();
  if (cells.length === 0) return null;
  const sum = cells.reduce(
    (acc, { color }) => ({ r: acc.r + color.r, g: acc.g + color.g, b: acc.b + color.b }),
    { r: 0, g: 0, b: 0 },
  );
  return {
    r: Math.round(sum.r / cells.length),
    g: Math.round(sum.g / cells.length),
    b: Math.round(sum.b / cells.length),
  };
}
