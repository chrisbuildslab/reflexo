// Entry point: tabs and navigation between screens.
//
// To add a tab: create the view in js/views/, add a line to TABS
// (name in js/i18n/fr.js → nav, icon in js/components/icons.js).
// To add a screen without a tab (e.g. a detail page): add a line to SCREENS.
//
// On start-up, the lock screen is shown until the data is decrypted,
// and again after the chosen time without use (Settings → Verrouiller après; CONFIG.lockMinutes by default).
// Synchronisation with the other devices runs after unlocking and whenever the app comes back to the screen.

import { T } from './i18n/index.js';
import { CONFIG } from './config.js';
import { isUnlocked, lock, resumeTab } from './utils/storage.js';
import { seen } from './utils/tab-key.js';
import { syncNow, onRemoteData } from './utils/backup.js';
import { $, $$ } from './utils/dom.js';
import { icon } from './components/icons.js';
import { showHome } from './views/home.js';
import { showClients } from './views/clients.js';
import { showClient } from './views/client.js';
import { showSession } from './views/session.js';
import { showNewSession } from './views/new-session.js';
import { showMap } from './views/map.js';
import { showAtlas } from './views/atlas.js';
import { showPractices } from './views/practices.js';
import { enableTooltips } from './components/tooltip.js';
import { showEmotional } from './views/emotional.js';
import { showMassage, showProtocol } from './views/massage.js';
import { showReport } from './views/report.js';
import { showQuiz } from './views/quiz.js';
import { showLock } from './views/lock.js';
import { showBackup } from './views/backup.js';
import { showSettings, setLockHandler } from './views/settings.js';
import { applyTheme } from './utils/theme.js';
import { askConfirm, leaveGuard, clearLeaveGuard } from './components/confirm.js';
import { lockMinutes } from './utils/biometric.js';

// Visible tabs, in order. id = address (#id).
const TABS = [
  { id: 'home',    name: T.nav.home,    icon: 'home',    show: showHome },
  { id: 'clients', name: T.nav.clients, icon: 'clients', show: showClients },
  { id: 'practices', name: T.nav.practices, icon: 'leaf', show: showPractices },
  { id: 'settings', name: T.nav.settings, icon: 'settings', show: showSettings },
];

// Screens opened from a tab: #prefix-id (or #prefix alone).
const SCREENS = [
  { prefix: 'client-',     tab: 'clients', show: showClient },
  { prefix: 'session-',    tab: 'clients', show: showSession },
  { prefix: 'new-session', tab: 'home',    show: showNewSession },
  { prefix: 'map',         tab: 'practices', show: showMap },     // practices: opened from the Pratiques tab
  { prefix: 'atlas',       tab: 'practices', show: showAtlas },
  { prefix: 'emotional',   tab: 'practices', show: showEmotional },
  { prefix: 'massage',     tab: 'practices', show: showMassage },
  { prefix: 'report-',     tab: 'clients',   show: showReport },
  { prefix: 'protocol-',   tab: 'practices', show: showProtocol },
  { prefix: 'quiz',        tab: 'settings', show: showQuiz },       // quiz: opened from Settings
  { prefix: 'backup',      tab: 'settings', show: showBackup },
];

function renderNav() {
  document.title = T.app.title;
  const nav = $('nav');
  nav.style.setProperty('--tab-count', TABS.length);
  nav.innerHTML = TABS.map(t => `<a href="#${t.id}" data-tab="${t.id}">${icon(t.icon)}<span>${t.name}</span></a>`).join('');
}

const syncQuietly = () => { syncNow().catch(() => { /* shown on the backup screen */ }); };

let shownHash = null;
const isWide = () => window.matchMedia('(min-width: 1100px)').matches;

function renderSplit(clientId) {
  if (!$('pane-list')) $('app').innerHTML = '<div class="split"><section id="pane-list" class="pane-list"></section><section id="pane-detail" class="pane-detail"></section></div>';
  showClients();
  if (clientId) showClient(clientId);
  else $('pane-detail').innerHTML = `<div class="pane-empty">${icon('clients')}<p>${T.clients.pickOne}</p></div>`;
}
document.addEventListener('clients-changed', () => { if ($('pane-list')) showClients(); });
// Crossing the computer / phone width changes the layout.
window.matchMedia('(min-width: 1100px)').addEventListener('change', () => { if (isUnlocked()) render(true); });
function render(keepScroll = false) {
  clearLeaveGuard();   // the screen drawn below sets its own, if it edits something
  shownHash = location.hash;
  if (!isUnlocked()) { showLock(() => { render(); syncQuietly(); }); return; }
  const hash = location.hash.slice(1) || TABS[0].id;
  const screen = SCREENS.find(s => hash.startsWith(s.prefix));
  const tab = screen ? null : TABS.find(t => t.id === hash) || TABS[0];
  const active = screen ? screen.tab : tab.id;
  $$('#nav a').forEach(a => {
    a.classList.toggle('on', a.dataset.tab === active);
    if (a.dataset.tab === active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // Computer: the client list and the open client side by side; sessions and others use the whole width.
  const split = isWide() && (hash === 'clients' || hash.startsWith('client-'));
  $('app').classList.toggle('wide', split || hash.startsWith('session-'));
  if (split) renderSplit(hash.startsWith('client-') ? hash.slice('client-'.length) : null);
  else if (screen) screen.show(hash.slice(screen.prefix.length).replace(/^-/, ''));
  else tab.show();
  if (!keepScroll) window.scrollTo(0, 0);
}

// Data arrived from another device: refresh the screen, except one being edited (client file, session),
// whose unsaved fields would be lost, or the backup and settings screens; they show the new data next time they open.
onRemoteData(() => {
  if (!/^(client-|session-|backup|settings)/.test(location.hash.slice(1))) render(true);
});

/* ---------- Automatic lock ---------- */

let lastActivity = Date.now();
function lockNow() {
  document.querySelector('.magnifier')?.remove();
  document.body.style.overflow = '';
  lock();
  render();
}
setLockHandler(lockNow);
['pointerdown', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, () => { lastActivity = Date.now(); seen(); }, { passive: true }));
const checkInactivity = () => {
  const minutes = lockMinutes(CONFIG.lockMinutes);   // 0 = never while the app stays open
  if (minutes && isUnlocked() && Date.now() - lastActivity > minutes * 60000) lockNow();
};
setInterval(checkInactivity, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  checkInactivity();
  if (isUnlocked()) syncQuietly();
});

applyTheme();
renderNav();
enableTooltips();
// Leaving a screen with unsaved changes (link, tab, back): go back to it and ask first.
window.addEventListener('hashchange', async () => {
  const texts = leaveGuard();
  if (!texts || location.hash === shownHash) { render(); return; }
  const target = location.hash;
  history.replaceState(null, '', shownHash || '#home');
  if (await askConfirm(texts)) { clearLeaveGuard(); location.hash = target; }
});
// A reload in the same tab reopens unlocked (within the lock delay); otherwise the lock screen.
resumeTab(lockMinutes(CONFIG.lockMinutes)).then(ok => { render(); if (ok) syncQuietly(); });

// Offline: keep a copy of the app's files (sw.js). Not in the Claude preview, where it cannot run.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* the app still works online */ });
  navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({
    files: performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin)),
  })).catch(() => { /* ignored */ });
}
// A discreet note while offline; back online, the data is synchronised again.
const showConnection = () => { document.body.dataset.offline = T.offline; document.body.classList.toggle('offline', !navigator.onLine); };
window.addEventListener('offline', showConnection);
window.addEventListener('online', () => { showConnection(); if (isUnlocked()) syncQuietly(); });
showConnection();
