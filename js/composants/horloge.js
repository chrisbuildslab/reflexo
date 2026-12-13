// Horloge circadienne des 12 méridiens principaux, colorés par élément.

import { MERIDIENS, ELEMENTS } from '../donnees/meridiens.js';
import { T } from '../textes/index.js';

const C = 150, R_EXT = 140, R_INT = 62, R_TEXTE = 104, R_HEURES = 48;

// Position d'un point à un rayon et un angle (en degrés, 0 = midi en haut, sens horaire).
const pos = (r, a) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1));

export function horloge(selection) {
  const secteurs = MERIDIENS.filter(m => m.heures).map(m => {
    const a0 = m.heures[0] * 15, a1 = a0 + 30;   // 2 heures = 30°
    const [x1, y1] = pos(R_EXT, a0), [x2, y2] = pos(R_EXT, a1), [x3, y3] = pos(R_INT, a1), [x4, y4] = pos(R_INT, a0), [tx, ty] = pos(R_TEXTE, a0 + 15);
    const opacite = !selection || selection === m.code ? 1 : 0.35;
    return `<g data-m="${m.code}"><path d="M${x1} ${y1} A${R_EXT} ${R_EXT} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_INT} ${R_INT} 0 0 0 ${x4} ${y4}Z" fill="${ELEMENTS[m.element]}" opacity="${opacite}" stroke="var(--bg)" stroke-width="2"/>`
      + `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="14" font-weight="700" font-family="Outfit,sans-serif" pointer-events="none">${m.code}</text></g>`;
  }).join('');
  const heures = [0, 6, 12, 18].map(h => {
    const [x, y] = pos(R_HEURES, h * 15);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="var(--mut)">${h} h</text>`;
  }).join('');
  return `<svg class="horloge" viewBox="0 0 300 300" role="img" aria-label="${T.atlas.horloge}">${secteurs}${heures}</svg>`;
}
