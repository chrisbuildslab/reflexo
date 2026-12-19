// Confirmation sheet ("Abandonner cette séance ?"): resolves to true when the person confirms.
// Also the guard against leaving a screen with unsaved changes (used by app.js on every navigation).

import { esc } from '../utils/text.js';

export function askConfirm({ title, text = '', ok, cancel, danger = true }) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `<div class="confirm-sheet" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}
        <button class="large ${danger ? 'danger' : 'pri'}" data-answer="yes">${esc(ok)}</button>
        <button class="large" data-answer="no">${esc(cancel)}</button>
      </div>`;
    const close = answer => { overlay.remove(); document.removeEventListener('keydown', onKey); resolve(answer); };
    const onKey = e => { if (e.key === 'Escape') close(false); };
    overlay.onclick = e => {
      if (e.target === overlay) return close(false);   // tap outside = keep editing
      const b = e.target.closest('[data-answer]');
      if (b) close(b.dataset.answer === 'yes');
    };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-answer="no"]').focus();
  });
}

// Choice sheet ("Quel soin ?"): resolves to the chosen id, or null when closed.
// choices: [{ id, label, iconHtml }]
export function askChoice({ title, text = '', choices, cancel }) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `<div class="confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="choice-title">
        <h2 id="choice-title">${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}
        ${choices.map((c, i) => `<button class="choice-button" data-choice="${esc(c.id)}"><span class="avatar choice-icon${i % 2 ? ' alt' : ''}">${c.iconHtml || ''}</span>${esc(c.label)}</button>`).join('')}
        <button class="large" data-choice="">${esc(cancel)}</button>
      </div>`;
    const close = answer => { overlay.remove(); document.removeEventListener('keydown', onKey); resolve(answer); };
    const onKey = e => { if (e.key === 'Escape') close(null); };
    overlay.onclick = e => {
      if (e.target === overlay) return close(null);
      const b = e.target.closest('[data-choice]');
      if (b) close(b.dataset.choice || null);
    };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-choice]').focus();
  });
}

// Unsaved-changes guard: a screen being edited sets it; any navigation away asks first.
// render() in app.js clears it before drawing the next screen.
let guard = null;
export const setLeaveGuard = (hasChanges, texts) => { guard = { hasChanges, texts }; };
export const clearLeaveGuard = () => { guard = null; };
export const leaveGuard = () => (guard && guard.hasChanges() ? guard.texts : null);
