// Body silhouette (front and back) for massage sessions: zones worked, and where tension was felt.
// levels: { 'B:upper-back': 1 (worked) | 2 (tension) }.

import { BODY_VIEWS, pairKey } from '../data/body-zones.js';
import { esc } from '../utils/text.js';

const MIRROR = 'transform="translate(120 0) scale(-1 1)"';

function zonesSvg(view, levels) {
  return BODY_VIEWS[view].map(z => {
    const keys = z.pair ? [[pairKey(view, z.id, false), ''], [pairKey(view, z.id, true), MIRROR]] : [[`${view}:${z.id}`, '']];
    return keys.map(([key, transform]) =>
      `<path d="${z.path}" ${transform} data-b="${esc(key)}" class="bz${levels[key] ? ' l' + levels[key] : ''}"/>`).join('');
  }).join('');
}

export function bodyViews(levels = {}, options = {}) {
  const fig = (view, caption) => `<figure><svg viewBox="0 0 120 260" role="img" aria-label="${caption}">${zonesSvg(view, levels)}</svg><figcaption>${caption}</figcaption></figure>`;
  return `<div class="bodies ${options.interactive ? 'int' : ''} ${options.heat ? 'heat' : ''}">${fig('F', options.front || 'Face')}${fig('B', options.back || 'Dos')}</div>`;
}
