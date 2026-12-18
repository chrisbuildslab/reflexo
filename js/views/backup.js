// "Backup and security" screen: status, Cloudflare R2, file (iCloud Drive), password, lock.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store, save, changePassword, replaceData, resetToDemo } from '../utils/storage.js';
import { decryptWithPassword, readPacket } from '../utils/crypto.js';
import { status, sendToCloud, fetchFromCloud, cloudHasBackup, exportToFile, readFile } from '../utils/backup.js';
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
  if (s.cloudError && (!s.cloud || s.cloudAttempt > s.cloud)) {
    return `<div class="tile large" style="background:var(--alert);color:var(--alert-ink)">${icon('alert')}
      <span><span class="tile-title">${B.errorTitle}</span><br><span class="tile-sub">${esc(errorText({ message: s.cloudError }))}</span></span></div>`;
  }
  const last = Math.max(s.cloud || 0, s.file || 0);
  if (!last) {
    return `<div class="tile large" style="background:var(--card);color:var(--ink)">${icon('cloud')}
      <span><span class="tile-title">${B.never}</span><br><span class="tile-sub">${B.neverHelp}</span></span></div>`;
  }
  return `<div class="tile large mint">${icon('cloud')}
    <span><span class="tile-title">${B.upToDate}</span><br><span class="tile-sub">${B.last(B.ago(now - last))}${s.cloud >= (s.file || 0) ? B.online : ''}</span></span></div>`;
}

// Shared restore form (R2 or file): password of the backup + confirmation.
function restoreForm(id) {
  return `<div id="${id}" class="card" style="background:var(--surf);margin-top:10px" hidden>
    <p class="warning" style="margin:0 0 8px;font-weight:600">${B.restoreWarning}</p>
    <label for="${id}-password">${B.restoreHelp}</label>
    <input id="${id}-password" type="password" autocomplete="current-password">
    <button class="pri" id="${id}-ok" style="margin-top:10px">${B.confirmRestore}</button>
    <p class="muted" id="${id}-msg" role="status"></p></div>`;
}

async function restore(packet, password, fromCloud) {
  if (!readPacket(packet)) throw new Error('packet');
  let object;
  try { ({ object } = await decryptWithPassword(packet, password)); } catch (e) { throw new Error('password'); }
  await replaceData(object, { fromCloud });
  return store.db.clients.length;
}

export function showBackup() {
  const settings = store.db.settings;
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
      <div class="row" style="margin-top:14px">
        <button class="pri" id="backup-now">${icon('cloud')} ${B.now}</button>
        <button id="restore-cloud" style="background:var(--surf)">${B.restoreCloud}</button>
      </div>
      <p class="muted" id="cloud-msg" role="status"></p>
      ${restoreForm('restore-cloud-form')}
    </div>

    <h2 class="section">${B.file}</h2>
    <div class="card">
      <p class="muted" style="margin-top:0">${B.fileHelp}</p>
      <div class="row">
        <button class="pri" id="export-file">${icon('file')} ${B.exportFile}</button>
        <label class="file-button" for="import-file">${B.importFile}</label><input id="import-file" type="file" accept=".json,application/json" class="sr-only">
      </div>
      <p class="muted" id="file-msg" role="status"></p>
      ${restoreForm('restore-file-form')}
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
    <button id="reset-demo">${B.resetToDemo}</button>`;

  const msg = (id, t) => { $(id).textContent = t; };
  const refreshStatus = () => { $('status').innerHTML = statusTile(); };

  // Online backup (R2)
  // Before the first send from this device: if a backup already exists online (e.g. made on another device),
  // it is never replaced without asking.
  const nowButton = $('backup-now');
  const askBeforeReplacing = () => {
    nowButton.dataset.confirmed = '1';
    nowButton.textContent = B.confirmReplace;
    msg('cloud-msg', B.existingBackup);
  };
  const send = async () => {
    msg('cloud-msg', '…');
    try { await sendToCloud(); msg('cloud-msg', B.sent); } catch (e) { msg('cloud-msg', errorText(e)); }
    refreshStatus();
  };
  $('save-code').onclick = async () => {
    settings.backupKey = $('backup-code').value.trim();
    save();
    if (!settings.backupKey || settings.cloudLinked) { msg('cloud-msg', B.codeSaved); return; }
    msg('cloud-msg', '…');
    try { if (await cloudHasBackup()) askBeforeReplacing(); else await send(); }
    catch (e) { msg('cloud-msg', errorText(e)); }
  };
  $('auto-backup').onchange = e => { settings.autoBackup = e.target.checked; save(); };
  nowButton.onclick = async () => {
    if (!settings.cloudLinked && !nowButton.dataset.confirmed && settings.backupKey) {
      msg('cloud-msg', '…');
      try { if (await cloudHasBackup()) { askBeforeReplacing(); return; } } catch (e) { msg('cloud-msg', errorText(e)); return; }
    }
    await send();
    delete nowButton.dataset.confirmed;
    nowButton.innerHTML = `${icon('cloud')} ${B.now}`;
  };
  let cloudPacket = null;
  $('restore-cloud').onclick = async () => {
    msg('cloud-msg', '…');
    try { cloudPacket = await fetchFromCloud(); msg('cloud-msg', ''); $('restore-cloud-form').hidden = false; $('restore-cloud-form-password').focus(); }
    catch (e) { msg('cloud-msg', errorText(e)); }
  };
  $('restore-cloud-form-ok').onclick = async () => {
    try { const n = await restore(cloudPacket, $('restore-cloud-form-password').value, true); $('restore-cloud-form').hidden = true; msg('cloud-msg', B.restored(n)); }
    catch (e) { msg('restore-cloud-form-msg', errorText(e)); }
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
    msg('file-msg', f.name); $('restore-file-form').hidden = false; $('restore-file-form-password').focus();
  };
  $('restore-file-form-ok').onclick = async () => {
    try { const n = await restore(filePacket, $('restore-file-form-password').value, false); $('restore-file-form').hidden = true; msg('file-msg', B.restored(n)); }
    catch (e) { msg('restore-file-form-msg', errorText(e)); }
  };

  // Password
  $('change-password').onclick = async () => {
    const [current, next, confirm] = ['pw-current', 'pw-new', 'pw-confirm'].map(i => $(i).value);
    if (next.length < CONFIG.minPasswordLength) return msg('password-msg', L.tooShort(CONFIG.minPasswordLength));
    if (next !== confirm) return msg('password-msg', L.mismatch);
    try { await changePassword(current, next); ['pw-current', 'pw-new', 'pw-confirm'].forEach(i => { $(i).value = ''; }); msg('password-msg', B.passwordChanged); }
    catch (e) { msg('password-msg', L.wrong); }
  };
  $('lock-now').onclick = () => lockApp();
  confirmButton('reset-demo', B.confirmReset, async () => { await resetToDemo(); showBackup(); });
}
