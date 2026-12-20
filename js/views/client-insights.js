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

function chart(cols) {
  const n = cols.length, W = 320, H = 130;
  const strong = cols.map(s => Object.values(s.zones).filter(v => v === 3).length);
  const other = cols.map(s => Object.values(s.zones).filter(v => v > 0 && v < 3).length);
  const max = Math.max(4, ...cols.map((s, i) => strong[i] + other[i]));
  const x = i => (n === 1 ? W / 2 : 16 + i * (W - 32) / (n - 1)), y = v => H - 8 - v * (H - 24) / max;
  const area = (top, base) => `M${x(0)} ${y(base[0])} ` + top.map((v, i) => `L${x(i)} ${y(v + base[i])}`).join(' ')
    + ` L${x(n - 1)} ${y(base[n - 1])} ` + base.map((v, i) => `L${x(n - 1 - i)} ${y(base[n - 1 - i])}`).join(' ') + 'Z';
  const zero = Array(n).fill(0);
  return `<svg class="chart" viewBox="0 0 ${W} 150" role="img" aria-label="${I.chartLabel}">
    <path d="${area(other, strong)}" fill="${SENSITIVITY.colors[1]}" opacity=".6"/><path d="${area(strong, zero)}" fill="${SENSITIVITY.colors[2]}"/>
    ${cols.map((s, i) => `<circle cx="${x(i)}" cy="${y(strong[i] + other[i])}" r="3.2" fill="${SENSITIVITY.colors[3]}"><title>${shortDate(s.date)} : ${strong[i] + other[i]}</title></circle>`).join('')}
    ${cols.map((s, i) => `<text x="${x(i)}" y="146" font-size="9" text-anchor="middle" fill="currentColor" opacity=".6">${shortDate(s.date)}</text>`).join('')}
  </svg>`;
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
      ${chart(cols)}
      <div class="legend left"><span><i style="background:${SENSITIVITY.colors[2]}"></i>${I.strong}</span><span><i style="background:${SENSITIVITY.colors[1]}"></i>${I.lighter}</span></div>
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
