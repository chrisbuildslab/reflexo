// Massage part of the session form: protocol, pressure, zones on the body silhouette, oils.
// Used by session.js when the session type is 'massage'. Stores on the session:
//   protocol (id or ''), pressure ('soft'|'medium'|'firm'), body ({ 'B:calf-l': 1 worked | 2 tension }), oils ([id]).

import { T } from '../i18n/index.js';
import { PRESSURES, OILS, oilWarnings, BUILTIN_PROTOCOLS } from '../data/massage.js';
import { bodyZoneName } from '../data/body-zones.js';
import { contraindicationLabel } from '../data/practice.js';
import { store } from '../utils/storage.js';
import { $, $$ } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { bodyViews } from '../components/body.js';

const M = T.massage;
export const allProtocols = () => [...BUILTIN_PROTOCOLS, ...(store.db.protocols || [])];

export function massageDefaults(cur) {
  cur.protocol = cur.protocol || '';
  cur.pressure = cur.pressure || 'soft';
  cur.body = cur.body || {};
  cur.oils = cur.oils || [];
}

export function massageSectionsHtml(cur) {
  return `
    <div class="card" style="margin-bottom:12px">
      <label>${M.protocol}</label>
      <div id="protocol-chips"></div>
      <label style="margin-top:10px">${M.pressure}</label>
      <div class="segments" role="group" aria-label="${M.pressure}">${PRESSURES.map(p => `<button type="button" data-pressure="${p.id}">${p.name}</button>`).join('')}</div>
      <div id="protocol-steps"></div>
    </div>
    <div class="card" style="margin-bottom:12px">
      <strong>${M.zones}</strong>
      <p class="muted" style="margin:2px 0 8px">${M.zonesHelp}</p>
      <div id="body-map"></div>
      <div class="body-legend"><span><i style="background:var(--acc);opacity:.7"></i>${M.worked}</span><span><i style="background:#D4537E"></i>${M.tension}</span></div>
      <div id="body-chips" style="margin-top:10px"></div>
    </div>
    <div class="card" style="margin-bottom:16px">
      <strong>${M.oils}</strong>
      <div style="margin-top:8px">${OILS.map(o => `<button class="chip" data-oil="${o.id}">${esc(o.name)}</button>`).join('')}</div>
      <div id="oil-warnings"></div>
    </div>`;
}

export function setupMassage(cur, client) {
  const drawProtocols = () => {
    const list = allProtocols();
    $('protocol-chips').innerHTML = [...list.map(p => `<button class="chip${cur.protocol === p.id ? ' on' : ''}" data-protocol="${p.id}">${esc(p.name)}</button>`),
      `<button class="chip${cur.protocol ? '' : ' on'}" data-protocol="">${M.free}</button>`].join('');
    const p = list.find(x => x.id === cur.protocol);
    const warn = p && (p.avoid || []).filter(c => client.contraindications.includes(c));
    $('protocol-steps').innerHTML = p ? `${warn.length ? `<div class="alert" style="margin:12px 0 0">${M.protocolWarning(warn.map(contraindicationLabel).join(', '))}</div>` : ''}
      <details style="margin-top:10px"><summary class="muted">${M.showSteps(p.steps.length, p.minutes)}</summary><ol class="steps">${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>` : '';
    $$('[data-protocol]').forEach(b => b.onclick = () => {
      cur.protocol = b.dataset.protocol;
      const chosen = list.find(x => x.id === cur.protocol);
      // Choosing a protocol proposes its pressure and oils (still changeable).
      if (chosen) { cur.pressure = chosen.pressure || cur.pressure; cur.oils = [...new Set([...cur.oils, ...(chosen.oils || [])])]; }
      drawProtocols(); drawPressure(); drawOils();
    });
  };
  const drawPressure = () => $$('[data-pressure]').forEach(b => {
    const on = b.dataset.pressure === cur.pressure;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    b.onclick = () => { cur.pressure = b.dataset.pressure; drawPressure(); };
  });
  const drawBody = () => {
    $('body-map').innerHTML = bodyViews(cur.body, { interactive: true, front: M.front, back: M.back });
    const keys = Object.keys(cur.body).filter(k => cur.body[k] > 0);
    $('body-chips').innerHTML = keys.map(k => `<span class="chip static${cur.body[k] === 2 ? ' tension' : ''}">${esc(bodyZoneName(k))}${cur.body[k] === 2 ? ' · ' + M.tension.toLowerCase() : ''}</span>`).join('');
    $$('#body-map [data-b]').forEach(z => z.onclick = () => {
      const k = z.dataset.b, next = ((cur.body[k] || 0) + 1) % 3;   // nothing → worked → tension → nothing
      if (next) cur.body[k] = next; else delete cur.body[k];
      drawBody();
    });
  };
  const drawOils = () => {
    $$('[data-oil]').forEach(b => {
      const on = cur.oils.includes(b.dataset.oil);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.onclick = () => { cur.oils = on ? cur.oils.filter(x => x !== b.dataset.oil) : [...cur.oils, b.dataset.oil]; drawOils(); };
    });
    const warnings = oilWarnings(cur.oils, client.contraindications);
    $('oil-warnings').innerHTML = warnings.map(w => `<div class="alert" style="margin:10px 0 0"><span><strong>${esc(w.oil.name)} :</strong> ${esc(w.oil.caution || M.careWith)} (${w.reasons.map(contraindicationLabel).map(esc).join(', ')})</span></div>`).join('');
  };
  drawProtocols(); drawPressure(); drawBody(); drawOils();
}
