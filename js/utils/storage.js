// Application data (clients and sessions), kept ENCRYPTED in the browser.
//
// Data shape (once decrypted), schema version 2:
//   schema   : 2
//   clients  : [{ id, name, birthDate, phone, email, reason, history, treatments, contraindications: [id] }]
//   sessions : [{ id, clientId, date, reason, zones: { 'R:liver': 1..3 }, points: ['ST36'],
//                 notes: { before, observations, reactions, advice } }]
//   settings : { autoBackup: bool, backupKey: text }   (so the worker's secret code is encrypted too)
// Older formats are converted by js/utils/migrate.js.
//
// Life cycle:
//   storageState()        'new' (no password yet) or 'locked'
//   createPassword(pw)    first launch: encrypts the existing data (old unencrypted format, or demo)
//   unlock(pw)            decrypts; throws if the password is wrong
//   lock()                forgets the data and the key (they stay encrypted on the device)
//   save()                re-encrypts and writes (in the background, in call order)

import { CONFIG } from '../config.js';
import { demoData } from '../data/demo.js';
import { newKey, encrypt, decryptWithPassword } from './crypto.js';
import { migrate } from './migrate.js';

const KEY = CONFIG.storageKey;
const LEGACY_KEYS = [CONFIG.legacyEncryptedKey, CONFIG.legacyPlainKey];

export const store = { db: null, draft: null, key: null };

const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const remove = k => { try { localStorage.removeItem(k); } catch (e) { /* ignored */ } };

// Current format, with every expected field present.
const normalize = raw => {
  const db = migrate(raw);
  db.clients = db.clients || [];
  db.sessions = db.sessions || [];
  db.settings = { autoBackup: true, backupKey: '', ...(db.settings || {}) };
  return db;
};

// Encrypted data on this device (current key, or the one used before the code was translated).
export const localPacket = () => read(KEY) ?? read(CONFIG.legacyEncryptedKey);
export const storageState = () => (localPacket() ? 'locked' : 'new');
export const isUnlocked = () => !!(store.db && store.key);

/* ---------- Encrypted save (queue) ---------- */

let queue = Promise.resolve();
const listeners = [];
// Called after each successful write (e.g. automatic backup to R2).
export const afterSave = f => listeners.push(f);

// Re-encrypts and writes; returns a promise that never rejects (errors are absorbed by the queue).
function writeData() {
  if (!isUnlocked()) return queue;
  const snapshot = JSON.parse(JSON.stringify(store.db)), key = store.key;
  queue = queue.then(async () => {
    const packet = await encrypt(snapshot, key);
    if (!write(KEY, packet)) return;
    LEGACY_KEYS.forEach(remove);   // the copy under the old name is no longer needed
    listeners.forEach(f => { try { f(packet); } catch (e) { /* ignored */ } });
  }).catch(() => { /* an error does not block the following writes */ });
  return queue;
}

// For screens: saves in the background, without waiting (the queue keeps writes in order).
export function save() {
  void writeData();
}
// Wait until everything is written (before exporting or sending).
export const saveFinished = () => queue;

/* ---------- Password ---------- */

export async function createPassword(password) {
  let db = null;
  try { db = JSON.parse(read(CONFIG.legacyPlainKey)); } catch (e) { /* nothing */ }
  store.db = normalize(db && db.clients ? db : demoData());
  store.key = await newKey(password);
  await writeData();   // also removes the old unencrypted copy once the encrypted one is written
}

export async function unlock(password) {
  const { object, key, salt } = await decryptWithPassword(localPacket(), password);
  store.db = normalize(object);
  store.key = { key, salt };
  if (object.schema !== store.db.schema || read(CONFIG.legacyEncryptedKey)) await writeData();   // store converted data at once
}

export function lock() {
  store.db = null;
  store.key = null;
  store.draft = null;
}

export async function changePassword(current, next) {
  await decryptWithPassword(localPacket(), current);   // checks the current password
  store.key = await newKey(next);
  await writeData();
}

// Replaces all data (restore), then re-encrypts it with the current password.
// This device's backup code is kept if the backup does not contain one.
export async function replaceData(db) {
  const backupKey = store.db.settings.backupKey;
  store.db = normalize(db);
  if (!store.db.settings.backupKey) store.db.settings.backupKey = backupKey;
  await writeData();
}

export async function resetToDemo() {
  const settings = store.db.settings;
  store.db = normalize(demoData());
  store.db.settings = settings;
  await writeData();
}

// Forgotten password: erase everything on this device (backups stay where they are).
export function eraseAll() {
  lock();
  [KEY, ...LEGACY_KEYS].forEach(remove);
}

/* ---------- Reading ---------- */

export const getClient = id => store.db.clients.find(c => c.id === id);
export const getSession = id => store.db.sessions.find(s => s.id === id);
export const sessionsOf = clientId =>
  store.db.sessions.filter(s => s.clientId === clientId).sort((a, b) => (a.date < b.date ? -1 : 1));
