// Application data (clients and sessions), kept ENCRYPTED in the browser.
//
// Data shape (once decrypted):
//   clients  : [{ id, name, birthDate, phone, email, reason, history, treatments, contraindications: [id], updatedAt }]
//   sessions : [{ id, clientId, date, reason, zones: { 'R:liver': 1..3 }, points: ['ST36'],
//                 notes: { before, observations, reactions, advice }, updatedAt }]
//   protocols: [{ id, name, minutes, pressure, steps: [text], oils: [id], updatedAt }]  own massage protocols
//   deleted  : { id: time }   deleted clients and sessions, so the deletion reaches the other devices
//   settings : { autoBackup: bool, cloudLinked: bool }   (this device only, never merged)
//              cloudLinked: this device is synchronised with the online copy (restored from it, or sent on purpose);
//              until then nothing is sent automatically, so a new device cannot overwrite the online data.
//
// updatedAt and deleted are filled in automatically on every write (see stamp()): screens just change
// store.db and call save().
//
// Life cycle:
//   storageState()        'new' (no password yet) or 'locked'
//   createPassword(pw)    first launch: encrypts the demo data
//   unlock(pw)            decrypts; throws if the password is wrong
//   lock()                forgets the data and the key (they stay encrypted on the device)
//   save()                re-encrypts and writes (in the background, in call order)

import { CONFIG } from '../config.js';
import { demoData } from '../data/demo.js';
import { newKey, encrypt, decryptWithPassword, decryptWithKey } from './crypto.js';
import { keepForTab, keyForTab, forgetTab } from './tab-key.js';

const KEY = CONFIG.storageKey;

// previousKey: the key before a password change, kept in memory until the online copy has been re-encrypted.
export const store = { db: null, draft: null, clientDraft: null, key: null, previousKey: null };   // draft = new session, clientDraft = new client (not saved yet)

const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const remove = k => { try { localStorage.removeItem(k); } catch (e) { /* ignored */ } };

// Every expected field present.
const normalize = db => {
  db.clients = db.clients || [];
  db.sessions = db.sessions || [];
  db.protocols = db.protocols || [];   // massage protocols written by the practitioner
  db.deleted = db.deleted || {};
  db.settings = { autoBackup: true, cloudLinked: false, ...(db.settings || {}) };
  return db;
};

// Encrypted data on this device.
export const localPacket = () => read(KEY);
export const storageState = () => (localPacket() ? 'locked' : 'new');
export const isUnlocked = () => !!(store.db && store.key);

/* ---------- Change tracking (for synchronisation) ---------- */

// Last known content of each record (without updatedAt), to find what changed since.
let known = new Map();
const content = r => { const { updatedAt, ...rest } = r; return JSON.stringify(rest); };
const records = () => [...store.db.clients, ...store.db.sessions, ...store.db.protocols];

// The current data is the reference: nothing in it counts as a change.
export function remember() {
  known = new Map(records().map(r => [r.id, content(r)]));
}

// Dates changed records and notes deleted ones.
function stamp() {
  const now = Date.now(), present = new Set();
  for (const r of records()) {
    present.add(r.id);
    if (known.get(r.id) !== content(r)) r.updatedAt = now;
  }
  for (const id of known.keys()) if (!present.has(id)) store.db.deleted[id] = now;
  remember();
}

/* ---------- Encrypted save (queue) ---------- */

let queue = Promise.resolve();
const listeners = [];
// Called after a change made on this device (e.g. automatic synchronisation). options.forcePush: send even if
// the data itself did not change (new password).
export const afterSave = f => listeners.push(f);
const notify = (options = {}) => listeners.forEach(f => { try { f(options); } catch (e) { /* ignored */ } });

// Dates the changes, re-encrypts and writes; returns a promise that never rejects (errors are absorbed by the queue).
function writeData() {
  if (!isUnlocked()) return queue;
  stamp();
  const snapshot = JSON.parse(JSON.stringify(store.db)), key = store.key;
  queue = queue.then(async () => {
    write(KEY, await encrypt(snapshot, key));
  }).catch(() => { /* an error does not block the following writes */ });
  return queue;
}

// For screens: saves in the background, without waiting (the queue keeps writes in order).
export function save() {
  void writeData();
  notify();
}
// Wait until everything is written (before exporting or sending).
export const saveFinished = () => queue;

/* ---------- Password ---------- */

export async function createPassword(password) {
  store.db = normalize(demoData());
  remember();
  store.key = await newKey(password);
  await writeData();
  void keepForTab(store.key);
}

export async function unlock(password) {
  const { object, key, salt } = await decryptWithPassword(localPacket(), password);
  store.db = normalize(object);
  store.key = { key, salt };
  remember();
  void keepForTab(store.key);
}

// After a page reload in the same tab: unlocks with the key kept for this tab (js/utils/tab-key.js).
// Returns false if there is none or it no longer opens the data (the password is then asked).
export async function resumeTab(minutes) {
  const kept = await keyForTab(minutes);
  if (!kept || !localPacket()) return false;
  try {
    store.db = normalize(await decryptWithKey(localPacket(), kept.key));
    store.key = { key: kept.key, salt: kept.salt };
    remember();
    return true;
  } catch (e) { await forgetTab(); return false; }
}

export function lock() {
  void forgetTab();
  store.db = null;
  store.key = null;
  store.previousKey = null;
  store.draft = null; store.clientDraft = null;
  known = new Map();
}

export async function changePassword(current, next) {
  await decryptWithPassword(localPacket(), current);   // checks the current password
  store.previousKey = store.key;
  store.key = await newKey(next);
  await writeData();
  void keepForTab(store.key);
  notify({ forcePush: true });
}

// Uses the key of another copy (same password, its salt), so this device can read the online data.
export async function adoptKey(key) {
  store.key = key;
  await writeData();
  void keepForTab(store.key);
}

/* ---------- Replacing or merging the data ---------- */

// Restore from a file: the file becomes the data, and the differences are dated now so they also reach
// the other devices (records missing from the file count as deleted).
export async function replaceFromFile(db) {
  const settings = store.db.settings, deleted = store.db.deleted;
  store.db = normalize(db);
  store.db.settings = settings;
  store.db.deleted = { ...deleted, ...store.db.deleted };
  await writeData();
  notify();
}

// Restore from the online copy: taken as it is (dates included); this device is then synchronised.
export async function replaceFromCloud(db, key) {
  const settings = store.db.settings;
  store.db = normalize(db);
  store.db.settings = { ...settings, cloudLinked: true };
  store.key = key;
  remember();
  await writeData();
  void keepForTab(store.key);
}

// Result of a merge with the online copy (see merge.js). Records kept from this device stay the same
// objects, so a screen being edited keeps working.
export async function applyMerged(merged) {
  Object.assign(store.db, merged);
  remember();
  await writeData();
}

// Demo clients, on this device only: it stops being synchronised (the deletions must not reach the others).
export async function resetToDemo() {
  const settings = store.db.settings;
  store.db = normalize(demoData());
  store.db.settings = { ...settings, cloudLinked: false };
  remember();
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
