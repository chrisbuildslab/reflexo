// Unlocking with Face ID / Touch ID / fingerprint, through a passkey created for this site (WebAuthn).
//
// How it works:
// - When it is switched on, the browser creates a passkey on this device. Its "PRF" extension gives back a secret
//   that only exists after Face ID (and only on this device, for this site).
// - That secret encrypts the practitioner's password (AES-GCM); only the encrypted copy is kept here, in localStorage.
// - To unlock, Face ID gives the secret back, the password is decrypted in memory and the usual unlock() runs.
// Needs a recent browser (Safari on iOS 18 or later, recent Chrome). The password still works everywhere.

const KEY = 'reflexo-biometric';   // { id, salt, iv, data } in base64
const enc = new TextEncoder(), dec = new TextDecoder();
const random = n => crypto.getRandomValues(new Uint8Array(n));
const toB64url = bytes => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const toB64 = bytes => { let s = ''; new Uint8Array(bytes).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
const fromB64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));

function saved() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
}

export const biometricEnabled = () => !!saved();

// What the device calls it, for the texts and the icon: Face ID on iPhone / iPad, Touch ID on a Mac,
// a generic name elsewhere. (iPadOS presents itself as a Mac, but with a touch screen.)
export function biometricKind() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'faceId';
  if (/Macintosh/.test(ua)) return 'touchId';
  return 'other';
}
export function disableBiometric() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignored */ }
}

// Can this device do it? (platform authenticator with user verification, and PRF if the browser says so)
export async function biometricSupported() {
  if (!window.PublicKeyCredential || !navigator.credentials || !window.isSecureContext) return false;
  try {
    if (PublicKeyCredential.getClientCapabilities) {
      const caps = await PublicKeyCredential.getClientCapabilities();
      if (caps['extension:prf'] === false) return false;
    }
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (e) { return false; }
}

// AES key from the passkey's secret.
async function keyFrom(secret) {
  const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode('reflexo-unlock') },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Asks for Face ID and returns the passkey's secret for this salt.
async function secretFor(credentialId, salt) {
  const assertion = await navigator.credentials.get({ publicKey: {
    challenge: random(32),
    rpId: location.hostname,
    allowCredentials: [{ type: 'public-key', id: credentialId }],
    userVerification: 'required',
    extensions: { prf: { eval: { first: salt } } },
  } });
  const out = assertion.getClientExtensionResults().prf?.results?.first;
  if (!out) throw new Error('prf');
  return new Uint8Array(out);
}

// Switches it on: creates the passkey (Face ID) and keeps the password encrypted with its secret.
// The password must already have been checked by the caller.
export async function enableBiometric(password) {
  const salt = random(32);
  const credential = await navigator.credentials.create({ publicKey: {
    challenge: random(32),
    rp: { name: 'Carnet de soins', id: location.hostname },
    user: { id: random(16), name: 'Carnet de soins', displayName: 'Carnet de soins' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' },
    extensions: { prf: { eval: { first: salt } } },
  } });
  const prf = credential.getClientExtensionResults().prf;
  const id = new Uint8Array(credential.rawId);
  let secret = prf?.results?.first ? new Uint8Array(prf.results.first) : null;
  if (!secret && prf?.enabled !== false) {
    // Some browsers give the secret at creation; Safari asks for Face ID a second time.
    try { secret = await secretFor(id, salt); } catch (e) { if (e.name === 'NotAllowedError') throw e; }
  }
  if (!secret) {
    // The passkey was saved by a manager without this feature (e.g. Bitwarden): it is useless here,
    // so ask the manager to forget it (where the browser can), and say so on screen.
    try { await PublicKeyCredential.signalUnknownCredential?.({ rpId: location.hostname, credentialId: toB64url(id) }); } catch (e) { /* not supported */ }
    throw new Error('noPrf');
  }
  const iv = random(12);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(secret), enc.encode(password));
  localStorage.setItem(KEY, JSON.stringify({ id: toB64(id), salt: toB64(salt), iv: toB64(iv), data: toB64(data) }));
}

// Face ID → the password (in memory only, for unlock()).
export async function passwordFromBiometric() {
  const s = saved();
  if (!s) throw new Error('disabled');
  const secret = await secretFor(fromB64(s.id), fromB64(s.salt));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(s.iv) }, await keyFrom(secret), fromB64(s.data));
  return dec.decode(plain);
}

/* ---------- How long before the automatic lock ---------- */

// Minutes without use before locking (0 = never while the app stays open). Kept here, unencrypted: the lock
// screen shows it. Reopening the app always asks for Face ID or the password.
const LOCK_KEY = 'reflexo-lock-minutes';
export const LOCK_CHOICES = [15, 60, 0];   // a saved choice no longer offered falls back to the default
export function lockMinutes(fallback) {
  try { const v = Number(localStorage.getItem(LOCK_KEY)); return localStorage.getItem(LOCK_KEY) !== null && LOCK_CHOICES.includes(v) ? v : fallback; }
  catch (e) { return fallback; }
}
export function setLockMinutes(minutes) {
  try { localStorage.setItem(LOCK_KEY, String(minutes)); } catch (e) { /* ignored */ }
}
