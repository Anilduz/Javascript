import { randomInt } from './random.js';

export const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Build one random "word" from the given alphabet.
 * @param {{ min?: number, max?: number, alphabet?: string, rng?: () => number }} [options]
 */
export function randomWord({ min = 4, max = 23, alphabet = ALPHANUMERIC, rng = Math.random } = {}) {
  const length = randomInt(min, max, rng);
  let word = '';
  for (let i = 0; i < length; i += 1) {
    word += alphabet[randomInt(0, alphabet.length - 1, rng)];
  }
  return word;
}

/**
 * Generate `count` random words joined by single spaces.
 * @param {number} count
 * @param {Parameters<typeof randomWord>[0]} [options]
 */
export function generateWords(count, options) {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError('count must be a non-negative integer');
  }
  return Array.from({ length: count }, () => randomWord(options)).join(' ');
}

/**
 * Count words separated by any whitespace. Empty / blank text has 0 words.
 * @param {string} text
 */
export function countWords(text) {
  const trimmed = String(text ?? '').trim();
  return trimmed === '' ? 0 : trimmed.split(/\s+/u).length;
}

/**
 * Count how many times a single character (or a longer substring) occurs.
 * Overlapping matches are not counted twice.
 * @param {string} text
 * @param {string} needle
 * @param {{ caseSensitive?: boolean }} [options]
 */
export function countOccurrences(text, needle, { caseSensitive = true } = {}) {
  if (typeof needle !== 'string' || needle.length === 0) {
    throw new TypeError('needle must be a non-empty string');
  }
  let haystack = String(text ?? '');
  let target = needle;
  if (!caseSensitive) {
    haystack = haystack.toLocaleLowerCase();
    target = target.toLocaleLowerCase();
  }
  let count = 0;
  let index = haystack.indexOf(target);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(target, index + target.length);
  }
  return count;
}

/**
 * Character frequency table sorted by count (desc), then character.
 * Whitespace is ignored.
 * @param {string} text
 * @param {number} [limit]
 * @returns {{ char: string, count: number }[]}
 */
export function charFrequency(text, limit = Infinity) {
  const counts = new Map();
  for (const char of String(text ?? '')) {
    if (/\s/u.test(char)) continue;
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  return [...counts]
    .map(([char, count]) => ({ char, count }))
    .sort((a, b) => b.count - a.count || a.char.localeCompare(b.char))
    .slice(0, limit);
}
