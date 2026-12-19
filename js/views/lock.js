// Lock screen: password creation (first launch), or unlock with Face ID (if switched on) or the password.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { storageState, createPassword, unlock, eraseAll } from '../utils/storage.js';
import { encryptionAvailable } from '../utils/crypto.js';
import { biometricEnabled, biometricKind, passwordFromBiometric, disableBiometric, lockMinutes } from '../utils/biometric.js';
import { $, app, confirmButton } from '../utils/dom.js';
import { icon } from '../components/icons.js';

const L = T.lock;

// onSuccess: called once the data is decrypted.
// Face ID starts by itself only when the app is opened or comes back to the screen,
// not when it locks while in use ("Verrouiller maintenant", inactivity).
let firstShow = true, backAt = 0;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') backAt = Date.now(); });

export function showLock(onSuccess) {
  const justOpened = (firstShow && performance.now() < 5000) || Date.now() - backAt < 1500;   // page just loaded, or back from the background
  firstShow = false;
  document.body.classList.add('locked');
  if (!encryptionAvailable()) {
    app().innerHTML = `<div class="lock"><div class="lock-box"><p>${L.unavailable}</p></div></div>`;
    return;
  }
  const isNew = storageState() === 'new';
  const withFaceId = !isNew && biometricEnabled();
  const minutes = lockMinutes(CONFIG.lockMinutes);
  app().innerHTML = `
    <div class="lock"><form class="lock-box" id="lock-form" novalidate>
      <span class="lock-icon">${icon('lock')}</span>
      <h1>${isNew ? L.createTitle : L.title}</h1>
      <p class="lock-sub">${isNew ? L.createHelp : L.encrypted}</p>
      ${withFaceId ? `<button class="pri large" id="face-id" type="button">${icon(biometricKind() === 'faceId' ? 'faceId' : 'fingerprint')} ${L.unlockWith(T.biometric[biometricKind()])}</button><p class="lock-sub" style="margin:14px 0 6px">${L.orPassword}</p>` : ''}
      <label for="password" class="sr-only">${L.password}</label>
      <input id="password" type="password" autocomplete="${isNew ? 'new-password' : 'current-password'}" placeholder="${L.password}" required>
      ${isNew ? `<label for="password-confirm" class="sr-only">${L.confirm}</label><input id="password-confirm" type="password" autocomplete="new-password" placeholder="${L.confirm}" required>` : ''}
      <p id="lock-error" class="lock-error" role="alert"></p>
      <button class="${withFaceId ? '' : 'pri '}large" id="lock-submit" type="submit">${isNew ? L.create : L.unlock}</button>
      <p class="lock-sub">${isNew ? L.warning : minutes ? L.auto(minutes) : ''}</p>
      ${isNew ? '' : `<details class="lock-forgot"><summary>${L.forgot}</summary><p>${L.forgotHelp}</p><button type="button" id="erase-all">${L.eraseAll}</button></details>`}
    </form></div>`;

  const field = $('password'), error = $('lock-error'), button = $('lock-submit');
  if (!withFaceId) field.focus();   // with Face ID, no keyboard popping up
  const show = t => { error.textContent = t; };
  field.addEventListener('input', () => show(''));
  const opened = () => { document.body.classList.remove('locked'); onSuccess(); };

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
      opened();
    } catch (err) {
      button.disabled = false; button.textContent = isNew ? L.create : L.unlock;
      show(L.wrong);
      field.select();
    }
  };

  if (withFaceId) {
    const faceButton = $('face-id');
    let busy = false;
    faceButton.onclick = async () => {
      if (busy) return;
      show('');
      let password;
      busy = true;
      try { password = await passwordFromBiometric(); }
      catch (err) { busy = false; show(err.name === 'NotAllowedError' ? '' : L.faceIdFailed); return; }   // cancelled: nothing to say
      busy = false;
      faceButton.disabled = true; faceButton.textContent = L.opening;
      try { await unlock(password); opened(); }
      catch (err) {
        // The password was changed since Face ID was switched on: it must be typed, then Face ID switched on again.
        disableBiometric();
        showLock(onSuccess);
        $('lock-error').textContent = L.faceIdStale;
      }
    };
    // Start Face ID straight away (and again each time the app comes back), so one look is enough.
    // If the browser wants a tap first, it refuses quietly and the button stays there.
    const autoStart = () => {
      if (!faceButton.isConnected) { document.removeEventListener('visibilitychange', onVisibility); return; }
      if (document.visibilityState !== 'visible' || faceButton.disabled || busy) return;
      faceButton.click();
    };
    // Only after a real trip to the background (the Face ID sheet itself must not start it again).
    let wasHidden = false;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') { wasHidden = true; return; }
      if (wasHidden) { wasHidden = false; autoStart(); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    if (justOpened) setTimeout(autoStart, 300);
  }
  confirmButton('erase-all', L.confirmErase, () => { eraseAll(); disableBiometric(); showLock(onSuccess); });
}
