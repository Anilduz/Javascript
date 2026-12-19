import { $, el } from '../dom.js';
import {
  fetchRepos,
  filterRepos,
  GitHubError,
  isValidUsername,
  languageBreakdown,
  sortRepos,
  timeAgo,
} from '../lib/github.js';

const COLORS = [
  '#f1e05a',
  '#e34c26',
  '#563d7c',
  '#3572A5',
  '#178600',
  '#b07219',
  '#00ADD8',
  '#701516',
];

/** @type {import('../lib/github.js').Repo[]} */
let repos = [];
let controller = null;

const form = $('#user-form');
const usernameInput = $('#username');
const status = $('#repo-status');
const list = $('#repo-list');

const colorFor = (() => {
  const assigned = new Map();
  return (language) => {
    if (!assigned.has(language)) assigned.set(language, COLORS[assigned.size % COLORS.length]);
    return assigned.get(language);
  };
})();

function renderLanguages() {
  const breakdown = languageBreakdown(repos);
  $('#lang-bar').replaceChildren(
    ...breakdown.map(({ language, percent }) =>
      el('span', {
        title: language,
        style: { width: `${percent}%`, background: colorFor(language) },
      }),
    ),
  );
  $('#lang-list').replaceChildren(
    ...breakdown.map(({ language, count, percent }) =>
      el(
        'li',
        {},
        el(
          'span',
          {},
          el('span', { class: 'lang-dot', style: { background: colorFor(language) } }),
          language,
        ),
        el('span', { class: 'hint' }, `${count} · ${percent}%`),
      ),
    ),
  );

  const select = $('#language');
  const current = select.value;
  select.replaceChildren(
    el('option', { value: '' }, 'All languages'),
    ...breakdown
      .filter((b) => b.language !== 'Other')
      .map((b) => el('option', { value: b.language }, b.language)),
  );
  select.value = breakdown.some((b) => b.language === current) ? current : '';
}

function renderRepos() {
  const visible = sortRepos(
    filterRepos(repos, {
      query: $('#query').value,
      language: $('#language').value,
      includeForks: $('#forks').checked,
    }),
    $('#sort').value,
  );
  $('#repo-count').textContent = repos.length ? `(${visible.length} of ${repos.length})` : '';
  list.replaceChildren(
    ...visible.map((repo) =>
      el(
        'li',
        {},
        el(
          'h3',
          {},
          el('a', { href: repo.url, target: '_blank', rel: 'noopener noreferrer' }, repo.name),
          repo.fork ? el('span', { class: 'tag' }, ' fork') : null,
          repo.archived ? el('span', { class: 'tag' }, ' archived') : null,
        ),
        repo.description ? el('p', {}, repo.description) : null,
        el(
          'div',
          { class: 'repo-meta' },
          repo.language
            ? el(
                'span',
                {},
                el('span', { class: 'lang-dot', style: { background: colorFor(repo.language) } }),
                repo.language,
              )
            : null,
          el('span', {}, `★ ${repo.stars}`),
          el('span', {}, `Forks ${repo.forks}`),
          repo.updatedAt ? el('span', {}, `Updated ${timeAgo(repo.updatedAt)}`) : null,
        ),
      ),
    ),
  );
  if (repos.length && !visible.length) status.textContent = 'No repositories match these filters.';
}

async function load(username) {
  controller?.abort();
  controller = new AbortController();
  const current = controller;
  $('#username-error').textContent = '';
  usernameInput.removeAttribute('aria-invalid');
  status.textContent = `Loading ${username}…`;
  list.replaceChildren(
    ...Array.from({ length: 3 }, () => el('li', { class: 'skeleton', 'aria-hidden': 'true' })),
  );
  $('#load-button').disabled = true;

  try {
    repos = await fetchRepos(username, { signal: controller.signal });
    status.textContent = repos.length
      ? `Loaded ${repos.length} public repositories for ${username}.`
      : `${username} has no public repositories.`;
    const url = new URL(window.location.href);
    url.searchParams.set('user', username);
    history.replaceState(null, '', url);
  } catch (error) {
    if (current.signal.aborted) return;
    repos = [];
    status.textContent = '';
    $('#username-error').textContent =
      error instanceof GitHubError ? error.message : 'Network error. Are you online?';
  }
  $('#load-button').disabled = false;
  renderLanguages();
  renderRepos();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();
  if (!isValidUsername(username)) {
    $('#username-error').textContent = 'That is not a valid GitHub username.';
    usernameInput.setAttribute('aria-invalid', 'true');
    usernameInput.focus();
    return;
  }
  load(username);
});

for (const id of ['#query', '#language', '#sort', '#forks']) {
  $(id).addEventListener('input', () => {
    status.textContent = '';
    renderRepos();
  });
}

const fromUrl = new URLSearchParams(window.location.search).get('user');
if (fromUrl && isValidUsername(fromUrl)) usernameInput.value = fromUrl;
load(usernameInput.value.trim());
