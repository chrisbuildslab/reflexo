// Point d'entrée : onglets et navigation entre les écrans.
//
// Pour ajouter un onglet : créer la vue dans js/vues/, ajouter une ligne dans ONGLETS
// (nom dans js/textes/fr.js → nav, icône dans js/composants/icones.js).
// Pour ajouter un écran sans onglet (ex. une fiche) : ajouter une ligne dans ECRANS.

import { T } from './textes/index.js';
import { $, $$ } from './outils/dom.js';
import { icone } from './composants/icones.js';
import { afficherAccueil } from './vues/accueil.js';
import { afficherClients } from './vues/clients.js';
import { afficherClient } from './vues/client.js';
import { afficherSeance } from './vues/seance.js';
import { afficherNouvelleSeance } from './vues/nouvelle-seance.js';
import { afficherCarte } from './vues/carte.js';
import { afficherAtlas } from './vues/atlas.js';
import { afficherRevision } from './vues/revision.js';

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
];

function navigation() {
  document.title = T.app.titre;
  const nav = $('nav');
  nav.style.setProperty('--nb-onglets', ONGLETS.length);
  nav.innerHTML = ONGLETS.map(o => `<a href="#${o.id}" data-t="${o.id}">${icone(o.icone)}<span>${o.nom}</span></a>`).join('');
}

function afficher() {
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

navigation();
window.addEventListener('hashchange', afficher);
afficher();
