import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/lib/random.js';
import {
  ALPHANUMERIC,
  charFrequency,
  countOccurrences,
  countWords,
  generateWords,
  randomWord,
} from '../src/lib/text.js';

describe('randomWord', () => {
  it('respects the length bounds and alphabet', () => {
    const rng = mulberry32(3);
    for (let i = 0; i < 200; i += 1) {
      const word = randomWord({ min: 4, max: 23, rng });
      expect(word.length).toBeGreaterThanOrEqual(4);
      expect(word.length).toBeLessThanOrEqual(23);
      expect([...word].every((c) => ALPHANUMERIC.includes(c))).toBe(true);
    }
  });

  it('supports a custom alphabet', () => {
    expect(randomWord({ min: 3, max: 3, alphabet: 'x' })).toBe('xxx');
  });
});

describe('generateWords', () => {
  it('produces exactly the requested number of words', () => {
    const text = generateWords(200, { rng: mulberry32(9) });
    expect(countWords(text)).toBe(200);
  });

  it('is reproducible with a seeded rng', () => {
    expect(generateWords(5, { rng: mulberry32(1) })).toBe(generateWords(5, { rng: mulberry32(1) }));
  });

  it('returns an empty string for zero words', () => {
    expect(generateWords(0)).toBe('');
  });

  it('rejects invalid counts', () => {
    expect(() => generateWords(-1)).toThrow(RangeError);
    expect(() => generateWords(1.5)).toThrow(RangeError);
  });
});

describe('countWords', () => {
  it.each([
    ['', 0],
    ['   ', 0],
    ['one', 1],
    ['one two  three', 3],
    ['  leading and trailing  ', 3],
    ['tabs\tand\nnewlines', 3],
    ['merhaba dünya, nasılsın?', 3],
  ])('countWords(%j) === %i', (input, expected) => {
    expect(countWords(input)).toBe(expected);
  });

  it('fixes the off-by-one of the original (trailing space)', () => {
    expect(countWords('a b c ')).toBe(3);
  });

  it('treats null/undefined as empty', () => {
    expect(countWords(undefined)).toBe(0);
    expect(countWords(null)).toBe(0);
  });
});

describe('countOccurrences', () => {
  it('counts single characters', () => {
    expect(countOccurrences('banana', 'a')).toBe(3);
    expect(countOccurrences('banana', 'z')).toBe(0);
  });

  it('is case-sensitive by default', () => {
    expect(countOccurrences('Aa aA', 'a')).toBe(2);
    expect(countOccurrences('Aa aA', 'a', { caseSensitive: false })).toBe(4);
  });

  it('handles Turkish dotted/dotless i when ignoring case', () => {
    expect(countOccurrences('İstanbul', 'i̇', { caseSensitive: false })).toBe(1);
  });

  it('counts substrings without overlap', () => {
    expect(countOccurrences('aaaa', 'aa')).toBe(2);
  });

  it('requires a non-empty needle', () => {
    expect(() => countOccurrences('abc', '')).toThrow(TypeError);
  });
});

describe('charFrequency', () => {
  it('sorts by count then character and ignores whitespace', () => {
    expect(charFrequency('b a b\nc a b')).toEqual([
      { char: 'b', count: 3 },
      { char: 'a', count: 2 },
      { char: 'c', count: 1 },
    ]);
  });

  it('supports a limit', () => {
    expect(charFrequency('aabbc', 1)).toEqual([{ char: 'a', count: 2 }]);
  });
});
