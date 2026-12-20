// "Home" screen = the month at a glance (mockup B "Mon activité", 2026-12-20; before: recent clients, which
// repeated the Clients tab): a big "New session" button, the month's figures, sessions per week,
// the kinds of care and the zones most often sensitive this month across all clients.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store } from '../utils/storage.js';
import { app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { today } from '../utils/dates.js';
import { icon } from '../components/icons.js';
import { zoneFromKey } from '../components/foot.js';
import { SESSION_TYPES, typeOf } from '../data/session-types.js';

const H = T.home;
const WEEKS = 8;
// One soft colour per kind of care (readable in light and dark themes).
const TYPE_COLOR = { reflexology: 'var(--acc)', emotional: '#E8A7BD', massage: '#9BB7D6', tcm: '#E3C98F' };

const day = d => new Date(d + 'T12:00');
const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

function monthFigures(sessions, month) {
  const inMonth = sessions.filter(s => s.date.startsWith(month));
  const seen = new Set(inMonth.map(s => s.clientId));
  // New client = first session ever in this month.
  const first = {};
  for (const s of sessions) if (!first[s.clientId] || s.date < first[s.clientId]) first[s.clientId] = s.date;
  const fresh = [...seen].filter(id => first[id].startsWith(month)).length;
  return { inMonth, seen: seen.size, fresh };
}

function weekBars(sessions) {
  const start = monday(day(today()));
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const from = new Date(start); from.setDate(from.getDate() - 7 * (WEEKS - 1 - i));
    const to = new Date(from); to.setDate(to.getDate() + 7);
    return { from, n: sessions.filter(s => day(s.date) >= from && day(s.date) < to).length };
  });
  const max = Math.max(1, ...weeks.map(w => w.n));
  const label = d => d.toLocaleDateString(CONFIG.locale, { day: 'numeric', month: 'short' });
  return `<div class="week-bars" role="img" aria-label="${H.perWeek}">${weeks.map((w, i) => `
      <div class="wb${i === WEEKS - 1 ? ' now' : ''}"><span class="wb-n">${w.n || ''}</span>
        <i style="height:${Math.max(3, Math.round(64 * w.n / max))}px"></i>
        <span class="wb-d">${i === 0 || i === WEEKS - 1 || i === WEEKS / 2 ? (i === WEEKS - 1 ? H.thisWeek : label(w.from)) : ''}</span></div>`).join('')}
    </div>`;
}

function typeMix(inMonth) {
  const counts = SESSION_TYPES.map(t => ({ t, n: inMonth.filter(s => typeOf(s) === t.id).length })).filter(x => x.n);
  if (!counts.length) return `<p class="muted small-text">${H.nothingYet}</p>`;
  return `<div class="mix">${counts.map(x => `<span style="flex:${x.n};background:${TYPE_COLOR[x.t.id]}"></span>`).join('')}</div>
    <div class="mix-legend">${counts.map(x => `<span><i style="background:${TYPE_COLOR[x.t.id]}"></i>${T.sessionTypes.short[x.t.id]} ${x.n}</span>`).join('')}</div>`;
}

// Zones most often sensitive this month, both feet together (a zone counts once per session).
function topZones(inMonth) {
  const count = {};
  for (const s of inMonth) {
    const names = new Set(Object.keys(s.zones || {}).filter(k => s.zones[k] > 0).map(k => zoneFromKey(k)?.zone.name).filter(Boolean));
    names.forEach(n => { count[n] = (count[n] || 0) + 1; });
  }
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (!top.length) return `<p class="muted small-text">${H.noZone}</p>`;
  const max = top[0][1];
  return top.map(([name, n]) => `<div class="bar-row"><span class="bar-name">${esc(name)}</span>
      <span class="bar-track"><b style="width:${Math.round(100 * n / max)}%;background:#D4537E"></b></span>
      <span class="muted bar-val">${n}</span></div>`).join('');
}

export function showHome() {
  const now = new Date();
  const month = today().slice(0, 7);
  const monthName = now.toLocaleDateString(CONFIG.locale, { month: 'long', year: 'numeric' });
  const sessions = store.db.sessions;
  const { inMonth, seen, fresh } = monthFigures(sessions, month);
  const tile = (n, label) => `<div class="tile small"><span class="tile-number">${n}</span><span class="tile-sub">${label}</span></div>`;

  app().innerHTML = `
    <p class="muted" style="margin:6px 0 0">${esc(monthName.charAt(0).toUpperCase() + monthName.slice(1))}</p>
    <div class="pagehead"><h1>${H.hello}</h1></div>

    <a class="button pri large" href="#new-session" style="font-size:19px;min-height:64px">${icon('plus')} ${H.newSession}</a>

    <div class="tiles three home-tiles">
      ${tile(inMonth.length, H.sessions(inMonth.length))}
      ${tile(seen, H.clientsSeen(seen))}
      ${tile(fresh, H.newClients(fresh))}
    </div>
    <div class="card"><strong>${H.perWeek}</strong>${weekBars(sessions)}</div>
    <div class="card" style="margin-top:12px"><strong>${H.kinds}</strong>${typeMix(inMonth)}</div>
    <div class="card" style="margin-top:12px"><strong>${H.zones}</strong><div style="margin-top:6px">${topZones(inMonth)}</div></div>`;
}
