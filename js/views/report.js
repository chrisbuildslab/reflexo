// Report for the client (mockup "6", 2026-12-20): from a session, the practitioner chooses what goes in
// (zones worked, drawing, advice, next appointment) and sends it by e-mail, as a PDF / print, or as a
// short message. Private notes (before, observations, reactions) are never included.
// Practitioner's name and details: Réglages → Mes coordonnées (db.settings.practitioner, this device).

import { T } from '../i18n/index.js';
import { store, getClient } from '../utils/storage.js';
import { $, $$, app, goTo, message } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { longDate, today } from '../utils/dates.js';
import { bothFeet, zoneFromKey } from '../components/foot.js';
import { bodyViews } from '../components/body.js';
import { icon } from '../components/icons.js';
import { pointByCode } from '../data/meridians.js';
import { bodyZoneName } from '../data/body-zones.js';
import { oilName, pressureName } from '../data/massage.js';
import { typesOf, hasType, usesFeet } from '../data/session-types.js';
import { allProtocols } from './session-massage.js';

const R = T.report;
const PREFS = 'reflexo-report';   // which parts are ticked (not sensitive: kept unencrypted on this device)
const loadPrefs = () => { try { return { zones: true, drawing: true, advice: true, next: false, ...JSON.parse(localStorage.getItem(PREFS) || '{}') }; } catch (e) { return { zones: true, drawing: true, advice: true, next: false }; } };
const savePrefs = p => { try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch (e) { /* ignored */ } };
let nextText = '';

// Foot zones worked, one line per zone: "Foie (pied droit)", or just "Plexus solaire" when on both feet.
function footZones(zones) {
  const byName = new Map();
  for (const k of Object.keys(zones).filter(k => zones[k] > 0)) {
    const r = zoneFromKey(k);
    if (!r) continue;
    byName.set(r.zone.name, [...(byName.get(r.zone.name) || []), r.side]);
  }
  return [...byName].map(([name, sides]) => (sides.length > 1 ? name : `${name} (${T.foot[sides[0]]})`));
}

// What the report says, as plain data (used by the page, the e-mail and the short message).
function content(s, c) {
  // A session can mix practices: foot zones and massaged zones are listed together.
  const massage = hasType(s, 'massage'), feet = usesFeet(s);
  const worked = [...(feet ? footZones(s.zones) : []), ...(massage ? Object.keys(s.body || {}).map(bodyZoneName) : [])];
  const points = !feet ? [] : (s.points || []).map(code => { const p = pointByCode(code); return p ? `${code} ${p.name}` : code; });
  const protocol = massage ? allProtocols().find(p => p.id === s.protocol) : null;
  const advice = (s.notes?.advice || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
  const me = store.db.settings.practitioner || {};
  return { today: s.date === today(), massage: massage && !feet, both: massage && feet, feet, worked, points, protocol, advice, me, kind: typesOf(s).map(t => T.sessionTypes[t]).join(T.sessionTypes.and), date: longDate(s.date),
    firstName: (c.name || '').split(' ')[0], oils: massage ? (s.oils || []).map(oilName) : [], pressure: massage ? pressureName(s.pressure) : '' };
}

function paperHtml(s, c, k, prefs) {
  const me = k.me;
  const zonesPart = prefs.zones ? `<h3>${k.massage ? R.workedMassage : R.worked}</h3>
      ${prefs.drawing ? `<div class="report-drawing">${k.feet ? bothFeet(s.zones, { small: true, noLabels: true }) : ''}${k.massage || k.both ? bodyViews(s.body || {}, { front: T.massage.front, back: T.massage.back }) : ''}</div>` : ''}
      <p>${k.worked.length ? k.worked.map(esc).join(' · ') : R.none}</p>
      ${k.points.length ? `<p><strong>${R.points}</strong> ${k.points.map(esc).join(' · ')}</p>` : ''}
      ${k.protocol ? `<p><strong>${R.protocol}</strong> ${esc(k.protocol.name)}${k.pressure ? ` · ${R.pressure} ${k.pressure.toLowerCase()}` : ''}</p>` : ''}
      ${k.oils.length ? `<p><strong>${R.oils}</strong> ${k.oils.map(esc).join(' · ')}</p>` : ''}` : '';
  return `<article class="report-paper" id="report-paper">
    <header><div><h1>${R.docTitle}</h1><div class="muted">${esc(k.kind)} · ${esc(k.date)}</div></div>
      <div class="report-me">${me.name ? `<strong>${esc(me.name)}</strong><br>` : ''}${me.title ? `${esc(me.title)}<br>` : ''}${me.phone ? `${esc(me.phone)}<br>` : ''}${me.email ? esc(me.email) : ''}</div></header>
    <h3>${R.for}</h3><p>${esc(c.name)}</p>
    ${zonesPart}
    ${prefs.advice && k.advice.length ? `<h3>${R.advice}</h3><ul>${k.advice.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    ${prefs.next && nextText ? `<h3>${R.next}</h3><p>${esc(nextText)}</p>` : ''}
    <p class="report-foot">${R.disclaimer}</p>
  </article>`;
}

// Short message (SMS, WhatsApp) and e-mail body.
function messageText(k, prefs) {
  const parts = [R.hello(k.firstName), R.thanks(k.kind.toLowerCase(), k.today ? '' : k.date)];
  if (prefs.zones && k.worked.length) parts.push(`${k.massage ? R.workedMassage : R.worked} : ${k.worked.join(', ')}.`);
  if (prefs.advice && k.advice.length) parts.push(`${R.advice} : ${k.advice.join(' ; ')}.`);
  if (prefs.next && nextText) parts.push(`${R.next} : ${nextText}.`);
  parts.push(R.bye(k.me.name || ''));
  return parts.join('\n');
}

export function showReport(id) {
  const s = store.db.sessions.find(x => x.id === id);
  const c = s && getClient(s.clientId);
  if (!s || !c) { goTo('clients'); return; }
  const prefs = loadPrefs();
  const k = content(s, c);
  const toggle = (key, label) => `<label class="toggle-row"><span>${label}</span><input type="checkbox" class="switch" data-pref="${key}" ${prefs[key] ? 'checked' : ''}></label>`;
  app().innerHTML = `
    <a class="back" href="#session-${s.id}">${icon('back')}${R.back(k.date)}</a>
    <div class="pagehead"><h1>${R.title}</h1></div>
    ${k.me.name ? '' : `<p class="note">${R.noProfile} <a href="#settings">${R.toSettings}</a></p>`}
    <div class="report-layout">
      <div>
        <div class="card">
          ${toggle('zones', k.massage ? R.workedMassage : R.worked)}
          ${toggle('drawing', k.massage ? R.drawingBody : R.drawing)}
          ${toggle('advice', R.advice)}
          ${toggle('next', R.next)}
          <input id="report-next" placeholder="${R.nextPlaceholder}" value="${esc(nextText)}" ${prefs.next ? '' : 'hidden'} style="margin:4px 0 8px">
          <div class="toggle-row" style="border:0"><span>${R.private}</span><span class="muted small-text">${R.never}</span></div>
        </div>
        <a class="button pri large" id="report-mail" style="width:100%;margin-top:14px">${icon('mail')} ${R.email}</a>
        <button class="large" id="report-print" style="width:100%;margin-top:8px;background:var(--card)">${R.pdf}</button>
        <p class="muted small-text" style="margin:4px 2px 0">${R.pdfHelp}</p>
        <h2 class="section">${R.short}</h2>
        <div class="bubble" id="report-text"></div>
        <div class="row" style="margin-top:8px"><button id="report-copy" style="background:var(--card)">${R.copy}</button>${navigator.share ? `<button id="report-share" style="background:var(--card)">${R.share}</button>` : ''}<span id="msg" class="muted"></span></div>
      </div>
      <div id="report-preview"></div>
    </div>`;
  const draw = () => {
    $('report-preview').innerHTML = paperHtml(s, c, k, prefs);
    $('report-text').textContent = messageText(k, prefs);
    const subject = encodeURIComponent(`${R.docTitle} · ${k.date}`);
    $('report-mail').href = `mailto:${encodeURIComponent(c.email || '').replace(/%40/g, '@')}?subject=${subject}&body=${encodeURIComponent(messageText(k, prefs))}`;
  };
  $$('[data-pref]').forEach(b => b.onchange = () => {
    prefs[b.dataset.pref] = b.checked; savePrefs(prefs);
    $('report-next').hidden = !prefs.next;
    draw();
  });
  $('report-next').oninput = e => { nextText = e.target.value.trim(); draw(); };
  $('report-print').onclick = () => window.print();
  $('report-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(messageText(k, prefs)); message(R.copied); } catch (e) { message(R.copyFailed); }
  };
  const share = $('report-share');
  if (share) share.onclick = () => navigator.share({ text: messageText(k, prefs) }).catch(() => { /* cancelled */ });
  draw();
}
