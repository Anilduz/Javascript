import { describe, expect, it } from 'vitest';
import {
  hexToRgb,
  randomRgb,
  readableTextColor,
  relativeLuminance,
  rgbToCss,
  rgbToHex,
} from '../src/lib/color.js';
import { mulberry32 } from '../src/lib/random.js';

describe('hex <-> rgb', () => {
  it('parses 6-digit hex with or without #', () => {
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('00FF7f')).toEqual({ r: 0, g: 255, b: 127 });
  });

  it('expands 3-digit hex', () => {
    expect(hexToRgb('#0af')).toEqual({ r: 0, g: 170, b: 255 });
  });

  it('returns null for garbage', () => {
    expect(hexToRgb('#12345')).toBeNull();
    expect(hexToRgb('red')).toBeNull();
  });

  it('round-trips', () => {
    const rng = mulberry32(11);
    for (let i = 0; i < 50; i += 1) {
      const rgb = randomRgb(rng);
      expect(hexToRgb(rgbToHex(rgb))).toEqual(rgb);
    }
  });

  it('formats CSS rgb()', () => {
    expect(rgbToCss({ r: 1, g: 2, b: 3 })).toBe('rgb(1, 2, 3)');
  });
});

describe('randomRgb', () => {
  it('keeps channels in 0..255 (the original could produce 256)', () => {
    const rng = mulberry32(5);
    for (let i = 0; i < 500; i += 1) {
      for (const v of Object.values(randomRgb(rng))) {
        expect(Number.isInteger(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(255);
      }
    }
  });
});

describe('contrast helpers', () => {
  it('computes luminance extremes', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1);
  });

  it('picks readable text colours', () => {
    expect(readableTextColor({ r: 255, g: 255, b: 0 })).toBe('#000000');
    expect(readableTextColor({ r: 0, g: 0, b: 128 })).toBe('#ffffff');
  });
});
