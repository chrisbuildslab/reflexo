// Magnifier for small screens (phone): touching a foot opens it enlarged over the page.
// On large screens, zones are touched directly, without the magnifier.
//
// enableMagnifier(container, { draw, onZone, info, onClose })
//   container   element holding bothFeet(…) (each <figure> has data-side)
//   draw(side)  HTML of the enlarged foot (a sole())
//   onZone(key) called when a zone is touched (on the small or the large foot)
//   info(key)   text shown under the enlarged foot after a touch (optional)
//   onClose()   called when the magnifier closes, to re-render the screen (optional)

import { T } from '../i18n/index.js';
import { esc } from '../utils/text.js';

export const isSmallScreen = () => window.matchMedia('(max-width: 600px)').matches;

export function enableMagnifier(container, { draw, onZone, info, onClose }) {
  if (!container) return;
  container.addEventListener('click', e => {
    const key = e.target.dataset?.z;
    if (!isSmallScreen()) { if (key) onZone(key); return; }
    const figure = e.target.closest('[data-side]');
    if (figure) open(figure.dataset.side, { draw, onZone, info, onClose });
  });
}

function open(side, { draw, onZone, info, onClose }) {
  const overlay = document.createElement('div');
  overlay.className = 'magnifier';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `<div class="magnifier-box">
      <div class="between magnifier-head"><strong>${T.magnifier.enlarged(side)}</strong><button class="pri" data-close>${T.magnifier.close}</button></div>
      <div class="magnifier-foot int">${draw(side)}</div>
      <div class="magnifier-info" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const close = () => {
    overlay.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onEscape);
    if (onClose) onClose();
  };
  const onEscape = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onEscape);

  overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.closest('[data-close]')) { close(); return; }
    const key = e.target.dataset?.z;
    if (!key) return;
    onZone(key);
    const foot = overlay.querySelector('.magnifier-foot');
    const scroll = foot.scrollTop;
    foot.innerHTML = draw(side);
    foot.scrollTop = scroll;
    if (info) overlay.querySelector('.magnifier-info').textContent = info(key);
  });
  overlay.querySelector('[data-close]').focus();
}

export const magnifierHelp = () => `<p class="muted mobile-only" style="text-align:center;margin:6px 0 0">${esc(T.magnifier.help)}</p>`;
