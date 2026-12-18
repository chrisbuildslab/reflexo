// Point d'entrée : onglets et navigation entre les écrans.
//
// Pour ajouter un onglet : créer la vue dans js/views/, ajouter une ligne dans ONGLETS
// (nom dans js/i18n/fr.js → nav, icône dans js/components/icons.js).
// Pour ajouter un écran sans onglet (ex. une fiche) : ajouter une ligne dans ECRANS.
//
// Au démarrage, l'écran de verrouillage s'affiche tant que les données ne sont pas déchiffrées,
// puis à nouveau après CONFIG.verrouillageMinutes sans utilisation.

import { T } from './i18n/index.js';
import { CONFIG } from './config.js';
import { estDeverrouille, verrouiller } from './utils/storage.js';
import './utils/backup.js';   // active la sauvegarde automatique vers R2
import { $, $$ } from './utils/dom.js';
import { icone } from './components/icons.js';
import { afficherAccueil } from './views/home.js';
import { afficherClients } from './views/clients.js';
import { afficherClient } from './views/client.js';
import { afficherSeance } from './views/session.js';
import { afficherNouvelleSeance } from './views/new-session.js';
import { afficherCarte } from './views/map.js';
import { afficherAtlas } from './views/atlas.js';
import { afficherRevision } from './views/quiz.js';
import { afficherVerrou } from './views/lock.js';
import { afficherSauvegarde, brancherVerrouillage } from './views/backup.js';

// Onglets visibles, dans l'ordre. id = adresse (#id).
const ONGLETS = [
  { id: 'accueil', nom: T.nav.accueil,  icone: 'accueil',  afficher: afficherAccueil },
  { id: 'clients', nom: T.nav.clients,  icone: 'clients',  afficher: afficherClients },
  { id: 'carte',   nom: T.nav.carte,    icone: 'pied',     afficher: afficherCarte },
  { id: 'atlas',   nom: T.nav.atlas,    icone: 'atlas',    afficher: afficherAtlas },
  { id: 'quiz',    nom: T.nav.revision, icone: 'revision', afficher: afficherRevision },
];

// Écrans ouverts depuis un onglet : #prefixe-identifiant (ou #prefixe seul).
const ECRANS = [
  { prefixe: 'client-',  onglet: 'clients', afficher: afficherClient },
  { prefixe: 'seance-',  onglet: 'clients', afficher: afficherSeance },
  { prefixe: 'nouvelle', onglet: 'accueil', afficher: afficherNouvelleSeance },
  { prefixe: 'sauvegarde', onglet: 'clients', afficher: afficherSauvegarde },
];

function navigation() {
  document.title = T.app.titre;
  const nav = $('nav');
  nav.style.setProperty('--nb-onglets', ONGLETS.length);
  nav.innerHTML = ONGLETS.map(o => `<a href="#${o.id}" data-t="${o.id}">${icone(o.icone)}<span>${o.nom}</span></a>`).join('');
}

function afficher() {
  if (!estDeverrouille()) { afficherVerrou(afficher); return; }
  const hash = location.hash.slice(1) || ONGLETS[0].id;
  const ecran = ECRANS.find(e => hash.startsWith(e.prefixe));
  const onglet = ecran ? null : ONGLETS.find(o => o.id === hash) || ONGLETS[0];
  const actif = ecran ? ecran.onglet : onglet.id;
  $$('#nav a').forEach(a => {
    a.classList.toggle('on', a.dataset.t === actif);
    if (a.dataset.t === actif) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (ecran) ecran.afficher(hash.slice(ecran.prefixe.length).replace(/^-/, ''));
  else onglet.afficher();
  window.scrollTo(0, 0);
}

/* ---------- Verrouillage automatique ---------- */

let derniereActivite = Date.now();
function verrouillerMaintenant() {
  document.querySelector('.loupe')?.remove();
  document.body.style.overflow = '';
  verrouiller();
  afficher();
}
brancherVerrouillage(verrouillerMaintenant);
['pointerdown', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, () => { derniereActivite = Date.now(); }, { passive: true }));
const verifierInactivite = () => {
  if (estDeverrouille() && Date.now() - derniereActivite > CONFIG.verrouillageMinutes * 60000) verrouillerMaintenant();
};
setInterval(verifierInactivite, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) verifierInactivite(); });

navigation();
window.addEventListener('hashchange', afficher);
afficher();
