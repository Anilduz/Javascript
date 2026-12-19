/**
 * Tiny client for the public GitHub REST API (CORS-enabled, no token).
 * `fetchImpl` is injectable so the logic can be tested without a network.
 */

const API = 'https://api.github.com';
const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export class GitHubError extends Error {
  /** @param {string} message @param {number} status */
  constructor(message, status) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

/** @param {string} name */
export function isValidUsername(name) {
  return USERNAME_RE.test(String(name ?? '').trim());
}

/**
 * @typedef {{ name: string, description: string, url: string, language: string | null,
 *   stars: number, forks: number, updatedAt: string, fork: boolean, archived: boolean }} Repo
 */

/** @param {any} raw @returns {Repo} */
export function toRepo(raw) {
  return {
    name: raw.name,
    description: raw.description ?? '',
    url: raw.html_url,
    language: raw.language ?? null,
    stars: raw.stargazers_count ?? 0,
    forks: raw.forks_count ?? 0,
    updatedAt: raw.pushed_at ?? raw.updated_at,
    fork: Boolean(raw.fork),
    archived: Boolean(raw.archived),
  };
}

/**
 * @param {string} username
 * @param {{ fetchImpl?: typeof fetch, signal?: AbortSignal }} [options]
 * @returns {Promise<Repo[]>}
 */
export async function fetchRepos(username, { fetchImpl = globalThis.fetch, signal } = {}) {
  const user = String(username ?? '').trim();
  if (!isValidUsername(user)) throw new GitHubError('That is not a valid GitHub username.', 400);

  const url = `${API}/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`;
  const res = await fetchImpl(url, { headers: { Accept: 'application/vnd.github+json' }, signal });

  if (res.status === 404) throw new GitHubError(`User "${user}" was not found.`, 404);
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError('GitHub rate limit reached. Try again in a few minutes.', res.status);
  }
  if (!res.ok) throw new GitHubError(`GitHub answered with HTTP ${res.status}.`, res.status);

  const data = await res.json();
  if (!Array.isArray(data)) throw new GitHubError('Unexpected response from GitHub.', 500);
  return data.map(toRepo);
}

/**
 * @param {Repo[]} repos
 * @param {{ query?: string, language?: string, includeForks?: boolean }} [criteria]
 */
export function filterRepos(repos, { query = '', language = '', includeForks = true } = {}) {
  const q = query.trim().toLowerCase();
  return repos.filter(
    (r) =>
      (includeForks || !r.fork) &&
      (!language || r.language === language) &&
      (!q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)),
  );
}

/**
 * @param {Repo[]} repos
 * @param {'stars' | 'name' | 'updated'} by
 */
export function sortRepos(repos, by) {
  const copy = [...repos];
  if (by === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (by === 'updated')
    return copy.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return copy.sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
}

/**
 * Share of repos per language, largest first. Repos without a language
 * are grouped under "Other".
 * @param {Repo[]} repos
 * @returns {{ language: string, count: number, percent: number }[]}
 */
export function languageBreakdown(repos) {
  if (repos.length === 0) return [];
  const counts = new Map();
  for (const r of repos) {
    const key = r.language ?? 'Other';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts]
    .map(([language, count]) => ({
      language,
      count,
      percent: Math.round((count / repos.length) * 1000) / 10,
    }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
}

/**
 * "3 days ago" style text using Intl.RelativeTimeFormat.
 * @param {string | number | Date} date
 * @param {number} [now]
 * @param {string} [locale]
 */
export function timeAgo(date, now = Date.now(), locale = 'en') {
  const seconds = Math.round((new Date(date).getTime() - now) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(seconds, 'second');
}
