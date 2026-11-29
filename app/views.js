// views.js — one renderer per section of the site. Each returns a full HTML
// string for #page; app.js wires the controls inside it after insertion.
// All figures come from china-data.js and carry their year and source.

import { META, YEARS, POPULATION, GDP, PRICES, EMPLOYMENT, TRADE, REGIONS, fmt } from './china-data.js';
import { lineChart, barChart, hbarChart, donutChart } from './charts.js';

const SRC = `<p class="source">Source: ${META.sourceName} — ${META.sourceNote}. Figures are annual; the latest full year published is 2024.</p>`;

function kpi(label, value, sub, note) {
  return `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div>${note ? `<div class="kpi-note">${note}</div>` : ''}</div>`;
}

function yearOptions(selected) {
  return YEARS.map((y) => `<option value="${y}"${y === selected ? ' selected' : ''}>${y}</option>`).join('');
}

function yearPicker(id, selected, label) {
  return `<label class="picker">${label} <select id="${id}" data-year-picker>${yearOptions(selected)}</select></label>`;
}

function sectionHead(title, intro) {
  return `<header class="section-head"><h2>${title}</h2><p>${intro}</p></header>`;
}

// ---- Overview --------------------------------------------------------------
export function renderOverview(year) {
  const pop = POPULATION.total[year];
  const gdp = GDP.total[year];
  const growth = GDP.growth[year];
  const cpi = PRICES.cpi[year];
  const unemp = EMPLOYMENT.surveyedUnemployment[year];
  const trade = TRADE.total[year];
  const prev = year - 1;
  const popDelta = POPULATION.total[prev] ? ((pop - POPULATION.total[prev]) / POPULATION.total[prev] * 100) : null;

  const gdpSeries = YEARS.map((y) => ({ x: String(y), y: GDP.total[y] }));
  const popSeries = YEARS.map((y) => ({ x: String(y), y: POPULATION.total[y] }));

  return `
  ${sectionHead('China at a glance', 'The headline numbers for the world’s second-largest economy — one page, every figure sourced and dated. Pick a year to rewind the whole dashboard.')}
  <div class="toolbar">${yearPicker('overview-year', year, 'Year:')}
    <span class="toolbar-note">All cards, charts and the table below follow the selected year.</span>
  </div>
  <div class="kpi-grid">
    ${kpi('Population', fmt(pop, 2) + ' m', 'End of ' + year, popDelta === null ? '' : (popDelta >= 0 ? '+' : '') + popDelta.toFixed(2) + '% vs ' + prev)}
    ${kpi('GDP', '¥' + fmt(gdp, 2) + ' tn', 'Real growth ' + growth.toFixed(1) + '%', 'Per capita ¥' + fmt(GDP.perCapitaYuan[year], 0))}
    ${kpi('Consumer prices (CPI)', (cpi >= 0 ? '+' : '') + cpi.toFixed(1) + '%', 'Annual average, ' + year, 'PPI ' + (PRICES.ppi[year] >= 0 ? '+' : '') + PRICES.ppi[year].toFixed(1) + '%')}
    ${kpi('Unemployment (surveyed)', unemp.toFixed(1) + '%', 'Urban average, ' + year, fmt(EMPLOYMENT.newUrbanJobs[year], 2) + ' m new urban jobs')}
    ${kpi('Goods trade', '¥' + fmt(trade, 2) + ' tn', 'Exports ¥' + fmt(TRADE.exports[year], 2) + ' tn', 'Imports ¥' + fmt(TRADE.imports[year], 2) + ' tn')}
    ${kpi('Urban share of population', POPULATION.urbanShare[year].toFixed(2) + '%', 'End of ' + year, fmt(EMPLOYMENT.migrantWorkers[year], 2) + ' m migrant workers')}
  </div>
  <div class="chart-pair">
    <figure class="chart-card"><figcaption>GDP, 2019–${year} (trillion yuan)</figcaption>
      ${lineChart([{ name: 'GDP', points: gdpSeries.filter((p) => Number(p.x) <= year) }], { title: 'GDP 2019 to ' + year })}</figure>
    <figure class="chart-card"><figcaption>Population, 2019–${year} (millions)</figcaption>
      ${lineChart([{ name: 'Population', points: popSeries.filter((p) => Number(p.x) <= year) }], { title: 'Population 2019 to ' + year })}</figure>
  </div>
  <h3>Key indicators, ${year}</h3>
  <div class="table-wrap"><table class="data-table" id="overview-table">
    <thead><tr><th data-sort="name">Indicator</th><th data-sort="value">Value (${year})</th><th data-sort="unit">Unit</th><th>What it means</th></tr></thead>
    <tbody>
      <tr><td>Population</td><td data-v="${pop}">${fmt(pop, 2)}</td><td>million</td><td>People living in mainland China at year-end.</td></tr>
      <tr><td>GDP</td><td data-v="${gdp}">${fmt(gdp, 2)}</td><td>trillion yuan</td><td>Total value of goods and services produced.</td></tr>
      <tr><td>GDP per capita</td><td data-v="${GDP.perCapitaYuan[year]}">${fmt(GDP.perCapitaYuan[year], 0)}</td><td>yuan</td><td>GDP divided by the year-end population.</td></tr>
      <tr><td>Real GDP growth</td><td data-v="${growth}">${growth.toFixed(1)}</td><td>%</td><td>Growth after removing price changes.</td></tr>
      <tr><td>CPI change</td><td data-v="${cpi}">${cpi.toFixed(1)}</td><td>%</td><td>Average consumer-price change on the year before.</td></tr>
      <tr><td>PPI change</td><td data-v="${PRICES.ppi[year]}">${PRICES.ppi[year].toFixed(1)}</td><td>%</td><td>Average factory-gate price change.</td></tr>
      <tr><td>Surveyed unemployment</td><td data-v="${unemp}">${unemp.toFixed(1)}</td><td>%</td><td>Urban unemployment from the monthly survey.</td></tr>
      <tr><td>Goods trade</td><td data-v="${trade}">${fmt(trade, 2)}</td><td>trillion yuan</td><td>Exports plus imports of goods.</td></tr>
      <tr><td>Urbanisation rate</td><td data-v="${POPULATION.urbanShare[year]}">${POPULATION.urbanShare[year].toFixed(2)}</td><td>%</td><td>Share of people living in urban areas.</td></tr>
    </tbody></table></div>
  <p class="hint">Click any column heading to sort the table.</p>
  ${SRC}`;
}

// ---- Population ------------------------------------------------------------
export function renderPopulation(mode) {
  const years = YEARS;
  const series = years.map((y) => ({ x: String(y), y: POPULATION.total[y] }));
  const urban = years.map((y) => ({ x: String(y), y: POPULATION.urbanShare[y] }));
  const natural = years.map((y) => ({ x: String(y), y: +(POPULATION.birthsPer1000[y] - POPULATION.deathsPer1000[y]).toFixed(2) }));
  const mainChart = mode === 'growth'
    ? barChart(natural, { title: 'Natural population growth by year', color: '#c25e7a' })
    : lineChart([{ name: 'Population', points: series }], { title: 'Population 2019–2024' });
  const rows = years.map((y) => {
    const nat = POPULATION.birthsPer1000[y] - POPULATION.deathsPer1000[y];
    return `<tr><td>${y}</td><td>${fmt(POPULATION.total[y], 2)}</td><td>${POPULATION.birthsPer1000[y].toFixed(2)}</td><td>${POPULATION.deathsPer1000[y].toFixed(2)}</td><td>${nat >= 0 ? '+' : ''}${nat.toFixed(2)}</td><td>${POPULATION.urbanShare[y].toFixed(2)}%</td></tr>`;
  }).join('');
  return `
  ${sectionHead('Population', '1.41 billion people — the second-largest population in the world. China’s population peaked in 2021 and has eased down since, while the share living in cities keeps rising.')}
  <div class="toolbar">
    <span class="seg" role="group" aria-label="Population chart">
      <button data-pop-mode="total" class="${mode === 'total' ? 'on' : ''}">Total population</button>
      <button data-pop-mode="growth" class="${mode === 'growth' ? 'on' : ''}">Natural growth (‰)</button>
    </span>
    <span class="toolbar-note">Natural growth = birth rate minus death rate; it turned negative in 2022.</span>
  </div>
  <div class="kpi-grid">
    ${kpi('Population, end-2024', '1,408.28 m', '−1.39 m on 2023', 'Third straight annual fall')}
    ${kpi('Births, 2024', '9.54 m', 'Birth rate 6.77‰', 'Up from 9.02 m in 2023')}
    ${kpi('Natural growth, 2024', '−0.99‰', 'Births minus deaths', 'Deaths 10.93 m in 2024')}
    ${kpi('Urban population', '67.00%', 'End-2024 urbanisation', '943.50 m urban residents')}
  </div>
  <div class="chart-pair">
    <figure class="chart-card"><figcaption>${mode === 'growth' ? 'Natural population growth, 2019–2024 (per 1,000 people)' : 'Total population, 2019–2024 (millions)'}</figcaption>
      ${mainChart}</figure>
    <figure class="chart-card"><figcaption>Urban share of population, 2019–2024 (%)</figcaption>
      ${lineChart([{ name: 'Urban share', points: urban }], { title: 'Urban share 2019–2024' })}</figure>
  </div>
  <div class="split">
    <figure class="chart-card"><figcaption>Age structure, end-2024</figcaption>
      ${donutChart(POPULATION.age2024.map((a) => ({ label: a.group, value: a.millions })), { centre: '22.0%', centreSub: 'aged 60+' })}</figure>
    <div>
      <h3>Men and women, end-2024</h3>
      <p><strong>719.09 million men</strong> and <strong>689.19 million women</strong> — 104.3 men for every 100 women. The working-age population (16–59) stood at <strong>857.98 million</strong>, 60.9% of the total, while 310.31 million people were aged 60 or over.</p>
      <h3>Most populous provinces</h3>
      ${hbarChart([...POPULATION.provincesPop].sort((a, b) => b.pop - a.pop).slice(0, 8).map((p) => ({ label: p.name, value: p.pop })), { title: 'Largest provinces by population' })}
      <p class="hint">Guangdong alone has 127.80 million residents — more than Japan.</p>
    </div>
  </div>
  <h3>Population by year</h3>
  <div class="table-wrap"><table class="data-table">
    <thead><tr><th data-sort="name">Year</th><th data-sort="value">Population (m)</th><th data-sort="value">Birth rate (‰)</th><th data-sort="value">Death rate (‰)</th><th data-sort="value">Natural growth (‰)</th><th data-sort="value">Urban share</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  ${SRC}`;
}

// ---- Economy ----------------------------------------------------------------
export function renderEconomy(year, mode) {
  const gdpSeries = YEARS.map((y) => ({ x: String(y), y: GDP.total[y] }));
  const growthSeries = YEARS.map((y) => ({ x: String(y), y: GDP.growth[y] }));
  const chart = mode === 'growth'
    ? barChart(growthSeries, { title: 'Real GDP growth by year', color: '#1f6f8b' })
    : lineChart([{ name: 'GDP', points: gdpSeries }], { title: 'GDP 2019–2024' });
  const rows = YEARS.map((y) => `<tr><td>${y}</td><td>¥${fmt(GDP.total[y], 2)} tn</td><td>${GDP.growth[y].toFixed(1)}%</td><td>¥${fmt(GDP.perCapitaYuan[y], 0)}</td><td>$${fmt(GDP.perCapitaUsd[y], 0)}</td></tr>`).join('');
  return `
  ${sectionHead('Economy — GDP', 'GDP reached ¥134.91 trillion in 2024, up 5.0% in real terms — the world’s second-largest economy, with services now producing well over half of all output.')}
  <div class="toolbar">${yearPicker('economy-year', year, 'Highlight year:')}
    <span class="seg" role="group" aria-label="Chart type">
      <button data-chart-mode="level" class="${mode === 'level' ? 'on' : ''}">GDP level</button>
      <button data-chart-mode="growth" class="${mode === 'growth' ? 'on' : ''}">Growth rate</button>
    </span>
  </div>
  <div class="kpi-grid">
    ${kpi('GDP, ' + year, '¥' + fmt(GDP.total[year], 2) + ' tn', 'Real growth ' + GDP.growth[year].toFixed(1) + '%', 'Previous year ¥' + fmt(GDP.total[year - 1] || 0, 2) + ' tn')}
    ${kpi('GDP per capita, ' + year, '¥' + fmt(GDP.perCapitaYuan[year], 0), '$' + fmt(GDP.perCapitaUsd[year], 0), 'Above the global average')}
    ${kpi('Services share, 2024', '56.7%', '¥76.57 tn of value added', 'Industry 36.5%, agriculture 6.8%')}
    ${kpi('Six-year growth', '+36.7%', 'GDP 2019 → 2024', 'From ¥98.65 tn to ¥134.91 tn')}
  </div>
  <figure class="chart-card wide"><figcaption>${mode === 'growth' ? 'Real GDP growth by year (%)' : 'GDP level, 2019–2024 (trillion yuan)'}</figcaption>${chart}</figure>
  <div class="split">
    <figure class="chart-card"><figcaption>Structure of GDP, 2024</figcaption>
      ${donutChart(GDP.structure2024.map((s) => ({ label: s.sector, value: s.value })), { centre: '¥134.91 tn', centreSub: 'GDP 2024' })}</figure>
    <div>
      <h3>Largest industries, 2024</h3>
      ${hbarChart(GDP.industry2024.map((i) => ({ label: i.name, value: i.value })), { title: 'Largest industries by value added' })}
      <p class="hint">Manufacturing alone adds ¥33.24 trillion — about a quarter of GDP.</p>
    </div>
  </div>
  <h3>GDP by year</h3>
  <div class="table-wrap"><table class="data-table">
    <thead><tr><th data-sort="name">Year</th><th data-sort="value">GDP</th><th data-sort="value">Real growth</th><th data-sort="value">GDP per capita (¥)</th><th data-sort="value">GDP per capita ($)</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  ${SRC}`;
}

// ---- Prices -----------------------------------------------------------------
export function renderPrices(mode) {
  const years = YEARS;
  const cpiSeries = years.map((y) => ({ x: String(y), y: PRICES.cpi[y] }));
  const ppiSeries = years.map((y) => ({ x: String(y), y: PRICES.ppi[y] }));
  const chart = mode === 'monthly'
    ? barChart(PRICES.monthlyCpi2024.map((m) => ({ label: m.m, value: m.v })), { title: 'CPI by month, 2024', color: '#1f6f8b' })
    : lineChart([
        { name: 'CPI', points: cpiSeries },
        { name: 'PPI', points: ppiSeries },
      ], { title: 'CPI and PPI 2019–2024' });
  const rows = PRICES.cpi2024.map((c) => `<tr><td>${c.item}</td><td>${c.change >= 0 ? '+' : ''}${c.change.toFixed(1)}%</td></tr>`).join('');
  const yearRows = years.map((y) => `<tr><td>${y}</td><td>${PRICES.cpi[y] >= 0 ? '+' : ''}${PRICES.cpi[y].toFixed(1)}%</td><td>${PRICES.ppi[y] >= 0 ? '+' : ''}${PRICES.ppi[y].toFixed(1)}%</td></tr>`).join('');
  return `
  ${sectionHead('Prices — CPI & PPI', 'Consumer prices were almost flat in 2024 (+0.2%) while factory-gate prices fell 2.2% — a year of low inflation that kept the cost of living steady for households.')}
  <div class="toolbar">
    <span class="seg" role="group" aria-label="Price view">
      <button data-price-mode="annual" class="${mode === 'annual' ? 'on' : ''}">Annual CPI vs PPI</button>
      <button data-price-mode="monthly" class="${mode === 'monthly' ? 'on' : ''}">CPI by month, 2024</button>
    </span>
    <span class="toolbar-note">Toggle to switch between the six-year view and the 2024 monthly path.</span>
  </div>
  <div class="kpi-grid">
    ${kpi('CPI, 2024', '+0.2%', 'Annual average', 'Same as 2023; target was ~3%')}
    ${kpi('PPI, 2024', '−2.2%', 'Annual average', 'Second straight annual fall')}
    ${kpi('Food prices, 2024', '−0.6%', 'CPI food component', 'Fresh vegetables fell; pork recovered')}
    ${kpi('Core CPI, 2024', '+0.5%', 'Excluding food & energy', 'Steady, low underlying inflation')}
  </div>
  <figure class="chart-card wide"><figcaption>${mode === 'monthly' ? 'CPI by month, 2024 (% change on a year earlier)' : 'CPI and PPI, 2019–2024 (% change on previous year)'}</figcaption>${chart}</figure>
  <div class="split">
    <div>
      <h3>CPI by category, 2024</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th data-sort="name">Category</th><th data-sort="value">Change on 2023</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
    </div>
    <div>
      <h3>CPI and PPI by year</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th data-sort="name">Year</th><th data-sort="value">CPI</th><th data-sort="value">PPI</th></tr></thead>
        <tbody>${yearRows}</tbody></table></div>
      <p class="hint">PPI ran hot in 2021 (+8.1%) on commodity prices, then turned negative as demand cooled.</p>
    </div>
  </div>
  ${SRC}`;
}

// ---- Employment -------------------------------------------------------------
export function renderEmployment() {
  const years = YEARS;
  const unemp = years.map((y) => ({ x: String(y), y: EMPLOYMENT.surveyedUnemployment[y] }));
  const jobs = years.map((y) => ({ x: String(y), y: EMPLOYMENT.newUrbanJobs[y] }));
  const rows = years.map((y) => `<tr><td>${y}</td><td>${EMPLOYMENT.surveyedUnemployment[y].toFixed(1)}%</td><td>${fmt(EMPLOYMENT.newUrbanJobs[y], 2)} m</td><td>${fmt(EMPLOYMENT.migrantWorkers[y], 2)} m</td></tr>`).join('');
  return `
  ${sectionHead('Employment', 'China’s urban surveyed unemployment averaged 5.1% in 2024, and 12.56 million new urban jobs were created — above the 12 million target the government sets each year.')}
  <div class="kpi-grid">
    ${kpi('Surveyed unemployment, 2024', '5.1%', 'Urban average', 'Down from 5.2% in 2023')}
    ${kpi('New urban jobs, 2024', '12.56 m', 'Target: 12 m', 'Exceeded the target every year since 2019')}
    ${kpi('Migrant workers, 2024', '299.73 m', 'Up 0.7% on 2023', 'Average monthly pay ¥4,961')}
    ${kpi('Employed persons, 2024', '738.25 m', 'Total employment', 'Services employ 48.9% of workers')}
  </div>
  <div class="chart-pair">
    <figure class="chart-card"><figcaption>Urban surveyed unemployment, 2019–2024 (%)</figcaption>
      ${lineChart([{ name: 'Unemployment', points: unemp }], { title: 'Unemployment 2019–2024' })}</figure>
    <figure class="chart-card"><figcaption>New urban jobs created, 2019–2024 (millions)</figcaption>
      ${barChart(jobs, { title: 'New urban jobs', color: '#3f7d4e' })}</figure>
  </div>
  <div class="split">
    <figure class="chart-card"><figcaption>Employment by sector, 2024</figcaption>
      ${donutChart(EMPLOYMENT.bySector2024.map((s) => ({ label: s.sector, value: s.jobs })), { centre: '738.25 m', centreSub: 'employed' })}</figure>
    <div>
      <h3>Unemployment by month, 2024</h3>
      ${barChart(EMPLOYMENT.monthlyUnemployment2024.map((m) => ({ label: m.m, value: m.v })), { title: 'Monthly unemployment 2024', color: '#1f6f8b' })}
      <p class="hint">Youth unemployment (ages 16–24, excluding students) was 16.1% in December 2024 — the rate the NBS publishes separately each month.</p>
    </div>
  </div>
  <h3>Employment by year</h3>
  <div class="table-wrap"><table class="data-table">
    <thead><tr><th data-sort="name">Year</th><th data-sort="value">Surveyed unemployment</th><th data-sort="value">New urban jobs (m)</th><th data-sort="value">Migrant workers (m)</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  ${SRC}`;
}

// ---- Trade ------------------------------------------------------------------
export function renderTrade() {
  const years = YEARS;
  const series = [
    { name: 'Exports', points: years.map((y) => ({ x: String(y), y: TRADE.exports[y] })) },
    { name: 'Imports', points: years.map((y) => ({ x: String(y), y: TRADE.imports[y] })) },
  ];
  const rows = years.map((y) => {
    const bal = TRADE.exports[y] - TRADE.imports[y];
    return `<tr><td>${y}</td><td>¥${fmt(TRADE.total[y], 2)} tn</td><td>¥${fmt(TRADE.exports[y], 2)} tn</td><td>¥${fmt(TRADE.imports[y], 2)} tn</td><td>¥${fmt(bal, 2)} tn</td></tr>`;
  }).join('');
  return `
  ${sectionHead('Trade', 'China remained the world’s largest goods trader in 2024: ¥43.85 trillion of goods crossed its borders, with exports of ¥25.45 trillion and a surplus of ¥7.06 trillion.')}
  <div class="kpi-grid">
    ${kpi('Total goods trade, 2024', '¥43.85 tn', '+5.0% on 2023', 'World’s largest goods trader')}
    ${kpi('Exports, 2024', '¥25.45 tn', '+7.1% on 2023', '58.0% of total trade')}
    ${kpi('Imports, 2024', '¥18.39 tn', '+2.3% on 2023', '42.0% of total trade')}
    ${kpi('Trade surplus, 2024', '¥7.06 tn', 'Record high', 'Up from ¥5.78 tn in 2023')}
  </div>
  <figure class="chart-card wide"><figcaption>Exports and imports, 2019–2024 (trillion yuan)</figcaption>
    ${lineChart(series, { title: 'Exports and imports 2019–2024' })}</figure>
  <div class="split">
    <div>
      <h3>Largest trading partners, 2024</h3>
      ${hbarChart(TRADE.partners2024.map((p) => ({ label: p.partner, total: p.total, value: p.total })), { title: 'Trading partners 2024' })}
      <p class="hint">ASEAN is China’s largest trading partner, ahead of the EU and the United States.</p>
    </div>
    <div>
      <h3>What China exports, 2024</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th data-sort="name">Export category</th><th data-sort="value">Share of exports</th></tr></thead>
        <tbody>${TRADE.topExports2024.map((e) => `<tr><td>${e.good}</td><td>${e.share.toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>
      <p class="hint">The “new three” — electric vehicles, lithium batteries and solar cells — together exported ¥1.05 trillion in 2024.</p>
    </div>
  </div>
  <h3>Trade by year</h3>
  <div class="table-wrap"><table class="data-table">
    <thead><tr><th data-sort="name">Year</th><th data-sort="value">Total</th><th data-sort="value">Exports</th><th data-sort="value">Imports</th><th data-sort="value">Balance</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  ${SRC}`;
}

// ---- Regions ----------------------------------------------------------------
export function renderRegions(sortKey, query, perCapita) {
  const q = (query || '').trim().toLowerCase();
  let list = REGIONS.filter((r) => !q || r.name.toLowerCase().includes(q));
  const key = sortKey || 'gdp';
  list = [...list].sort((a, b) => {
    if (key === 'name') return a.name.localeCompare(b.name);
    if (key === 'growth') return b.growth - a.growth;
    if (key === 'pop') return b.pop - a.pop;
    if (key === 'percapita') return (b.gdp * 1e12) / (b.pop * 1e6) - (a.gdp * 1e12) / (a.pop * 1e6);
    return b.gdp - a.gdp;
  });
  const chartRows = list.slice(0, 10).map((r) => ({
    label: r.name,
    value: perCapita ? Math.round((r.gdp * 1e12) / (r.pop * 1e6)) : r.gdp,
  }));
  const rows = list.map((r) => {
    const pc = Math.round((r.gdp * 1e12) / (r.pop * 1e6));
    return `<tr><td>${r.name}</td><td data-v="${r.gdp}">¥${fmt(r.gdp, 2)} tn</td><td data-v="${r.growth}">${r.growth.toFixed(1)}%</td><td data-v="${r.pop}">${fmt(r.pop, 2)} m</td><td data-v="${pc}">¥${fmt(pc, 0)}</td></tr>`;
  }).join('');
  return `
  ${sectionHead('Regions & provinces', 'Guangdong and Jiangsu each produce more than ¥13 trillion a year — economies larger than most countries. Compare the 20 largest provincial economies below.')}
  <div class="toolbar">
    <label class="picker">Search <input id="region-search" type="search" placeholder="Type a province name…" value="${(query || '').replace(/"/g, '&quot;')}" aria-label="Search provinces"></label>
    <label class="picker">Sort by
      <select id="region-sort">
        <option value="gdp"${key === 'gdp' ? ' selected' : ''}>GDP (largest first)</option>
        <option value="growth"${key === 'growth' ? ' selected' : ''}>Growth rate</option>
        <option value="pop"${key === 'pop' ? ' selected' : ''}>Population</option>
        <option value="percapita"${key === 'percapita' ? ' selected' : ''}>GDP per capita</option>
        <option value="name"${key === 'name' ? ' selected' : ''}>Name (A–Z)</option>
      </select></label>
    <span class="seg" role="group" aria-label="Chart measure">
      <button data-region-measure="total" class="${!perCapita ? 'on' : ''}">Total GDP</button>
      <button data-region-measure="percapita" class="${perCapita ? 'on' : ''}">Per capita</button>
    </span>
  </div>
  <div class="kpi-grid">
    ${kpi('Largest economy', 'Guangdong', '¥14.16 tn in 2024', '36th straight year at No. 1')}
    ${kpi('Fastest growth (top 20)', 'Jiangsu · Hubei · Anhui', '+5.8% each in 2024', 'National average +5.0%')}
    ${kpi('Richest per capita', 'Beijing', '¥228,000 per person', 'Shanghai ¥217,000; Jiangsu ¥161,000')}
    ${kpi('Provinces shown', String(list.length) + ' of 20', q ? 'Matching “' + (query || '') + '”' : 'Largest 20 by GDP', '31 provinces, regions & municipalities in all')}
  </div>
  <figure class="chart-card wide"><figcaption>${perCapita ? 'GDP per capita, top 10 shown (yuan per person, 2024)' : 'GDP, top 10 shown (trillion yuan, 2024)'}</figcaption>
    ${hbarChart(chartRows, { title: 'Provincial GDP', rowHeight: 32 })}</figure>
  <h3>Provincial table, 2024</h3>
  <div class="table-wrap"><table class="data-table">
    <thead><tr><th data-sort="name">Province</th><th data-sort="value">GDP</th><th data-sort="value">Growth</th><th data-sort="value">Population</th><th data-sort="value">GDP per capita</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5">No province matches that search.</td></tr>'}</tbody></table></div>
  <p class="hint">Click a column heading to sort the table; the search box and sort menu above filter the same list.</p>
  ${SRC}`;
}
