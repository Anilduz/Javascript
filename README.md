# JavaScript exercises

[![CI](https://github.com/Anilduz/Javascript/actions/workflows/ci.yml/badge.svg)](https://github.com/Anilduz/Javascript/actions/workflows/ci.yml)
[![Deploy](https://github.com/Anilduz/Javascript/actions/workflows/deploy.yml/badge.svg)](https://github.com/Anilduz/Javascript/actions/workflows/deploy.yml)

Vanilla JavaScript practice pages from when I was learning front-end basics, rebuilt as a
small multi-page app. No framework and no runtime dependencies: plain ES modules, a shared
stylesheet, and the logic pulled out of the DOM code into pure functions with unit tests.

**Live demo:** https://anilduz.github.io/Javascript/

🇹🇷 [Türkçe açıklama](#türkçe)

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

## Türkçe

Bu repo, front-end temellerini öğrenirken yazdığım vanilla JavaScript alıştırma sayfalarının küçük, çok sayfalı bir uygulama olarak yeniden yazılmış hali. Framework yok, çalışma zamanı bağımlılığı yok: düz ES modülleri, ortak bir stil dosyası ve DOM kodundan ayrılıp unit testlerle kapsanan saf fonksiyonlar.

**Canlı demo:** https://anilduz.github.io/Javascript/

### Sayfalar

- **Metin araçları**: Rastgele kelime üretme, canlı kelime/karakter sayımı, karakter veya alt metin arama, en sık geçen 10 karakter, okunabilir kontrastlı rastgele renk.
- **Kişi istatistikleri**: Erişilebilir hata mesajlarıyla doğrulanan form, sıralanabilir tablo; yaş ortalamaları ve dağılımlar `filter`/`reduce` ile hesaplanır.
- **Renk ızgarası ve arayüz oyun alanı**: Seed'lenebilir rastgele renk ızgarası, ok tuşlarıyla gezinme, renk seçici ve native `<dialog>` ile bir **demo** giriş ekranı.
- **Todo** _(yeni)_: Ekleme, yerinde düzenleme, filtreleme, sıralama; `localStorage`'a kaydedilir ve sekmeler arasında senkronize olur.
- **Repo gezgini** _(yeni)_: Bir GitHub kullanıcısının public repolarını `fetch` + `AbortController` ile yükler; arama, filtre, sıralama ve dil dağılımı sunar.

İlk üç sayfa orijinal alıştırmaların yeniden yazımıdır; orijinalleri, düzeltilen hataların listesiyle birlikte `legacy/` klasöründe olduğu gibi duruyor.

> Oyun alanı sayfasındaki giriş ekranı sadece bir arayüz alıştırmasıdır. Kontrolü tarayıcıda yapar ve hiçbir şeyi korumaz. Örnek kişi verileri hayalidir; girdiğiniz hiçbir bilgi sayfadan dışarı çıkmaz.

### Çalıştırma

Node.js 20.19+ gerekir (22 önerilir).

```bash
npm install
npm run dev            # Vite geliştirme sunucusu
npm test               # testleri bir kez çalıştırır
npm run lint           # ESLint
npm run build          # dist/ altına statik build
```

### Test ve erişilebilirlik

`src/lib` altındaki mantık unit testlerle kapsanıyor (Türkçe'ye duyarlı büyük/küçük harf dönüşümü ve sıralama dahil). `tests/pages.test.js` her sayfayı jsdom'a yükleyip arayüzü sürüyor; bir id değişirse ya da event handler bozulursa CI kırılıyor. Sayfalar semantik yapı, skip link, etiketli form alanları, klavye desteği ve reduced-motion desteğiyle hazırlandı. Her push'ta CI lint, format, test ve build adımlarını çalıştırır; deploy workflow'u `dist/` klasörünü GitHub Pages'e yayınlar.

## License

[MIT](LICENSE)
