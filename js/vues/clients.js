// Écran « Clients » : liste, recherche, export et réinitialisation.

import { T } from '../textes/index.js';
import { store, enregistrer, reinitialiser, seancesDe } from '../outils/stockage.js';
import { $, app, message, allerA, rechercheVive, boutonConfirme } from '../outils/dom.js';
import { esc, pluriel, identifiant } from '../outils/texte.js';
import { dateCourte } from '../outils/dates.js';
import { icone } from '../composants/icones.js';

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
  const c = { id: identifiant('c'), nom: T.clients.nomParDefaut, naissance: '', tel: '', email: '', motif: '', antecedents: '', traitements: '', ci: [], consent: false, consentDate: '' };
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
    <div class="card" style="margin-top:20px">
      <h2>${T.clients.donnees}</h2><p class="mut" style="margin-top:0">${T.clients.donneesAide}</p>
      <div class="row"><button id="exp" style="background:var(--surf)">${T.clients.copier}</button><button id="rst" style="background:var(--surf)">${T.clients.reinitialiser}</button><span id="msg" class="mut"></span></div>
    </div>`;

  rechercheVive('q', v => { recherche = v; afficherClients(); });
  $('newc').onclick = () => { const c = nouveauClient(); allerA('client-' + c.id); };
  $('exp').onclick = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(store.db, null, 2)); message(T.clients.copie); }
    catch (e) { message(T.clients.copieRefusee); }
  };
  boutonConfirme('rst', T.clients.confirmerReinit, () => { reinitialiser(); afficherClients(); });
}
