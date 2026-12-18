// Application data (clients and sessions), kept ENCRYPTED in the browser.
//
// Data shape (once decrypted):
//   clients  : [{ id, name, birthDate, phone, email, reason, history, treatments, contraindications: [id] }]
//   sessions : [{ id, clientId, date, reason, zones: { 'R:liver': 1..3 }, points: ['ST36'],
//                 notes: { before, observations, reactions, advice } }]
//   settings : { autoBackup: bool, backupKey: text, cloudLinked: bool }   (encrypted too, like the rest)
//              cloudLinked: this device's data IS the online backup (restored from it, or sent on purpose);
//              until then nothing is sent automatically, so a new device cannot overwrite the backup.
//
// Life cycle:
//   storageState()        'new' (no password yet) or 'locked'
//   createPassword(pw)    first launch: encrypts the demo data
//   unlock(pw)            decrypts; throws if the password is wrong
//   lock()                forgets the data and the key (they stay encrypted on the device)
//   save()                re-encrypts and writes (in the background, in call order)

import { CONFIG } from '../config.js';
import { demoData } from '../data/demo.js';
import { newKey, encrypt, decryptWithPassword } from './crypto.js';

const KEY = CONFIG.storageKey;

export const store = { db: null, draft: null, key: null };

const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const remove = k => { try { localStorage.removeItem(k); } catch (e) { /* ignored */ } };

// Every expected field present.
const normalize = db => {
  db.clients = db.clients || [];
  db.sessions = db.sessions || [];
  db.settings = { autoBackup: true, backupKey: '', cloudLinked: false, ...(db.settings || {}) };
  return db;
};

// Encrypted data on this device.
export const localPacket = () => read(KEY);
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
  store.db = normalize(demoData());
  store.key = await newKey(password);
  await writeData();
}

export async function unlock(password) {
  const { object, key, salt } = await decryptWithPassword(localPacket(), password);
  store.db = normalize(object);
  store.key = { key, salt };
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
// This device's backup settings are kept. fromCloud: the data now matches the online backup.
export async function replaceData(db, { fromCloud = false } = {}) {
  const { backupKey, autoBackup, cloudLinked } = store.db.settings;
  store.db = normalize(db);
  store.db.settings = { backupKey, autoBackup, cloudLinked: cloudLinked || fromCloud };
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
  remove(KEY);
}

/* ---------- Reading ---------- */

export const getClient = id => store.db.clients.find(c => c.id === id);
export const getSession = id => store.db.sessions.find(s => s.id === id);
export const sessionsOf = clientId =>
  store.db.sessions.filter(s => s.clientId === clientId).sort((a, b) => (a.date < b.date ? -1 : 1));
