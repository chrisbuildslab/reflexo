// "Home" screen: date, quick-access tiles, meridian of the hour, recent clients.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { MERIDIANS, ELEMENTS, elementName } from '../data/meridians.js';
import { store, sessionsOf } from '../utils/storage.js';
import { app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { icon } from '../components/icons.js';
import { clientRow } from './clients.js';
import { quizScore } from './quiz.js';

// Meridian whose time it is on the circadian clock (each meridian covers 2 hours).
export function meridianOfTheHour(hour = new Date().getHours()) {
  return MERIDIANS.find(m => m.hours && (hour - m.hours[0] + 24) % 24 < 2);
}

function recentClients() {
  return store.db.clients
    .map(c => { const ss = sessionsOf(c.id); return { c, last: ss.length ? ss[ss.length - 1].date : '' }; })
    .sort((a, b) => (a.last < b.last ? 1 : -1))
    .slice(0, CONFIG.recentClients)
    .map(x => x.c);
}

export function showHome() {
  const H = T.home;
  const date = new Date().toLocaleDateString(CONFIG.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const m = meridianOfTheHour();
  const score = quizScore();
  const recent = recentClients();

  app().innerHTML = `
    <p class="muted" style="margin:6px 0 0">${esc(date.charAt(0).toUpperCase() + date.slice(1))}</p>
    <div class="pagehead"><h1>${H.hello}</h1><a class="round-button" href="#settings" aria-label="${T.settings.open}">${icon('settings')}</a></div>

    <div class="tiles">
      <a class="tile coral" href="#new-session">${icon('plus')}<span class="tile-title">${H.newSession}</span></a>
      <a class="tile night" href="#map">${icon('foot')}<span><span class="tile-title">${H.map}</span><br><span class="tile-sub">${H.mapSub}</span></span></a>
      <a class="tile yellow" href="#atlas">${icon('atlas')}<span><span class="tile-title">${H.atlas}</span><br><span class="tile-sub">${H.atlasSub(MERIDIANS.length)}</span></span></a>
      <a class="tile mint" href="#quiz">${icon('quiz')}<span><span class="tile-title">${H.quiz}</span><br><span class="tile-sub">${H.quizSub(score.right, score.total)}</span></span></a>
      ${m ? `<a class="tile large" href="#atlas" style="background:var(--card);color:var(--ink)">
        <span class="meridian-code" style="background:${ELEMENTS[m.element].color}">${m.code}</span>
        <span><span class="eyebrow" style="color:var(--muted)">${H.meridianNow}</span><br>
        <strong>${esc(m.name)}</strong> <span class="muted">· ${elementName(m)} · ${T.atlas.hours(m.hours)}</span></span></a>` : ''}
    </div>

    <div class="between section"><h2 style="margin:0">${H.recent}</h2><a href="#clients" style="font-weight:600;text-decoration:none">${H.seeAll}</a></div>
    <div class="list">${recent.map(c => clientRow(c)).join('') || `<p class="muted">${H.noClient}</p>`}</div>`;
}
