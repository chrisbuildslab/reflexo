// "Settings" screen (gear on the home screen): appearance, backup and synchronisation, password, lock, demo data.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { changePassword, resetToDemo } from '../utils/storage.js';
import { status, syncNow, isLinked } from '../utils/backup.js';
import { THEMES, getTheme, setTheme } from '../utils/theme.js';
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

export function showSettings() {
  const theme = getTheme();
  app().innerHTML = `
    <a class="back" href="#home">${icon('back')}${T.nav.home}</a>
    <div class="pagehead"><h1>${S.title}</h1></div>

    <h2>${S.appearance}</h2>
    <div class="segments" role="group" aria-label="${S.appearance}">${THEMES.map(t => `<button class="${t === theme ? 'on' : ''}" data-theme-choice="${t}" aria-pressed="${t === theme}">${S.themes[t]}</button>`).join('')}</div>
    <p class="muted" style="margin:-6px 0 0">${S.themeHelp}</p>

    <h2 class="section">${S.data}</h2>
    <a class="item" href="#backup">
      <span class="avatar" style="background:var(--mint);color:var(--night)">${icon('cloud', 'ico small')}</span>
      <span class="item-body"><span class="item-title">${S.backup}</span><br><span class="item-sub">${backupSummary()}</span></span>${icon('chevron')}</a>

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
      <p class="muted" style="margin-bottom:0">${L.auto(CONFIG.lockMinutes)}</p>
    </div>

    <h2 class="section">${S.demo}</h2>
    ${isLinked() ? `<p class="muted" style="margin-top:0">${S.resetHelpLinked}</p>` : ''}
    <button id="reset-demo">${S.resetToDemo}</button>`;

  const msg = t => { $('password-msg').textContent = t; };

  $$('[data-theme-choice]').forEach(b => b.onclick = () => { setTheme(b.dataset.themeChoice); showSettings(); });

  $('change-password').onclick = async () => {
    const [current, next, confirm] = ['pw-current', 'pw-new', 'pw-confirm'].map(i => $(i).value);
    if (next.length < CONFIG.minPasswordLength) return msg(L.tooShort(CONFIG.minPasswordLength));
    if (next !== confirm) return msg(L.mismatch);
    try {
      await changePassword(current, next);
      ['pw-current', 'pw-new', 'pw-confirm'].forEach(i => { $(i).value = ''; });
      msg(S.passwordChanged);
      syncNow().catch(() => { /* shown on the backup screen */ });   // re-encrypt the online copy right away
    } catch (e) { msg(L.wrong); }
  };
  $('lock-now').onclick = () => lockApp();
  confirmButton('reset-demo', S.confirmReset, async () => { await resetToDemo(); showSettings(); });
}
