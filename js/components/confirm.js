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

// Sheet with boxes to tick ("Quels soins ?"): resolves to the list of ticked ids, or null when closed.
// choices: [{ id, label, iconHtml }], picked: ids ticked at first. At least one must stay ticked.
export function askChoices({ title, text = '', choices, picked = [], ok, cancel }) {
  return new Promise(resolve => {
    let chosen = [...picked];
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `<div class="confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="choice-title">
        <h2 id="choice-title">${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}
        ${choices.map(c => `<button class="choice-button" data-choice="${esc(c.id)}" role="checkbox" aria-checked="${chosen.includes(c.id)}">
          <span class="check-box" aria-hidden="true"></span><span class="choice-icon">${c.iconHtml || ''}</span>${esc(c.label)}</button>`).join('')}
        <button class="pri large" data-ok>${esc(ok)}</button>
        <button class="large" data-cancel>${esc(cancel)}</button>
      </div>`;
    const okButton = overlay.querySelector('[data-ok]');
    const refresh = () => {
      overlay.querySelectorAll('[data-choice]').forEach(b => b.setAttribute('aria-checked', chosen.includes(b.dataset.choice)));
      okButton.disabled = !chosen.length;
    };
    const close = answer => { overlay.remove(); document.removeEventListener('keydown', onKey); resolve(answer); };
    const onKey = e => { if (e.key === 'Escape') close(null); };
    overlay.onclick = e => {
      if (e.target === overlay || e.target.closest('[data-cancel]')) return close(null);
      if (e.target.closest('[data-ok]')) return chosen.length && close(chosen);
      const b = e.target.closest('[data-choice]');
      if (!b) return;
      const id = b.dataset.choice;
      chosen = chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id];
      refresh();
    };
    refresh();
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    okButton.focus();
  });
}

// Unsaved-changes guard: a screen being edited sets it; any navigation away asks first.
// render() in app.js clears it before drawing the next screen.
let guard = null;
export const setLeaveGuard = (hasChanges, texts) => { guard = { hasChanges, texts }; };
export const clearLeaveGuard = () => { guard = null; };
export const leaveGuard = () => (guard && guard.hasChanges() ? guard.texts : null);
