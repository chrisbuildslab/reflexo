// Visual follow-up on the client file (mockup "7", 2026-12-20, both ideas kept):
//   - evolutionBlock: curve of sensitive zones per session, zones that come back most (with their trend),
//     elements of the emotional sessions;
//   - tensionBlock: tensions of the last massages, one row per body zone.

import { T } from '../i18n/index.js';
import { SENSITIVITY } from '../config.js';
import { $, $$ } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { shortDate } from '../utils/dates.js';
import { zoneFromKey } from '../components/foot.js';
import { bodyViews } from '../components/body.js';
import { bodyZoneName } from '../data/body-zones.js';
import { hasType, usesFeet } from '../data/session-types.js';
import { elementsOf, EMOTION_ELEMENTS } from '../data/emotions.js';
import { ELEMENTS } from '../data/meridians.js';

const I = T.insights;
const footSessions = ss => ss.filter(usesFeet);
const zoneName = key => { const r = zoneFromKey(key); return r ? `${r.zone.name} · ${T.foot.shortSide[r.side]}` : key; };


// Line chart drawn at the real width of its box (crisp text and dots whatever the screen):
// total of sensitive zones (line + light area) and strong ones (dashed), light grid with values on the left.
// data: [{ d: date, all, strong? }] (without "strong", only the solid line is drawn).
function chartBox(data, label = I.chartLabel) {
  return `<div class="chart-box" data-chart='${esc(JSON.stringify(data))}' role="img" aria-label="${esc(label)}"></div>`;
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
    ${'strong' in data[0] ? `<path d="${line('strong')}" fill="none" stroke="${SENSITIVITY.colors[3]}" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''}
    <path d="${line('all')}" fill="none" stroke="${SENSITIVITY.colors[2]}" stroke-width="2" stroke-linejoin="round"/>
    ${data.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.all)}" r="3" fill="var(--bg)" stroke="${SENSITIVITY.colors[2]}" stroke-width="2"><title>${p.d} : ${p.all}${'strong' in p ? ` (${p.strong} ${I.strong.toLowerCase()})` : ''}</title></circle>`).join('')}
    ${data.map((p, i) => showDate(i) ? `<text x="${x(i)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" class="axis">${p.d}</text>` : '').join('')}
  </svg>`;
}

// Small curve of one zone (0 = not sensitive … 3 = strong), fixed size so it never stretches.
// max: 3 for foot sensitivity, 2 for massage tension (1 = worked, 2 = tension). colors: dot colour per value.
export function sparkline(values, max = 3, colors = SENSITIVITY.colors, stroke = SENSITIVITY.colors[2]) {
  const W = 104, H = 30, pad = 4, n = values.length;
  const x = i => (n === 1 ? W / 2 : pad + i * (W - 2 * pad) / (n - 1));
  const y = v => H - pad - v * (H - 2 * pad) / max;
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return `<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <line x1="${pad}" x2="${W - pad}" y1="${y(0)}" y2="${y(0)}" class="grid"/>
    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    ${values.map((v, i) => v ? `<circle cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 3.2 : 2.2}" fill="${colors[v]}"/>` : '').join('')}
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
  const emotional = ss.filter(s => hasType(s, 'emotional') && (s.emotions || []).length);
  if (feet.length < 2 && !emotional.length) return '';
  // The elements block has its own heading once there are two emotional sessions.
  let html = feet.length >= 2 || emotional.length < 2 ? `<h2 class="section">${I.title}</h2>` : '';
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
      ${chartBox(cols.map(s => ({ d: shortDate(s.date), all: Object.values(s.zones).filter(v => v > 0).length, strong: Object.values(s.zones).filter(v => v === 3).length })))}
      <div class="legend left chart-legend"><span><i class="key-line"></i>${I.allZones}</span><span><i class="key-dash"></i>${I.strongZones}</span></div>
      <p class="insight-summary">${summary}</p></div>
      ${top.length ? `<div class="card" style="margin-top:12px"><strong>${I.top}</strong>
        ${top.map(z => `<div class="bar-row"><span class="bar-name">${esc(zoneName(z.k))}</span>
          <span class="bar-track"><b style="width:${Math.round(100 * z.n / cols.length)}%;background:${SENSITIVITY.colors[z.n / cols.length >= 2 / 3 ? 2 : 1]}"></b></span>
          <span class="muted bar-val">${z.n} / ${cols.length}${z.after < z.before - 0.2 ? ' · ↘' : z.after > z.before + 0.2 ? ' · ↗' : ''}</span></div>`).join('')}
        <p class="muted small-text" style="margin:6px 0 0">${I.arrows}</p></div>` : ''}`;
  }
  if (emotional.length) html += elementsBlock(emotional.slice(-8));
  return html;
}

// Elements of the emotional sessions (2026-12-23, user's choice: a small curve per element like the zones):
// one row per element seen, its curve = how many of the session's emotions belong to it, "n / N" and the trend.
// With a single emotional session, the elements are shown as chips.
function elementsBlock(list) {
  const perSession = el => list.map(s => (s.emotions || []).filter(id => elementsOf([id]).some(x => x.id === el.id)).length);
  const rows = EMOTION_ELEMENTS.map(el => ({ el, values: perSession(el) })).map(r => ({ ...r, n: r.values.filter(Boolean).length })).filter(r => r.n);
  const head = `<strong>${I.emotions}</strong> <span class="muted small-text">${I.emotionsHelp(list.length)}</span>`;
  if (list.length < 2) {
    return `<div class="card" style="margin-top:12px">${head}
      <div style="margin-top:8px">${rows.map(r => `<span class="chip static" style="background:${r.el.soft};color:#1d2a22">${ELEMENTS[r.el.id].name}</span>`).join('')}</div></div>`;
  }
  const last = list.length - 1;
  rows.sort((a, b) => b.values[last] - a.values[last] || b.n - a.n);
  const max = Math.max(1, ...rows.flatMap(r => r.values));
  const row = r => {
    const color = ELEMENTS[r.el.id].color;
    const now = r.values[last], before = r.values.slice(0, -1).reduce((t, v) => t + v, 0) / last;
    const trend = now < before - 0.25 ? `<span class="trend down">↘ ${T.client.trendShort.better}</span>`
      : now > before + 0.25 ? `<span class="trend up">↗ ${T.client.trendShort.worse}</span>` : `<span class="trend">${T.client.trendShort.stable}</span>`;
    return `<div class="track-row static"><span class="track-name"><i class="el-dot" style="background:${r.el.soft}"></i>${ELEMENTS[r.el.id].name}</span>
      ${sparkline(r.values, max, Array(max + 1).fill(color), color)}
      <span class="track-now"><b>${r.n} / ${list.length}</b>${trend}</span></div>`;
  };
  return `<h2 class="section" style="margin-bottom:2px">${I.emotions}</h2><p class="muted" style="margin:0 0 10px">${I.elementsHelp(list.length)}</p>
    <div class="card list track-list">${rows.map(row).join('')}</div>`;
}

// Tensions of the massages (2026-12-20, like the zone-by-zone follow-up; replaced the feet heat map, which the user
// found hard to read): from two massages on, a curve of the number of tensions per massage; then one row per body
// zone with tension, with its small curve (top = tension, middle = worked, bottom = nothing), "n / N" and the trend.
const MAX_MASSAGES = 8;
const TENSION_COLORS = [null, '#ED93B1', '#D4537E'];
let openTension = null;

export function tensionBlock(ss) {
  const massages = ss.filter(s => hasType(s, 'massage') && s.body && Object.keys(s.body).length).slice(-MAX_MASSAGES);
  if (!massages.length) return '';
  const last = massages[massages.length - 1];
  const keys = [...new Set(massages.flatMap(s => Object.keys(s.body).filter(k => s.body[k] === 2)))];
  const count = k => massages.filter(s => s.body[k] === 2).length;
  keys.sort((a, b) => (last.body[b] === 2) - (last.body[a] === 2) || count(b) - count(a));
  const row = k => {
    const values = massages.map(s => s.body[k] || 0);
    const before = massages.slice(0, -1).filter(s => s.body[k] === 2).length / Math.max(1, massages.length - 1);
    const now = last.body[k] === 2;
    const trend = massages.length < 2 ? '' : !now && before > 0 ? `<span class="trend down">↘ ${T.client.trendShort.better}</span>`
      : now && before < 0.5 ? `<span class="trend up">↗ ${T.client.trendShort.worse}</span>` : `<span class="trend">${T.client.trendShort.stable}</span>`;
    const on = openTension === k;
    return `<button class="track-row ${on ? 'on' : ''}" data-tension="${esc(k)}" aria-expanded="${on}">
        <span class="track-name">${esc(bodyZoneName(k))}</span>${sparkline(values, 2, TENSION_COLORS)}
        <span class="track-now"><b>${count(k)} / ${massages.length}</b>${trend}</span></button>
      ${on ? `<div class="track-detail">${bodyViews({ [k]: 3 }, { heat: true, front: T.massage.front, back: T.massage.back })}</div>` : ''}`;
  };
  const curve = massages.length >= 2 ? `<div class="card" style="margin-bottom:12px"><strong>${I.tensionCurve}</strong>
      ${chartBox(massages.map(s => ({ d: shortDate(s.date), all: Object.values(s.body).filter(v => v === 2).length })), I.tensionCurve)}</div>` : '';
  return `<h2 class="section" style="margin-bottom:2px">${I.body}</h2><p class="muted" style="margin:0 0 10px">${I.bodyHelp(massages.length)}</p>
    ${curve}${keys.length ? `<div class="card list track-list">${keys.map(row).join('')}</div>
      <p class="muted small-text" style="margin:6px 2px 0">${I.tensionLegend}</p>`
    : `<p class="muted">${I.noTension}</p>`}`;
}

export function enableInsights(ss) {
  drawCharts();
  $$('[data-tension]').forEach(b => b.onclick = () => {
    openTension = openTension === b.dataset.tension ? null : b.dataset.tension;
    $('tensions').innerHTML = tensionBlock(ss);
    enableInsights(ss);
  });
}
