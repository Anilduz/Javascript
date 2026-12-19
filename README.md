# JavaScript exercises

[![CI](https://github.com/Anilduz/Javascript/actions/workflows/ci.yml/badge.svg)](https://github.com/Anilduz/Javascript/actions/workflows/ci.yml)
[![Deploy](https://github.com/Anilduz/Javascript/actions/workflows/deploy.yml/badge.svg)](https://github.com/Anilduz/Javascript/actions/workflows/deploy.yml)

Vanilla JavaScript practice pages from when I was learning front-end basics, rebuilt as a
small multi-page app. No framework and no runtime dependencies: plain ES modules, a shared
stylesheet, and the logic pulled out of the DOM code into pure functions with unit tests.

**Live demo:** https://anilduz.github.io/Javascript/

## What's inside

| Page                           | What it shows                                                                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Text tools**                 | Generate N random words, live word/character counts, character or substring search (optionally case-insensitive), top-10 character frequency, random colour with readable text contrast.                  |
| **People stats**               | Validated form with inline, accessible error messages; sortable table; average age overall and per gender, "older than X" counts, youngest/oldest and gender balance, all derived with `filter`/`reduce`. |
| **Color grid & UI playground** | Seedable grid of random colours, arrow-key navigation (roving tabindex), colour picker that repaints a cell, RGB meters, average colour, and a native `<dialog>` **demo** login.                          |
| **Todo** _(new)_               | Add, edit in place, filter, mark all, clear done, reorder with <kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd>. Saved to `localStorage`, synced between tabs, survives corrupted storage.                        |
| **Repo explorer** _(new)_      | Loads a GitHub user's public repos with `fetch` + `AbortController`, friendly errors (404, rate limit), search/filter/sort, language breakdown, shareable `?user=` URL.                                   |

The first three are rewrites of the original pages, which are kept untouched in
[`legacy/`](legacy/) together with a list of the bugs the rewrite fixed.

> The login on the playground page is a UI exercise only. It checks `demo` / `demo` in the
> browser, so it protects nothing. Sample people data is fictional and nothing you enter
> leaves the page.

## Project layout

```
index.html               landing page
pages/*.html             one HTML file per app
src/lib/*.js             pure logic (no DOM): text, people, color, grid, todo, github, ...
src/pages/*.js           DOM wiring for each page
src/dom.js               tiny helpers (el, $, toast) that never use innerHTML
src/styles/main.css      shared styles, light/dark via prefers-color-scheme
tests/*.test.js          Vitest unit tests + jsdom smoke tests for every page
legacy/                  the original exercises
```

## Running it

Requires Node.js 20.19+ (22 recommended).

```bash
npm install
npm run dev            # Vite dev server
npm test               # run the test suite once
npm run test:coverage  # with a coverage report for src/lib
npm run lint           # ESLint
npm run format         # Prettier
npm run build          # static build in dist/
npm run preview        # serve the build
```

## Testing

- `src/lib` is covered by unit tests (word counting edge cases, Turkish-aware case folding
  and sorting, people statistics, seeded grid generation, colour conversion, todo
  reducers and storage failures, GitHub client with a mocked `fetch`).
- `tests/pages.test.js` loads each real page into jsdom, runs its module and drives the UI,
  so a renamed id or broken event handler fails CI.

## Accessibility notes

Semantic landmarks and headings, a skip link, labelled form controls with
`aria-describedby` errors, `aria-sort` on sortable columns, live regions for results and
toasts, visible focus styles, keyboard support everywhere, and reduced-motion support.

## Deployment

`.github/workflows/ci.yml` runs lint, format check, tests and the build on every push and
pull request. `.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages
(Settings → Pages → Source: **GitHub Actions**).

## License

[MIT](LICENSE)
