// Écran « Nouvelle séance » (depuis l'accueil) : choisir le client, puis ouvrir la séance.

import { T } from '../textes/index.js';
import { store } from '../outils/stockage.js';
import { $, $$, app, allerA } from '../outils/dom.js';
import { icone } from '../composants/icones.js';
import { ligneClient, nouveauClient } from './clients.js';
import { commencerSeance } from './client.js';

export function afficherNouvelleSeance() {
  const clients = store.db.clients.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  app().innerHTML = `
    <a class="back" href="#accueil">${icone('retour')}${T.nav.accueil}</a>
    <div class="pagehead"><h1>${T.nouvelle.titre}</h1></div>
    <h2>${T.nouvelle.question}</h2>
    <div class="lignes">${clients.map(c => ligneClient(c, { choix: true })).join('')}</div>
    <button class="large" id="nc" style="margin-top:12px">${icone('plus')} ${T.nouvelle.nouveauClient}</button>`;
  $$('[data-choix]').forEach(b => b.onclick = () => commencerSeance(b.dataset.choix));
  $('nc').onclick = () => { const c = nouveauClient(); allerA('client-' + c.id); };
}
