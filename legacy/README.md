# Original versions

These are the pages exactly as I first wrote them while learning: inline
scripts, globals, jQuery and a few stacked Bootstrap versions. They are kept
here for comparison and are not part of the build.

| Original | Rebuilt as |
|---|---|
| `text-tools.html` | `pages/text-tools.html` + `src/lib/text.js` |
| `json-people-stats.html` | `pages/people-stats.html` + `src/lib/people.js` |
| `bootstrap-playground.html` | `pages/color-grid.html` + `src/lib/grid.js`, `src/lib/color.js` |

Bugs the rewrite fixes, each covered by a test:

- Word count was off by one when the text ended with a space.
- Average ages kept growing on every click because the running totals were globals.
- The female average added the previous person's age for every non-female entry.
- Any gender other than "kadın" was counted as male.
- "Older than 20" showed an alert per match instead of one total.
- Random RGB channels could reach 256.
- Table rows were built with `innerHTML` from form input (HTML injection).
