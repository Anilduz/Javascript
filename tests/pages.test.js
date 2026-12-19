// @vitest-environment jsdom
// Smoke tests: load each page's real HTML, run its module, poke the UI.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

function loadPage(name) {
  const html = readFileSync(resolve(import.meta.dirname, `../pages/${name}.html`), 'utf8');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const script of doc.querySelectorAll('script')) script.remove();
  document.body.replaceChildren(...doc.body.childNodes);
}

const $ = (selector) => document.querySelector(selector);
const submit = (form) =>
  form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
const type = (input, value) => {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
  localStorage.clear();
});

describe('text tools page', () => {
  it('starts with 200 generated words and counts what you type', async () => {
    loadPage('text-tools');
    await import('../src/pages/text-tools.js');
    expect($('#stat-words').textContent).toBe('200');

    type($('#text'), 'hello world hello');
    expect($('#stat-words').textContent).toBe('3');

    $('#needle').value = 'l';
    submit($('#search-form'));
    expect($('#search-result').textContent).toBe('"l" appears 5 times in the text.');
  });

  it('shows a validation message for an empty search', async () => {
    loadPage('text-tools');
    await import('../src/pages/text-tools.js');
    submit($('#search-form'));
    expect($('#needle-error').textContent).not.toBe('');
    expect($('#needle').getAttribute('aria-invalid')).toBe('true');
  });
});

describe('people stats page', () => {
  it('validates, adds people and updates the stats', async () => {
    loadPage('people-stats');
    await import('../src/pages/people-stats.js');

    submit($('#person-form'));
    expect($('#firstName-error').textContent).toMatch(/required/);

    $('#firstName').value = 'Test';
    $('#lastName').value = 'Kişi';
    $('#age').value = '30';
    $('#gender').value = 'female';
    submit($('#person-form'));

    expect(document.querySelectorAll('#people-body tr')).toHaveLength(1);
    expect($('#people-body').textContent).toContain('Kişi');
    expect($('#balance').textContent).toMatch(/Female entries outnumber/);

    $('#load-sample').click();
    expect(document.querySelectorAll('#people-body tr')).toHaveLength(6);
  });
});

describe('color grid page', () => {
  it('draws a seeded grid and supports arrow-key navigation', async () => {
    loadPage('color-grid');
    $('#rows').value = '3';
    $('#cols').value = '4';
    $('#seed').value = '42';
    await import('../src/pages/color-grid.js');

    const cells = document.querySelectorAll('#color-grid button');
    expect(cells).toHaveLength(12);
    expect($('#sel-index').textContent).toBe('1');

    $('#color-grid').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    expect($('#sel-index').textContent).toBe('5');
    expect(cells[4].getAttribute('aria-pressed')).toBe('true');
  });
});

describe('todo page', () => {
  it('adds, completes and persists todos', async () => {
    vi.stubGlobal('CSS', { escape: (s) => s });
    loadPage('todo');
    await import('../src/pages/todo.js');

    $('#new-todo').value = 'Write tests';
    submit($('#new-todo-form'));
    $('#new-todo').value = 'Ship it';
    submit($('#new-todo-form'));
    expect(document.querySelectorAll('#todo-list li')).toHaveLength(2);

    const checkbox = $('#todo-list input[type="checkbox"]');
    checkbox.checked = true;
    checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    expect($('#todo-count').textContent).toBe('1 left · 1 done · 2 total');

    const saved = JSON.parse(localStorage.getItem('js-exercises:todos'));
    expect(saved.map((t) => [t.title, t.done])).toEqual([
      ['Write tests', true],
      ['Ship it', false],
    ]);
  });
});

describe('repo explorer page', () => {
  it('renders repositories from a mocked API', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        {
          name: 'demo-repo',
          description: 'A test',
          html_url: 'https://github.com/example/demo-repo',
          language: 'JavaScript',
          stargazers_count: 2,
          forks_count: 0,
          pushed_at: new Date().toISOString(),
        },
      ],
    });
    vi.stubGlobal('fetch', fetchMock);
    loadPage('repo-explorer');
    await import('../src/pages/repo-explorer.js');
    await vi.waitFor(() => expect($('#repo-list').textContent).toContain('demo-repo'));
    expect($('#lang-list').textContent).toContain('JavaScript');
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('shows a friendly error for an unknown user', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    loadPage('repo-explorer');
    await import('../src/pages/repo-explorer.js');
    await vi.waitFor(() => expect($('#username-error').textContent).toMatch(/not found/));
  });
});
