// "Settings" tab: appearance, backup and synchronisation, quick unlock (Face ID /
// Touch ID) and lock delay, password, demo data.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store, save, localPacket, changePassword, resetToDemo } from '../utils/storage.js';
import { esc } from '../utils/text.js';
import { decryptWithPassword } from '../utils/crypto.js';
import { biometricSupported, biometricEnabled, biometricKind, enableBiometric, disableBiometric, lockMinutes, setLockMinutes, LOCK_CHOICES } from '../utils/biometric.js';
import { status, syncNow, isLinked } from '../utils/backup.js';
import { THEMES, getTheme, setTheme, PALETTES, getPalette, setPalette } from '../utils/theme.js';
import { $, $$, app, confirmButton } from '../utils/dom.js';
import { icon } from '../components/icons.js';

const S = T.settings, L = T.lock;

// Locking is provided by app.js (to go back to the lock screen).
let lockApp = () => {};
export const setLockHandler = f => { lockApp = f; };

// Grey line under "Backup and synchronisation".
function backupSummary() {
  const s = status();
  if (s.cloudError === 'otherPassword') return S.backupOtherPassword;
  if (isLinked()) return s.cloud ? T.backup.synced(T.backup.ago(Date.now() - s.cloud)) : S.backupLinked;
  return s.file ? T.backup.last(T.backup.ago(Date.now() - s.file)) : S.backupNone;
}

// "Déverrouillage" card: quick unlock (filled in once we know whether the device can do it) and lock delay.
function unlockCard() {
  const name = T.biometric[biometricKind()], minutes = lockMinutes(CONFIG.lockMinutes);
  return `<div class="card">
      <h3 style="margin-bottom:4px">${S.quickUnlock(name)}</h3>
      <div id="quick-unlock"><p class="muted" style="margin:0">…</p></div>
      <h3 style="margin:18px 0 8px">${S.lockAfter}</h3>
      <div class="segments" role="group" aria-label="${S.lockAfter}" style="background:var(--surf);margin-bottom:6px">${LOCK_CHOICES.map(m => `<button class="${m === minutes ? 'on' : ''}" data-lock="${m}" aria-pressed="${m === minutes}">${S.lockChoices[m]}</button>`).join('')}</div>
      <p class="muted" style="margin:0">${S.lockHelp}</p>
    </div>`;
}

async function fillQuickUnlock() {
  const box = $('quick-unlock');
  if (!box) return;
  const name = T.biometric[biometricKind()];
  if (biometricEnabled()) {
    box.innerHTML = `<p class="muted" style="margin:0 0 10px">${S.quickOn}</p><button id="quick-off" style="background:var(--surf)">${S.disable}</button>`;
    $('quick-off').onclick = () => { disableBiometric(); fillQuickUnlock(); };
    return;
  }
  if (!(await biometricSupported())) { box.innerHTML = `<p class="muted" style="margin:0">${S.quickUnsupported}</p>`; return; }
  box.innerHTML = `<p class="muted" style="margin:0 0 10px">${S.quickOff}</p>
    <button class="pri" id="quick-on">${icon(biometricKind() === 'faceId' ? 'faceId' : 'fingerprint')} ${S.enable}</button>
    <div id="quick-form" hidden style="margin-top:10px">
      <label for="quick-password">${S.passwordToEnable}</label>
      <input id="quick-password" type="password" autocomplete="current-password">
      <button class="pri" id="quick-continue" style="margin-top:10px">${S.continue}</button>
    </div>
    <p class="muted" id="quick-msg" role="status" style="margin-bottom:0"></p>`;
  $('quick-on').onclick = () => { $('quick-form').hidden = false; $('quick-password').focus(); };
  $('quick-continue').onclick = async () => {
    const password = $('quick-password').value, msg = t => { $('quick-msg').textContent = t; };
    try { await decryptWithPassword(localPacket(), password); } catch (e) { msg(L.wrong); return; }
    try { await enableBiometric(password); }
    catch (e) { msg(e.name === 'NotAllowedError' ? '' : e.message === 'noPrf' ? S.quickNoPrf : S.quickFailed); return; }
    await fillQuickUnlock();
    $('quick-unlock').insertAdjacentHTML('afterbegin', `<p style="margin:0 0 6px;font-weight:600">${S.quickEnabled(name)}</p>`);
  };
}

// Practitioner's details, printed on the client reports (kept on this device, encrypted with the data).
const ME_FIELDS = [['name', 'text'], ['title', 'text'], ['phone', 'tel'], ['email', 'email']];

export function showSettings() {
  const theme = getTheme(), palette = getPalette();
  const me = store.db.settings.practitioner || {};
  app().innerHTML = `
    <div class="pagehead"><h1>${S.title}</h1></div>

    <h2>${S.appearance}</h2>
    <div class="segments" role="group" aria-label="${S.appearance}">${THEMES.map(t => `<button class="${t === theme ? 'on' : ''}" data-theme-choice="${t}" aria-pressed="${t === theme}">${S.themes[t]}</button>`).join('')}</div>
    <p class="muted" style="margin:-6px 0 0">${S.themeHelp}</p>
    <div class="palettes" role="group" aria-label="${S.colours}">${PALETTES.map(p => `<button type="button" class="palette${p === palette ? ' on' : ''}" data-palette-choice="${p}" aria-pressed="${p === palette}"><span class="swatch" data-palette="${p}"><i></i><i></i></span>${S.palettes[p]}</button>`).join('')}</div>

    <h2 class="section">${S.me}</h2>
    <p class="muted" style="margin:-4px 0 10px">${S.meHelp}</p>
    <div class="card"><div class="grid">${ME_FIELDS.map(([k, type]) => `<div><label for="me-${k}">${S.meFields[k]}</label><input id="me-${k}" data-me="${k}" type="${type}" value="${esc(me[k] || '')}"></div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button id="save-me">${S.meSave}</button><span id="me-msg" class="muted"></span></div></div>

    <h2 class="section">${S.data}</h2>
    <a class="item" href="#backup">
      <span class="avatar" style="background:var(--mint);color:var(--night)">${icon('cloud', 'ico small')}</span>
      <span class="item-body"><span class="item-title">${S.backup}</span><br><span class="item-sub">${backupSummary()}</span></span>${icon('chevron')}</a>

    <h2 class="section">${S.tools}</h2>
    <a class="item" href="#quiz">
      <span class="avatar" style="background:var(--yellow);color:var(--night)">${icon('quiz', 'ico small')}</span>
      <span class="item-body"><span class="item-title">${T.quiz.title}</span><br><span class="item-sub">${S.quizSub}</span></span>${icon('chevron')}</a>

    <h2 class="section">${S.unlock}</h2>
    ${unlockCard()}

    <h2 class="section">${S.security}</h2>
    <div class="card">
      <h3 style="margin-bottom:8px">${S.changePassword}</h3>
      <div class="grid">
        <div><label for="pw-current">${S.current}</label><input id="pw-current" type="password" autocomplete="current-password"></div>
        <div><label for="pw-new">${S.newPassword}</label><input id="pw-new" type="password" autocomplete="new-password"></div>
        <div><label for="pw-confirm">${L.confirm}</label><input id="pw-confirm" type="password" autocomplete="new-password"></div>
      </div>
      <div class="row" style="margin-top:12px"><button class="pri" id="change-password">${S.changePassword}</button><span class="muted" id="password-msg" role="status"></span></div>
      <button class="large" id="lock-now" style="margin-top:16px;background:var(--surf)">${icon('lock')} ${S.lockNow}</button>
    </div>

    <h2 class="section">${S.demo}</h2>
    ${isLinked() ? `<p class="muted" style="margin-top:0">${S.resetHelpLinked}</p>` : ''}
    <button id="reset-demo">${S.resetToDemo}</button>`;

  const msg = t => { $('password-msg').textContent = t; };

  $('save-me').onclick = () => {
    store.db.settings.practitioner = Object.fromEntries([...$$('[data-me]')].map(i => [i.dataset.me, i.value.trim()]));
    save();
    $('me-msg').textContent = S.meSaved;
  };
  $$('[data-palette-choice]').forEach(b => b.onclick = () => { setPalette(b.dataset.paletteChoice); showSettings(); });
  $$('[data-theme-choice]').forEach(b => b.onclick = () => { setTheme(b.dataset.themeChoice); showSettings(); });
  $$('[data-lock]').forEach(b => b.onclick = () => { setLockMinutes(Number(b.dataset.lock)); showSettings(); });
  void fillQuickUnlock();

  $('change-password').onclick = async () => {
    const [current, next, confirm] = ['pw-current', 'pw-new', 'pw-confirm'].map(i => $(i).value);
    if (next.length < CONFIG.minPasswordLength) return msg(L.tooShort(CONFIG.minPasswordLength));
    if (next !== confirm) return msg(L.mismatch);
    try {
      await changePassword(current, next);
      ['pw-current', 'pw-new', 'pw-confirm'].forEach(i => { $(i).value = ''; });
      // Face ID kept the old password: it must be switched on again with the new one.
      const hadQuick = biometricEnabled();
      if (hadQuick) { disableBiometric(); await fillQuickUnlock(); }
      msg(hadQuick ? S.passwordChangedQuick(T.biometric[biometricKind()]) : S.passwordChanged);
      syncNow().catch(() => { /* shown on the backup screen */ });   // re-encrypt the online copy right away
    } catch (e) { msg(L.wrong); }
  };
  $('lock-now').onclick = () => lockApp();
  confirmButton('reset-demo', S.confirmReset, async () => { await resetToDemo(); showSettings(); });
}
