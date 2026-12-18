// "Clients" screen: list, search, access to backup.

import { T } from '../i18n/index.js';
import { store, save, sessionsOf } from '../utils/storage.js';
import { $, app, goTo, liveSearch } from '../utils/dom.js';
import { esc, plural, newId } from '../utils/text.js';
import { shortDate } from '../utils/dates.js';
import { icon } from '../components/icons.js';

let query = '';

export const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

// Row of a client (list, home). options.pick: a button to pick the client instead of a link.
export function clientRow(c, options = {}) {
  const ss = sessionsOf(c.id), last = ss[ss.length - 1];
  const sub = [
    last ? T.clients.lastSession + shortDate(last.date) : T.clients.noSession,
    c.contraindications.length ? `<span class="warning">${plural(c.contraindications.length, T.clients.contraindication)}</span>` : '',
  ].filter(Boolean).join(' · ');
  const content = `<span class="avatar">${esc(initials(c.name))}</span>
    <span class="item-body"><span class="item-title">${esc(c.name)}</span><br><span class="item-sub">${sub}</span></span>${icon('chevron')}`;
  return options.pick
    ? `<button class="item" data-pick="${c.id}">${content}</button>`
    : `<a class="item" href="#client-${c.id}">${content}</a>`;
}

export function addClient() {
  const c = { id: newId('c'), name: T.clients.defaultName, birthDate: '', phone: '', email: '', reason: '', history: '', treatments: '', contraindications: [] };
  store.db.clients.push(c);
  save();
  return c;
}

export function showClients() {
  const q = query.toLowerCase();
  const list = store.db.clients.filter(c => c.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));

  app().innerHTML = `
    <div class="pagehead"><h1>${T.clients.title}</h1><button class="pri" id="new-client">${icon('plus')} ${T.clients.add}</button></div>
    <div class="search" style="margin-bottom:12px">${icon('search')}<input id="q" type="search" placeholder="${T.clients.search}" value="${esc(query)}" aria-label="${T.clients.search}"></div>
    <div class="list">${list.map(c => clientRow(c)).join('') || `<p class="muted">${T.clients.none}</p>`}</div>
    <p class="sample" style="margin-top:12px">${T.common.prototype}</p>
    <a class="item" href="#backup" style="margin-top:20px">
      <span class="avatar" style="background:var(--night);color:#fff">${icon('lock', 'ico small')}</span>
      <span class="item-body"><span class="item-title">${T.clients.data}</span><br><span class="item-sub">${T.clients.dataHelp}</span></span>${icon('chevron')}</a>`;

  liveSearch('q', v => { query = v; showClients(); });
  $('new-client').onclick = () => { const c = addClient(); goTo('client-' + c.id); };
}
