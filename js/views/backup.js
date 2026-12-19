// "Backup" screen (opened from Settings): status, online synchronisation, file (iCloud Drive).

import { T } from '../i18n/index.js';
import { store, save, replaceFromFile } from '../utils/storage.js';
import { decryptWithPassword, readPacket } from '../utils/crypto.js';
import { status, syncNow, isLinked, cloudHasBackup, restoreFromCloud, sendThisDevice, exportToFile, readFile } from '../utils/backup.js';
import { $, app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { icon } from '../components/icons.js';

const B = T.backup;
const errorText = e => B.errors[String(e && e.message).split(' ')[0]] || B.errors.server;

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
    <a class="back" href="#settings">${icon('back')}${B.back}</a>
    <div class="pagehead"><h1>${B.title}</h1></div>
    <div id="status">${statusTile()}</div>

    <h2 class="section">${B.cloud}</h2>
    <div class="card">
      <p class="muted" style="margin-top:0">${B.cloudHelp}</p>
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
`;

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
  $('auto-backup').onchange = e => { settings.autoBackup = e.target.checked; save(); };

  if (linked) {
    $('sync-now').onclick = () => sync();
    if (status().cloudError === 'otherPassword') $('other-password-form').hidden = false;
  } else {
    $('restore-cloud').onclick = async () => {
      msg('cloud-msg', '…');
      try {
        if (await cloudHasBackup()) { msg('cloud-msg', ''); show('restore-cloud-form'); }
        else msg('cloud-msg', B.errors.empty);
      } catch (e) { msg('cloud-msg', errorText(e)); }
    };
    // Sending: if an online copy already exists, it is only replaced after a second, explicit tap.
    const sendButton = $('send-device');
    sendButton.onclick = async () => {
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

}
