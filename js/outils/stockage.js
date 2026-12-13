// Données de l'application (clients et séances), gardées dans le navigateur.
//
// Forme des données :
//   clients : [{ id, nom, naissance, tel, email, motif, antecedents, traitements, ci: [texte], consent, consentDate }]
//   seances : [{ id, clientId, date, motif, zones: { 'G:foie': 1..3 }, points: ['ST36'], notes: { avant, obs, reactions, conseils } }]

import { CONFIG } from '../config.js';
import { donneesDemo } from '../donnees/demo.js';

function charger() {
  try {
    const d = JSON.parse(localStorage.getItem(CONFIG.cleStockage));
    if (d && d.clients && d.seances) return d;
  } catch (e) { /* stockage indisponible : on repart de la démo */ }
  return donneesDemo();
}

export const store = { db: charger(), brouillon: null };

export function enregistrer() {
  try { localStorage.setItem(CONFIG.cleStockage, JSON.stringify(store.db)); } catch (e) { /* ignoré */ }
}

export function reinitialiser() {
  store.db = donneesDemo();
  enregistrer();
}

export const client = id => store.db.clients.find(c => c.id === id);
export const seance = id => store.db.seances.find(s => s.id === id);
export const seancesDe = clientId =>
  store.db.seances.filter(s => s.clientId === clientId).sort((a, b) => (a.date < b.date ? -1 : 1));
