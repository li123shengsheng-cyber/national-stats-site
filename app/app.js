// app.js — router and controls for ChinaStat Atlas.
// Hash routes: #/overview, #/population, #/economy, #/prices, #/employment,
// #/trade, #/regions. State (year, chart mode, region sort/filter) lives in
// one small object; every control re-renders its section, so the page you
// see is always the page the controls describe.

import { renderOverview, renderPopulation, renderEconomy, renderPrices, renderEmployment, renderTrade, renderRegions } from './views.js';

const NAV = [
  ['overview', 'Overview'],
  ['population', 'Population'],
  ['economy', 'Economy'],
  ['prices', 'Prices'],
  ['employment', 'Employment'],
  ['trade', 'Trade'],
  ['regions', 'Regions'],
];

const state = {
  year: 2024,
  economyMode: 'level',
  priceMode: 'annual',
  regionSort: 'gdp',
  regionQuery: '',
  regionPerCapita: false,
  popMode: 'total',
};

const page = document.getElementById('page');
const navEl = document.getElementById('main-nav');

function route() {
  const hash = (location.hash || '#/overview').replace(/^#\/?/, '');
  const name = NAV.some(([slug]) => slug === hash) ? hash : 'overview';
  return name;
}

function render() {
  const name = route();
  navEl.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
    if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  let html = '';
  if (name === 'overview') html = renderOverview(state.year);
  else if (name === 'population') html = renderPopulation(state.popMode);
  else if (name === 'economy') html = renderEconomy(state.year, state.economyMode);
  else if (name === 'prices') html = renderPrices(state.priceMode);
  else if (name === 'employment') html = renderEmployment();
  else if (name === 'trade') html = renderTrade();
  else html = renderRegions(state.regionSort, state.regionQuery, state.regionPerCapita);
  page.innerHTML = html;
  wireControls(name);
  window.scrollTo(0, 0);
}

// Click-to-sort for every table with data-sort headers.
function sortTable(table, colIndex, key, direction) {
  const body = table.tBodies[0];
  const rows = [...body.rows];
  const numeric = key === 'value';
  rows.sort((a, b) => {
    const av = a.cells[colIndex].dataset.v ?? a.cells[colIndex].textContent.trim();
    const bv = b.cells[colIndex].dataset.v ?? b.cells[colIndex].textContent.trim();
    const cmp = numeric ? Number(av) - Number(bv) : String(av).localeCompare(String(bv));
    return direction === 'asc' ? cmp : -cmp;
  });
  rows.forEach((r) => body.appendChild(r));
  table.querySelectorAll('th').forEach((th) => th.removeAttribute('aria-sort'));
  table.querySelectorAll('th')[colIndex].setAttribute('aria-sort', direction === 'asc' ? 'ascending' : 'descending');
}

function wireControls(name) {
  // Year pickers (overview + economy share the same state.year).
  page.querySelectorAll('[data-year-picker]').forEach((sel) => {
    sel.addEventListener('change', () => {
      state.year = Number(sel.value);
      render();
    });
  });

  // Sortable tables.
  page.querySelectorAll('table.data-table').forEach((table) => {
    table.querySelectorAll('th[data-sort]').forEach((th, i) => {
      th.style.cursor = 'pointer';
      th.addEventListener('click', () => {
        const next = th.getAttribute('aria-sort') === 'ascending' ? 'desc' : 'asc';
        sortTable(table, i, th.dataset.sort, next);
      });
    });
  });

  // Population chart toggle.
  page.querySelectorAll('[data-pop-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.popMode = btn.dataset.popMode;
      render();
    });
  });

  // Economy chart toggle.
  page.querySelectorAll('[data-chart-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.economyMode = btn.dataset.chartMode;
      render();
    });
  });

  // Prices view toggle.
  page.querySelectorAll('[data-price-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.priceMode = btn.dataset.priceMode;
      render();
    });
  });

  // Region filter + sort + measure.
  const search = document.getElementById('region-search');
  if (search) {
    search.addEventListener('input', () => {
      state.regionQuery = search.value;
      render();
      const again = document.getElementById('region-search');
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    });
  }
  const sort = document.getElementById('region-sort');
  if (sort) {
    sort.addEventListener('change', () => {
      state.regionSort = sort.value;
      render();
    });
  }
  page.querySelectorAll('[data-region-measure]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.regionPerCapita = btn.dataset.regionMeasure === 'percapita';
      render();
    });
  });
}

// Build the nav from NAV so the links and the routes can never drift apart.
// (Fill the .nav-inner wrapper inside #main-nav, not the nav itself, so the
// responsive CSS that targets .nav-inner keeps working.)
document.querySelector('#main-nav .nav-inner').innerHTML = NAV.map(([slug, label]) =>
  `<a href="#/${slug}" data-route="${slug}">${label}</a>`).join('');

document.getElementById('menu-toggle').addEventListener('click', () => {
  const open = navEl.classList.toggle('open');
  document.getElementById('menu-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
});
navEl.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') navEl.classList.remove('open');
});

window.addEventListener('hashchange', render);
render();
