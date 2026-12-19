import { describe, expect, it } from 'vitest';
import { averageColor, generateGrid } from '../src/lib/grid.js';
import { mulberry32 } from '../src/lib/random.js';

describe('generateGrid', () => {
  it('builds the requested shape with sequential numbers', () => {
    const grid = generateGrid(3, 4, mulberry32(1));
    expect(grid).toHaveLength(3);
    expect(grid.every((row) => row.length === 4)).toBe(true);
    expect(grid.flat().map((c) => c.index)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
  });

  it('gives every cell a unique id and its coordinates', () => {
    const cells = generateGrid(5, 5).flat();
    expect(new Set(cells.map((c) => c.id)).size).toBe(25);
    expect(cells[7]).toMatchObject({ row: 1, col: 2, index: 8 });
  });

  it('is reproducible with a seed', () => {
    expect(generateGrid(2, 2, mulberry32(4))).toEqual(generateGrid(2, 2, mulberry32(4)));
  });

  it('validates dimensions', () => {
    expect(() => generateGrid(0, 5)).toThrow(RangeError);
    expect(() => generateGrid(5, 201)).toThrow(RangeError);
    expect(() => generateGrid(2.5, 2)).toThrow(RangeError);
  });
});

describe('averageColor', () => {
  it('averages all cells', () => {
    const grid = [[{ color: { r: 0, g: 0, b: 0 } }, { color: { r: 255, g: 255, b: 255 } }]];
    expect(averageColor(grid)).toEqual({ r: 128, g: 128, b: 128 });
  });

  it('returns null for an empty grid', () => {
    expect(averageColor([])).toBeNull();
  });
});
