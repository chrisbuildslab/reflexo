// Écran « Carte du pied » : deux modes séparés, zones réflexes ou points MTC.

import { T } from '../textes/index.js';
import { ELEMENTS, pointParCode } from '../donnees/meridiens.js';
import { POINTS_PIED } from '../donnees/points-pied.js';
import { store } from '../outils/stockage.js';
import { $, $$, app, rechercheVive } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { deuxPieds, plante, dessus, pointsSvg, toutesLesZones, nomZone, nomSysteme, zoneSous } from '../composants/pied.js';
import { activerLoupe, aideLoupe } from '../composants/loupe.js';

// État de l'écran (gardé quand on change d'onglet).
const etat = { mode: 'z', zone: 'D:foie', point: 'LR3', recherche: '' };

function modeZones() {
  const zones = toutesLesZones();
  const cur = zones.find(x => x.cle === etat.zone) || zones[0];
  const seances = store.db.seances.filter(s => (s.zones[cur.cle] || 0) > 0);
  const nbClients = new Set(seances.map(s => s.clientId)).size;
  const q = etat.recherche.trim().toLowerCase();
  const trouvees = q ? zones.filter(x => x.zone.nom.toLowerCase().includes(q)) : [];
  const resultats = trouvees.length
    ? `<div style="margin-bottom:10px">${trouvees.map(x => `<button class="chip" data-k="${x.cle}">${esc(nomZone(x.cle))}</button>`).join('')}</div>`
    : q ? `<p class="mut">${T.carte.aucuneZone}</p>` : '';
  return `
    <input id="cq" placeholder="${T.carte.chercher}" value="${esc(etat.recherche)}" aria-label="${T.carte.chercher}" style="margin-bottom:10px">
    ${resultats}
    <div id="cm">${deuxPieds({ [cur.cle]: 2 }, { interactif: true })}</div>${aideLoupe()}
    <div class="card" style="margin:14px 0 0">
      <h2 style="margin-bottom:4px">${esc(cur.zone.nom)} · ${T.pied[cur.cote]}</h2>
      <p class="mut" style="margin:0">${T.carte.systeme}${nomSysteme(cur.zone).toLowerCase()}</p>
      <p style="margin:8px 0 0">${seances.length ? T.carte.noteeDans(seances.length, nbClients) : T.carte.pasNotee}</p>
    </div>`;
}

function modePoints() {
  const p = pointParCode(etat.point);
  const nbSeances = store.db.seances.filter(s => s.points.includes(p.code)).length;
  const surPlante = POINTS_PIED.find(x => x.code === p.code && x.vue === 'plante');
  const zone = surPlante && zoneSous('D', surPlante.x, surPlante.y);
  const pointsVue = vue => pointsSvg(POINTS_PIED.filter(x => x.vue === vue), 'D', etat.point);
  return `
    <div class="feet">
      ${dessus('D', { pardessus: pointsVue('dessus') })}
      ${plante('D', {}, { sansZones: true, pardessus: pointsVue('plante'), legende: T.pied.plante })}
    </div>
    <p class="mut" style="text-align:center;margin:8px 0 0">${T.carte.bilateraux}</p>
    <div style="margin-top:12px">${POINTS_PIED.map(x => `<button class="chip ${x.code === etat.point ? 'on' : ''}" data-pp="${x.code}">${x.code}</button>`).join('')}</div>
    <div class="card" style="margin:8px 0 0;border-left:6px solid ${ELEMENTS[p.meridien.element]}">
      <h2 style="margin-bottom:4px">${p.code} ${p.nom}</h2>
      <p class="mut" style="margin:0">${T.carte.meridien}${esc(p.meridien.nom)} · ${p.meridien.element} · ${p.meridien.yinYang}</p>
      <p style="margin:8px 0 0">${p.loc}</p>
      ${zone ? `<p style="margin:6px 0 0">${T.carte.surZone}<strong>${esc(zone.nom.toLowerCase())}</strong>.</p>` : ''}
      ${p.precaution ? `<p class="attention" style="margin:6px 0 0">${p.precaution}</p>` : ''}
      <p class="mut" style="margin:8px 0 0">${nbSeances ? T.carte.utiliseDans(nbSeances) : T.carte.pasUtilise}</p>
    </div>
    <p class="sample" style="margin-top:12px">${T.carte.aVenir}</p>`;
}

export function afficherCarte() {
  const onglets = Object.entries(T.carte.modes)
    .map(([k, nom]) => `<button class="chip grand ${etat.mode === k ? 'on' : ''}" data-cm="${k}" aria-pressed="${etat.mode === k}">${nom}</button>`).join('');
  app().innerHTML = `
    <div class="pagehead"><h1>${T.carte.titre}</h1></div>
    <div class="row" style="margin-bottom:14px">${onglets}</div>
    <div class="card">${etat.mode === 'z' ? modeZones() : modePoints()}</div>
    <p class="sample">${T.commun.schematique}</p>`;

  $$('[data-cm]').forEach(b => b.onclick = () => { etat.mode = b.dataset.cm; afficherCarte(); });
  let ouverte = false;
  activerLoupe($('cm'), {
    dessiner: cote => plante(cote, { [etat.zone]: 2 }),
    surZone: k => { etat.zone = k; ouverte = true; if (!document.querySelector('.loupe')) afficherCarte(); },
    info: k => nomZone(k),
    surFermeture: () => { if (ouverte) afficherCarte(); },
  });
  $$('[data-k]').forEach(b => b.onclick = () => { etat.zone = b.dataset.k; etat.recherche = ''; afficherCarte(); });
  rechercheVive('cq', v => { etat.recherche = v; afficherCarte(); });
  $$('[data-p],[data-pp]').forEach(g => g.onclick = () => { etat.point = g.dataset.p || g.dataset.pp; afficherCarte(); });
}
