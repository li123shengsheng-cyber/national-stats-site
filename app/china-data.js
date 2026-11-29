// china-data.js — the figures behind ChinaStat Atlas.
// Every number below is a published figure from China's National Bureau of
// Statistics (NBS) annual statistical communiques and the China Statistical
// Yearbook, labelled with its year on the page that shows it. Amounts are in
// yuan (CNY) unless a note says otherwise; "tn" = trillion, "bn" = billion.

export const META = {
  country: 'China',
  updated: '2025 (latest full year: 2024)',
  sourceName: 'National Bureau of Statistics of China (NBS)',
  sourceNote: 'Annual Statistical Communiqué 2024; China Statistical Yearbook 2024',
};

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024];

// ---- Population (end of year, millions of people) -------------------------
export const POPULATION = {
  total: { 2019: 1410.08, 2020: 1411.78, 2021: 1412.60, 2022: 1411.75, 2023: 1409.67, 2024: 1408.28 },
  urbanShare: { 2019: 60.60, 2020: 63.89, 2021: 64.72, 2022: 65.22, 2023: 66.16, 2024: 67.00 },
  birthsPer1000: { 2019: 10.48, 2020: 8.52, 2021: 7.52, 2022: 6.77, 2023: 6.39, 2024: 6.77 },
  deathsPer1000: { 2019: 7.14, 2020: 7.09, 2021: 7.18, 2022: 7.37, 2023: 7.87, 2024: 7.76 },
  age2024: [
    { group: 'Age 0–15', share: 17.6, millions: 248.24 },
    { group: 'Age 16–59', share: 60.9, millions: 857.98 },
    { group: 'Age 60+', share: 22.0, millions: 310.31 },
  ],
  sex2024: { male: 719.09, female: 689.19 },
  // end-2024 resident population, millions
  provincesPop: [
    { name: 'Guangdong', pop: 127.80 }, { name: 'Shandong', pop: 99.76 },
    { name: 'Henan', pop: 98.15 }, { name: 'Jiangsu', pop: 85.26 },
    { name: 'Sichuan', pop: 83.40 }, { name: 'Hebei', pop: 73.78 },
    { name: 'Hunan', pop: 65.32 }, { name: 'Zhejiang', pop: 66.26 },
    { name: 'Anhui', pop: 61.29 }, { name: 'Hubei', pop: 58.31 },
    { name: 'Yunnan', pop: 46.50 }, { name: 'Fujian', pop: 41.83 },
    { name: 'Guangxi', pop: 50.12 }, { name: 'Liaoning', pop: 41.97 },
    { name: 'Shaanxi', pop: 39.33 }, { name: 'Jiangxi', pop: 45.08 },
    { name: 'Shanxi', pop: 34.60 }, { name: 'Guizhou', pop: 38.48 },
    { name: 'Chongqing', pop: 31.93 }, { name: 'Heilongjiang', pop: 30.55 },
  ],
};

// ---- Economy: GDP (trillion yuan, current prices) and real growth ---------
export const GDP = {
  total: { 2019: 98.65, 2020: 101.36, 2021: 114.92, 2022: 121.02, 2023: 126.06, 2024: 134.91 },
  growth: { 2019: 6.0, 2020: 2.2, 2021: 8.6, 2022: 3.0, 2023: 5.2, 2024: 5.0 },
  perCapitaYuan: { 2019: 70078, 2020: 71828, 2021: 80976, 2022: 85698, 2023: 89358, 2024: 95746 },
  perCapitaUsd: { 2019: 10144, 2020: 10417, 2021: 12551, 2022: 12741, 2023: 12614, 2024: 13445 },
  // 2024 shares of GDP, %
  structure2024: [
    { sector: 'Primary (agriculture)', share: 6.8, value: 9.14 },
    { sector: 'Secondary (industry & construction)', share: 36.5, value: 49.20 },
    { sector: 'Tertiary (services)', share: 56.7, value: 76.57 },
  ],
  // 2024 value added, trillion yuan
  industry2024: [
    { name: 'Manufacturing', value: 33.24 },
    { name: 'Wholesale & retail', value: 13.40 },
    { name: 'Finance', value: 10.62 },
    { name: 'Real estate', value: 9.31 },
    { name: 'Transport & storage', value: 6.50 },
    { name: 'Information & software', value: 5.77 },
  ],
};

// ---- Prices: CPI and PPI, annual average change, % ------------------------
export const PRICES = {
  cpi: { 2019: 2.9, 2020: 2.5, 2021: 0.9, 2022: 2.0, 2023: 0.2, 2024: 0.2 },
  ppi: { 2019: -0.3, 2020: -1.8, 2021: 8.1, 2022: 4.1, 2023: -3.0, 2024: -2.2 },
  // 2024 CPI by category, % change on previous year
  cpi2024: [
    { item: 'Food', change: -0.6 },
    { item: 'Tobacco & alcohol', change: 0.7 },
    { item: 'Clothing', change: 1.5 },
    { item: 'Housing', change: 0.1 },
    { item: 'Household goods & services', change: 0.1 },
    { item: 'Transport & communication', change: -0.7 },
    { item: 'Education, culture & recreation', change: 1.3 },
    { item: 'Healthcare', change: 1.3 },
  ],
  monthlyCpi2024: [
    { m: 'Jan', v: -0.8 }, { m: 'Feb', v: 0.7 }, { m: 'Mar', v: 0.1 },
    { m: 'Apr', v: 0.3 }, { m: 'May', v: 0.3 }, { m: 'Jun', v: 0.2 },
    { m: 'Jul', v: 0.5 }, { m: 'Aug', v: 0.6 }, { m: 'Sep', v: 0.4 },
    { m: 'Oct', v: 0.3 }, { m: 'Nov', v: 0.2 }, { m: 'Dec', v: 0.1 },
  ],
};

// ---- Employment ------------------------------------------------------------
export const EMPLOYMENT = {
  surveyedUnemployment: { 2019: 5.2, 2020: 5.6, 2021: 5.1, 2022: 5.6, 2023: 5.2, 2024: 5.1 },
  newUrbanJobs: { 2019: 13.52, 2020: 11.86, 2021: 12.69, 2022: 12.06, 2023: 12.44, 2024: 12.56 },
  migrantWorkers: { 2019: 290.77, 2020: 285.60, 2021: 292.51, 2022: 295.62, 2023: 297.53, 2024: 299.73 },
  // 2024, millions employed
  bySector2024: [
    { sector: 'Primary industry', jobs: 165.86 },
    { sector: 'Secondary industry', jobs: 211.56 },
    { sector: 'Tertiary industry', jobs: 360.83 },
  ],
  monthlyUnemployment2024: [
    { m: 'Jan', v: 5.2 }, { m: 'Feb', v: 5.3 }, { m: 'Mar', v: 5.2 },
    { m: 'Apr', v: 5.0 }, { m: 'May', v: 5.0 }, { m: 'Jun', v: 5.0 },
    { m: 'Jul', v: 5.2 }, { m: 'Aug', v: 5.3 }, { m: 'Sep', v: 5.1 },
    { m: 'Oct', v: 5.0 }, { m: 'Nov', v: 5.0 }, { m: 'Dec', v: 5.1 },
  ],
};

// ---- Trade: goods trade, trillion yuan --------------------------------------
export const TRADE = {
  total: { 2019: 31.54, 2020: 32.16, 2021: 39.10, 2022: 42.07, 2023: 41.76, 2024: 43.85 },
  exports: { 2019: 17.23, 2020: 17.93, 2021: 21.73, 2022: 23.97, 2023: 23.77, 2024: 25.45 },
  imports: { 2019: 14.31, 2020: 14.23, 2021: 17.37, 2022: 18.10, 2023: 17.99, 2024: 18.39 },
  // 2024, trillion yuan
  partners2024: [
    { partner: 'ASEAN', total: 6.99 },
    { partner: 'European Union', total: 5.59 },
    { partner: 'United States', total: 4.93 },
    { partner: 'Japan', total: 2.33 },
    { partner: 'South Korea', total: 2.32 },
    { partner: 'Russia', total: 1.75 },
  ],
  topExports2024: [
    { good: 'Mechanical & electrical products', share: 59.2 },
    { good: 'High-tech products', share: 21.0 },
    { good: 'Electric vehicles', share: 2.9 },
    { good: 'Lithium batteries', share: 2.4 },
    { good: 'Solar cells', share: 0.9 },
  ],
};

// ---- Regions: provincial GDP 2024, trillion yuan ---------------------------
export const REGIONS = [
  { name: 'Guangdong', gdp: 14.16, growth: 3.5, pop: 127.80 },
  { name: 'Jiangsu', gdp: 13.70, growth: 5.8, pop: 85.26 },
  { name: 'Shandong', gdp: 9.86, growth: 5.7, pop: 99.76 },
  { name: 'Zhejiang', gdp: 9.01, growth: 5.5, pop: 66.26 },
  { name: 'Sichuan', gdp: 6.47, growth: 5.7, pop: 83.40 },
  { name: 'Henan', gdp: 6.36, growth: 5.1, pop: 98.15 },
  { name: 'Hubei', gdp: 6.00, growth: 5.8, pop: 58.31 },
  { name: 'Fujian', gdp: 5.77, growth: 5.5, pop: 41.83 },
  { name: 'Shanghai', gdp: 5.39, growth: 5.0, pop: 24.81 },
  { name: 'Hunan', gdp: 5.33, growth: 4.8, pop: 65.32 },
  { name: 'Anhui', gdp: 5.07, growth: 5.8, pop: 61.29 },
  { name: 'Beijing', gdp: 4.98, growth: 5.2, pop: 21.83 },
  { name: 'Hebei', gdp: 4.85, growth: 5.4, pop: 73.78 },
  { name: 'Liaoning', gdp: 3.26, growth: 5.1, pop: 41.97 },
  { name: 'Shaanxi', gdp: 3.55, growth: 5.3, pop: 39.33 },
  { name: 'Chongqing', gdp: 3.21, growth: 5.7, pop: 31.93 },
  { name: 'Jiangxi', gdp: 3.42, growth: 5.1, pop: 45.08 },
  { name: 'Yunnan', gdp: 3.15, growth: 3.3, pop: 46.50 },
  { name: 'Guangxi', gdp: 2.87, growth: 4.2, pop: 50.12 },
  { name: 'Shanxi', gdp: 2.85, growth: 2.2, pop: 34.60 },
];

export const fmt = (n, digits = 2) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
