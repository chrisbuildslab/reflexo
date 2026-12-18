// "Foot map" screen: two separate modes, reflex zones or TCM points.

import { T } from '../i18n/index.js';
import { ELEMENTS, pointByCode, elementName } from '../data/meridians.js';
import { FOOT_POINTS } from '../data/foot-points.js';
import { store } from '../utils/storage.js';
import { $, $$, app, liveSearch } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { bothFeet, sole, topView, pointsSvg, allZones, zoneName, systemName, zoneAt } from '../components/foot.js';
import { enableMagnifier, magnifierHelp } from '../components/magnifier.js';
import { icon } from '../components/icons.js';

// Screen state (kept when switching tabs). zone / point: null = nothing selected.
const state = { mode: 'zones', zone: null, point: null, query: '' };
const toggle = (current, next) => (current === next ? null : next);

function zonesMode() {
  const zones = allZones();
  const cur = zones.find(x => x.key === state.zone);
  const sessions = cur ? store.db.sessions.filter(s => (s.zones[cur.key] || 0) > 0) : [];
  const clientCount = new Set(sessions.map(s => s.clientId)).size;
  const q = state.query.trim().toLowerCase();
  const found = q ? zones.filter(x => x.zone.name.toLowerCase().includes(q)) : [];
  const results = found.length
    ? `<div style="margin:10px 0 0">${found.map(x => `<button class="chip" data-zone-result="${x.key}">${esc(zoneName(x.key))}</button>`).join('')}</div>`
    : q ? `<p class="muted">${T.map.noZone}</p>` : '';
  return `
    <div class="search">${icon('search')}<input id="zone-search" type="search" placeholder="${T.map.search}" value="${esc(state.query)}" aria-label="${T.map.search}"></div>
    ${results}
    <div class="feet-panel" style="margin-top:12px"><div id="map-feet">${bothFeet(cur ? { [cur.key]: 2 } : {}, { interactive: true, guides: true })}</div>${magnifierHelp()}</div>
    ${cur ? `<div class="tile night" style="margin-top:12px;min-height:0">
      <span class="eyebrow" style="color:var(--yellow)">${esc(systemName(cur.zone))} · ${T.foot[cur.side]}</span>
      <span class="tile-title" style="font-size:22px;margin:4px 0">${esc(cur.zone.name)}</span>
      <span class="tile-sub">${sessions.length ? T.map.notedIn(sessions.length, clientCount) : T.map.notNoted}</span>
    </div>` : `<p class="muted" style="text-align:center;margin-top:12px">${T.map.pickZone}</p>`}`;
}

function pointsMode() {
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
    <p class="muted" style="text-align:center;margin:8px 0 0">${T.map.bilateral}</p>
    <div style="margin-top:12px">${FOOT_POINTS.map(x => `<button class="chip ${x.code === state.point ? 'on' : ''}" data-point-chip="${x.code}">${x.code}</button>`).join('')}</div>
    ${p ? `<div class="tile" style="margin-top:6px;min-height:0;background:${ELEMENTS[m.element].color};color:#fff">
      <span class="eyebrow" style="opacity:.9">${T.map.meridian}${esc(m.name)} · ${elementName(m)} · ${m.polarity}</span>
      <span class="tile-title" style="font-size:22px;margin:4px 0">${p.code} ${p.name}</span>
      <span>${p.location}</span>
      ${zone ? `<span style="margin-top:6px">${T.map.onZone}<strong>${esc(zone.name.toLowerCase())}</strong>.</span>` : ''}
      ${p.caution ? `<span style="margin-top:6px;font-weight:600">${p.caution}</span>` : ''}
      <span class="tile-sub" style="margin-top:6px">${sessionCount ? T.map.usedIn(sessionCount) : T.map.notUsed}</span>
    </div>` : `<p class="muted" style="text-align:center;margin-top:6px">${T.map.pickPoint}</p>`}
    <p class="sample" style="margin-top:12px">${T.map.comingSoon}</p>`;
}

export function showMap() {
  const segments = Object.entries(T.map.modes)
    .map(([k, name]) => `<button class="${state.mode === k ? 'on' : ''}" data-mode="${k}" aria-pressed="${state.mode === k}">${name}</button>`).join('');
  app().innerHTML = `
    <div class="pagehead"><h1>${T.map.title}</h1></div>
    <div class="segments" role="group">${segments}</div>
    ${state.mode === 'zones' ? zonesMode() : pointsMode()}
    <p class="sample" style="margin-top:12px">${T.common.schematic}</p>`;

  $$('[data-mode]').forEach(b => b.onclick = () => { state.mode = b.dataset.mode; showMap(); });
  let touched = false;
  enableMagnifier($('map-feet'), {
    draw: side => sole(side, state.zone ? { [state.zone]: 2 } : {}, { guides: true }),
    onZone: k => { state.zone = toggle(state.zone, k); touched = true; if (!document.querySelector('.magnifier')) showMap(); },
    info: k => (state.zone ? zoneName(k) : ''),
    onClose: () => { if (touched) showMap(); },
  });
  $$('[data-zone-result]').forEach(b => b.onclick = () => { state.zone = b.dataset.zoneResult; state.query = ''; showMap(); });
  liveSearch('zone-search', v => { state.query = v; showMap(); });
  $$('[data-p],[data-point-chip]').forEach(g => g.onclick = () => { state.point = toggle(state.point, g.dataset.p || g.dataset.pointChip); showMap(); });
}
