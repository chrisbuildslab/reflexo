// Names under the mouse (computer): hovering a foot zone, a TCM point or a body zone shows its name
// at once next to the pointer. Touch screens are left alone (they have no hover).

import { zoneName } from './foot.js';
import { pointByCode } from '../data/meridians.js';
import { bodyZoneName } from '../data/body-zones.js';
import { elementsOfZone } from '../data/emotions.js';
import { ELEMENTS } from '../data/meridians.js';

function labelFor(el) {
  if (el.dataset.z) {
    let text = zoneName(el.dataset.z);
    // On the emotional reflexology page, also the element the zone belongs to.
    if (location.hash === '#emotional') {
      const els = elementsOfZone(el.dataset.z.split(':')[1]);
      if (els.length) text += ' · ' + els.map(x => ELEMENTS[x.id].name).join(', ');
    }
    return text;
  }
  if (el.dataset.p) { const p = pointByCode(el.dataset.p); return p ? `${p.code} ${p.name}` : el.dataset.p; }
  if (el.dataset.b) return bodyZoneName(el.dataset.b);
  return '';
}

export function enableTooltips() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const tip = document.createElement('div');
  tip.className = 'hover-tip';
  tip.setAttribute('aria-hidden', 'true');   // the same names are given to screen readers elsewhere
  document.body.appendChild(tip);
  let current = null;
  document.addEventListener('mousemove', e => {
    const el = e.target.closest?.('[data-z], [data-p], [data-b]');
    if (!el) { if (current) { tip.classList.remove('on'); current = null; } return; }
    if (el !== current) { current = el; tip.textContent = labelFor(el); }
    if (!tip.textContent) { tip.classList.remove('on'); return; }
    // Next to the pointer, kept inside the window.
    const x = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
    const y = e.clientY + 18 + tip.offsetHeight > window.innerHeight ? e.clientY - tip.offsetHeight - 10 : e.clientY + 18;
    tip.style.transform = `translate(${x}px, ${y}px)`;
    tip.classList.add('on');
  }, { passive: true });
  document.addEventListener('mouseleave', () => tip.classList.remove('on'));
}
