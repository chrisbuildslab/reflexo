// Écran « Atlas des méridiens » : horloge, recherche, fiches des points.

import { T } from '../textes/index.js';
import { MERIDIENS, ELEMENTS } from '../donnees/meridiens.js';
import { $, $$, app, rechercheVive } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { horloge } from '../composants/horloge.js';

const etat = { recherche: '', meridien: '' };

function carteMeridien({ m, points }) {
  const infos = [m.element, m.yinYang, T.atlas.heures(m.heures), m.nbPoints + T.atlas.points].filter(Boolean).join(' · ');
  return `<div class="card" style="border-left:6px solid ${ELEMENTS[m.element] || 'var(--deep)'}">
    <div class="between"><h2 style="margin:0">${m.code} · ${esc(m.nom)} <span class="mut">(${m.abreviation})</span></h2><span class="mut">${infos}</span></div>
    <div class="list" style="margin-top:8px">${points.map(p => `<div class="item"><strong>${p.code} ${p.nom}</strong><div>${p.loc}</div>${p.precaution ? `<div class="mut attention">${p.precaution}</div>` : ''}</div>`).join('')}</div>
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
      <div>${horloge(etat.meridien)}</div>
      <div>
        <p>${T.atlas.intro}</p>
        <div class="legend gauche">${Object.entries(ELEMENTS).map(([e, c]) => `<span><i style="background:${c}"></i>${e}</span>`).join('')}</div>
        <input id="aq" style="margin-top:14px" placeholder="${T.atlas.rechercher}" value="${esc(etat.recherche)}" aria-label="${T.atlas.rechercher}">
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
