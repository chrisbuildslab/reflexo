// "Session" screen: foot map to fill in, worked points, notes.

import { T } from '../i18n/index.js';
import { SENSITIVITY } from '../config.js';
import { NOTE_TEMPLATES, contraindicationLabel } from '../data/practice.js';
import { POINTS, pointByCode } from '../data/meridians.js';
import { FOOT_POINTS } from '../data/foot-points.js';
import { store, save, getClient, getSession, sessionsOf } from '../utils/storage.js';
import { $, $$, app, goTo, confirmButton, message } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { today, longDate } from '../utils/dates.js';
import { bothFeet, sole, topView, pointsSvg, zoneName, sensitivityLegend } from '../components/foot.js';
import { enableMagnifier, magnifierHelp } from '../components/magnifier.js';
import { icon } from '../components/icons.js';
import { askConfirm, setLeaveGuard, clearLeaveGuard } from '../components/confirm.js';
import { EMOTIONS, elementsOf, elementZonesCss } from '../data/emotions.js';
import { ELEMENTS } from '../data/meridians.js';
import { SESSION_TYPES, typesOf } from '../data/session-types.js';
import { massageSectionsHtml, setupMassage, massageDefaults } from './session-massage.js';

const levels = T.sensitivity.levels;
const S = T.session;

// Words of a note, separated by commas.
const words = text => text.split(',').map(w => w.trim()).filter(Boolean);

export function showSession(id) {
  let s = getSession(id), isNew = false;
  if (!s && store.draft && store.draft.id === id) { s = store.draft; isNew = true; }
  if (!s) { goTo('clients'); return; }
  const c = getClient(s.clientId);
  const cur = structuredClone(s);
  cur.emotions = cur.emotions || [];
  cur.types = typesOf(cur);
  delete cur.type;
  // A session noted before TCM was a separate practice may hold points: TCM is ticked so they stay visible.
  if ((cur.points || []).length && !cur.types.includes('tcm')) cur.types = SESSION_TYPES.map(t => t.id).filter(id => id === 'tcm' || cur.types.includes(id));
  // Previous session of the same client, for the dotted reminder.
  const previous = sessionsOf(c.id).filter(x => x.id !== cur.id && x.date <= cur.date).pop();
  const reminder = previous ? previous.zones : null;
  const contraindications = c.contraindications.map(contraindicationLabel);

  let initial = null;
  draw();

  // The page is drawn again when a practice is added or removed (chips at the top); typed text is kept in cur first.
  function keepTyped() {
    cur.date = $('session-date').value || cur.date;
    cur.reason = $('session-reason').value;
    if ($('session-feelings')) cur.feelings = $('session-feelings').value;
    $$('[data-note]').forEach(t => { cur.notes[t.dataset.note] = t.value; });
  }

  function draw() {
  const emotional = cur.types.includes('emotional');
  const massage = cur.types.includes('massage');
  // Reflex zones only for reflexology (plain or emotional); TCM points only when TCM is ticked.
  const zonesMap = cur.types.includes('reflexology') || emotional;
  const tcm = cur.types.includes('tcm');
  const feet = zonesMap || tcm;
  if (massage) massageDefaults(cur);
  const typeChips = SESSION_TYPES.map(t => {
    const on = cur.types.includes(t.id);
    return `<button class="chip type-chip${on ? ' on' : ''}" data-type-toggle="${t.id}" aria-pressed="${on}">${on ? icon('check', 'ico small') : ''}${T.sessionTypes.short[t.id]}</button>`;
  }).join('');

  // Three blocks: on a computer the drawing (s-visual) stays on the left while the form scrolls on the right.
  app().innerHTML = `<div class="session-layout"><div class="s-head">
    <a class="back" href="#client-${c.id}">${icon('back')}${esc(c.name)}</a>
    <div class="pagehead"><h1>${isNew ? S.new : S.of + longDate(s.date)}</h1></div>
    <div class="type-chips" role="group" aria-label="${T.sessionTypes.inSession}">${typeChips}</div>
    ${contraindications.length ? `<div class="alert">${icon('alert')}<span><strong>${S.warning}</strong> ${contraindications.map(esc).join(', ')}</span></div>` : ''}
    <div class="grid" style="margin-bottom:16px">
      <div><label for="session-date">${S.date}</label><input type="date" id="session-date" value="${esc(cur.date)}"></div>
      <div><label for="session-reason">${S.reason}</label><input id="session-reason" value="${esc(cur.reason)}" placeholder="${S.reasonPlaceholder}"></div>
    </div>

    ${emotional ? `<div class="card" style="margin-bottom:16px">
      <strong>${T.emotional.sessionCard}</strong>
      <div style="margin-top:8px">${EMOTIONS.map(e => `<button class="chip${cur.emotions.includes(e.id) ? ' on' : ''}" data-emotion="${e.id}" aria-pressed="${cur.emotions.includes(e.id)}">${esc(e.label)}</button>`).join('')}</div>
      <p class="muted el-names" id="emotion-elements" style="margin:4px 0 0"></p>
      <label for="session-feelings" style="margin-top:12px">${T.emotional.feelings}</label>
      <textarea id="session-feelings">${esc(cur.feelings || '')}</textarea>
    </div><style id="emotion-style"></style>` : ''}
    </div><div class="s-visual">
    ${zonesMap ? `
    <h2>${S.map}</h2>${emotional ? `<p class="muted" style="margin:-4px 0 6px">${T.emotional.mapHint}</p>` : ''}
    <p class="muted" style="margin:-4px 0 10px">${S.mapHelp}</p>
    <div class="feet-panel"><div id="foot-map"></div>${magnifierHelp()}</div>
    <div id="zone-info" aria-live="polite"></div>${sensitivityLegend()}
    ${previous ? `<p class="muted" style="text-align:center;margin:6px 0 0">${S.reminder(longDate(previous.date))}</p>` : ''}
    <div id="zone-chips" style="margin-top:12px"></div>
    ` : ''}
    ${tcm ? `
    <h2 class="${zonesMap ? 'section' : ''}">${S.points}</h2>
    <p class="muted" style="margin:-4px 0 10px">${S.pointsHelp}</p>
    <div class="feet-panel" id="points-map"></div>
    <div class="search" style="margin-top:12px">${icon('search')}<input id="point-search" type="search" autocomplete="off" placeholder="${S.addPoint}" aria-label="${S.addPoint}"></div>
    <div id="point-suggestions" class="list" style="margin-top:8px"></div>
    <div id="point-chips" style="margin-top:10px"></div>
    ` : ''}
    ${massage ? `${feet ? `<h2 class="section">${T.sessionTypes.massage}</h2>` : ''}${massageSectionsHtml(cur)}` : ''}
    </div><div class="s-notes">
    <h2 class="section">${S.notes}</h2>
    ${Object.keys(NOTE_TEMPLATES).map(k => `
      <div class="card" style="margin-bottom:10px"><label for="note-${k}" style="font-size:15px;color:var(--ink);font-weight:700;margin-bottom:8px">${S.sections[k]}</label>
        <div>${NOTE_TEMPLATES[k].map(t => `<button class="chip" data-word="${k}">${esc(t)}</button>`).join('')}</div>
        <textarea id="note-${k}" data-note="${k}">${esc(cur.notes[k])}</textarea></div>`).join('')}

    ${isNew ? '' : `<a class="button large report-link" href="#report-${s.id}">${icon('mail')} ${T.report.open}</a>`}
    <div class="row" style="margin-top:16px"><button class="pri" id="save-session" style="flex:1">${S.save}</button>${isNew ? '' : `<button id="delete-session">${T.common.delete}</button>`}<button id="cancel-session" style="background:var(--surf)">${T.common.cancel}</button></div>
    </div></div>`;

  if (zonesMap) setupZones();
  if (tcm) setupPoints();
  function setupZones() {
  // Foot map
  const describe = k => zoneName(k) + ' : ' + levels[cur.zones[k] || 0].toLowerCase();
  const drawMap = () => {
    $('foot-map').innerHTML = bothFeet(cur.zones, { interactive: true, reminder });
    const keys = Object.keys(cur.zones).filter(k => cur.zones[k] > 0).sort((a, b) => cur.zones[b] - cur.zones[a]);
    $('zone-chips').innerHTML = keys.length ? `<h3 style="margin-bottom:8px">${T.client.zonesNoted}</h3>` + keys.map(k => {
      const n = cur.zones[k];
      return `<button class="chip" data-zone-chip="${k}" style="background:${SENSITIVITY.colors[n]};color:${n === 1 ? '#5a1630' : '#fff'}" aria-label="${esc(zoneName(k))} : ${levels[n].toLowerCase()}, ${S.changeHint}">${esc(zoneName(k))} · ${levels[n].toLowerCase()}</button>`;
    }).join('') + `<p class="muted" style="margin:2px 0 0">${S.chipsHelp}</p>` : '';
    $$('[data-zone-chip]').forEach(b => b.onclick = () => cycleZone(b.dataset.zoneChip));
  };
  // Touching a zone (on the foot or its chip): slight → moderate → strong → cleared.
  function cycleZone(k) {
    const n = ((cur.zones[k] || 0) + 1) % 4;
    if (n) cur.zones[k] = n; else delete cur.zones[k];
    drawMap();
    $('zone-info').textContent = describe(k);
  }
  drawMap();
  enableMagnifier($('foot-map'), {
    draw: side => sole(side, cur.zones, { reminder }),
    onZone: k => cycleZone(k),
    info: describe,
  });
  $('foot-map').addEventListener('mouseover', e => { const k = e.target.dataset?.z; if (k) $('zone-info').textContent = describe(k); });
  }

  function setupPoints() {
  // Worked points: foot map (touch = tick / untick), search, chips.
  const togglePoint = code => {
    cur.points = cur.points.includes(code) ? cur.points.filter(x => x !== code) : [...cur.points, code];
    drawPoints();
  };
  const drawPoints = () => {
    const view = v => pointsSvg(FOOT_POINTS.filter(x => x.view === v), 'R', cur.points);
    const offFoot = cur.points.filter(code => !FOOT_POINTS.some(x => x.code === code));
    $('points-map').innerHTML = `<div class="feet">${topView('R', { overlay: view('top') })}${sole('R', {}, { noZones: true, overlay: view('sole'), caption: T.foot.sole })}</div>`
      + (offFoot.length ? `<p style="margin:10px 4px 0;font-size:14px"><strong>${S.offFoot}</strong> ${offFoot.map(code => { const p = pointByCode(code); return `${code}${p ? ' ' + p.name : ''}`; }).join(', ')}</p>` : '');
    $('point-chips').innerHTML = cur.points.map(code => {
      const p = pointByCode(code);
      return `<button class="chip on" data-remove-point="${code}" aria-label="${S.remove} ${code}">${code}${p ? ' ' + p.name : ''} ${icon('close', 'ico small')}</button>`;
    }).join('') || `<span class="muted">${S.noPoint}</span>`;
    $$('[data-remove-point]').forEach(b => b.onclick = () => togglePoint(b.dataset.removePoint));
    $$('#points-map [data-p]').forEach(g => g.onclick = () => togglePoint(g.dataset.p));
  };
  drawPoints();

  // Search: custom suggestions (the browser's drop-down list does not work everywhere, e.g. iPhone).
  const search = $('point-search');
  const suggest = () => {
    const q = search.value.trim().toLowerCase();
    const found = q ? POINTS.filter(p => `${p.code} ${p.name} ${p.meridian.name} ${p.meridian.frAbbr}`.toLowerCase().includes(q)).slice(0, 8) : [];
    $('point-suggestions').innerHTML = found.map(p => `<button class="item" data-suggestion="${p.code}" style="min-height:48px;padding:8px 12px">
      <span class="item-body"><span class="item-title">${p.code} ${p.name}</span> <span class="item-sub">· ${esc(p.meridian.name)}</span></span>
      ${cur.points.includes(p.code) ? `<span class="trend better">${S.added}</span>` : icon('plus')}</button>`).join('')
      || (q ? `<p class="muted" style="margin:0">${S.noMatch}</p>` : '');
    $$('[data-suggestion]').forEach(b => b.onclick = () => {
      if (!cur.points.includes(b.dataset.suggestion)) togglePoint(b.dataset.suggestion);
      search.value = ''; suggest(); search.focus();
    });
  };
  search.addEventListener('input', suggest);
  search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('point-suggestions').querySelector('[data-suggestion]')?.click(); } });
  }
  if (massage) setupMassage(cur, c);

  // Notes: suggested words are added or removed; yellow when they are in the text.
  const mark = k => {
    const present = words($('note-' + k).value).map(w => w.toLowerCase());
    $$(`[data-word="${k}"]`).forEach(b => b.classList.toggle('yellow', present.includes(b.textContent.toLowerCase())));
  };
  Object.keys(NOTE_TEMPLATES).forEach(k => { mark(k); $('note-' + k).addEventListener('input', () => mark(k)); });
  $$('[data-word]').forEach(b => b.onclick = () => {
    const k = b.dataset.word, field = $('note-' + k), word = b.textContent;
    const list = words(field.value);
    const i = list.findIndex(w => w.toLowerCase() === word.toLowerCase());
    if (i >= 0) list.splice(i, 1); else list.push(word);
    field.value = list.join(', ');
    mark(k);
  });

  // Emotional reflexology: ticked emotions outline their element's zones on the foot map.
  const drawEmotions = () => {
    const els = elementsOf(cur.emotions);
    $('emotion-style').textContent = elementZonesCss('#foot-map', els, true);
    $('emotion-elements').innerHTML = els.length
      ? T.emotional.elementsConcerned + ' ' + els.map(el => `<b style="color:${ELEMENTS[el.id].color}">${ELEMENTS[el.id].name}</b>`).join(' · ')
      : T.emotional.noneYet;
  };
  if (emotional) {
    drawEmotions();
    $$('[data-emotion]').forEach(b => b.onclick = () => {
      const id = b.dataset.emotion, on = !cur.emotions.includes(id);
      cur.emotions = on ? [...cur.emotions, id] : cur.emotions.filter(x => x !== id);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      drawEmotions();
    });
  }

  // Adding or removing a practice (at least one stays).
  $$('[data-type-toggle]').forEach(b => b.onclick = () => {
    const id = b.dataset.typeToggle, on = cur.types.includes(id);
    if (on && cur.types.length === 1) { message(T.sessionTypes.keepOne); return; }
    keepTyped();
    cur.types = SESSION_TYPES.map(t => t.id).filter(x => (x === id ? !on : cur.types.includes(x)));
    draw();
  });

  // Unsaved changes (zones, points, fields): leaving or "Annuler" asks first.
  const snapshot = () => JSON.stringify({ ...cur, date: $('session-date').value, reason: $('session-reason').value.trim(),
    feelings: emotional ? $('session-feelings').value.trim() : (cur.feelings || '').trim(),
    notes: Object.fromEntries([...$$('[data-note]')].map(t => [t.dataset.note, t.value.trim()])) });
  if (initial === null) initial = snapshot();
  const leaveTexts = isNew ? T.leave.newSession : T.leave.session;
  setLeaveGuard(() => snapshot() !== initial, leaveTexts);
  $('cancel-session').onclick = async () => {
    if (snapshot() !== initial && !(await askConfirm(leaveTexts))) return;
    clearLeaveGuard(); store.draft = null; goTo('client-' + c.id);
  };

  // Save / delete
  $('save-session').onclick = () => {
    clearLeaveGuard();
    cur.date = $('session-date').value || today();
    cur.reason = $('session-reason').value.trim();
    if (emotional) cur.feelings = $('session-feelings').value.trim();
    $$('[data-note]').forEach(t => { cur.notes[t.dataset.note] = t.value.trim(); });
    // What belongs to a practice removed from the session is not kept.
    if (!zonesMap) cur.zones = {};
    if (!tcm) cur.points = [];
    if (!emotional) { cur.emotions = []; cur.feelings = ''; }
    if (!massage) ['protocol', 'pressure', 'body', 'oils'].forEach(k => delete cur[k]);
    const i = store.db.sessions.findIndex(x => x.id === cur.id);
    if (i >= 0) store.db.sessions[i] = cur; else store.db.sessions.push(cur);
    store.draft = null;
    save();
    goTo('client-' + c.id);
  };
  confirmButton('delete-session', T.common.confirmDelete, () => {
    clearLeaveGuard();
    store.db.sessions = store.db.sessions.filter(x => x.id !== id);
    save();
    goTo('client-' + c.id);
  });
  }
}
