# ChinaStat Atlas — China National Statistics

An original, fully offline national statistics site for China: population,
GDP, prices (CPI/PPI), employment, trade and provinces — every figure a
published number from the National Bureau of Statistics of China (NBS),
labelled with its year and source.

## What it is

A single-page site with seven sections, each reached from the top navigation:

- **Overview** — headline indicators for a chosen year (2019–2024), GDP and
  population charts, and a sortable key-indicator table.
- **Population** — total population, birth/death rates, age structure donut,
  urbanisation, and the largest provinces.
- **Economy (GDP)** — GDP level and real growth, year picker, level/growth
  chart toggle, structure donut and largest industries.
- **Prices (CPI/PPI)** — annual CPI vs PPI, a 2024 monthly CPI view, and CPI
  by category.
- **Employment** — surveyed unemployment, new urban jobs, migrant workers,
  employment by sector and monthly unemployment.
- **Trade** — exports/imports, trading partners, export mix, yearly table.
- **Regions** — the 20 largest provincial economies with live search,
  sort (GDP / growth / population / per capita / name) and a total-vs-per-capita
  chart toggle.

Every control works: year selectors re-render their section, chart toggles
switch the chart, tables sort on column click, the region search filters
live, and the navigation is a collapsible menu on phones.

## Running it

No build step, no network requests. Serve `app/` with any static server:

```sh
cd app && python3 -m http.server 8080
```

then open http://localhost:8080 — desktop or phone.

## Files

- `app/index.html` — page shell, navigation, footer
- `app/app.js` — hash router, state and control wiring
- `app/views.js` — one renderer per section
- `app/charts.js` — hand-built SVG charts (line, bar, horizontal bar, donut)
- `app/china-data.js` — the figures, with year and source
- `app/app.css` — styling (system fonts only, no web font)
- `main.ts` — hands the entry in: copies `app/` + `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
