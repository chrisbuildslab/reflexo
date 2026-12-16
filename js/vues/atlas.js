// Écran « Atlas des méridiens » : horloge, recherche, fiches des points.

import { T } from '../textes/index.js';
import { MERIDIENS, ELEMENTS } from '../donnees/meridiens.js';
import { $, $$, app, rechercheVive } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { horloge } from '../composants/horloge.js';
import { icone } from '../composants/icones.js';

const etat = { recherche: '', meridien: '' };

function carteMeridien({ m, points }) {
  const infos = [m.element, m.yinYang, T.atlas.heures(m.heures), m.nbPoints + T.atlas.points].filter(Boolean).join(' · ');
  return `<div class="meridien">
    <div class="meridien-tete"><span class="meridien-code" style="background:${ELEMENTS[m.element] || 'var(--nuit)'}">${m.code}</span>
      <div><h3>${esc(m.nom)} <span class="mut" style="font-weight:500">(${m.abreviation})</span></h3><div class="mut">${infos}</div></div></div>
    ${points.map(p => `<div class="point"><strong>${p.code} ${p.nom}</strong><div>${p.loc}</div>${p.precaution ? `<div class="attention" style="font-size:14px">${p.precaution}</div>` : ''}</div>`).join('')}
  </div>`;
}

export function afficherAtlas() {
  const q = etat.recherche.toLowerCase();
  const resultats = MERIDIENS
    .filter(m => !etat.meridien || m.code === etat.meridien)
    .map(m => ({ m, points: m.points.filter(p => !q || `${p.code} ${p.nom} ${p.loc} ${m.nom}`.toLowerCase().includes(q)) }))
    .filter(x => x.points.length);

  app().innerHTML = `
    <div class="pagehead"><h1>${T.atlas.titre}</h1></div>
    <div class="grid" style="align-items:center;margin-bottom:16px">
      <div class="pieds-fond">${horloge(etat.meridien)}</div>
      <div>
        <p style="margin-top:0">${T.atlas.intro}</p>
        <div class="legend gauche">${Object.entries(ELEMENTS).map(([e, c]) => `<span><i style="background:${c}"></i>${e}</span>`).join('')}</div>
        <div class="recherche" style="margin-top:14px">${icone('chercher')}<input id="aq" type="search" placeholder="${T.atlas.rechercher}" value="${esc(etat.recherche)}" aria-label="${T.atlas.rechercher}"></div>
        ${etat.meridien ? `<button id="clr" style="margin-top:10px">${T.atlas.tous}</button>` : ''}
        <p class="sample" style="margin-top:10px">${T.atlas.avertissement}</p>
      </div>
    </div>
    ${resultats.map(carteMeridien).join('') || `<p class="mut">${T.atlas.aucun}</p>`}`;

  rechercheVive('aq', v => { etat.recherche = v; afficherAtlas(); });
  $$('[data-m]').forEach(g => g.onclick = () => { etat.meridien = etat.meridien === g.dataset.m ? '' : g.dataset.m; afficherAtlas(); });
  const clr = $('clr');
  if (clr) clr.onclick = () => { etat.meridien = ''; afficherAtlas(); };
}
