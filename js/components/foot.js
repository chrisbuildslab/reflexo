// Foot drawings: sole with reflex zones, top with TCM points, legends.
// The data comes from js/data/; this file only draws.

import { CONFIG, SENSITIVITY, POINT } from '../config.js';
import { T } from '../i18n/index.js';
import { FOOT_ZONES, SYSTEMS, GUIDE_LINES } from '../data/foot-zones.js';
import { SOLE, TOES, ARCH, TOP_BODY, TOP_GUIDES, NAILS } from '../data/foot-outlines.js';
import { area, center, contains, shapeSvg } from '../utils/shapes.js';
import { esc } from '../utils/text.js';

const SIDES = ['L', 'R'];

/* ---------- Zones ---------- */

// Zones of one foot, largest first (small ones are drawn on top).
export const sortedZones = side =>
  FOOT_ZONES[side].slice().sort((a, b) => area(b.shapes[0]) - area(a.shapes[0]));

// Key of a zone in sessions: 'L:liver', 'R:solar-plexus'…
export const zoneKey = (side, id) => `${side}:${id}`;

export function zoneFromKey(key) {
  const [side, id] = key.split(':');
  const zone = (FOOT_ZONES[side] || []).find(z => z.id === id);
  return zone ? { side, zone } : null;
}

// "Foie (pied droit)"
export function zoneName(key) {
  const r = zoneFromKey(key);
  return r ? `${r.zone.name} (${T.foot[r.side]})` : key;
}

// All zones of both feet: [{ key, side, zone }]
export const allZones = () => SIDES.flatMap(side => FOOT_ZONES[side].map(zone => ({ key: zoneKey(side, zone.id), side, zone })));

// Zone found under a point (x, y) of the sole.
export const zoneAt = (side, x, y) => sortedZones(side).slice().reverse().find(z => z.shapes.some(s => contains(s, x, y)));

export const systemName = zone => SYSTEMS[zone.system]?.name || '';

/* ---------- Drawing ---------- */

// Feet are seen from below, as the practitioner faces the soles (user 2026-12-20): the right foot is drawn on the
// left with its big toe towards the middle, so it is the mirrored one; the left foot uses the data as it is.
// The top of the foot is seen from above (as on oneself): there it is the left foot that is mirrored.
const MIRRORED = 'R';
const flipped = (side, view = 'sole') => (view === 'top' ? side === 'L' : side === MIRRORED);
const mirror = (side, view) => (flipped(side, view) ? '<g transform="translate(200 0) scale(-1 1)">' : '<g>');
const footTitle = side => T.foot.title[side];

function zoneStyle(zone, level) {
  const color = SENSITIVITY.colors[level];
  const filled = CONFIG.mapStyle === 'filled';
  const systemColor = CONFIG.mapStyle === 'system' ? SYSTEMS[zone.system].color : filled ? 'var(--zone-fill)' : 'var(--zone)';
  if (zone.shapes[0].type === 'line') return `style="stroke:${level ? color : filled ? 'var(--zone-line)' : systemColor}"`;
  if (level) return filled ? `style="fill:${color}"` : `style="fill:${color};stroke:${SENSITIVITY.outline};stroke-width:2"`;
  if (CONFIG.mapStyle !== 'outline') return `style="fill:${systemColor}"`;
  return 'style="fill:transparent;stroke:var(--muted);stroke-width:.9;stroke-dasharray:3 3"';
}

function zoneLabels(side) {
  return sortedZones(side)
    .filter(z => area(z.shapes[0]) > CONFIG.zoneLabelMinArea)
    .map(z => {
      const [cx, cy] = center(z.shapes[0]);
      const flip = side === MIRRORED ? `transform="translate(${2 * cx} 0) scale(-1 1)"` : '';
      return `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" class="zone-label" ${flip}>${esc(z.name.split(' /')[0])}</text>`;
    }).join('');
}

/**
 * Sole of one foot.
 * levels:  { 'R:liver': 2, … } sensitivity to display
 * options: highlight (zone key), reminder ({ key: level }: dotted outline on these zones when not yet noted),
 *          noLabels, noZones, guides (guide lines), overlay (SVG added on top), caption (text under the drawing)
 */
export function sole(side, levels = {}, options = {}) {
  const zones = options.noZones ? '' : sortedZones(side).map(z => {
    const key = zoneKey(side, z.id);
    const reminder = options.reminder && options.reminder[key] && !(levels[key] > 0);
    const classes = [z.shapes[0].type === 'line' ? 'line' : '', options.highlight === key ? 'hl' : '', reminder ? 'reminder' : ''].join(' ').trim();
    const attrs = `data-z="${key}" class="${classes}" ${zoneStyle(z, levels[key] || 0)}`;
    // Lines (spine, ureter, nerve) get a wider invisible touch area.
    const target = s => (s.type === 'line' ? shapeSvg(s, `data-z="${key}" class="line-target"`) : '');
    return z.shapes.map(s => shapeSvg(s, attrs) + target(s)).join('');
  }).join('');
  const labels = CONFIG.mapStyle === 'outline' && !options.noLabels && !options.noZones ? zoneLabels(side) : '';
  const outline = `<path class="foot" d="${SOLE}"/>${TOES.map(t => `<path class="foot" d="${t}"/>`).join('')}${options.noZones ? '' : `<path class="arch" d="${ARCH}"/>`}`;
  const guides = options.guides ? GUIDE_LINES.map(l => `<line class="guide-line" x1="12" x2="192" y1="${l.y}" y2="${l.y}"><title>${l.name}</title></line>`).join('') : '';
  return `<figure data-side="${side}"><svg viewBox="0 0 200 470" role="img" aria-label="${footTitle(side)}, ${T.foot.soleView}">${mirror(side)}${outline}${zones}${guides}${labels}</g>${options.overlay || ''}</svg><figcaption>${options.caption || footTitle(side)}</figcaption></figure>`;
}

// Both soles side by side, seen from below: right foot on the left, left foot on the right. options: interactive, small, + options of sole().
export const bothFeet = (levels, options = {}) =>
  `<div class="feet ${options.interactive ? 'int' : ''} ${options.small ? 'sm' : ''}">${sole('R', levels, options)}${sole('L', levels, options)}</div>`;

// TCM points (list from js/data/foot-points.js), in screen coordinates.
// active: one code, or a list of codes (several ticked points).
export function pointsSvg(list, side, active) {
  return list.map(p => {
    const flip = flipped(side, p.view);
    const on = Array.isArray(active) ? active.includes(p.code) : p.code === active, x = flip ? 200 - p.x : p.x, y = p.y;
    // Label side: the one given in the data (swapped on a mirrored foot), else towards the middle of the drawing.
    let pos = p.label || (x > 150 ? 'left' : 'right');
    if (p.label && flip && (pos === 'left' || pos === 'right')) pos = pos === 'left' ? 'right' : 'left';
    const [tx, ty, anchor] = { right: [x + 13, y, 'start'], left: [x - 13, y, 'end'], above: [x, y - 14, 'middle'], below: [x, y + 16, 'middle'] }[pos];
    return `<g data-p="${p.code}"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>`
      + `<circle cx="${x}" cy="${y}" r="${on ? 9 : 6}" fill="${on ? POINT.activeColor : POINT.color}" stroke="var(--card)" stroke-width="2"/>`
      + `<text class="zone-label point-label ${on ? 'on' : ''}" x="${tx}" y="${ty}" text-anchor="${anchor}" dominant-baseline="middle">${p.code}</text></g>`;
  }).join('');
}

// Top of the foot, with ankle, nails and landmarks. options: overlay, caption.
export function topView(side, options = {}) {
  const nails = NAILS.map(([cx, cy, rx, ry]) => `<ellipse class="guide" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const guides = TOP_GUIDES.map(d => `<path class="guide dotted" d="${d}"/>`).join('');
  return `<figure><svg viewBox="0 0 200 470" role="img" aria-label="${T.foot.top}">${mirror(side, 'top')}<path class="foot" d="${TOP_BODY}"/>${TOES.map(t => `<path class="foot" d="${t}"/>`).join('')}${nails}${guides}</g>${options.overlay || ''}</svg><figcaption>${options.caption || T.foot.top}</figcaption></figure>`;
}

/* ---------- Legends ---------- */

export function sensitivityLegend(withSystems = true) {
  const levels = T.sensitivity.levels.slice(1)
    .map((n, i) => `<span><i style="background:${SENSITIVITY.colors[i + 1]}"></i>${n}</span>`).join('');
  const systems = withSystems && CONFIG.mapStyle === 'system'
    ? `<div class="legend" style="margin-top:6px">${Object.values(SYSTEMS).map(s => `<span><i style="background:${s.color};border:0"></i>${s.name}</span>`).join('')}</div>`
    : '';
  return `<div class="legend"><strong>${T.sensitivity.title}</strong>${levels}</div>${systems}`;
}
