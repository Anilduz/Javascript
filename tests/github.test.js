import { describe, expect, it, vi } from 'vitest';
import {
  fetchRepos,
  filterRepos,
  GitHubError,
  isValidUsername,
  languageBreakdown,
  sortRepos,
  timeAgo,
  toRepo,
} from '../src/lib/github.js';

const raw = (overrides) => ({
  name: 'repo',
  description: null,
  html_url: 'https://github.com/example/repo',
  language: 'JavaScript',
  stargazers_count: 0,
  forks_count: 0,
  pushed_at: '2026-01-01T00:00:00Z',
  fork: false,
  archived: false,
  ...overrides,
});

const response = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('isValidUsername', () => {
  it.each(['octocat', 'a', 'my-name', 'A1-b2'])('accepts %s', (name) => {
    expect(isValidUsername(name)).toBe(true);
  });

  it.each(['', '-start', 'end-', 'double--dash', 'has space', 'x'.repeat(40), '../etc'])(
    'rejects %j',
    (name) => {
      expect(isValidUsername(name)).toBe(false);
    },
  );
});

describe('fetchRepos', () => {
  it('calls the users endpoint and maps the response', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(
        response(200, [raw({ name: 'a', stargazers_count: 3, description: 'hello' })]),
      );
    const repos = await fetchRepos(' octocat ', { fetchImpl });
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.github.com/users/octocat/repos?per_page=100&sort=pushed',
      expect.objectContaining({ headers: expect.any(Object) }),
    );
    expect(repos).toEqual([
      {
        name: 'a',
        description: 'hello',
        url: 'https://github.com/example/repo',
        language: 'JavaScript',
        stars: 3,
        forks: 0,
        updatedAt: '2026-01-01T00:00:00Z',
        fork: false,
        archived: false,
      },
    ]);
  });

  it('does not hit the network for an invalid username', async () => {
    const fetchImpl = vi.fn();
    await expect(fetchRepos('bad name', { fetchImpl })).rejects.toBeInstanceOf(GitHubError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    [404, /not found/],
    [403, /rate limit/],
    [500, /HTTP 500/],
  ])('maps HTTP %i to a friendly error', async (status, message) => {
    const fetchImpl = vi.fn().mockResolvedValue(response(status, {}));
    await expect(fetchRepos('octocat', { fetchImpl })).rejects.toThrow(message);
  });

  it('rejects a non-array body', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(200, { message: 'odd' }));
    await expect(fetchRepos('octocat', { fetchImpl })).rejects.toThrow(/Unexpected/);
  });
});

describe('repo helpers', () => {
  const repos = [
    toRepo(
      raw({
        name: 'beta',
        stargazers_count: 5,
        language: 'CSS',
        pushed_at: '2026-03-01T00:00:00Z',
      }),
    ),
    toRepo(raw({ name: 'alpha', stargazers_count: 5, description: 'todo app' })),
    toRepo(raw({ name: 'gamma', stargazers_count: 9, language: null, fork: true })),
  ];

  it('sorts by stars, name and update time', () => {
    expect(sortRepos(repos, 'stars').map((r) => r.name)).toEqual(['gamma', 'alpha', 'beta']);
    expect(sortRepos(repos, 'name').map((r) => r.name)).toEqual(['alpha', 'beta', 'gamma']);
    expect(sortRepos(repos, 'updated')[0].name).toBe('beta');
  });

  it('filters by text, language and forks', () => {
    expect(filterRepos(repos, { query: 'TODO' }).map((r) => r.name)).toEqual(['alpha']);
    expect(filterRepos(repos, { language: 'CSS' }).map((r) => r.name)).toEqual(['beta']);
    expect(filterRepos(repos, { includeForks: false })).toHaveLength(2);
  });

  it('computes a language breakdown', () => {
    expect(languageBreakdown(repos)).toEqual([
      { language: 'CSS', count: 1, percent: 33.3 },
      { language: 'JavaScript', count: 1, percent: 33.3 },
      { language: 'Other', count: 1, percent: 33.3 },
    ]);
    expect(languageBreakdown([])).toEqual([]);
  });

  it('formats relative times', () => {
    const now = Date.parse('2026-01-10T00:00:00Z');
    expect(timeAgo('2026-01-09T00:00:00Z', now)).toBe('yesterday');
    expect(timeAgo('2026-01-03T00:00:00Z', now)).toBe('last week');
    expect(timeAgo('2026-01-10T00:00:00Z', now)).toBe('now');
  });
});
