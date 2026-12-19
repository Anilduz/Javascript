// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { $, el, fmt, toast } from '../src/dom.js';

describe('el', () => {
  it('builds elements with attributes, dataset, style and children', () => {
    const node = el(
      'a',
      { href: '/x', dataset: { id: '7' }, style: { color: 'red' }, hidden: true, title: null },
      'hi ',
      el('b', {}, 1),
      null,
      false,
    );
    expect(node.outerHTML).toBe(
      '<a href="/x" data-id="7" style="color: red;" hidden="">hi <b>1</b></a>',
    );
  });

  it('never parses strings as HTML', () => {
    const node = el('p', {}, '<img src=x onerror=alert(1)>');
    expect(node.children).toHaveLength(0);
    expect(node.textContent).toBe('<img src=x onerror=alert(1)>');
  });

  it('wires on* props as listeners and sets value/checked as properties', () => {
    const onClick = vi.fn();
    const button = el('button', { onclick: onClick });
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(el('input', { type: 'checkbox', checked: true }).checked).toBe(true);
    expect(el('input', { value: 'abc' }).value).toBe('abc');
  });
});

describe('$', () => {
  afterEach(() => document.body.replaceChildren());

  it('finds elements and throws for missing ones', () => {
    document.body.append(el('div', { id: 'here' }));
    expect($('#here').id).toBe('here');
    expect(() => $('#missing')).toThrow(/Missing element/);
  });
});

describe('toast', () => {
  it('adds a message to a polite live region and removes it later', () => {
    vi.useFakeTimers();
    const item = toast('Saved', 'success', 1000);
    const region = document.querySelector('.toast-region');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(item.textContent).toBe('Saved');
    vi.advanceTimersByTime(1000);
    expect(region.contains(item)).toBe(false);
    vi.useRealTimers();
  });
});

describe('fmt', () => {
  it.each([
    [null, '—'],
    [Number.NaN, '—'],
    [3, '3'],
    [2.456, '2.5'],
  ])('fmt(%s) === %s', (value, expected) => {
    expect(fmt(value)).toBe(expected);
  });
});
