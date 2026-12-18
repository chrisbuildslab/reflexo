// "Meridian atlas" screen: clock, search, point cards.

import { T } from '../i18n/index.js';
import { MERIDIANS, ELEMENTS, elementName } from '../data/meridians.js';
import { $, $$, app, liveSearch } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { clock } from '../components/clock.js';
import { icon } from '../components/icons.js';

const state = { query: '', meridian: '' };

function meridianCard({ m, points }) {
  const details = [elementName(m), m.polarity, T.atlas.hours(m.hours), m.pointCount + T.atlas.points].filter(Boolean).join(' · ');
  return `<div class="meridian">
    <div class="meridian-head"><span class="meridian-code" style="background:${ELEMENTS[m.element]?.color || 'var(--night)'}">${m.code}</span>
      <div><h3>${esc(m.name)} <span class="muted" style="font-weight:500">(${m.frAbbr})</span></h3><div class="muted">${details}</div></div></div>
    ${points.map(p => `<div class="point"><strong>${p.code} ${p.name}</strong><div>${p.location}</div>${p.caution ? `<div class="warning" style="font-size:14px">${p.caution}</div>` : ''}</div>`).join('')}
  </div>`;
}

export function showAtlas() {
  const q = state.query.toLowerCase();
  const results = MERIDIANS
    .filter(m => !state.meridian || m.code === state.meridian)
    .map(m => ({ m, points: m.points.filter(p => !q || `${p.code} ${p.name} ${p.location} ${m.name}`.toLowerCase().includes(q)) }))
    .filter(x => x.points.length);

  app().innerHTML = `
    <div class="pagehead"><h1>${T.atlas.title}</h1></div>
    <div class="grid" style="align-items:center;margin-bottom:16px">
      <div class="feet-panel">${clock(state.meridian)}</div>
      <div>
        <p style="margin-top:0">${T.atlas.intro}</p>
        <div class="legend left">${Object.values(ELEMENTS).map(e => `<span><i style="background:${e.color}"></i>${e.name}</span>`).join('')}</div>
        <div class="search" style="margin-top:14px">${icon('search')}<input id="atlas-search" type="search" placeholder="${T.atlas.search}" value="${esc(state.query)}" aria-label="${T.atlas.search}"></div>
        ${state.meridian ? `<button id="show-all" style="margin-top:10px">${T.atlas.all}</button>` : ''}
        <p class="sample" style="margin-top:10px">${T.atlas.disclaimer}</p>
      </div>
    </div>
    ${results.map(meridianCard).join('') || `<p class="muted">${T.atlas.none}</p>`}`;

  liveSearch('atlas-search', v => { state.query = v; showAtlas(); });
  $$('[data-m]').forEach(g => g.onclick = () => { state.meridian = state.meridian === g.dataset.m ? '' : g.dataset.m; showAtlas(); });
  const showAll = $('show-all');
  if (showAll) showAll.onclick = () => { state.meridian = ''; showAtlas(); };
}
