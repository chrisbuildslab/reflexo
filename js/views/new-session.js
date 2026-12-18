// "New session" screen (from home): pick the client, then open the session.

import { T } from '../i18n/index.js';
import { store } from '../utils/storage.js';
import { $, $$, app, goTo } from '../utils/dom.js';
import { icon } from '../components/icons.js';
import { clientRow, addClient } from './clients.js';
import { startSession } from './client.js';

export function showNewSession() {
  const clients = store.db.clients.slice().sort((a, b) => a.name.localeCompare(b.name));
  app().innerHTML = `
    <a class="back" href="#home">${icon('back')}${T.nav.home}</a>
    <div class="pagehead"><h1>${T.newSession.title}</h1></div>
    <h2>${T.newSession.question}</h2>
    <div class="list">${clients.map(c => clientRow(c, { pick: true })).join('')}</div>
    <button class="large" id="new-client" style="margin-top:12px">${icon('plus')} ${T.newSession.newClient}</button>`;
  $$('[data-pick]').forEach(b => b.onclick = () => startSession(b.dataset.pick));
  $('new-client').onclick = () => { const c = addClient(); goTo('client-' + c.id); };
}
