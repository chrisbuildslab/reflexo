// "MTC" tab (Chinese medicine), two modes:
//   - Méridiens: circadian clock, search, a card per meridian with its points;
//   - Points du pied: the TCM points of the foot on the top and sole drawings, with their card.
// A point of the foot in a meridian card has a "Voir sur le pied" link that opens it in the second mode.
// (The reflex zones are in the "Carte" tab, js/views/map.js.)

import { T } from '../i18n/index.js';
import { MERIDIANS, ELEMENTS, elementName, pointByCode } from '../data/meridians.js';
import { FOOT_POINTS } from '../data/foot-points.js';
import { store } from '../utils/storage.js';
import { $, $$, app, liveSearch } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { clock } from '../components/clock.js';
import { sole, topView, pointsSvg, zoneAt } from '../components/foot.js';
import { icon } from '../components/icons.js';

const A = T.atlas;
// Screen state (kept when switching tabs). point: null = nothing selected.
const state = { mode: 'meridians', query: '', meridian: '', point: null };
const onFoot = code => FOOT_POINTS.some(p => p.code === code);

/* ---------- Méridiens ---------- */

function meridianCard({ m, points }) {
  const details = [elementName(m), m.polarity, A.hours(m.hours), m.pointCount + A.points].filter(Boolean).join(' · ');
  return `<div class="meridian">
    <div class="meridian-head"><span class="meridian-code" style="background:${ELEMENTS[m.element]?.color || 'var(--night)'}">${m.code}</span>
      <div><h3>${esc(m.name)} <span class="muted" style="font-weight:500">(${m.frAbbr})</span></h3><div class="muted">${details}</div></div></div>
    ${points.map(p => `<div class="point"><strong>${p.code} ${p.name}</strong><div>${p.location}</div>
      ${p.caution ? `<div class="warning" style="font-size:14px">${p.caution}</div>` : ''}
      ${onFoot(p.code) ? `<button class="subtle" data-show-on-foot="${p.code}" style="margin:2px 0 0 -8px;min-height:36px">${A.showOnFoot} ›</button>` : ''}</div>`).join('')}
  </div>`;
}

function meridiansMode() {
  const q = state.query.toLowerCase();
  const results = MERIDIANS
    .filter(m => !state.meridian || m.code === state.meridian)
    .map(m => ({ m, points: m.points.filter(p => !q || `${p.code} ${p.name} ${p.location} ${m.name}`.toLowerCase().includes(q)) }))
    .filter(x => x.points.length);
  return `
    <div class="grid" style="align-items:center;margin-bottom:16px">
      <div class="feet-panel">${clock(state.meridian)}</div>
      <div>
        <p style="margin-top:0">${A.intro}</p>
        <div class="legend left">${Object.values(ELEMENTS).map(e => `<span><i style="background:${e.color}"></i>${e.name}</span>`).join('')}</div>
        <div class="search" style="margin-top:14px">${icon('search')}<input id="atlas-search" type="search" placeholder="${A.search}" value="${esc(state.query)}" aria-label="${A.search}"></div>
        ${state.meridian ? `<button id="show-all" style="margin-top:10px">${A.all}</button>` : ''}
        <p class="sample" style="margin-top:10px">${A.disclaimer}</p>
      </div>
    </div>
    ${results.map(meridianCard).join('') || `<p class="muted">${A.none}</p>`}`;
}

/* ---------- Points du pied ---------- */

function footMode() {
  const p = state.point && pointByCode(state.point);
  const sessionCount = p ? store.db.sessions.filter(s => s.points.includes(p.code)).length : 0;
  const onSole = p && FOOT_POINTS.find(x => x.code === p.code && x.view === 'sole');
  const zone = onSole && zoneAt('R', onSole.x, onSole.y);
  const viewPoints = view => pointsSvg(FOOT_POINTS.filter(x => x.view === view), 'R', state.point);
  const m = p && p.meridian;
  return `
    <div class="feet-panel"><div class="feet">
      ${topView('R', { overlay: viewPoints('top') })}
      ${sole('R', {}, { noZones: true, overlay: viewPoints('sole'), caption: T.foot.sole })}
    </div></div>
    <p class="muted" style="text-align:center;margin:8px 0 0">${A.bilateral}</p>
    <div style="margin-top:12px">${FOOT_POINTS.map(x => `<button class="chip ${x.code === state.point ? 'on' : ''}" data-point-chip="${x.code}">${x.code}</button>`).join('')}</div>
    ${p ? `<div class="tile" style="margin-top:6px;min-height:0;background:${ELEMENTS[m.element].color};color:#fff">
      <span class="eyebrow" style="opacity:.9">${A.meridian}${esc(m.name)} · ${elementName(m)} · ${m.polarity}</span>
      <span class="tile-title" style="font-size:22px;margin:4px 0">${p.code} ${p.name}</span>
      <span>${p.location}</span>
      ${zone ? `<span style="margin-top:6px">${A.onZone}<strong>${esc(zone.name.toLowerCase())}</strong>.</span>` : ''}
      ${p.caution ? `<span style="margin-top:6px;font-weight:600">${p.caution}</span>` : ''}
      <span class="tile-sub" style="margin-top:6px">${sessionCount ? A.usedIn(sessionCount) : A.notUsed}</span>
    </div>` : `<p class="muted" style="text-align:center;margin-top:6px">${A.pickPoint}</p>`}
    <p class="sample" style="margin-top:12px">${A.comingSoon}</p>`;
}

/* ---------- Screen ---------- */

export function showAtlas() {
  const segments = Object.entries(A.modes)
    .map(([k, name]) => `<button class="${state.mode === k ? 'on' : ''}" data-mode="${k}" aria-pressed="${state.mode === k}">${name}</button>`).join('');
  app().innerHTML = `
    <a class="back" href="#practices">${icon('back')}${T.practices.back}</a>
    <div class="pagehead"><h1>${A.title}</h1></div>
    <div class="segments" role="group">${segments}</div>
    ${state.mode === 'meridians' ? meridiansMode() : footMode()}`;

  $$('[data-mode]').forEach(b => b.onclick = () => { state.mode = b.dataset.mode; showAtlas(); });
  if (state.mode === 'meridians') {
    liveSearch('atlas-search', v => { state.query = v; showAtlas(); });
    $$('[data-m]').forEach(g => g.onclick = () => { state.meridian = state.meridian === g.dataset.m ? '' : g.dataset.m; showAtlas(); });
    const showAll = $('show-all');
    if (showAll) showAll.onclick = () => { state.meridian = ''; showAtlas(); };
    $$('[data-show-on-foot]').forEach(b => b.onclick = () => {
      state.mode = 'foot'; state.point = b.dataset.showOnFoot; showAtlas(); window.scrollTo(0, 0);
    });
  } else {
    $$('[data-p],[data-point-chip]').forEach(g => g.onclick = () => {
      const code = g.dataset.p || g.dataset.pointChip;
      state.point = state.point === code ? null : code;
      showAtlas();
    });
  }
}
