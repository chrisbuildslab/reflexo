// "Backup and security" screen: status, online synchronisation, file (iCloud Drive), password, lock.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store, save, changePassword, replaceFromFile, resetToDemo } from '../utils/storage.js';
import { decryptWithPassword, readPacket } from '../utils/crypto.js';
import { status, syncNow, isLinked, cloudHasBackup, restoreFromCloud, sendThisDevice, exportToFile, readFile } from '../utils/backup.js';
import { $, app, confirmButton } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { icon } from '../components/icons.js';

const B = T.backup, L = T.lock;
const errorText = e => B.errors[String(e && e.message).split(' ')[0]] || B.errors.server;

// Locking is provided by app.js (to go back to the lock screen).
let lockApp = () => {};
export const setLockHandler = f => { lockApp = f; };

function statusTile() {
  const s = status(), now = Date.now();
  if (s.cloudError === 'otherPassword') {
    return `<div class="tile large" style="background:var(--alert);color:var(--alert-ink)">${icon('lock')}
      <span><span class="tile-title">${B.otherPasswordTitle}</span><br><span class="tile-sub">${B.errors.otherPassword}</span></span></div>`;
  }
  if (s.cloudError && (!s.cloud || s.cloudAttempt > s.cloud)) {
    return `<div class="tile large" style="background:var(--alert);color:var(--alert-ink)">${icon('alert')}
      <span><span class="tile-title">${B.errorTitle}</span><br><span class="tile-sub">${esc(errorText({ message: s.cloudError }))}</span></span></div>`;
  }
  const linked = isLinked() && s.cloud;
  const last = linked ? s.cloud : s.file || 0;
  if (!last) {
    return `<div class="tile large" style="background:var(--card);color:var(--ink)">${icon('cloud')}
      <span><span class="tile-title">${B.never}</span><br><span class="tile-sub">${B.neverHelp}</span></span></div>`;
  }
  return `<div class="tile large mint">${icon('cloud')}
    <span><span class="tile-title">${B.upToDate}</span><br><span class="tile-sub">${(linked ? B.synced : B.last)(B.ago(now - last))}</span></span></div>`;
}

// Password form shown in place (restore, or a password changed on another device).
function passwordForm(id, { warning = '', help = B.restoreHelp, button = B.confirmRestore } = {}) {
  return `<div id="${id}" class="card" style="background:var(--surf);margin-top:10px" hidden>
    ${warning ? `<p class="warning" style="margin:0 0 8px;font-weight:600">${warning}</p>` : ''}
    <label for="${id}-password">${help}</label>
    <input id="${id}-password" type="password" autocomplete="current-password">
    <button class="pri" id="${id}-ok" style="margin-top:10px">${button}</button>
    <p class="muted" id="${id}-msg" role="status"></p></div>`;
}

function cloudActions(linked) {
  if (linked) {
    return `<div class="row" style="margin-top:14px"><button class="pri" id="sync-now">${icon('cloud')} ${B.syncNow}</button></div>
      <p class="muted" style="margin-bottom:0">${B.sameEverywhere}</p>`;
  }
  return `<p class="muted" style="margin:14px 0 0">${B.notLinked}</p>
    <div class="row" style="margin-top:10px">
      <button class="pri" id="restore-cloud">${B.restoreCloud}</button>
      <button id="send-device" style="background:var(--surf)">${B.sendThisDevice}</button>
    </div>`;
}

export function showBackup() {
  const settings = store.db.settings, linked = isLinked();
  app().innerHTML = `
    <a class="back" href="#clients">${icon('back')}${B.back}</a>
    <div class="pagehead"><h1>${B.title}</h1></div>
    <div id="status">${statusTile()}</div>

    <h2 class="section">${B.cloud}</h2>
    <div class="card">
      <p class="muted" style="margin-top:0">${B.cloudHelp}</p>
      <label for="backup-code">${B.code}</label>
      <div class="row" style="flex-wrap:nowrap"><input id="backup-code" type="password" autocomplete="off" placeholder="${B.codePlaceholder}" value="${esc(settings.backupKey)}"><button id="save-code" style="background:var(--surf);flex:none">${B.saveCode}</button></div>
      <label class="checkbox"><input type="checkbox" id="auto-backup" ${settings.autoBackup ? 'checked' : ''}> ${B.auto}</label>
      ${cloudActions(linked)}
      <p class="muted" id="cloud-msg" role="status"></p>
      ${passwordForm('restore-cloud-form', { warning: B.restoreWarning })}
      ${passwordForm('other-password-form', { help: B.newPasswordHelp, button: B.continue })}
    </div>

    <h2 class="section">${B.file}</h2>
    <div class="card">
      <p class="muted" style="margin-top:0">${B.fileHelp}</p>
      <div class="row">
        <button class="pri" id="export-file">${icon('file')} ${B.exportFile}</button>
        <label class="file-button" for="import-file">${B.importFile}</label><input id="import-file" type="file" accept=".json,application/json" class="sr-only">
      </div>
      <p class="muted" id="file-msg" role="status"></p>
      ${passwordForm('restore-file-form', { warning: linked ? B.restoreWarningLinked : B.restoreWarning })}
    </div>

    <h2 class="section">${B.security}</h2>
    <div class="card">
      <h3 style="margin-bottom:8px">${B.changePassword}</h3>
      <div class="grid">
        <div><label for="pw-current">${B.current}</label><input id="pw-current" type="password" autocomplete="current-password"></div>
        <div><label for="pw-new">${B.newPassword}</label><input id="pw-new" type="password" autocomplete="new-password"></div>
        <div><label for="pw-confirm">${L.confirm}</label><input id="pw-confirm" type="password" autocomplete="new-password"></div>
      </div>
      <div class="row" style="margin-top:12px"><button class="pri" id="change-password">${B.changePassword}</button><span class="muted" id="password-msg" role="status"></span></div>
      <button class="large" id="lock-now" style="margin-top:16px;background:var(--surf)">${icon('lock')} ${B.lockNow}</button>
    </div>

    <h2 class="section">${B.demo}</h2>
    ${linked ? `<p class="muted" style="margin-top:0">${B.resetHelpLinked}</p>` : ''}
    <button id="reset-demo">${B.resetToDemo}</button>`;

  const msg = (id, t) => { $(id).textContent = t; };
  const refreshStatus = () => { $('status').innerHTML = statusTile(); };
  const show = id => { $(id).hidden = false; $(id + '-password').focus(); };
  const sync = async (options) => {
    msg('cloud-msg', '…');
    try { await syncNow(options); msg('cloud-msg', B.syncDone); return true; }
    catch (e) {
      msg('cloud-msg', errorText(e));
      if (e.message === 'otherPassword') show('other-password-form');
      return false;
    } finally { refreshStatus(); }
  };

  // Online synchronisation
  $('save-code').onclick = async () => {
    settings.backupKey = $('backup-code').value.trim();
    save();
    if (!settings.backupKey) { msg('cloud-msg', B.codeSaved); return; }
    if (settings.cloudLinked) { await sync(); return; }
    msg('cloud-msg', '…');
    try {
      if (await cloudHasBackup()) msg('cloud-msg', B.existingBackup);
      else { await sendThisDevice(); showBackup(); msg('cloud-msg', B.sent); }
    } catch (e) { msg('cloud-msg', errorText(e)); }
  };
  $('auto-backup').onchange = e => { settings.autoBackup = e.target.checked; save(); };

  if (linked) {
    $('sync-now').onclick = () => sync();
    if (status().cloudError === 'otherPassword') $('other-password-form').hidden = false;
  } else {
    $('restore-cloud').onclick = async () => {
      if (!settings.backupKey) { msg('cloud-msg', B.errors.config); return; }
      msg('cloud-msg', '…');
      try {
        if (await cloudHasBackup()) { msg('cloud-msg', ''); show('restore-cloud-form'); }
        else msg('cloud-msg', B.errors.empty);
      } catch (e) { msg('cloud-msg', errorText(e)); }
    };
    // Sending: if an online copy already exists, it is only replaced after a second, explicit tap.
    const sendButton = $('send-device');
    sendButton.onclick = async () => {
      if (!settings.backupKey) { msg('cloud-msg', B.errors.config); return; }
      msg('cloud-msg', '…');
      try {
        const replace = !!sendButton.dataset.confirmed;
        if (!replace && await cloudHasBackup()) {
          sendButton.dataset.confirmed = '1';
          sendButton.textContent = B.confirmReplace;
          msg('cloud-msg', B.existingBackup);
          return;
        }
        await sendThisDevice({ replace });
        showBackup();
        msg('cloud-msg', B.sent);
      } catch (e) { msg('cloud-msg', errorText(e)); }
    };
  }
  $('restore-cloud-form-ok').onclick = async () => {
    try {
      const n = await restoreFromCloud($('restore-cloud-form-password').value);
      showBackup();
      msg('cloud-msg', B.restored(n));
    } catch (e) { msg('restore-cloud-form-msg', errorText(e)); }
  };
  $('other-password-form-ok').onclick = async () => {
    if (await sync({ password: $('other-password-form-password').value })) showBackup();
    else msg('other-password-form-msg', $('cloud-msg').textContent);
  };

  // File
  $('export-file').onclick = async () => {
    try { const result = await exportToFile(); if (result !== 'cancelled') refreshStatus(); } catch (e) { msg('file-msg', errorText(e)); }
  };
  let filePacket = null;
  $('import-file').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    filePacket = await readFile(f);
    e.target.value = '';
    if (!readPacket(filePacket)) { msg('file-msg', B.errors.packet); return; }
    msg('file-msg', f.name);
    show('restore-file-form');
  };
  $('restore-file-form-ok').onclick = async () => {
    let object;
    try { ({ object } = await decryptWithPassword(filePacket, $('restore-file-form-password').value)); }
    catch (e) { msg('restore-file-form-msg', B.errors.password); return; }
    await replaceFromFile(object);
    $('restore-file-form').hidden = true;
    msg('file-msg', B.restored(store.db.clients.length));
  };

  // Password
  $('change-password').onclick = async () => {
    const [current, next, confirm] = ['pw-current', 'pw-new', 'pw-confirm'].map(i => $(i).value);
    if (next.length < CONFIG.minPasswordLength) return msg('password-msg', L.tooShort(CONFIG.minPasswordLength));
    if (next !== confirm) return msg('password-msg', L.mismatch);
    try {
      await changePassword(current, next);
      ['pw-current', 'pw-new', 'pw-confirm'].forEach(i => { $(i).value = ''; });
      msg('password-msg', B.passwordChanged);
      syncNow().catch(() => { /* shown in the status */ });   // re-encrypt the online copy right away
    }
    catch (e) { msg('password-msg', L.wrong); }
  };
  $('lock-now').onclick = () => lockApp();
  confirmButton('reset-demo', B.confirmReset, async () => { await resetToDemo(); showBackup(); });
}
