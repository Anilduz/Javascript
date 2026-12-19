import { randomInt } from './random.js';

/** @typedef {{ r: number, g: number, b: number }} Rgb */

/** @param {() => number} [rng] @returns {Rgb} */
export function randomRgb(rng = Math.random) {
  return { r: randomInt(0, 255, rng), g: randomInt(0, 255, rng), b: randomInt(0, 255, rng) };
}

/** @param {Rgb} rgb */
export function rgbToCss({ r, g, b }) {
  return `rgb(${r}, ${g}, ${b})`;
}

/** @param {Rgb} rgb */
export function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Parse #rgb or #rrggbb (the leading # is optional).
 * @param {string} hex
 * @returns {Rgb | null}
 */
export function hexToRgb(hex) {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(String(hex).trim());
  if (!match) return null;
  let digits = match[1];
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
  return {
    r: parseInt(digits.slice(0, 2), 16),
    g: parseInt(digits.slice(2, 4), 16),
    b: parseInt(digits.slice(4, 6), 16),
  };
}

/**
 * WCAG relative luminance (0 = black, 1 = white).
 * @param {Rgb} rgb
 */
export function relativeLuminance({ r, g, b }) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Pick black or white text, whichever reads better on the given background.
 * @param {Rgb} background
 */
export function readableTextColor(background) {
  return relativeLuminance(background) > 0.179 ? '#000000' : '#ffffff';
}
