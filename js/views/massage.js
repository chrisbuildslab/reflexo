// "Massage bien-être" page (Pratiques tab): protocols (examples + your own) and oils.
// Own protocols are stored, encrypted and synchronised, in db.protocols; the editor is the screen #protocol-ID.

import { T } from '../i18n/index.js';
import { PRESSURES, OILS, oilName, pressureName, BUILTIN_PROTOCOLS } from '../data/massage.js';
import { contraindicationLabel } from '../data/practice.js';
import { store, save } from '../utils/storage.js';
import { $, $$, app, goTo, confirmButton } from '../utils/dom.js';
import { esc, newId } from '../utils/text.js';
import { icon } from '../components/icons.js';
import { askConfirm, setLeaveGuard, clearLeaveGuard } from '../components/confirm.js';
import { allProtocols } from './session-massage.js';

const M = T.massage;
let tab = 'protocols';
let open = null;   // protocol shown in full

const protocolRow = p => `
  <button class="item" data-open="${p.id}" style="text-align:left">
    <span class="avatar" style="width:46px;height:46px;background:var(--${p.builtin ? 'yellow' : 'acc-bg'});color:var(--${p.builtin ? 'yellow-ink' : 'acc-ink'});font-weight:800">${p.minutes || '–'}</span>
    <span class="item-body"><span class="item-title">${esc(p.name)}</span>${p.builtin ? ` <span class="oil-kind">${M.example}</span>` : ''}<br>
    <span class="item-sub">${[p.minutes ? M.minutes(p.minutes) : '', pressureName(p.pressure).toLowerCase(), M.steps(p.steps.length)].filter(Boolean).join(' · ')}</span></span>
    ${icon(open === p.id ? 'close' : 'chevron')}</button>
  ${open === p.id ? `<div class="card" style="margin:-2px 0 8px">
    <ol class="steps">${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    ${p.oils.length ? `<div style="margin-top:10px">${p.oils.map(o => `<span class="chip static">${esc(oilName(o))}</span>`).join('')}</div>` : ''}
    ${(p.avoid || []).length ? `<p class="muted" style="margin:6px 0 0">⚠ ${(p.avoid).map(contraindicationLabel).map(esc).join(', ')}</p>` : ''}
    <div class="row" style="margin-top:10px">${p.builtin
      ? `<button id="copy-protocol" data-id="${p.id}" style="background:var(--surf)">${M.copy}</button>`
      : `<a class="button" href="#protocol-${p.id}" style="background:var(--surf)">${M.edit}</a><button id="delete-protocol" style="background:var(--surf)">${T.common.delete}</button>`}</div>
  </div>` : ''}`;

const oilRow = o => `<div class="item oil-row"><span class="item-body"><span class="item-title">${esc(o.name)}</span>
  <span class="item-sub">${esc(o.use)}${o.caution ? ` · <span style="color:var(--alert-ink)">${esc(o.caution)}</span>` : ''}</span></span></div>`;

export function showMassage() {
  const protocols = allProtocols();
  app().innerHTML = `
    <a class="back" href="#practices">${icon('back')}${T.practices.back}</a>
    <div class="pagehead"><h1>${M.title}</h1></div>
    <div class="segments" role="group">${Object.entries(M.tabs).map(([k, v]) => `<button data-tab-choice="${k}" class="${k === tab ? 'on' : ''}" aria-pressed="${k === tab}">${v}</button>`).join('')}</div>
    ${tab === 'protocols' ? `
      <div class="list" style="margin-top:12px">${protocols.map(protocolRow).join('')}</div>
      <a class="button large" href="#protocol-new" style="margin-top:10px;width:100%;background:var(--card)">${icon('plus')} ${M.newProtocol}</a>`
    : `
      <h2 class="section">${M.carrier}</h2><div class="list">${OILS.filter(o => o.kind === 'carrier').map(oilRow).join('')}</div>
      <h2 class="section">${M.essential}</h2><p class="muted" style="margin:-4px 0 10px">${M.essentialNote}</p>
      <div class="list">${OILS.filter(o => o.kind === 'essential').map(oilRow).join('')}</div>`}`;
  $$('[data-tab-choice]').forEach(b => b.onclick = () => { tab = b.dataset.tabChoice; showMassage(); });
  $$('[data-open]').forEach(b => b.onclick = () => { open = open === b.dataset.open ? null : b.dataset.open; showMassage(); });
  const copy = $('copy-protocol');
  if (copy) copy.onclick = () => {
    const src = BUILTIN_PROTOCOLS.find(p => p.id === copy.dataset.id);
    const p = { ...structuredClone(src), id: newId('p'), name: M.copyName(src.name) };
    delete p.builtin;
    store.db.protocols.push(p); save(); goTo('protocol-' + p.id);
  };
  confirmButton('delete-protocol', T.common.confirmDelete, () => {
    store.db.protocols = store.db.protocols.filter(p => p.id !== open);
    open = null; save(); showMassage();
  });
}

// Protocol editor: #protocol-new or #protocol-ID (own protocols only).
export function showProtocol(id) {
  const isNew = id === 'new';
  const existing = store.db.protocols.find(p => p.id === id);
  if (!isNew && !existing) { goTo('massage'); return; }
  const p = existing ? structuredClone(existing) : { id: newId('p'), name: '', minutes: 30, pressure: 'soft', steps: [], oils: [] };
  app().innerHTML = `
    <a class="back" href="#massage">${icon('back')}${M.title}</a>
    <div class="pagehead"><h1>${isNew ? M.newProtocol : M.editTitle}</h1></div>
    <div class="card">
      <label for="pr-name">${M.name}</label><input id="pr-name" value="${esc(p.name)}" placeholder="${M.namePlaceholder}">
      <label for="pr-minutes" style="margin-top:10px">${M.duration}</label><input id="pr-minutes" type="number" inputmode="numeric" min="5" max="180" step="5" value="${p.minutes}">
      <label style="margin-top:10px">${M.pressure}</label>
      <div class="segments" role="group">${PRESSURES.map(x => `<button type="button" data-pr-pressure="${x.id}" class="${x.id === p.pressure ? 'on' : ''}">${x.name}</button>`).join('')}</div>
      <label for="pr-steps" style="margin-top:10px">${M.stepsLabel}</label><p class="muted" style="margin:0 0 6px">${M.stepsHelp}</p>
      <textarea id="pr-steps" rows="8">${esc(p.steps.join('\n'))}</textarea>
      <label style="margin-top:10px">${M.suggestedOils}</label>
      <div>${OILS.map(o => `<button class="chip${p.oils.includes(o.id) ? ' on' : ''}" data-pr-oil="${o.id}">${esc(o.name)}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="pri" id="save-protocol">${M.save}</button><button id="cancel-protocol" style="background:var(--surf)">${T.common.cancel}</button></div>
    </div>`;
  $$('[data-pr-pressure]').forEach(b => b.onclick = () => { p.pressure = b.dataset.prPressure; $$('[data-pr-pressure]').forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-pr-oil]').forEach(b => b.onclick = () => {
    const on = !p.oils.includes(b.dataset.prOil);
    p.oils = on ? [...p.oils, b.dataset.prOil] : p.oils.filter(x => x !== b.dataset.prOil);
    b.classList.toggle('on', on);
  });
  const read = () => ({ ...p, name: $('pr-name').value.trim(), minutes: Number($('pr-minutes').value) || 0,
    steps: $('pr-steps').value.split('\n').map(s => s.trim()).filter(Boolean) });
  const initial = JSON.stringify(read());
  const texts = { title: T.leave.client.title, text: T.leave.client.text.replace('de la fiche', 'du protocole'), ok: T.leave.client.ok, cancel: T.leave.client.cancel };
  setLeaveGuard(() => JSON.stringify(read()) !== initial, texts);
  $('cancel-protocol').onclick = async () => {
    if (JSON.stringify(read()) !== initial && !(await askConfirm(texts))) return;
    clearLeaveGuard(); goTo('massage');
  };
  $('save-protocol').onclick = () => {
    const out = read();
    if (!out.name) out.name = M.noName;
    const i = store.db.protocols.findIndex(x => x.id === out.id);
    if (i >= 0) store.db.protocols[i] = out; else store.db.protocols.push(out);
    clearLeaveGuard(); save(); open = out.id; tab = 'protocols'; goTo('massage');
  };
}
