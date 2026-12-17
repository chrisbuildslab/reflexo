// Dessins du pied : plante avec zones réflexes, dessus avec points MTC, légendes.
// Les données viennent de js/donnees/ ; ici on ne fait que dessiner.

import { CONFIG, SENSIBILITE, POINT } from '../config.js';
import { T } from '../textes/index.js';
import { ZONES_PIED, SYSTEMES } from '../donnees/zones-pied.js';
import { SEMELLE, ORTEILS, VOUTE, DESSUS_CORPS, REPERES_DESSUS, ONGLES } from '../donnees/contours-pied.js';
import { LIGNES_REPERES } from '../donnees/zones-pied.js';
import { surface, centre, contient, svgForme } from '../outils/formes.js';
import { esc } from '../outils/texte.js';

const COTES = ['G', 'D'];

/* ---------- Zones ---------- */

// Zones d'un pied, les plus grandes d'abord (les petites sont dessinées par-dessus).
export const zonesTriees = cote =>
  ZONES_PIED[cote].slice().sort((a, b) => surface(b.formes[0]) - surface(a.formes[0]));

// Clé d'une zone dans les séances : 'G:foie', 'D:plexus'…
export const cleZone = (cote, id) => `${cote}:${id}`;

export function zoneDeCle(cle) {
  const [cote, id] = cle.split(':');
  const zone = (ZONES_PIED[cote] || []).find(z => z.id === id);
  return zone ? { cote, zone } : null;
}

// « Foie (pied droit) »
export function nomZone(cle) {
  const r = zoneDeCle(cle);
  return r ? `${r.zone.nom} (${T.pied[r.cote]})` : cle;
}

// Toutes les zones des deux pieds : [{ cle, cote, zone }]
export const toutesLesZones = () => COTES.flatMap(cote => ZONES_PIED[cote].map(zone => ({ cle: cleZone(cote, zone.id), cote, zone })));

// Zone qui se trouve sous un point (x, y) de la plante.
export const zoneSous = (cote, x, y) => zonesTriees(cote).slice().reverse().find(z => z.formes.some(f => contient(f, x, y)));

export const nomSysteme = zone => SYSTEMES[zone.systeme]?.nom || '';

/* ---------- Dessin ---------- */

const miroir = cote => (cote === 'G' ? '<g transform="translate(200 0) scale(-1 1)">' : '<g>');
const nomPied = cote => T.pied.titre[cote];

function styleZone(zone, niveau) {
  const couleur = SENSIBILITE.couleurs[niveau];
  const couleurSysteme = CONFIG.styleCarte === 'C' ? SYSTEMES[zone.systeme].couleur : CONFIG.styleCarte === 'plein' ? 'var(--zone-plein)' : 'var(--zone)';
  if (zone.formes[0].type === 'trace') return `style="stroke:${niveau ? couleur : CONFIG.styleCarte === 'plein' ? 'var(--zone-trait)' : couleurSysteme}"`;
  if (niveau) return CONFIG.styleCarte === 'plein' ? `style="fill:${couleur}"` : `style="fill:${couleur};stroke:${SENSIBILITE.contour};stroke-width:2"`;
  if (CONFIG.styleCarte !== 'B') return `style="fill:${couleurSysteme}"`;
  return 'style="fill:transparent;stroke:var(--mut);stroke-width:.9;stroke-dasharray:3 3"';
}

function nomsDesZones(cote) {
  return zonesTriees(cote)
    .filter(z => surface(z.formes[0]) > CONFIG.surfaceNomZone)
    .map(z => {
      const [cx, cy] = centre(z.formes[0]);
      const retourne = cote === 'G' ? `transform="translate(${2 * cx} 0) scale(-1 1)"` : '';
      return `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" class="zl" ${retourne}>${esc(z.nom.split(' /')[0])}</text>`;
    }).join('');
}

/**
 * Plante d'un pied.
 * niveaux : { 'D:foie': 2, … } sensibilité à afficher
 * options : surbrillance (clé de zone), rappel ({ clé: niveau } : contour pointillé sur ces zones si non notées), sansNoms, sansZones, reperes (lignes repères), pardessus (SVG ajouté au-dessus), legende (texte sous le dessin)
 */
export function plante(cote, niveaux = {}, options = {}) {
  const zones = options.sansZones ? '' : zonesTriees(cote).map(z => {
    const cle = cleZone(cote, z.id);
    const rappel = options.rappel && options.rappel[cle] && !(niveaux[cle] > 0);
    const classes = [z.formes[0].type === 'trace' ? 'trait' : '', options.surbrillance === cle ? 'hl' : '', rappel ? 'rappel' : ''].join(' ').trim();
    const attrs = `data-z="${cle}" class="${classes}" ${styleZone(z, niveaux[cle] || 0)}`;
    // Les lignes (colonne, uretère, nerf) reçoivent une zone de toucher invisible plus large.
    const cible = f => (f.type === 'trace' ? svgForme(f, `data-z="${cle}" class="trait-cible"`) : '');
    return z.formes.map(f => svgForme(f, attrs) + cible(f)).join('');
  }).join('');
  const noms = CONFIG.styleCarte === 'B' && !options.sansNoms && !options.sansZones ? nomsDesZones(cote) : '';
  const contour = `<path class="foot" d="${SEMELLE}"/>${ORTEILS.map(o => `<path class="foot" d="${o}"/>`).join('')}${options.sansZones ? '' : `<path class="voute" d="${VOUTE}"/>`}`;
  const reperes = options.reperes ? LIGNES_REPERES.map(l => `<line class="repere-ligne" x1="12" x2="192" y1="${l.y}" y2="${l.y}"><title>${l.nom}</title></line>`).join('') : '';
  return `<figure data-cote="${cote}"><svg viewBox="0 0 200 470" role="img" aria-label="${nomPied(cote)}, ${T.pied.vuePlantaire}">${miroir(cote)}${contour}${zones}${reperes}${noms}</g>${options.pardessus || ''}</svg><figcaption>${options.legende || nomPied(cote)}</figcaption></figure>`;
}

// Les deux plantes côte à côte. options : interactif, petit, + options de plante().
export const deuxPieds = (niveaux, options = {}) =>
  `<div class="feet ${options.interactif ? 'int' : ''} ${options.petit ? 'sm' : ''}">${plante('G', niveaux, options)}${plante('D', niveaux, options)}</div>`;

// Points MTC (liste de js/donnees/points-pied.js), en coordonnées d'écran.
// actif : un code, ou une liste de codes (plusieurs points cochés).
export function pointsSvg(liste, cote, actif) {
  return liste.map(p => {
    const on = Array.isArray(actif) ? actif.includes(p.code) : p.code === actif, x = cote === 'G' ? 200 - p.x : p.x, y = p.y;
    let pos = p.etiquette || (x > 150 ? 'gauche' : 'droite');
    if (cote === 'G' && (pos === 'gauche' || pos === 'droite')) pos = pos === 'gauche' ? 'droite' : 'gauche';
    const [tx, ty, ancre] = { droite: [x + 13, y, 'start'], gauche: [x - 13, y, 'end'], dessus: [x, y - 14, 'middle'], dessous: [x, y + 16, 'middle'] }[pos];
    return `<g data-p="${p.code}"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>`
      + `<circle cx="${x}" cy="${y}" r="${on ? 9 : 6}" fill="${on ? POINT.couleurActif : POINT.couleur}" stroke="var(--card)" stroke-width="2"/>`
      + `<text class="zl point-nom ${on ? 'on' : ''}" x="${tx}" y="${ty}" text-anchor="${ancre}" dominant-baseline="middle">${p.code}</text></g>`;
  }).join('');
}

// Dessus du pied, avec cheville, ongles et repères. options : pardessus, legende.
export function dessus(cote, options = {}) {
  const ongles = ONGLES.map(([cx, cy, rx, ry]) => `<ellipse class="repere" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const reperes = REPERES_DESSUS.map(d => `<path class="repere pointille" d="${d}"/>`).join('');
  return `<figure><svg viewBox="0 0 200 470" role="img" aria-label="${T.pied.dessus}">${miroir(cote)}<path class="foot" d="${DESSUS_CORPS}"/>${ORTEILS.map(o => `<path class="foot" d="${o}"/>`).join('')}${ongles}${reperes}</g>${options.pardessus || ''}</svg><figcaption>${options.legende || T.pied.dessus}</figcaption></figure>`;
}

/* ---------- Légendes ---------- */

export function legendeSensibilite(avecSystemes = true) {
  const niveaux = T.sensibilite.niveaux.slice(1)
    .map((n, i) => `<span><i style="background:${SENSIBILITE.couleurs[i + 1]}"></i>${n}</span>`).join('');
  const systemes = avecSystemes && CONFIG.styleCarte === 'C'
    ? `<div class="legend" style="margin-top:6px">${Object.values(SYSTEMES).map(s => `<span><i style="background:${s.couleur};border:0"></i>${s.nom}</span>`).join('')}</div>`
    : '';
  return `<div class="legend"><strong>${T.sensibilite.titre}</strong>${niveaux}</div>${systemes}`;
}
