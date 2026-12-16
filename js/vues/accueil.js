// Écran « Accueil » : date, tuiles d'accès rapide, méridien de l'heure, clients récents.

import { T } from '../textes/index.js';
import { CONFIG } from '../config.js';
import { MERIDIENS, ELEMENTS } from '../donnees/meridiens.js';
import { store, seancesDe } from '../outils/stockage.js';
import { app } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { dateCourte } from '../outils/dates.js';
import { icone } from '../composants/icones.js';
import { ligneClient } from './clients.js';
import { scoreRevision } from './revision.js';

// Méridien dont c'est l'heure sur l'horloge circadienne (chaque méridien couvre 2 h).
export function meridienDeLheure(heure = new Date().getHours()) {
  return MERIDIENS.find(m => m.heures && (heure - m.heures[0] + 24) % 24 < 2);
}

function clientsRecents() {
  return store.db.clients
    .map(c => { const ss = seancesDe(c.id); return { c, derniere: ss.length ? ss[ss.length - 1].date : '' }; })
    .sort((a, b) => (a.derniere < b.derniere ? 1 : -1))
    .slice(0, CONFIG.clientsRecents)
    .map(x => x.c);
}

export function afficherAccueil() {
  const A = T.accueil;
  const date = new Date().toLocaleDateString(CONFIG.langue, { weekday: 'long', day: 'numeric', month: 'long' });
  const m = meridienDeLheure();
  const score = scoreRevision();
  const recents = clientsRecents();

  app().innerHTML = `
    <p class="mut" style="margin:6px 0 0">${esc(date.charAt(0).toUpperCase() + date.slice(1))}</p>
    <div class="pagehead"><h1>${A.bonjour}</h1></div>

    <div class="tuiles">
      <a class="tuile corail" href="#nouvelle">${icone('plus')}<span class="tuile-titre">${A.nouvelleSeance}</span></a>
      <a class="tuile nuit" href="#carte">${icone('pied')}<span><span class="tuile-titre">${A.carte}</span><br><span class="tuile-sous">${A.carteSous}</span></span></a>
      <a class="tuile jaune" href="#atlas">${icone('atlas')}<span><span class="tuile-titre">${A.atlas}</span><br><span class="tuile-sous">${A.atlasSous(MERIDIENS.length)}</span></span></a>
      <a class="tuile menthe" href="#quiz">${icone('revision')}<span><span class="tuile-titre">${A.revision}</span><br><span class="tuile-sous">${A.revisionSous(score.justes, score.total)}</span></span></a>
      ${m ? `<a class="tuile large" href="#atlas" style="background:var(--card);color:var(--ink)">
        <span class="meridien-code" style="background:${ELEMENTS[m.element]}">${m.code}</span>
        <span><span class="etiquette" style="color:var(--mut)">${A.meridienHeure}</span><br>
        <strong>${esc(m.nom)}</strong> <span class="mut">· ${m.element} · ${T.atlas.heures(m.heures)}</span></span></a>` : ''}
    </div>

    <div class="between section"><h2 style="margin:0">${A.recents}</h2><a href="#clients" style="font-weight:600;text-decoration:none">${A.toutVoir}</a></div>
    <div class="lignes">${recents.map(ligneClient).join('') || `<p class="mut">${A.aucunClient}</p>`}</div>`;
}
