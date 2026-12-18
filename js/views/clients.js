// Écran « Clients » : liste, recherche, accès à la sauvegarde.

import { T } from '../i18n/index.js';
import { store, enregistrer, seancesDe } from '../utils/storage.js';
import { $, app, allerA, rechercheVive } from '../utils/dom.js';
import { esc, pluriel, identifiant } from '../utils/text.js';
import { dateCourte } from '../utils/dates.js';
import { icone } from '../components/icons.js';

let recherche = '';

export const initiales = nom => nom.split(/\s+/).filter(Boolean).slice(0, 2).map(m => m[0].toUpperCase()).join('');

// Ligne d'un client (liste, accueil). options.choix : bouton pour choisir le client au lieu d'un lien.
export function ligneClient(c, options = {}) {
  const ss = seancesDe(c.id), derniere = ss[ss.length - 1];
  const sous = [
    derniere ? T.clients.derniereSeance + dateCourte(derniere.date) : T.clients.aucuneSeance,
    c.ci.length ? `<span class="attention">${pluriel(c.ci.length, T.clients.contreIndication)}</span>` : '',
  ].filter(Boolean).join(' · ');
  const contenu = `<span class="avatar">${esc(initiales(c.nom))}</span>
    <span class="corps"><span class="titre">${esc(c.nom)}</span><br><span class="sous">${sous}</span></span>${icone('suite')}`;
  return options.choix
    ? `<button class="ligne" data-choix="${c.id}">${contenu}</button>`
    : `<a class="ligne" href="#client-${c.id}">${contenu}</a>`;
}

export function nouveauClient() {
  const c = { id: identifiant('c'), nom: T.clients.nomParDefaut, naissance: '', tel: '', email: '', motif: '', antecedents: '', traitements: '', ci: [] };
  store.db.clients.push(c);
  enregistrer();
  return c;
}

export function afficherClients() {
  const q = recherche.toLowerCase();
  const liste = store.db.clients.filter(c => c.nom.toLowerCase().includes(q)).sort((a, b) => a.nom.localeCompare(b.nom));

  app().innerHTML = `
    <div class="pagehead"><h1>${T.clients.titre}</h1><button class="pri" id="newc">${icone('plus')} ${T.clients.nouveau}</button></div>
    <div class="recherche" style="margin-bottom:12px">${icone('chercher')}<input id="q" type="search" placeholder="${T.clients.rechercher}" value="${esc(recherche)}" aria-label="${T.clients.rechercher}"></div>
    <div class="lignes">${liste.map(c => ligneClient(c)).join('') || `<p class="mut">${T.clients.aucun}</p>`}</div>
    <p class="sample" style="margin-top:12px">${T.commun.prototype}</p>
    <a class="ligne" href="#sauvegarde" style="margin-top:20px">
      <span class="avatar" style="background:var(--nuit);color:#fff">${icone('cadenas', 'ico petite')}</span>
      <span class="corps"><span class="titre">${T.clients.donnees}</span><br><span class="sous">${T.clients.donneesAide}</span></span>${icone('suite')}</a>`;

  rechercheVive('q', v => { recherche = v; afficherClients(); });
  $('newc').onclick = () => { const c = nouveauClient(); allerA('client-' + c.id); };
}
