// Sauvegardes : vers Cloudflare R2 (par le worker du site) et vers un fichier (iCloud Drive, clé USB…).
// On n'envoie et n'exporte jamais que le paquet CHIFFRÉ : ni Cloudflare ni Apple ne peuvent le lire.

import { CONFIG } from '../config.js';
import { store, paquetLocal, enregistrementTermine, apresEnregistrement } from './storage.js';
import { aujourdhui } from './dates.js';

const CLE_STATUT = 'carnet-sauvegarde-statut';   // date et résultat de la dernière sauvegarde (non sensible)

export function statut() {
  try { return JSON.parse(localStorage.getItem(CLE_STATUT)) || {}; } catch (e) { return {}; }
}
function noterStatut(s) {
  try { localStorage.setItem(CLE_STATUT, JSON.stringify({ ...statut(), ...s })); } catch (e) { /* ignoré */ }
  surStatut.forEach(f => f());
}
const surStatut = [];
export const quandStatutChange = f => surStatut.push(f);

const r2Configure = () => !!(store.db && store.db.reglages.cleR2);

// Erreur lisible à partir d'une réponse du worker.
async function erreur(rep) {
  if (rep.status === 401) return new Error('cle');
  if (rep.status === 404) return new Error('vide');
  if (rep.status === 429) return new Error('tropEssais');
  return new Error('serveur ' + rep.status);
}

export async function envoyerR2() {
  if (!r2Configure()) throw new Error('config');
  await enregistrementTermine();
  const paquet = paquetLocal();
  let rep;
  try {
    rep = await fetch(CONFIG.urlSauvegarde, {
      method: 'PUT',
      headers: { 'Authorization': 'Bearer ' + store.db.reglages.cleR2, 'Content-Type': 'application/json' },
      body: paquet,
    });
  } catch (e) {
    noterStatut({ r2Erreur: 'reseau', r2Tentative: Date.now() });
    throw new Error('reseau');
  }
  if (!rep.ok) { const e = await erreur(rep); noterStatut({ r2Erreur: e.message, r2Tentative: Date.now() }); throw e; }
  noterStatut({ r2: Date.now(), r2Erreur: '' });
}

export async function recupererR2() {
  if (!r2Configure()) throw new Error('config');
  let rep;
  try {
    rep = await fetch(CONFIG.urlSauvegarde, { headers: { 'Authorization': 'Bearer ' + store.db.reglages.cleR2 } });
  } catch (e) { throw new Error('reseau'); }
  if (!rep.ok) throw await erreur(rep);
  return rep.text();
}

// Sauvegarde automatique : quelques secondes après le dernier enregistrement.
let minuteur = null;
apresEnregistrement(() => {
  if (!r2Configure() || !store.db.reglages.sauvegardeAuto) return;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { envoyerR2().catch(() => { /* noté dans le statut */ }); }, CONFIG.delaiSauvegardeAuto);
});

// Exporter le paquet chiffré dans un fichier. Sur iPhone, la feuille de partage propose « Enregistrer dans Fichiers ».
export async function exporterFichier() {
  await enregistrementTermine();
  const nom = `carnet-sauvegarde-${aujourdhui()}.json`;
  const fichier = new File([paquetLocal()], nom, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier], title: nom }); noterStatut({ fichier: Date.now() }); return 'partage'; }
    catch (e) { if (e.name === 'AbortError') return 'annule'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(fichier);
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  noterStatut({ fichier: Date.now() });
  return 'telecharge';
}

export const lireFichier = fichier => fichier.text();
