// Données de l'application (clients et séances), gardées CHIFFRÉES dans le navigateur.
//
// Forme des données (une fois déchiffrées) :
//   clients  : [{ id, nom, naissance, tel, email, motif, antecedents, traitements, ci: [texte] }]
//   seances  : [{ id, clientId, date, motif, zones: { 'G:foie': 1..3 }, points: ['ST36'], notes: { avant, obs, reactions, conseils } }]
//   reglages : { sauvegardeAuto: bool, cleR2: texte }   (la clé secrète du worker est donc chiffrée elle aussi)
//
// Cycle de vie :
//   etatStockage()            'nouveau' (pas encore de mot de passe) ou 'verrouille'
//   creerMotDePasse(mdp)      premier lancement : chiffre les données existantes (ancien format en clair, ou démo)
//   deverrouiller(mdp)        déchiffre ; lève une erreur si le mot de passe est faux
//   verrouiller()             oublie les données et la clé (elles restent chiffrées sur l'appareil)
//   enregistrer()             rechiffre et écrit (en arrière-plan, dans l'ordre des appels)

import { CONFIG } from '../config.js';
import { donneesDemo } from '../data/demo.js';
import { nouvelleCle, chiffrer, dechiffrerAvecMotDePasse } from './crypto.js';

const CLE_CHIFFREE = CONFIG.cleStockageChiffre;   // données chiffrées
const CLE_ANCIENNE = CONFIG.cleStockage;          // ancien format en clair (migré puis effacé)

export const store = { db: null, brouillon: null, cle: null };

const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const effacer = k => { try { localStorage.removeItem(k); } catch (e) { /* ignoré */ } };

const completer = db => {
  db.clients = db.clients || [];
  db.seances = db.seances || [];
  db.reglages = { sauvegardeAuto: true, cleR2: '', ...(db.reglages || {}) };
  return db;
};

export const etatStockage = () => (lire(CLE_CHIFFREE) ? 'verrouille' : 'nouveau');
export const estDeverrouille = () => !!(store.db && store.cle);
export const paquetLocal = () => lire(CLE_CHIFFREE);

/* ---------- Enregistrement chiffré (file d'attente) ---------- */

let file = Promise.resolve();
const ecouteurs = [];
// Appelé après chaque écriture réussie (ex. sauvegarde automatique vers R2).
export const apresEnregistrement = f => ecouteurs.push(f);

// Rechiffre et écrit ; renvoie une promesse qui ne rejette jamais (les erreurs sont absorbées dans la file).
function ecrireDonnees() {
  if (!estDeverrouille()) return file;
  const instantane = JSON.parse(JSON.stringify(store.db)), cle = store.cle;
  file = file.then(async () => {
    const paquet = await chiffrer(instantane, cle);
    if (ecrire(CLE_CHIFFREE, paquet)) ecouteurs.forEach(f => { try { f(paquet); } catch (e) { /* ignoré */ } });
  }).catch(() => { /* une erreur ne bloque pas les écritures suivantes */ });
  return file;
}

// Pour les écrans : enregistre en arrière-plan, sans attendre (l'ordre des écritures est garanti par la file).
export function enregistrer() {
  void ecrireDonnees();
}
// Attendre que tout soit écrit (avant d'exporter ou d'envoyer).
export const enregistrementTermine = () => file;

/* ---------- Mot de passe ---------- */

export async function creerMotDePasse(motDePasse) {
  let db = null;
  try { db = JSON.parse(lire(CLE_ANCIENNE)); } catch (e) { /* rien */ }
  store.db = completer(db && db.clients ? db : donneesDemo());
  store.cle = await nouvelleCle(motDePasse);
  await ecrireDonnees();
  if (paquetLocal()) effacer(CLE_ANCIENNE);   // l'ancienne copie en clair disparaît
}

export async function deverrouiller(motDePasse) {
  const { objet, cle, sel } = await dechiffrerAvecMotDePasse(paquetLocal(), motDePasse);
  store.db = completer(objet);
  store.cle = { cle, sel };
}

export function verrouiller() {
  store.db = null;
  store.cle = null;
  store.brouillon = null;
}

export async function changerMotDePasse(actuel, nouveau) {
  await dechiffrerAvecMotDePasse(paquetLocal(), actuel);   // vérifie l'ancien mot de passe
  store.cle = await nouvelleCle(nouveau);
  await ecrireDonnees();
}

// Remplace toutes les données (restauration), puis les rechiffre avec le mot de passe actuel.
// La clé R2 de cet appareil est conservée si la sauvegarde n'en contient pas.
export async function remplacerDonnees(db) {
  const cleR2 = store.db.reglages.cleR2;
  store.db = completer(db);
  if (!store.db.reglages.cleR2) store.db.reglages.cleR2 = cleR2;
  await ecrireDonnees();
}

export async function reinitialiser() {
  const reglages = store.db.reglages;
  store.db = completer(donneesDemo());
  store.db.reglages = reglages;
  await ecrireDonnees();
}

// Mot de passe oublié : tout effacer sur cet appareil (les sauvegardes restent là où elles sont).
export function toutEffacer() {
  verrouiller();
  effacer(CLE_CHIFFREE);
  effacer(CLE_ANCIENNE);
}

/* ---------- Lecture ---------- */

export const client = id => store.db.clients.find(c => c.id === id);
export const seance = id => store.db.seances.find(s => s.id === id);
export const seancesDe = clientId =>
  store.db.seances.filter(s => s.clientId === clientId).sort((a, b) => (a.date < b.date ? -1 : 1));
