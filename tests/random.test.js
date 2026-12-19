import { describe, expect, it } from 'vitest';
import { mulberry32, randomInt } from '../src/lib/random.js';

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('returns floats in [0, 1)', () => {
    const rng = mulberry32(1);
    for (let i = 0; i < 1000; i += 1) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('randomInt', () => {
  it('stays inside the inclusive range', () => {
    const rng = mulberry32(7);
    const seen = new Set();
    for (let i = 0; i < 500; i += 1) seen.add(randomInt(1, 3, rng));
    expect([...seen].sort()).toEqual([1, 2, 3]);
  });

  it('handles the edges of the rng output', () => {
    expect(randomInt(5, 10, () => 0)).toBe(5);
    expect(randomInt(5, 10, () => 0.999999)).toBe(10);
  });

  it('rejects an inverted range', () => {
    expect(() => randomInt(3, 1)).toThrow(RangeError);
  });
});
