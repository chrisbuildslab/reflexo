// Circadian clock of the 12 main meridians, coloured by element.

import { MERIDIANS, ELEMENTS } from '../data/meridians.js';
import { T } from '../i18n/index.js';

const C = 150, R_OUTER = 140, R_INNER = 62, R_TEXT = 104, R_HOURS = 48;

// Position of a point at a radius and an angle (degrees, 0 = noon at the top, clockwise).
const pos = (r, a) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1));

export function clock(selected) {
  const sectors = MERIDIANS.filter(m => m.hours).map(m => {
    const a0 = m.hours[0] * 15, a1 = a0 + 30;   // 2 hours = 30°
    const [x1, y1] = pos(R_OUTER, a0), [x2, y2] = pos(R_OUTER, a1), [x3, y3] = pos(R_INNER, a1), [x4, y4] = pos(R_INNER, a0), [tx, ty] = pos(R_TEXT, a0 + 15);
    const opacity = !selected || selected === m.code ? 1 : 0.35;
    return `<g data-m="${m.code}"><path d="M${x1} ${y1} A${R_OUTER} ${R_OUTER} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_INNER} ${R_INNER} 0 0 0 ${x4} ${y4}Z" fill="${ELEMENTS[m.element].color}" opacity="${opacity}" stroke="var(--bg)" stroke-width="2"/>`
      + `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="14" font-weight="700" font-family="Outfit,sans-serif" pointer-events="none">${m.code}</text></g>`;
  }).join('');
  const hours = [0, 6, 12, 18].map(h => {
    const [x, y] = pos(R_HOURS, h * 15);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="var(--muted)">${h} h</text>`;
  }).join('');
  return `<svg class="clock" viewBox="0 0 300 300" role="img" aria-label="${T.atlas.clock}">${sectors}${hours}</svg>`;
}
