// Online synchronisation (Cloudflare R2, through the site's worker) and file backups (iCloud Drive, USB key…).
// Only ENCRYPTED packets are ever sent or exported: neither Cloudflare nor Apple can read them.
//
// Synchronisation (syncNow):
//   1. fetch the online copy (unless it has not changed since the last synchronisation);
//   2. decrypt it here and merge it with this device's data, record by record (merge.js);
//   3. send the merged data back if the online copy lacks something, saying which version it starts from:
//      if another device sent something in between, the site refuses (409) and we start again from 1.
// It runs when the app is unlocked or comes back to the screen, a few seconds after each change, and on demand.
// All devices must share the same password; the key (password + salt) is taken from the online copy when a
// device is linked, so the same key reads every copy.

import { CONFIG } from '../config.js';
import { store, localPacket, saveFinished, afterSave, isUnlocked, adoptKey, applyMerged, replaceFromCloud } from './storage.js';
import { encrypt, decryptWithKey, decryptWithPassword, readPacket } from './crypto.js';
import { merge, sharedText } from './merge.js';
import { today } from './dates.js';

/* ---------- Status (not sensitive, kept unencrypted) ---------- */

const STATUS_KEY = 'reflexo-backup-status';

// { cloud, cloudError, cloudAttempt, file } — timestamps in ms, cloudError = error code (texts in fr.js, backup.errors).
export function status() {
  try { return JSON.parse(localStorage.getItem(STATUS_KEY)) || {}; } catch (e) { return {}; }
}
const statusListeners = [];
export const onStatusChange = f => statusListeners.push(f);
function setStatus(changes) {
  try { localStorage.setItem(STATUS_KEY, JSON.stringify({ ...status(), ...changes })); } catch (e) { /* ignored */ }
  statusListeners.forEach(f => f());
}
const failed = code => { setStatus({ cloudError: code, cloudAttempt: Date.now() }); return new Error(code); };

// Screens to refresh when data arrives from another device.
const dataListeners = [];
export const onRemoteData = f => dataListeners.push(f);

// Access to the online copy comes from the site's access code (a cookie the browser sends by itself).
export const isLinked = () => !!(store.db && store.db.settings.cloudLinked);

/* ---------- Talking to the worker ---------- */

function responseError(res) {
  if (res.status === 401) return 'access';      // no access cookie (expired, or another address)
  if (res.status === 403) return 'closed';      // access code not set up on the site yet
  if (res.status === 404) return 'empty';
  if (res.status === 409) return 'conflict';
  if (res.status === 429) return 'tooManyAttempts';
  return 'server';
}

async function call(method, options) {
  try { return await fetch(CONFIG.backupUrl, { method, ...options }); }
  catch (e) { throw failed('network'); }
}

// Online copy: { none } | { unchanged } | { text, version }. knownVersion: skip the download if it is the same.
async function getRemote(knownVersion) {
  const headers = {};
  if (knownVersion) headers['If-None-Match'] = knownVersion;
  const res = await call('GET', { headers });
  if (res.status === 404) return { none: true };
  if (res.status === 304) return { unchanged: true };
  if (!res.ok) throw failed(responseError(res));
  return { text: await res.text(), version: res.headers.get('X-Version') };
}

// Sends a packet. base = version it starts from, 'none' (no online copy yet) or '*' (replace whatever is there).
// Returns the new version, or null if the online copy changed in between.
async function putRemote(packet, base) {
  const res = await call('PUT', { headers: { 'Content-Type': 'application/json', 'X-Base-Version': base }, body: packet });
  if (res.status === 409) return null;
  if (!res.ok) throw failed(responseError(res));
  return (await res.json()).version;
}

/* ---------- Synchronisation ---------- */

// What this device knows of the online copy since its last synchronisation (memory only).
let last = { version: null, text: null };
let running = null, again = false;

async function readRemote(text, password) {
  try { return await decryptWithKey(text, store.key.key); }
  catch (e) {
    // Password just changed on this device: the online copy still has the old key.
    if (store.previousKey) {
      try { return await decryptWithKey(text, store.previousKey.key); } catch (e2) { /* not that one either */ }
    }
    // Encrypted with another key: the password was changed on another device.
    if (!password) throw failed('otherPassword');
    try {
      const r = await decryptWithPassword(text, password);
      await adoptKey({ key: r.key, salt: r.salt });
      return r.object;
    } catch (e2) { throw failed('password'); }
  }
}

async function syncOnce(password) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await getRemote(last.text ? last.version : null);
    const base = remote.none ? 'none' : remote.unchanged ? last.version : remote.version;
    let remoteText = remote.unchanged ? last.text : null;

    if (remote.text) {
      const object = await readRemote(remote.text, password);
      remoteText = sharedText(object);
      const merged = merge(store.db, object);
      if (sharedText(merged) !== sharedText(store.db)) {
        await applyMerged(merged);
        dataListeners.forEach(f => { try { f(); } catch (e) { /* ignored */ } });
      }
    }

    const mine = sharedText(store.db);
    if (remoteText !== null && mine === remoteText && !store.previousKey) {   // the online copy already has everything (with the current key)
      last = { version: base, text: mine };
      setStatus({ cloud: Date.now(), cloudError: '' });
      return;
    }
    const version = await putRemote(await encrypt(store.db, store.key), base);
    if (version) {
      store.previousKey = null;   // the online copy now uses the current key
      last = { version, text: mine };
      setStatus({ cloud: Date.now(), cloudError: '' });
      return;
    }
    last = { version: null, text: null };   // another device sent something in between: start again
  }
  throw failed('server');
}

// Synchronises now (one run at a time; a request during a run starts another one right after).
// password: only to take on a password changed on another device.
export function syncNow({ password } = {}) {
  if (!isUnlocked() || !isLinked()) return Promise.resolve();
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      await saveFinished();
      await syncOnce(password);
    } finally {
      running = null;
      if (again) { again = false; syncNow().catch(() => { /* recorded in the status */ }); }
    }
  })();
  return running;
}

// Automatic synchronisation a few seconds after each change made here.
let timer = null;
afterSave(({ forcePush } = {}) => {
  if (forcePush) last = { version: null, text: null };
  if (!isLinked() || !store.db.settings.autoBackup) return;
  clearTimeout(timer);
  timer = setTimeout(() => { syncNow().catch(() => { /* recorded in the status */ }); }, CONFIG.autoBackupDelay);
});

/* ---------- Linking a device ---------- */

// Is there already an online copy? (throws on a wrong code or no connection)
export async function cloudHasBackup() {
  return !(await getRemote(null)).none;
}

// New device: takes the online data as it is (needs the password it was encrypted with).
export async function restoreFromCloud(password) {
  const remote = await getRemote(null);
  if (remote.none) throw failed('empty');
  if (!readPacket(remote.text)) throw new Error('packet');
  let r;
  try { r = await decryptWithPassword(remote.text, password); } catch (e) { throw new Error('password'); }
  await replaceFromCloud(r.object, { key: r.key, salt: r.salt });
  last = { version: remote.version, text: sharedText(store.db) };
  setStatus({ cloud: Date.now(), cloudError: '' });
  return store.db.clients.length;
}

// Sends this device's data as the online copy. replace: even if one already exists.
export async function sendThisDevice({ replace = false } = {}) {
  const version = await putRemote(await encrypt(store.db, store.key), replace ? '*' : 'none');
  if (!version) throw new Error('exists');
  store.db.settings.cloudLinked = true;
  await adoptKey(store.key);   // writes the new setting
  last = { version, text: sharedText(store.db) };
  setStatus({ cloud: Date.now(), cloudError: '' });
}

/* ---------- File ---------- */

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
