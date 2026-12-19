// "Foot map" screen: the reflex zones of both soles (reflexology). The TCM points of the foot are in the
// "MTC" tab (js/views/atlas.js), with the meridians.

import { T } from '../i18n/index.js';
import { store } from '../utils/storage.js';
import { $, $$, app, liveSearch } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { bothFeet, sole, allZones, zoneName, systemName } from '../components/foot.js';
import { enableMagnifier, magnifierHelp } from '../components/magnifier.js';
import { icon } from '../components/icons.js';

// Screen state (kept when switching tabs). zone: null = nothing selected.
const state = { zone: null, query: '' };
const toggle = (current, next) => (current === next ? null : next);

export function showMap() {
  const zones = allZones();
  const cur = zones.find(x => x.key === state.zone);
  const sessions = cur ? store.db.sessions.filter(s => (s.zones[cur.key] || 0) > 0) : [];
  const clientCount = new Set(sessions.map(s => s.clientId)).size;
  const q = state.query.trim().toLowerCase();
  const found = q ? zones.filter(x => x.zone.name.toLowerCase().includes(q)) : [];
  const results = found.length
    ? `<div style="margin:10px 0 0">${found.map(x => `<button class="chip" data-zone-result="${x.key}">${esc(zoneName(x.key))}</button>`).join('')}</div>`
    : q ? `<p class="muted">${T.map.noZone}</p>` : '';

  app().innerHTML = `
    <a class="back" href="#practices">${icon('back')}${T.practices.back}</a>
    <div class="pagehead"><h1>${T.map.title}</h1></div>
    <div class="search">${icon('search')}<input id="zone-search" type="search" placeholder="${T.map.search}" value="${esc(state.query)}" aria-label="${T.map.search}"></div>
    ${results}
    <div class="feet-panel" style="margin-top:12px"><div id="map-feet">${bothFeet(cur ? { [cur.key]: 2 } : {}, { interactive: true, guides: true })}</div>${magnifierHelp()}</div>
    ${cur ? `<div class="tile night" style="margin-top:12px;min-height:0">
      <span class="eyebrow" style="color:var(--yellow)">${esc(systemName(cur.zone))} · ${T.foot[cur.side]}</span>
      <span class="tile-title" style="font-size:22px;margin:4px 0">${esc(cur.zone.name)}</span>
      <span class="tile-sub">${sessions.length ? T.map.notedIn(sessions.length, clientCount) : T.map.notNoted}</span>
    </div>` : `<p class="muted" style="text-align:center;margin-top:12px">${T.map.pickZone}</p>`}
    <p class="sample" style="margin-top:12px">${T.common.schematic}</p>`;

  let touched = false;
  enableMagnifier($('map-feet'), {
    draw: side => sole(side, state.zone ? { [state.zone]: 2 } : {}, { guides: true }),
    onZone: k => { state.zone = toggle(state.zone, k); touched = true; if (!document.querySelector('.magnifier')) showMap(); },
    info: k => (state.zone ? zoneName(k) : ''),
    onClose: () => { if (touched) showMap(); },
  });
  $$('[data-zone-result]').forEach(b => b.onclick = () => { state.zone = b.dataset.zoneResult; state.query = ''; showMap(); });
  liveSearch('zone-search', v => { state.query = v; showMap(); });
}
