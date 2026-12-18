// Chiffrement des données avec le mot de passe du praticien (Web Crypto, intégré au navigateur).
//
// - Clé dérivée du mot de passe avec PBKDF2-SHA-256 (ITERATIONS tours, sel aléatoire de 16 octets).
// - Chiffrement authentifié AES-GCM 256 bits, vecteur d'initialisation aléatoire de 12 octets à chaque fois.
// - La clé n'est jamais enregistrée : elle n'existe en mémoire que tant que l'app est déverrouillée.
//
// Format d'un paquet chiffré (texte JSON) : { v: 1, algo, iter, sel, iv, donnees } — sel, iv, donnees en base64.
// Ce même format sert au stockage local, aux sauvegardes R2 et aux fichiers exportés.

const ITERATIONS = 600000;   // recommandation OWASP pour PBKDF2-SHA-256
const ALGO = 'AES-GCM-256/PBKDF2-SHA-256';

const enB64 = octets => { let s = ''; new Uint8Array(octets).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
const deB64 = texte => Uint8Array.from(atob(texte), c => c.charCodeAt(0));
const aleatoire = n => crypto.getRandomValues(new Uint8Array(n));

export const chiffrementDisponible = () => !!(window.crypto && crypto.subtle);

// Clé AES à partir du mot de passe et d'un sel. non extractible : le navigateur ne la laisse pas sortir.
export async function deriverCle(motDePasse, sel, iterations = ITERATIONS) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sel, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Nouvelle clé (nouveau sel) pour un mot de passe : à la création ou au changement de mot de passe.
export async function nouvelleCle(motDePasse) {
  const sel = aleatoire(16);
  return { cle: await deriverCle(motDePasse, sel), sel };
}

// Objet JS → paquet chiffré (texte).
export async function chiffrer(objet, { cle, sel }) {
  const iv = aleatoire(12);
  const donnees = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(JSON.stringify(objet)));
  return JSON.stringify({ v: 1, algo: ALGO, iter: ITERATIONS, sel: enB64(sel), iv: enB64(iv), donnees: enB64(donnees) });
}

// Lit l'en-tête d'un paquet (sans le déchiffrer). Renvoie null si ce n'est pas un paquet valide.
export function lirePaquet(texte) {
  try {
    const p = JSON.parse(texte);
    return p && p.v === 1 && p.sel && p.iv && p.donnees ? p : null;
  } catch (e) { return null; }
}

// Paquet chiffré + clé → objet JS. Lève une erreur si la clé est mauvaise ou le paquet altéré.
export async function dechiffrerAvecCle(texte, cle) {
  const p = lirePaquet(texte);
  if (!p) throw new Error('paquet');
  const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(p.iv) }, cle, deB64(p.donnees));
  return JSON.parse(new TextDecoder().decode(clair));
}

// Paquet chiffré + mot de passe → { objet, cle, sel } (la clé resservira pour les enregistrements suivants).
export async function dechiffrerAvecMotDePasse(texte, motDePasse) {
  const p = lirePaquet(texte);
  if (!p) throw new Error('paquet');
  const sel = deB64(p.sel);
  const cle = await deriverCle(motDePasse, sel, p.iter || ITERATIONS);
  return { objet: await dechiffrerAvecCle(texte, cle), cle, sel };
}
