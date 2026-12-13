// Point d'entrée : en-tête, onglets et navigation entre les écrans.
//
// Pour ajouter un onglet : créer la vue dans js/vues/, ajouter une ligne dans ONGLETS
// et son nom dans js/textes/fr.js (nav).
// Pour ajouter un écran sans onglet (ex. une fiche) : ajouter une ligne dans ECRANS.

import { T } from './textes/index.js';
import { $, $$ } from './outils/dom.js';
import { afficherClients } from './vues/clients.js';
import { afficherClient } from './vues/client.js';
import { afficherSeance } from './vues/seance.js';
import { afficherCarte } from './vues/carte.js';
import { afficherAtlas } from './vues/atlas.js';
import { afficherRevision } from './vues/revision.js';

// Onglets visibles, dans l'ordre. id = adresse (#id).
const ONGLETS = [
  { id: 'clients', nom: T.nav.clients,  afficher: afficherClients },
  { id: 'carte',   nom: T.nav.carte,    afficher: afficherCarte },
  { id: 'atlas',   nom: T.nav.atlas,    afficher: afficherAtlas },
  { id: 'quiz',    nom: T.nav.revision, afficher: afficherRevision },
];

// Écrans ouverts depuis un onglet : #prefixe-identifiant.
const ECRANS = [
  { prefixe: 'client-', onglet: 'clients', afficher: afficherClient },
  { prefixe: 'seance-', onglet: 'clients', afficher: afficherSeance },
];

function enTete() {
  document.title = T.app.titre;
  $('titre').textContent = T.app.titre;
  $('sous-titre').textContent = T.app.sousTitre;
  $('nav').innerHTML = ONGLETS.map(o => `<a href="#${o.id}" data-t="${o.id}">${o.nom}</a>`).join('');
}

function afficher() {
  const hash = location.hash.slice(1) || ONGLETS[0].id;
  const ecran = ECRANS.find(e => hash.startsWith(e.prefixe));
  const onglet = ecran ? null : ONGLETS.find(o => o.id === hash) || ONGLETS[0];
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.t === (ecran ? ecran.onglet : onglet.id)));
  if (ecran) ecran.afficher(hash.slice(ecran.prefixe.length));
  else onglet.afficher();
  window.scrollTo(0, 0);
}

enTete();
window.addEventListener('hashchange', afficher);
afficher();
