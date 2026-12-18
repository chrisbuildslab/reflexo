// Lock screen: password creation (first launch) or unlock.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { storageState, createPassword, unlock, eraseAll } from '../utils/storage.js';
import { encryptionAvailable } from '../utils/crypto.js';
import { $, app, confirmButton } from '../utils/dom.js';
import { icon } from '../components/icons.js';

const L = T.lock;

// onSuccess: called once the data is decrypted.
export function showLock(onSuccess) {
  document.body.classList.add('locked');
  if (!encryptionAvailable()) {
    app().innerHTML = `<div class="lock"><div class="lock-box"><p>${L.unavailable}</p></div></div>`;
    return;
  }
  const isNew = storageState() === 'new';
  app().innerHTML = `
    <div class="lock"><form class="lock-box" id="lock-form" novalidate>
      <span class="lock-icon">${icon('lock')}</span>
      <h1>${isNew ? L.createTitle : L.title}</h1>
      <p class="lock-sub">${isNew ? L.createHelp : L.encrypted}</p>
      <label for="password" class="sr-only">${L.password}</label>
      <input id="password" type="password" autocomplete="${isNew ? 'new-password' : 'current-password'}" placeholder="${L.password}" required>
      ${isNew ? `<label for="password-confirm" class="sr-only">${L.confirm}</label><input id="password-confirm" type="password" autocomplete="new-password" placeholder="${L.confirm}" required>` : ''}
      <p id="lock-error" class="lock-error" role="alert"></p>
      <button class="pri large" id="lock-submit" type="submit">${isNew ? L.create : L.unlock}</button>
      <p class="lock-sub">${isNew ? L.warning : L.auto(CONFIG.lockMinutes)}</p>
      ${isNew ? '' : `<details class="lock-forgot"><summary>${L.forgot}</summary><p>${L.forgotHelp}</p><button type="button" id="erase-all">${L.eraseAll}</button></details>`}
    </form></div>`;

  const field = $('password'), error = $('lock-error'), button = $('lock-submit');
  field.focus();
  const show = t => { error.textContent = t; };
  field.addEventListener('input', () => show(''));

  $('lock-form').onsubmit = async e => {
    e.preventDefault();
    const password = field.value;
    if (isNew) {
      if (password.length < CONFIG.minPasswordLength) return show(L.tooShort(CONFIG.minPasswordLength));
      if (password !== $('password-confirm').value) return show(L.mismatch);
    }
    button.disabled = true; button.textContent = L.opening;
    try {
      if (isNew) await createPassword(password); else await unlock(password);
      document.body.classList.remove('locked');
      onSuccess();
    } catch (err) {
      button.disabled = false; button.textContent = isNew ? L.create : L.unlock;
      show(L.wrong);
      field.select();
    }
  };
  confirmButton('erase-all', L.confirmErase, () => { eraseAll(); showLock(onSuccess); });
}
