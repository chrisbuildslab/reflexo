// "New session" screen (from home): search and pick the client, then the session opens for them.

import { T } from '../i18n/index.js';
import { store } from '../utils/storage.js';
import { $, $$, app, goTo, liveSearch } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { icon } from '../components/icons.js';
import { clientRow, addClient } from './clients.js';
import { startSession } from './client.js';

let query = '';

export function showNewSession() {
  const q = query.trim().toLowerCase();
  const clients = store.db.clients.filter(c => c.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  app().innerHTML = `
    <a class="back" href="#home">${icon('back')}${T.nav.home}</a>
    <div class="pagehead"><h1>${T.newSession.title}</h1></div>
    <h2>${T.newSession.question}</h2>
    <div class="search" style="margin-bottom:12px">${icon('search')}<input id="pick-search" type="search" placeholder="${T.newSession.search}" value="${esc(query)}" aria-label="${T.newSession.search}"></div>
    <div class="list">${clients.map(c => clientRow(c, { pick: true })).join('') || `<p class="muted">${T.newSession.none}</p>`}</div>
    <button class="large" id="new-client" style="margin-top:12px">${icon('plus')} ${T.newSession.newClient}</button>`;
  liveSearch('pick-search', v => { query = v; showNewSession(); });
  $$('[data-pick]').forEach(b => b.onclick = () => { query = ''; startSession(b.dataset.pick); });
  $('new-client').onclick = () => { query = ''; const c = addClient(); goTo('client-' + c.id); };
}
