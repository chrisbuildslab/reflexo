// "Client file" screen: header, key figures, sessions, follow-up, details and contraindications.

import { T } from '../i18n/index.js';
import { SENSITIVITY } from '../config.js';
import { CONTRAINDICATIONS, contraindicationLabel } from '../data/practice.js';
import { store, save, getClient, sessionsOf } from '../utils/storage.js';
import { $, $$, app, message, goTo, confirmButton } from '../utils/dom.js';
import { esc, plural, newId } from '../utils/text.js';
import { today, longDate, shortDate, age } from '../utils/dates.js';
import { bothFeet, zoneFromKey } from '../components/foot.js';
import { icon } from '../components/icons.js';
import { askConfirm, askChoice, setLeaveGuard, clearLeaveGuard } from '../components/confirm.js';
import { SESSION_TYPES, typeOf } from '../data/session-types.js';
import { initials } from './clients.js';
import { evolutionBlock, heatBlock, enableHeat, sparkline, levelChartBox, drawCharts } from './client-insights.js';

const SHORT_FIELDS = [['name'], ['birthDate', 'date'], ['phone', 'tel'], ['email', 'email']];
// Fields with a "call" / "write" button: tel: and mailto: open the phone or the mail app.
const CONTACT = { phone: { icon: 'phone', label: T.client.call }, email: { icon: 'mail', label: T.client.write } };
const contactHref = (k, v = '') => k === 'phone' ? `tel:${v.replace(/[^\d+]/g, '')}` : `mailto:${encodeURIComponent(v.trim()).replace(/%40/g, '@')}`;
const LONG_FIELDS = ['reason', 'history', 'treatments'];
const levels = T.sensitivity.levels;
const C = T.client;
const TYPE_ICON = { emotional: 'heart', massage: 'hand', tcm: 'leaf' };

const sensitiveCount = s => Object.values(s.zones).filter(v => v > 0).length;

// Opens a new session (draft) for this client.
// First asks which kind of session (reflexology, emotional reflexology, TCM): the form adapts to it.
export async function startSession(clientId) {
  const c = getClient(clientId);
  const type = await askChoice({
    title: T.sessionTypes.ask(c ? c.name : ''), text: T.sessionTypes.help, cancel: T.common.cancel,
    choices: SESSION_TYPES.map(t => ({ id: t.id, label: T.sessionTypes[t.id], iconHtml: icon(t.icon, 'ico small') })),
  });
  if (!type) return;
  store.draft = { id: newId('s'), clientId, type, date: today(), reason: '', zones: {}, points: [], emotions: [], feelings: '',
    notes: { before: '', observations: '', reactions: '', advice: '' } };
  goTo('session-' + store.draft.id);
}

/* ---------- Last session and follow-up ---------- */

// Short label of a zone: "Foie · droit".
function zoneLabel(key) {
  const r = zoneFromKey(key);
  return r ? `${esc(r.zone.name)} <span class="muted">· ${T.foot.shortSide[r.side]}</span>` : esc(key);
}

// Trend of a zone between the previous session (a) and the last one (b).
function trend(a, b) {
  if (!a && b) return ['new', C.trends.new];
  if (b < a) return ['better', C.trends.better];
  if (b > a) return ['worse', C.trends.worse];
  return ['stable', C.trends.stable];
}

function lastSessionBlock(ss) {
  if (!ss.length) return '';
  const last = ss[ss.length - 1], previous = ss[ss.length - 2];
  const keys = Object.keys(last.zones).filter(k => last.zones[k] > 0).sort((a, b) => last.zones[b] - last.zones[a]);
  const rows = keys.map(k => {
    const n = last.zones[k];
    const t = previous ? trend(previous.zones[k] || 0, n) : null;
    return `<div class="item" style="min-height:48px;padding:10px 12px"><span class="dot" style="width:12px;height:12px;background:${SENSITIVITY.colors[n]}"></span>
      <span class="item-body"><span class="item-title">${zoneLabel(k)}</span> <span class="muted">· ${levels[n].toLowerCase()}</span></span>
      ${t ? `<span class="trend ${t[0]}">${t[1]}</span>` : ''}</div>`;
  }).join('') || `<p class="muted">${C.noZone}</p>`;
  let counts = '';
  if (previous) {
    const all = new Set([...Object.keys(previous.zones), ...Object.keys(last.zones)]);
    let better = 0, added = 0, gone = 0;
    all.forEach(k => {
      const a = previous.zones[k] || 0, b = last.zones[k] || 0;
      if (a && !b) gone++; else if (!a && b) added++; else if (b < a) better++;
    });
    counts = `<div class="tiles three" style="margin-top:10px">
      <div class="tile small mint"><span class="tile-number">${better}</span><span class="tile-sub">${C.countBetter}</span></div>
      <div class="tile small" style="background:var(--alert);color:var(--alert-ink)"><span class="tile-number">${added}</span><span class="tile-sub">${C.countNew}</span></div>
      <div class="tile small" style="background:var(--card);color:var(--ink)"><span class="tile-number">${gone}</span><span class="tile-sub">${C.countGone}</span></div>
    </div>`;
  }
  const sub = previous ? C.comparedTo(longDate(last.date)) + longDate(previous.date) : C.first(longDate(last.date));
  return `<h2 class="section" style="margin-bottom:2px">${C.last}</h2><p class="muted" style="margin:0 0 10px">${sub}</p>
    <div class="list">${rows}</div>${counts}`;
}

let trackedZone = null;
let allZones = false;      // the follow-up shows 5 zones until "Voir les … zones"   // zone selected in the follow-up table

// Zone by zone (option A, 2026-12-20): one small curve per zone over the last 8 sessions,
// its current level and its trend; tapping a row opens the large curve and the zone on the feet.
const trackName = key => {
  const r = zoneFromKey(key);
  return r ? `${esc(r.zone.name)}<small>${T.foot.shortSide[r.side]}</small>` : esc(key);
};

function trackingBlock(ss) {
  const columns = ss.filter(s => typeOf(s) !== 'massage').slice(-8);
  if (columns.length < 2) return '';
  const last = columns[columns.length - 1];
  const peak = k => Math.max(...columns.map(s => s.zones[k] || 0));
  const keys = [...new Set(columns.flatMap(s => Object.keys(s.zones).filter(k => s.zones[k] > 0)))]
    .sort((a, b) => (last.zones[b] || 0) - (last.zones[a] || 0) || peak(b) - peak(a));
  const row = k => {
    const values = columns.map(s => s.zones[k] || 0);
    const now = values[values.length - 1];
    const before = values.slice(0, -1).reduce((t, v) => t + v, 0) / (values.length - 1);
    const trend = now < before - 0.25 ? `<span class="trend down">↘ ${C.trendShort.better}</span>`
      : now > before + 0.25 ? `<span class="trend up">↗ ${C.trendShort.worse}</span>` : `<span class="trend">${C.trendShort.stable}</span>`;
    const on = trackedZone === k;
    return `<button class="track-row ${on ? 'on' : ''}" data-track="${k}" aria-expanded="${on}">
        <span class="track-name">${trackName(k)}</span>${sparkline(values)}
        <span class="track-now"><b style="color:${now ? SENSITIVITY.colors[now] : 'var(--muted)'}">${now ? levels[now] : C.nothing}</b>${trend}</span></button>
      ${on ? `<div class="track-detail">${levelChartBox(k, columns)}
        <div class="track-feet">${bothFeet({}, { small: true, highlight: k, noLabels: true })}</div></div>` : ''}`;
  };
  return `<h2 class="section" style="margin-bottom:2px">${C.tracking}</h2><p class="muted" style="margin:0 0 10px">${C.trackingHelp(columns.length)}</p>
    <div class="card list track-list">${(allZones ? keys : keys.slice(0, 5)).map(row).join('')}
      ${keys.length > 5 ? `<button class="link track-more" id="track-more">${allZones ? C.fewerZones : C.moreZones(keys.length)}</button>` : ''}</div>`;
}

/* ---------- Screen ---------- */

let shownClientId = null;
let editing = false;        // the full form is open ("Modifier la fiche")
let pickedSession = null;   // session shown under the frieze (default: the latest)
let pickedCount = 0;        // number of sessions when it was chosen: a new session brings back the latest

// Summary of the file at the top (mockup A, 2026-12-20): contacts with their buttons, then the long fields in one line.
function summaryCard(c) {
  const contact = k => c[k] ? `<div class="sum-row"><span class="sum-val">${esc(c[k])}</span>
      <a class="contact-button" href="${contactHref(k, c[k])}" aria-label="${CONTACT[k].label}">${icon(CONTACT[k].icon)}</a></div>` : '';
  const more = [c.history, c.treatments].filter(Boolean).map(esc).join(' · ');
  return `<div class="card sum-card">${contact('phone')}${contact('email')}
    <div class="sum-row"><span class="muted sum-more">${more || C.noDetails}</span>
      <button class="link" id="edit-client">${C.edit} ›</button></div></div>`;
}

// Sessions as a frieze (mockup C): one chip per session, newest first; the chosen one is summed up underneath.
function sessionChip(s) {
  const type = typeOf(s);
  const n = sensitiveCount(s);
  const what = type === 'reflexology' ? `${n} z.` : icon(TYPE_ICON[type]);
  const d = new Date(s.date + 'T12:00');
  const on = s.id === pickedSession;
  return `<button class="s-chip ${on ? 'on' : ''}" data-pick="${s.id}" aria-pressed="${on}" aria-label="${longDate(s.date)}">
    <b>${d.getDate()}</b><span>${d.toLocaleDateString('fr-CH', { month: 'short' })}</span><i>${what}</i></button>`;
}

function sessionSummary(s) {
  const type = typeOf(s);
  const tensions = Object.values(s.body || {}).filter(v => v === 2).length;
  const bits = [esc(s.reason),
    type === 'massage' ? plural(tensions, C.tension, C.tensions) : plural(sensitiveCount(s), C.sensitiveZone, C.sensitiveZones),
    type === 'emotional' && (s.emotions || []).length ? plural(s.emotions.length, C.emotion, C.emotions) : '',
    s.points.length ? s.points.join(', ') : ''].filter(Boolean);
  return `<div class="card s-sum"><strong>${longDate(s.date)}</strong>${type === 'reflexology' ? '' : ` <span class="type-tag">${T.sessionTypes.short[type]}</span>`}
    <div class="muted">${bits.join(' · ')}</div><a class="link" href="#session-${s.id}">${C.open} ›</a></div>`;
}

function sessionsBlock(ss) {
  if (!ss.length) return `<h2 class="section">${C.sessions}</h2><p class="muted">${C.noSession}</p>`;
  if (ss.length !== pickedCount || !ss.some(s => s.id === pickedSession)) { pickedSession = ss[ss.length - 1].id; pickedCount = ss.length; }
  const picked = ss.find(s => s.id === pickedSession);
  return `<h2 class="section">${C.sessions} <span class="muted count">· ${ss.length}</span></h2>
    <div class="s-frieze">${ss.slice().reverse().map(sessionChip).join('')}</div>${sessionSummary(picked)}`;
}

export function showClient(id) {
  // A new client is a draft (store.clientDraft) until "Enregistrer": only the form is shown.
  const isNew = !getClient(id) && store.clientDraft?.id === id;
  const c = isNew ? store.clientDraft : getClient(id);
  if (shownClientId !== id) { trackedZone = null; allZones = false; editing = false; pickedSession = null; shownClientId = id; }
  if (!c) { goTo('clients'); return; }
  const ss = sessionsOf(id);
  const a = age(c.birthDate);
  const subtitle = [a !== null ? a + C.years : '', c.reason].filter(Boolean).map(esc).join(' · ');
  const contraindications = c.contraindications.map(contraindicationLabel);

  app('detail').innerHTML = `
    <a class="back" href="#clients">${icon('back')}${C.back}</a>
    <div class="row" style="margin:4px 0 16px;flex-wrap:nowrap">
      <span class="avatar big">${esc(initials(c.name))}</span>
      <div><h1 style="font-size:clamp(26px,6vw,34px);font-weight:800">${esc(c.name || T.clients.defaultName)}</h1><div class="muted">${subtitle}</div></div>
    </div>
    ${contraindications.length ? `<div class="alert">${icon('alert')}<span><strong>${C.contraindicationsFlagged}</strong> ${contraindications.map(esc).join(', ')}</span></div>` : ''}
    ${isNew || editing ? '' : `${summaryCard(c)}
    <button class="pri large" id="new-session">${icon('plus')} ${C.newSession}</button>
    <div id="sessions">${sessionsBlock(ss)}</div>
    ${lastSessionBlock(ss.filter(s => typeOf(s) !== 'massage'))}
    ${evolutionBlock(ss)}
    <div id="tracking">${trackingBlock(ss)}</div>
    ${heatBlock(ss)}`}
    ${isNew || editing ? `${isNew ? '' : `<h2 class="section">${C.file}</h2>`}
    <div class="card">
      <div class="grid">${SHORT_FIELDS.map(([k, type]) => {
        const input = `<input id="f-${k}" data-field="${k}" type="${type || 'text'}" value="${esc(c[k])}">`;
        const act = CONTACT[k];   // phone / e-mail: a round button next to the field to call or write
        return `<div><label for="f-${k}">${C.fields[k]}</label>${act ? `<div class="with-contact">${input}<a class="contact-button" data-contact="${k}" href="${contactHref(k, c[k])}" aria-label="${act.label}"${c[k] ? '' : ' hidden'}>${icon(act.icon)}</a></div>` : input}</div>`;
      }).join('')}</div>
      ${LONG_FIELDS.map(k => `<div style="margin-top:12px"><label for="f-${k}">${C.fields[k]}</label><textarea id="f-${k}" data-field="${k}">${esc(c[k])}</textarea></div>`).join('')}
      <h3 style="margin:18px 0 4px">${C.contraindications}</h3><p class="muted" style="margin:0 0 10px">${C.contraindicationsHelp}</p>
      <div>${CONTRAINDICATIONS.map(x => {
        const on = c.contraindications.includes(x.id);
        return `<button class="chip ${on ? 'on' : ''}" data-contra="${x.id}" aria-pressed="${on}">${esc(x.label)}</button>`;
      }).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="pri" id="save-client">${C.save}</button>${isNew
        ? `<button id="cancel-client" style="background:var(--surf)">${T.common.cancel}</button>`
        : `<button id="delete-client" style="background:var(--surf)">${C.delete}</button>`}<span id="msg" class="muted"></span></div>
    </div>${isNew ? '' : `<button class="link close-edit" id="close-edit">${C.closeEdit}</button>`}` : ''}`;

  if (!isNew && !editing) { enableSummary(id, ss); return; }

  $$('[data-contact]').forEach(a => {
    const field = $(`f-${a.dataset.contact}`);
    field.addEventListener('input', () => { a.href = contactHref(a.dataset.contact, field.value); a.hidden = !field.value.trim(); });
  });
  // Contraindications are chosen in place and kept with the other fields until "Enregistrer".
  let contra = [...c.contraindications];
  $$('[data-contra]').forEach(b => b.onclick = () => {
    const v = b.dataset.contra, on = !contra.includes(v);
    contra = on ? [...contra, v] : contra.filter(x => x !== v);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  });
  const fields = () => JSON.stringify([[...$$('[data-field]')].map(i => i.value.trim()), [...contra].sort()]);
  const initial = fields();
  const leaveTexts = isNew ? T.leave.newClient : T.leave.client;
  setLeaveGuard(() => fields() !== initial, leaveTexts);
  $('save-client').onclick = () => {
    clearLeaveGuard();
    $$('[data-field]').forEach(i => { c[i.dataset.field] = i.value.trim(); });
    c.contraindications = contra;
    if (!c.name) c.name = T.clients.noName;
    if (isNew) { store.db.clients.push(c); store.clientDraft = null; }
    editing = false; save(); showClient(id); message(C.saved);
    document.dispatchEvent(new Event('clients-changed'));   // refreshes the list pane on a computer
  };
  if (isNew) {
    $('cancel-client').onclick = async () => {
      if (fields() !== initial && !(await askConfirm(leaveTexts))) return;
      clearLeaveGuard(); store.clientDraft = null; goTo('clients');
    };
    return;
  }
  confirmButton('delete-client', T.common.confirmDelete, () => {
    store.db.clients = store.db.clients.filter(x => x.id !== id);
    store.db.sessions = store.db.sessions.filter(s => s.clientId !== id);
    save(); goTo('clients');
  });
  $('close-edit').onclick = async () => {
    if (fields() !== initial && !(await askConfirm(leaveTexts))) return;
    clearLeaveGuard(); editing = false; showClient(id);
  };
}

function enableSummary(id, ss) {
  clearLeaveGuard();
  $('edit-client').onclick = () => { editing = true; showClient(id); };
  $('new-session').onclick = () => startSession(id);
  enablePicks(ss);
  enableTracking(ss);
  enableHeat(ss);
}

function enablePicks(ss) {
  $$('[data-pick]').forEach(b => b.onclick = () => {
    pickedSession = b.dataset.pick;
    const strip = document.querySelector('.s-frieze'), left = strip.scrollLeft;
    $('sessions').innerHTML = sessionsBlock(ss);
    document.querySelector('.s-frieze').scrollLeft = left;
    enablePicks(ss);
  });
}

function enableTracking(ss) {
  const more = $('track-more');
  if (more) more.onclick = () => { allZones = !allZones; $('tracking').innerHTML = trackingBlock(ss); enableTracking(ss); drawCharts(); };
  $$('[data-track]').forEach(b => b.onclick = () => {
    trackedZone = trackedZone === b.dataset.track ? null : b.dataset.track;
    $('tracking').innerHTML = trackingBlock(ss);
    enableTracking(ss);
    drawCharts();
  });
}
