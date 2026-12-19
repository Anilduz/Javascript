/**
 * Small seeded PRNG (mulberry32). Handy for reproducible output in tests
 * and for the "seed" inputs in the demos. Returns floats in [0, 1).
 * @param {number} seed
 * @returns {() => number}
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Integer in [min, max] (both inclusive).
 * @param {number} min
 * @param {number} max
 * @param {() => number} [rng]
 */
export function randomInt(min, max, rng = Math.random) {
  if (max < min) throw new RangeError('max must be >= min');
  return min + Math.floor(rng() * (max - min + 1));
}
