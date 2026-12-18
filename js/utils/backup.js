// Backups: to Cloudflare R2 (through the site's worker) and to a file (iCloud Drive, USB key…).
// Only the ENCRYPTED packet is ever sent or exported: neither Cloudflare nor Apple can read it.

import { CONFIG } from '../config.js';
import { store, save, localPacket, saveFinished, afterSave } from './storage.js';
import { today } from './dates.js';

// Date and result of the last backup (not sensitive).
const STATUS_KEY = 'reflexo-backup-status';

// { cloud, cloudError, cloudAttempt, file } — timestamps in ms, cloudError = error code.
export function status() {
  try { return JSON.parse(localStorage.getItem(STATUS_KEY)) || {}; } catch (e) { return {}; }
}
const statusListeners = [];
export const onStatusChange = f => statusListeners.push(f);
function setStatus(changes) {
  try {
    localStorage.setItem(STATUS_KEY, JSON.stringify({ ...status(), ...changes }));
  } catch (e) { /* ignored */ }
  statusListeners.forEach(f => f());
}

const cloudConfigured = () => !!(store.db && store.db.settings.backupKey);

// Error code from a worker response (the texts shown are in js/i18n/fr.js, backup.errors).
function responseError(res) {
  if (res.status === 401) return new Error('key');
  if (res.status === 404) return new Error('empty');
  if (res.status === 429) return new Error('tooManyAttempts');
  return new Error('server ' + res.status);
}

export async function sendToCloud() {
  if (!cloudConfigured()) throw new Error('config');
  await saveFinished();
  const packet = localPacket();
  let res;
  try {
    res = await fetch(CONFIG.backupUrl, {
      method: 'PUT',
      headers: { 'Authorization': 'Bearer ' + store.db.settings.backupKey, 'Content-Type': 'application/json' },
      body: packet,
    });
  } catch (e) {
    setStatus({ cloudError: 'network', cloudAttempt: Date.now() });
    throw new Error('network');
  }
  if (!res.ok) { const e = responseError(res); setStatus({ cloudError: e.message, cloudAttempt: Date.now() }); throw e; }
  setStatus({ cloud: Date.now(), cloudError: '' });
  if (!store.db.settings.cloudLinked) { store.db.settings.cloudLinked = true; save(); }
}

// Is there already a backup online? (true / false; throws on a wrong code or no connection)
export async function cloudHasBackup() {
  try { await fetchFromCloud(); return true; } catch (e) { if (e.message === 'empty') return false; throw e; }
}

export async function fetchFromCloud() {
  if (!cloudConfigured()) throw new Error('config');
  let res;
  try {
    res = await fetch(CONFIG.backupUrl, { headers: { 'Authorization': 'Bearer ' + store.db.settings.backupKey } });
  } catch (e) { throw new Error('network'); }
  if (!res.ok) throw responseError(res);
  return res.text();
}

// Automatic backup: a few seconds after the last save, only once this device is linked to the online backup.
let timer = null;
afterSave(() => {
  if (!cloudConfigured() || !store.db.settings.autoBackup || !store.db.settings.cloudLinked) return;
  clearTimeout(timer);
  timer = setTimeout(() => { sendToCloud().catch(() => { /* recorded in the status */ }); }, CONFIG.autoBackupDelay);
});

// Export the encrypted packet to a file. On iPhone, the share sheet offers "Save to Files".
// The file name is shown to the user, so it stays in French.
export async function exportToFile() {
  await saveFinished();
  const name = `carnet-sauvegarde-${today()}.json`;
  const file = new File([localPacket()], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); setStatus({ file: Date.now() }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  setStatus({ file: Date.now() });
  return 'downloaded';
}

export const readFile = file => file.text();
