// Écran « Clients » : liste, recherche, export et réinitialisation.

import { T } from '../textes/index.js';
import { store, enregistrer, reinitialiser, seancesDe } from '../outils/stockage.js';
import { $, app, message, allerA, rechercheVive, boutonConfirme } from '../outils/dom.js';
import { esc, pluriel, identifiant } from '../outils/texte.js';
import { dateCourte } from '../outils/dates.js';

let recherche = '';

function ligneClient(c) {
  const ss = seancesDe(c.id), derniere = ss[ss.length - 1];
  const ci = c.ci.length ? `<div style="margin-top:6px"><span class="chip on">${pluriel(c.ci.length, T.clients.contreIndication)}</span></div>` : '';
  return `<a class="item" href="#client-${c.id}">
    <div class="between"><strong>${esc(c.nom)}</strong><span class="mut">${derniere ? T.clients.derniereSeance + dateCourte(derniere.date) : T.clients.aucuneSeance}</span></div>
    <div class="mut">${esc(c.motif)}</div>${ci}</a>`;
}

export function afficherClients() {
  const q = recherche.toLowerCase();
  const liste = store.db.clients.filter(c => c.nom.toLowerCase().includes(q)).sort((a, b) => a.nom.localeCompare(b.nom));

  app().innerHTML = `
    <div class="pagehead"><h1>${T.clients.titre}</h1><button class="pri" id="newc">${T.clients.nouveau}</button></div>
    <p class="sample">${T.commun.prototype}</p>
    <div class="card">
      <input id="q" placeholder="${T.clients.rechercher}" value="${esc(recherche)}" aria-label="${T.clients.rechercher}">
      <div class="list" style="margin-top:8px">${liste.map(ligneClient).join('') || `<p class="mut">${T.clients.aucun}</p>`}</div>
    </div>
    <div class="card">
      <h2>${T.clients.donnees}</h2><p class="mut">${T.clients.donneesAide}</p>
      <div class="row"><button id="exp">${T.clients.copier}</button><button id="rst">${T.clients.reinitialiser}</button><span id="msg" class="mut"></span></div>
    </div>`;

  rechercheVive('q', v => { recherche = v; afficherClients(); });

  $('newc').onclick = () => {
    const c = { id: identifiant('c'), nom: T.clients.nomParDefaut, naissance: '', tel: '', email: '', motif: '', antecedents: '', traitements: '', ci: [], consent: false, consentDate: '' };
    store.db.clients.push(c);
    enregistrer();
    allerA('client-' + c.id);
  };

  $('exp').onclick = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(store.db, null, 2)); message(T.clients.copie); }
    catch (e) { message(T.clients.copieRefusee); }
  };

  boutonConfirme('rst', T.clients.confirmerReinit, () => { reinitialiser(); afficherClients(); });
}
