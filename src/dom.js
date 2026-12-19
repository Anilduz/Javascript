/**
 * Small DOM helpers shared by the pages. Everything goes through
 * textContent / attributes, never innerHTML with user data.
 */

/**
 * Create an element. `props` keys starting with "on" become listeners,
 * `dataset` and `style` objects are merged, everything else is set as an
 * attribute (or property for `value`, `checked`, `disabled`).
 * @param {string} tag
 * @param {Record<string, any>} [props]
 * @param {...(Node | string | number | null | undefined | false)} children
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'dataset') {
      Object.assign(node.dataset, value);
    } else if (key === 'style') {
      Object.assign(node.style, value);
    } else if (key === 'value' || key === 'checked' || key === 'disabled') {
      node[key] = value;
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

/**
 * querySelector that fails loudly when markup and script drift apart.
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {T}
 */
export function $(selector, root = document) {
  const found = root.querySelector(selector);
  if (!found) throw new Error(`Missing element: ${selector}`);
  return /** @type {T} */ (found);
}

let toastRegion;

/**
 * Show a short, screen-reader-friendly notification.
 * @param {string} message
 * @param {'info' | 'success' | 'error'} [kind]
 * @param {number} [timeout]
 */
export function toast(message, kind = 'info', timeout = 3500) {
  if (!toastRegion) {
    toastRegion = el('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(toastRegion);
  }
  const item = el('div', { class: `toast ${kind}` }, message);
  toastRegion.append(item);
  setTimeout(() => item.remove(), timeout);
  return item;
}

/** Format a number for display, or an em dash when missing. */
export function fmt(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}
