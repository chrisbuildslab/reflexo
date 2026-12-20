// Visual follow-up on the client file (mockup "7", 2026-12-20, both ideas kept):
//   - evolutionBlock: curve of sensitive zones per session, zones that come back most (with their trend),
//     elements of the emotional sessions;
//   - heatBlock: feet coloured by how often each zone was sensitive (slider to go back in time),
//     and the body silhouette with the tensions of the last massages.

import { T } from '../i18n/index.js';
import { SENSITIVITY } from '../config.js';
import { $, $$ } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { shortDate } from '../utils/dates.js';
import { bothFeet, zoneFromKey } from '../components/foot.js';
import { bodyViews } from '../components/body.js';
import { typeOf } from '../data/session-types.js';
import { elementsOf, EMOTION_ELEMENTS } from '../data/emotions.js';
import { ELEMENTS } from '../data/meridians.js';

const I = T.insights;
const WINDOW = 6;   // sessions shown at once on the heat map
const footSessions = ss => ss.filter(s => typeOf(s) !== 'massage');
const zoneName = key => { const r = zoneFromKey(key); return r ? `${r.zone.name} · ${T.foot.shortSide[r.side]}` : key; };

// How often (share of sessions) → 1, 2 or 3, like the sensitivity colours.
const heatLevel = share => (share >= 2 / 3 ? 3 : share >= 1 / 3 ? 2 : share > 0 ? 1 : 0);

// Line chart drawn at the real width of its box (crisp text and dots whatever the screen):
// total of sensitive zones (line + light area) and strong ones (dashed), light grid with values on the left.
function chartBox(cols) {
  const data = cols.map(s => ({ d: shortDate(s.date), all: Object.values(s.zones).filter(v => v > 0).length, strong: Object.values(s.zones).filter(v => v === 3).length }));
  return `<div class="chart-box" data-chart='${esc(JSON.stringify(data))}' role="img" aria-label="${I.chartLabel}"></div>`;
}

function drawChart(box) {
  if (box.dataset.kind === 'level') { drawLevelChart(box); return; }
  const data = JSON.parse(box.dataset.chart);
  const W = Math.max(240, Math.round(box.clientWidth)), H = 170, left = 28, right = 10, top = 10, bottom = 26;
  const n = data.length, max = Math.max(4, ...data.map(p => p.all));
  const step = max <= 6 ? 2 : max <= 12 ? 4 : 5, yMax = Math.ceil(max / step) * step;
  const x = i => (n === 1 ? (left + W - right) / 2 : left + i * (W - left - right) / (n - 1));
  const y = v => top + (H - top - bottom) * (1 - v / yMax);
  const line = key => data.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ');
  const ticks = [];
  for (let v = 0; v <= yMax; v += step) ticks.push(v);
  // Dates: as many as fit (about one per 64 px), always the first and the last.
  const every = Math.max(1, Math.ceil(n / Math.floor((W - left - right) / 64)));
  const showDate = i => i === 0 || i === n - 1 || (i % every === 0 && n - 1 - i >= every);
  box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
    ${ticks.map(v => `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${left - 8}" y="${y(v) + 3.5}" text-anchor="end" class="axis">${v}</text>`).join('')}
    <path d="${line('all')} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z" fill="${SENSITIVITY.colors[2]}" opacity=".10"/>
    <path d="${line('strong')}" fill="none" stroke="${SENSITIVITY.colors[3]}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <path d="${line('all')}" fill="none" stroke="${SENSITIVITY.colors[2]}" stroke-width="2" stroke-linejoin="round"/>
    ${data.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.all)}" r="3" fill="var(--bg)" stroke="${SENSITIVITY.colors[2]}" stroke-width="2"><title>${p.d} : ${p.all} (${p.strong} ${I.strong.toLowerCase()})</title></circle>`).join('')}
    ${data.map((p, i) => showDate(i) ? `<text x="${x(i)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" class="axis">${p.d}</text>` : '').join('')}
  </svg>`;
}

// Small curve of one zone (0 = not sensitive … 3 = strong), fixed size so it never stretches.
export function sparkline(values) {
  const W = 104, H = 30, pad = 4, n = values.length;
  const x = i => (n === 1 ? W / 2 : pad + i * (W - 2 * pad) / (n - 1));
  const y = v => H - pad - v * (H - 2 * pad) / 3;
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return `<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <line x1="${pad}" x2="${W - pad}" y1="${y(0)}" y2="${y(0)}" class="grid"/>
    <path d="${d}" fill="none" stroke="${SENSITIVITY.colors[2]}" stroke-width="1.6" stroke-linejoin="round"/>
    ${values.map((v, i) => v ? `<circle cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 3.2 : 2.2}" fill="${SENSITIVITY.colors[v]}"/>` : '').join('')}
  </svg>`;
}

// Large curve of one zone (detail of the zone-by-zone follow-up), with the level names on the left.
export function levelChartBox(key, cols) {
  const data = cols.map(s => ({ d: shortDate(s.date), v: s.zones[key] || 0 }));
  return `<div class="chart-box" data-kind="level" data-chart='${esc(JSON.stringify(data))}' role="img" aria-label="${esc(zoneName(key))}"></div>`;
}

function drawLevelChart(box) {
  const data = JSON.parse(box.dataset.chart);
  const names = T.sensitivity.levels;
  const W = Math.max(240, Math.round(box.clientWidth)), H = 150, left = 66, right = 12, top = 10, bottom = 26;
  const n = data.length;
  const x = i => (n === 1 ? (left + W - right) / 2 : left + i * (W - left - right) / (n - 1));
  const y = v => top + (H - top - bottom) * (1 - v / 3);
  const every = Math.max(1, Math.ceil(n / Math.floor((W - left - right) / 64)));
  const showDate = i => i === 0 || i === n - 1 || (i % every === 0 && n - 1 - i >= every);
  const d = data.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
    ${[0, 1, 2, 3].map(v => `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${left - 8}" y="${y(v) + 3.5}" text-anchor="end" class="axis">${v ? names[v] : I.none}</text>`).join('')}
    <path d="${d}" fill="none" stroke="${SENSITIVITY.colors[2]}" stroke-width="2" stroke-linejoin="round"/>
    ${data.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="${p.v ? SENSITIVITY.colors[p.v] : 'var(--bg)'}" stroke="${SENSITIVITY.colors[p.v || 1]}" stroke-width="1.5"><title>${p.d} : ${p.v ? names[p.v] : I.none}</title></circle>`).join('')}
    ${data.map((p, i) => showDate(i) ? `<text x="${x(i)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" class="axis">${p.d}</text>` : '').join('')}
  </svg>`;
}

export function drawCharts() {
  document.querySelectorAll('.chart-box').forEach(box => {
    drawChart(box);
    if (!box._observed && window.ResizeObserver) {
      let w = box.clientWidth;
      new ResizeObserver(() => { if (Math.abs(box.clientWidth - w) > 4) { w = box.clientWidth; drawChart(box); } }).observe(box);
      box._observed = true;
    }
  });
}

export function evolutionBlock(ss) {
  const feet = footSessions(ss);
  const emotional = ss.filter(s => typeOf(s) === 'emotional' && (s.emotions || []).length);
  if (feet.length < 2 && !emotional.length) return '';
  let html = `<h2 class="section">${I.title}</h2>`;
  if (feet.length >= 2) {
    const cols = feet.slice(-8);
    const count = s => Object.values(s.zones).filter(v => v > 0).length;
    const first = count(cols[0]), last = count(cols[cols.length - 1]);
    const summary = last < first ? I.better(first, last) : last > first ? I.worse(first, last) : I.same(last);
    // Zones that come back most, with their trend (average level, first half vs second half).
    const keys = [...new Set(cols.flatMap(s => Object.keys(s.zones).filter(k => s.zones[k] > 0)))];
    const half = Math.floor(cols.length / 2);
    const avg = (list, k) => list.reduce((t, s) => t + (s.zones[k] || 0), 0) / Math.max(1, list.length);
    const top = keys.map(k => ({ k, n: cols.filter(s => s.zones[k] > 0).length, before: avg(cols.slice(0, half), k), after: avg(cols.slice(half), k) }))
      .sort((a, b) => b.n - a.n).slice(0, 5);
    html += `<div class="card"><strong>${I.curve}</strong><div class="muted small-text">${I.curveHelp(cols.length)}</div>
      ${chartBox(cols)}
      <div class="legend left chart-legend"><span><i class="key-line"></i>${I.allZones}</span><span><i class="key-dash"></i>${I.strongZones}</span></div>
      <p class="insight-summary">${summary}</p></div>
      ${top.length ? `<div class="card" style="margin-top:12px"><strong>${I.top}</strong>
        ${top.map(z => `<div class="bar-row"><span class="bar-name">${esc(zoneName(z.k))}</span>
          <span class="bar-track"><b style="width:${Math.round(100 * z.n / cols.length)}%;background:${SENSITIVITY.colors[z.n / cols.length >= 2 / 3 ? 2 : 1]}"></b></span>
          <span class="muted bar-val">${z.n} / ${cols.length}${z.after < z.before - 0.2 ? ' · ↘' : z.after > z.before + 0.2 ? ' · ↗' : ''}</span></div>`).join('')}
        <p class="muted small-text" style="margin:6px 0 0">${I.arrows}</p></div>` : ''}`;
  }
  if (emotional.length) {
    const counts = EMOTION_ELEMENTS.map(el => ({ el, n: emotional.filter(s => elementsOf(s.emotions).some(x => x.id === el.id)).length })).filter(x => x.n);
    html += `<div class="card" style="margin-top:12px"><strong>${I.emotions}</strong> <span class="muted small-text">${I.emotionsHelp(emotional.length)}</span>
      <div style="margin-top:8px">${counts.sort((a, b) => b.n - a.n).map(x => `<span class="chip static" style="background:${x.el.soft};color:#1d2a22">${ELEMENTS[x.el.id].name} · ${x.n}</span>`).join('')}</div></div>`;
  }
  return html;
}

// Heat map: the state is the last session of the window (index in the foot sessions).
let heatEnd = null;

function heatFeet(feet, end) {
  const win = feet.slice(Math.max(0, end - WINDOW + 1), end + 1);
  const levels = {};
  for (const k of new Set(win.flatMap(s => Object.keys(s.zones).filter(z => s.zones[z] > 0)))) {
    levels[k] = heatLevel(win.filter(s => s.zones[k] > 0).length / win.length);
  }
  return { win, levels };
}

export function heatBlock(ss) {
  const feet = footSessions(ss);
  const massages = ss.filter(s => typeOf(s) === 'massage' && s.body && Object.keys(s.body).length).slice(-5);
  if (feet.length < 2 && !massages.length) return '';
  let html = `<h2 class="section">${I.heatTitle}</h2>`;
  if (feet.length >= 2) {
    const end = heatEnd === null || heatEnd >= feet.length ? feet.length - 1 : heatEnd;
    const { win, levels } = heatFeet(feet, end);
    html += `<div class="card"><strong>${I.heat}</strong><div class="muted small-text">${I.heatHelp}</div>
      <div id="heat-feet" style="margin-top:8px">${bothFeet(levels, { small: true, noLabels: true })}</div>
      ${feet.length > WINDOW ? `<input type="range" id="heat-range" min="${WINDOW - 1}" max="${feet.length - 1}" value="${end}" aria-label="${I.heatSlider}">` : ''}
      <div class="heat-dates muted small-text"><span>${shortDate(win[0].date)}</span><span id="heat-label">${I.heatWindow(win.length, end === feet.length - 1)}</span><span>${shortDate(win[win.length - 1].date)}</span></div></div>`;
  }
  if (massages.length) {
    const keys = new Set(massages.flatMap(s => Object.keys(s.body).filter(k => s.body[k] === 2)));
    const levels = {};
    keys.forEach(k => { levels[k] = heatLevel(massages.filter(s => s.body[k] === 2).length / massages.length); });
    html += `<div class="card" style="margin-top:12px"><strong>${I.body}</strong><div class="muted small-text">${I.bodyHelp(massages.length)}</div>
      ${keys.size ? bodyViews(levels, { heat: true, front: T.massage.front, back: T.massage.back }) : `<p class="muted">${I.noTension}</p>`}</div>`;
  }
  return html;
}

// Slider: moves the window back in time without redrawing the whole file.
export function enableHeat(ss) {
  drawCharts();
  const range = $('heat-range');
  if (!range) return;
  const feet = footSessions(ss);
  range.oninput = () => {
    heatEnd = Number(range.value);
    const { win, levels } = heatFeet(feet, heatEnd);
    $('heat-feet').innerHTML = bothFeet(levels, { small: true, noLabels: true });
    const dates = $$('.heat-dates span');
    dates[0].textContent = shortDate(win[0].date);
    dates[2].textContent = shortDate(win[win.length - 1].date);
    $('heat-label').textContent = I.heatWindow(win.length, heatEnd === feet.length - 1);
  };
}
