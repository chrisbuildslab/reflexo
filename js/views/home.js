// "Home" screen, made to start working: a big "New session" button, the recent clients with a one-tap
// "Session" button each, and the clients not seen for a while. (The tiles that repeated the tab bar were removed.)

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store, sessionsOf } from '../utils/storage.js';
import { $$, app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { today } from '../utils/dates.js';
import { icon } from '../components/icons.js';
import { initials } from './clients.js';
import { startSession } from './client.js';

const H = T.home;
const daysSince = date => Math.round((new Date(today() + 'T12:00') - new Date(date + 'T12:00')) / 86400000);

// Each client with the date of its last session ('' when none) and its number of sensitive zones then.
const withLastSession = () => store.db.clients.map(c => {
  const ss = sessionsOf(c.id), last = ss[ss.length - 1];
  return { c, last: last ? last.date : '', zones: last ? Object.values(last.zones).filter(v => v > 0).length : 0 };
});

function subtitle({ c, last, zones }) {
  const parts = [last ? H.lastSession(H.ago(daysSince(last))) : H.noSession];
  if (zones) parts.push(`${zones} ${zones > 1 ? T.client.sensitiveZones : T.client.sensitiveZone}`);
  const n = c.contraindications.length;
  if (n) parts.push(`<span class="warning">${n} ${T.clients.contraindication}${n > 1 ? 's' : ''}</span>`);
  return parts.join(' · ');
}

// Recent client: the row opens the file, the button starts a session.
const recentRow = x => `<div class="item with-action">
    <a href="#client-${x.c.id}"><span class="avatar">${esc(initials(x.c.name))}</span>
      <span class="item-body"><span class="item-title">${esc(x.c.name)}</span><br><span class="item-sub">${subtitle(x)}</span></span></a>
    <button class="pill-button" data-start="${x.c.id}" aria-label="${esc(H.startFor(x.c.name))}">${H.start}</button>
  </div>`;

const reviewRow = x => `<a class="item" href="#client-${x.c.id}"><span class="avatar">${esc(initials(x.c.name))}</span>
    <span class="item-body"><span class="item-title">${esc(x.c.name)}</span><br><span class="item-sub">${H.lastSession(H.ago(daysSince(x.last)))}</span></span>${icon('chevron')}</a>`;

export function showHome() {
  const date = new Date().toLocaleDateString(CONFIG.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const all = withLastSession();
  // Recent: the most recently seen first (clients without a session come last).
  const recent = all.slice().sort((a, b) => (a.last < b.last ? 1 : -1)).slice(0, CONFIG.recentClients);
  // To review: last session older than the limit, the longest ago first, and not already in the recent list.
  const toReview = all
    .filter(x => x.last && daysSince(x.last) > CONFIG.reviewAfterDays && !recent.includes(x))
    .sort((a, b) => (a.last < b.last ? -1 : 1))
    .slice(0, CONFIG.reviewMax);

  app().innerHTML = `
    <p class="muted" style="margin:6px 0 0">${esc(date.charAt(0).toUpperCase() + date.slice(1))}</p>
    <div class="pagehead"><h1>${H.hello}</h1><a class="round-button" href="#settings" aria-label="${T.settings.open}">${icon('settings')}</a></div>

    <a class="button pri large" href="#new-session" style="font-size:19px;min-height:64px">${icon('plus')} ${H.newSession}</a>

    <div class="between section"><h2 style="margin:0">${H.recent}</h2><a href="#clients" style="font-weight:600;text-decoration:none">${H.seeAll}</a></div>
    <div class="list">${recent.map(recentRow).join('') || `<p class="muted">${H.noClient}</p>`}</div>

    ${toReview.length ? `<h2 class="section" style="margin-bottom:2px">${H.toReview}</h2>
      <p class="muted" style="margin:0 0 10px">${H.toReviewHelp(Math.round(CONFIG.reviewAfterDays / 7))}</p>
      <div class="list">${toReview.map(reviewRow).join('')}</div>` : ''}`;

  $$('[data-start]').forEach(b => b.onclick = () => startSession(b.dataset.start));
}
