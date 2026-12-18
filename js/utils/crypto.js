// Data encryption with the practitioner's password (Web Crypto, built into the browser).
//
// - Key derived from the password with PBKDF2-SHA-256 (ITERATIONS rounds, random 16-byte salt).
// - Authenticated AES-GCM 256-bit encryption, fresh random 12-byte IV every time.
// - The key is never stored: it only exists in memory while the app is unlocked.
//
// Encrypted packet format (JSON text): { v: 1, algo, iter, salt, iv, data } — salt, iv, data in base64.
// The same format is used for local storage, R2 backups and exported files.

const ITERATIONS = 600000;   // OWASP recommendation for PBKDF2-SHA-256
const ALGO = 'AES-GCM-256/PBKDF2-SHA-256';

const toB64 = bytes => { let s = ''; new Uint8Array(bytes).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
const fromB64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));

export const encryptionAvailable = () => !!(window.crypto && crypto.subtle);

// AES key from the password and a salt. Non-extractable: the browser does not let it out.
export async function deriveKey(password, salt, iterations = ITERATIONS) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// New key (new salt) for a password: when creating or changing the password.
export async function newKey(password) {
  const salt = randomBytes(16);
  return { key: await deriveKey(password, salt), salt };
}

// JS object → encrypted packet (text).
export async function encrypt(object, { key, salt }) {
  const iv = randomBytes(12);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(object)));
  return JSON.stringify({ v: 1, algo: ALGO, iter: ITERATIONS, salt: toB64(salt), iv: toB64(iv), data: toB64(data) });
}

// Reads a packet header (without decrypting it). Returns null if it is not a valid packet.
export function readPacket(text) {
  try {
    const p = JSON.parse(text);
    return p && p.v === 1 && p.salt && p.iv && p.data ? p : null;
  } catch (e) { return null; }
}

// Encrypted packet + key → JS object. Throws if the key is wrong or the packet was altered.
export async function decryptWithKey(text, key) {
  const p = readPacket(text);
  if (!p) throw new Error('packet');
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(p.iv) }, key, fromB64(p.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

// Encrypted packet + password → { object, key, salt } (the key is reused for the following saves).
export async function decryptWithPassword(text, password) {
  const p = readPacket(text);
  if (!p) throw new Error('packet');
  const salt = fromB64(p.salt);
  const key = await deriveKey(password, salt, p.iter || ITERATIONS);
  return { object: await decryptWithKey(text, key), key, salt };
}
