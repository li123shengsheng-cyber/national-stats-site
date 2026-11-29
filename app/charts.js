// charts.js — hand-built SVG charts. No libraries, no network: every chart is
// a string of SVG drawn from the numbers in china-data.js, so the page works
// fully offline and prints cleanly.

const PALETTE = ['#b5342a', '#1f6f8b', '#e08a1e', '#3f7d4e', '#6b4fa1', '#c25e7a'];

function niceTicks(min, max, count = 4) {
  const span = max - min || 1;
  const step = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const s = nice * mag;
  const start = Math.floor(min / s) * s;
  const ticks = [];
  for (let v = start; v <= max + s * 0.001; v += s) ticks.push(v);
  return { ticks, step: s };
}

function axisLabel(v) {
  // Keep every tick distinct: only abbreviate to "k" when the numbers are
  // large enough that the abbreviation still separates the ticks (population
  // ticks around 1,408 would all read "1.4k" otherwise).
  if (Math.abs(v) >= 10000) return (v / 1000).toFixed(1) + 'k';
  if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString('en-US');
  return String(Math.round(v * 100) / 100);
}

// Line chart over a year series: points = [{x: label, y: number}], plus an
// optional second series for comparison.
export function lineChart(series, opts = {}) {
  const W = opts.width || 640, H = opts.height || 300;
  const pad = { l: 52, r: 16, t: 18, b: 34 };
  const all = series.flatMap((s) => s.points.map((p) => p.y));
  let lo = Math.min(...all), hi = Math.max(...all);
  const padY = (hi - lo) * 0.12 || 1;
  lo -= padY; hi += padY;
  const { ticks } = niceTicks(lo, hi);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const xAt = (i, n) => pad.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const yAt = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
  const labels = series[0].points.map((p) => p.x);

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title || 'Line chart'}" class="chart-svg">`;
  for (const t of ticks) {
    out += `<line x1="${pad.l}" y1="${yAt(t)}" x2="${W - pad.r}" y2="${yAt(t)}" class="grid"/>`;
    out += `<text x="${pad.l - 8}" y="${yAt(t) + 4}" class="tick" text-anchor="end">${axisLabel(t)}</text>`;
  }
  labels.forEach((lab, i) => {
    out += `<text x="${xAt(i, labels.length)}" y="${H - 10}" class="tick" text-anchor="middle">${lab}</text>`;
  });
  series.forEach((s, si) => {
    const pts = s.points.map((p, i) => `${xAt(i, s.points.length)},${yAt(p.y)}`).join(' ');
    out += `<polyline points="${pts}" fill="none" stroke="${PALETTE[si % PALETTE.length]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.points.forEach((p, i) => {
      out += `<circle cx="${xAt(i, s.points.length)}" cy="${yAt(p.y)}" r="4" fill="${PALETTE[si % PALETTE.length]}" stroke="#fff" stroke-width="1.5"><title>${p.x}: ${p.y}</title></circle>`;
    });
  });
  if (series.length > 1) {
    series.forEach((s, si) => {
      out += `<g class="legend" transform="translate(${pad.l + si * 150}, 2)"><rect width="12" height="12" fill="${PALETTE[si % PALETTE.length]}"/><text x="16" y="10">${s.name}</text></g>`;
    });
  }
  return out + '</svg>';
}

// Vertical bar chart: rows = [{label, value}]
export function barChart(rows, opts = {}) {
  const W = opts.width || 640, H = opts.height || 300;
  const pad = { l: 52, r: 16, t: 18, b: 34 };
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 0) * 1.08;
  const min = Math.min(0, ...rows.map((r) => r.value)) * 1.15;
  const { ticks } = niceTicks(min, max);
  const lo = Math.min(min, ticks[0]), hi = Math.max(max, ticks[ticks.length - 1]);
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const yAt = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
  const slot = iw / rows.length, bw = Math.min(46, slot * 0.62);

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title || 'Bar chart'}" class="chart-svg">`;
  for (const t of ticks) {
    out += `<line x1="${pad.l}" y1="${yAt(t)}" x2="${W - pad.r}" y2="${yAt(t)}" class="grid"/>`;
    out += `<text x="${pad.l - 8}" y="${yAt(t) + 4}" class="tick" text-anchor="end">${axisLabel(t)}</text>`;
  }
  out += `<line x1="${pad.l}" y1="${yAt(0)}" x2="${W - pad.r}" y2="${yAt(0)}" class="axis"/>`;
  rows.forEach((r, i) => {
    const x = pad.l + i * slot + (slot - bw) / 2;
    const yTop = yAt(Math.max(r.value, 0)), yBot = yAt(Math.min(r.value, 0));
    const color = r.value < 0 ? '#c25e7a' : (opts.color || PALETTE[0]);
    out += `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, yBot - yTop).toFixed(1)}" fill="${color}" rx="3"><title>${r.label}: ${r.value}</title></rect>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${(yTop - 6).toFixed(1)}" class="barval" text-anchor="middle">${r.value}</text>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" class="tick" text-anchor="middle">${r.label}</text>`;
  });
  return out + '</svg>';
}

// Horizontal bar list, best for ranked items such as provinces.
export function hbarChart(rows, opts = {}) {
  const rowH = opts.rowHeight || 30, W = opts.width || 640;
  const H = rows.length * rowH + 34;
  const pad = { l: 96, r: 56, t: 8, b: 10 };
  const max = Math.max(...rows.map((r) => r.value)) * 1.05;
  const iw = W - pad.l - pad.r;
  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title || 'Ranked bars'}" class="chart-svg">`;
  rows.forEach((r, i) => {
    const y = pad.t + i * rowH;
    const w = Math.max(2, (r.value / max) * iw);
    const color = r.color || PALETTE[i % PALETTE.length];
    out += `<text x="${pad.l - 8}" y="${y + 15}" class="tick" text-anchor="end">${r.label}</text>`;
    out += `<rect x="${pad.l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${color}" rx="3"><title>${r.label}: ${r.value}</title></rect>`;
    out += `<text x="${pad.l + w + 8}" y="${y + 17}" class="barval">${r.value}</text>`;
  });
  return out + '</svg>';
}

// Donut chart: parts = [{label, value}], centre label shown in the middle.
export function donutChart(parts, opts = {}) {
  const W = 300, H = 300, cx = 150, cy = 150, R = 96, r = 58;
  const total = parts.reduce((s, p) => s + p.value, 0);
  let angle = -Math.PI / 2;
  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.title || 'Donut chart'}" class="chart-svg donut">`;
  parts.forEach((p, i) => {
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
    const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    const ix1 = cx + r * Math.cos(a1), iy1 = cy + r * Math.sin(a1);
    const ix0 = cx + r * Math.cos(a0), iy0 = cy + r * Math.sin(a0);
    out += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${r} ${r} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z" fill="${PALETTE[i % PALETTE.length]}"><title>${p.label}: ${p.value}</title></path>`;
  });
  out += `<text x="${cx}" y="${cy - 4}" class="donut-centre" text-anchor="middle">${opts.centre || ''}</text>`;
  out += `<text x="${cx}" y="${cy + 16}" class="donut-sub" text-anchor="middle">${opts.centreSub || ''}</text></svg>`;
  out += '<ul class="donut-legend">';
  parts.forEach((p, i) => {
    out += `<li><span class="swatch" style="background:${PALETTE[i % PALETTE.length]}"></span>${p.label} — <strong>${((p.value / total) * 100).toFixed(1)}%</strong></li>`;
  });
  return out + '</ul>';
}
