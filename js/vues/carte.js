// Écran « Carte du pied » : deux modes séparés, zones réflexes ou points MTC.

import { T } from '../textes/index.js';
import { ELEMENTS, pointParCode } from '../donnees/meridiens.js';
import { POINTS_PIED } from '../donnees/points-pied.js';
import { store } from '../outils/stockage.js';
import { $, $$, app, rechercheVive } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { deuxPieds, plante, dessus, pointsSvg, toutesLesZones, nomZone, nomSysteme, zoneSous } from '../composants/pied.js';
import { activerLoupe, aideLoupe } from '../composants/loupe.js';
import { icone } from '../composants/icones.js';

// État de l'écran (gardé quand on change d'onglet).
const etat = { mode: 'z', zone: null, point: null, recherche: '' };   // zone / point : null = rien de sélectionné
const basculer = (actuel, nouveau) => (actuel === nouveau ? null : nouveau);

function modeZones() {
  const zones = toutesLesZones();
  const cur = zones.find(x => x.cle === etat.zone);
  const seances = cur ? store.db.seances.filter(s => (s.zones[cur.cle] || 0) > 0) : [];
  const nbClients = new Set(seances.map(s => s.clientId)).size;
  const q = etat.recherche.trim().toLowerCase();
  const trouvees = q ? zones.filter(x => x.zone.nom.toLowerCase().includes(q)) : [];
  const resultats = trouvees.length
    ? `<div style="margin:10px 0 0">${trouvees.map(x => `<button class="chip" data-k="${x.cle}">${esc(nomZone(x.cle))}</button>`).join('')}</div>`
    : q ? `<p class="mut">${T.carte.aucuneZone}</p>` : '';
  return `
    <div class="recherche">${icone('chercher')}<input id="cq" type="search" placeholder="${T.carte.chercher}" value="${esc(etat.recherche)}" aria-label="${T.carte.chercher}"></div>
    ${resultats}
    <div class="pieds-fond" style="margin-top:12px"><div id="cm">${deuxPieds(cur ? { [cur.cle]: 2 } : {}, { interactif: true, reperes: true })}</div>${aideLoupe()}</div>
    ${cur ? `<div class="tuile nuit" style="margin-top:12px;min-height:0">
      <span class="etiquette" style="color:var(--jaune)">${esc(nomSysteme(cur.zone))} · ${T.pied[cur.cote]}</span>
      <span class="tuile-titre" style="font-size:22px;margin:4px 0">${esc(cur.zone.nom)}</span>
      <span class="tuile-sous">${seances.length ? T.carte.noteeDans(seances.length, nbClients) : T.carte.pasNotee}</span>
    </div>` : `<p class="mut" style="text-align:center;margin-top:12px">${T.carte.choisirZone}</p>`}`;
}

function modePoints() {
  const p = etat.point && pointParCode(etat.point);
  const nbSeances = p ? store.db.seances.filter(s => s.points.includes(p.code)).length : 0;
  const surPlante = p && POINTS_PIED.find(x => x.code === p.code && x.vue === 'plante');
  const zone = surPlante && zoneSous('D', surPlante.x, surPlante.y);
  const pointsVue = vue => pointsSvg(POINTS_PIED.filter(x => x.vue === vue), 'D', etat.point);
  return `
    <div class="pieds-fond"><div class="feet">
      ${dessus('D', { pardessus: pointsVue('dessus') })}
      ${plante('D', {}, { sansZones: true, pardessus: pointsVue('plante'), legende: T.pied.plante })}
    </div></div>
    <p class="mut" style="text-align:center;margin:8px 0 0">${T.carte.bilateraux}</p>
    <div style="margin-top:12px">${POINTS_PIED.map(x => `<button class="chip ${x.code === etat.point ? 'on' : ''}" data-pp="${x.code}">${x.code}</button>`).join('')}</div>
    ${p ? `<div class="tuile" style="margin-top:6px;min-height:0;background:${ELEMENTS[p.meridien.element]};color:#fff">
      <span class="etiquette" style="opacity:.9">${T.carte.meridien}${esc(p.meridien.nom)} · ${p.meridien.element} · ${p.meridien.yinYang}</span>
      <span class="tuile-titre" style="font-size:22px;margin:4px 0">${p.code} ${p.nom}</span>
      <span>${p.loc}</span>
      ${zone ? `<span style="margin-top:6px">${T.carte.surZone}<strong>${esc(zone.nom.toLowerCase())}</strong>.</span>` : ''}
      ${p.precaution ? `<span style="margin-top:6px;font-weight:600">${p.precaution}</span>` : ''}
      <span class="tuile-sous" style="margin-top:6px">${nbSeances ? T.carte.utiliseDans(nbSeances) : T.carte.pasUtilise}</span>
    </div>` : `<p class="mut" style="text-align:center;margin-top:6px">${T.carte.choisirPoint}</p>`}
    <p class="sample" style="margin-top:12px">${T.carte.aVenir}</p>`;
}

export function afficherCarte() {
  const segments = Object.entries(T.carte.modes)
    .map(([k, nom]) => `<button class="${etat.mode === k ? 'on' : ''}" data-cm="${k}" aria-pressed="${etat.mode === k}">${nom}</button>`).join('');
  app().innerHTML = `
    <div class="pagehead"><h1>${T.carte.titre}</h1></div>
    <div class="segments" role="group">${segments}</div>
    ${etat.mode === 'z' ? modeZones() : modePoints()}
    <p class="sample" style="margin-top:12px">${T.commun.schematique}</p>`;

  $$('[data-cm]').forEach(b => b.onclick = () => { etat.mode = b.dataset.cm; afficherCarte(); });
  let ouverte = false;
  activerLoupe($('cm'), {
    dessiner: cote => plante(cote, etat.zone ? { [etat.zone]: 2 } : {}, { reperes: true }),
    surZone: k => { etat.zone = basculer(etat.zone, k); ouverte = true; if (!document.querySelector('.loupe')) afficherCarte(); },
    info: k => (etat.zone ? nomZone(k) : ''),
    surFermeture: () => { if (ouverte) afficherCarte(); },
  });
  $$('[data-k]').forEach(b => b.onclick = () => { etat.zone = b.dataset.k; etat.recherche = ''; afficherCarte(); });
  rechercheVive('cq', v => { etat.recherche = v; afficherCarte(); });
  $$('[data-p],[data-pp]').forEach(g => g.onclick = () => { etat.point = basculer(etat.point, g.dataset.p || g.dataset.pp); afficherCarte(); });
}
