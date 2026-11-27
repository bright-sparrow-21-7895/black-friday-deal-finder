# Doorbreaker — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/bright-sparrow-21-7895/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/bright-sparrow-21-7895/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

An entry for the make.fun `black-friday-deal-finder-01` bounty: a static deal-finder site
holding **34 real Black Friday deals**, every one of them found and price-checked on
**27 November 2026** at the store or in the deals source named on its card — The Gadgeteer,
AppleInsider, gagadget, 9to5Mac, 9to5Toys, The Verge, CNN Underscored, Product Bible and
2ndShift — with the store link, the sale price, the usual price, the discount the site
computes itself, and an honest verdict on each: *True low*, *Strong price*, *Fair* or
*Thin sale*, with the tracker's evidence quoted in one line.

Shoppers can search, filter by category, store, discount and verdict, sort five ways, open
a deal page with the full price maths, and compare the same product across stores (the LG
C6, Samsung S90H and Sony BRAVIA 6 each appear at both Amazon and Best Buy).

## Run it

Node 22.18 or later, standard library only, nothing to install:

```sh
node serve.ts          # serves the site at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `buildDossier` (`vendor/makefun-frontend.ts`, the kit's
copy, unchanged). The site itself is plain static files under `app/` — `index.html`,
`style.css`, `finder.js` (search, filters, sorting, deal pages) and `deals.js` (the checked
deals as data) — and works with no network request.

## Layout

- `app/` — the deal finder site
- `screenshots/` — the grid, a deal page with its cross-store comparison, and a phone view
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny local server for trying the site

## License

MIT — see `LICENSE`.
