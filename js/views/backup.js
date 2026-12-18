// Écran « Sauvegarde et sécurité » : statut, Cloudflare R2, fichier (iCloud Drive), mot de passe, verrouillage.

import { T } from '../i18n/index.js';
import { CONFIG } from '../config.js';
import { store, enregistrer, changerMotDePasse, remplacerDonnees, reinitialiser } from '../utils/storage.js';
import { dechiffrerAvecMotDePasse, lirePaquet } from '../utils/crypto.js';
import { statut, envoyerR2, recupererR2, exporterFichier, lireFichier } from '../utils/backup.js';
import { $, app, boutonConfirme } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { icone } from '../components/icons.js';

const S = T.sauvegarde, V = T.verrou;
const texteErreur = e => S.erreurs[String(e && e.message).split(' ')[0]] || S.erreurs.serveur;

// Le verrouillage est fourni par app.js (pour revenir à l'écran de verrouillage).
let verrouillerApp = () => {};
export const brancherVerrouillage = f => { verrouillerApp = f; };

function tuileStatut() {
  const s = statut(), maintenant = Date.now();
  if (s.r2Erreur && (!s.r2 || s.r2Tentative > s.r2)) {
    return `<div class="tuile large" style="background:var(--alerte);color:var(--alerte-texte)">${icone('alerte')}
      <span><span class="tuile-titre">${S.erreurTitre}</span><br><span class="tuile-sous">${esc(texteErreur({ message: s.r2Erreur }))}</span></span></div>`;
  }
  const derniere = Math.max(s.r2 || 0, s.fichier || 0);
  if (!derniere) {
    return `<div class="tuile large" style="background:var(--card);color:var(--ink)">${icone('nuage')}
      <span><span class="tuile-titre">${S.jamais}</span><br><span class="tuile-sous">${S.jamaisAide}</span></span></div>`;
  }
  return `<div class="tuile large menthe">${icone('nuage')}
    <span><span class="tuile-titre">${S.aJour}</span><br><span class="tuile-sous">${S.derniere(S.ilYa(maintenant - derniere))}${s.r2 >= (s.fichier || 0) ? S.enLigne : ''}</span></span></div>`;
}

// Formulaire de restauration commun (R2 ou fichier) : mot de passe de la sauvegarde + confirmation.
function formulaireRestauration(id) {
  return `<div id="${id}" class="card" style="background:var(--surf);margin-top:10px" hidden>
    <p class="attention" style="margin:0 0 8px;font-weight:600">${S.restaurerAttention}</p>
    <label for="${id}-mdp">${S.restaurerAide}</label>
    <input id="${id}-mdp" type="password" autocomplete="current-password">
    <button class="pri" id="${id}-ok" style="margin-top:10px">${S.confirmerRestaurer}</button>
    <p class="mut" id="${id}-msg" role="status"></p></div>`;
}

async function restaurer(paquet, motDePasse) {
  if (!lirePaquet(paquet)) throw new Error('paquet');
  let objet;
  try { ({ objet } = await dechiffrerAvecMotDePasse(paquet, motDePasse)); } catch (e) { throw new Error('motDePasse'); }
  await remplacerDonnees(objet);
  return objet.clients ? objet.clients.length : 0;
}

export function afficherSauvegarde() {
  const r = store.db.reglages;
  app().innerHTML = `
    <a class="back" href="#clients">${icone('retour')}${S.retour}</a>
    <div class="pagehead"><h1>${S.titre}</h1></div>
    <div id="statut">${tuileStatut()}</div>

    <h2 class="section">${S.r2}</h2>
    <div class="card">
      <p class="mut" style="margin-top:0">${S.r2Aide}</p>
      <label for="cle">${S.cleSecrete}</label>
      <div class="row" style="flex-wrap:nowrap"><input id="cle" type="password" autocomplete="off" placeholder="${S.cleExemple}" value="${esc(r.cleR2)}"><button id="cleok" style="background:var(--surf);flex:none">${S.enregistrerCle}</button></div>
      <label class="case"><input type="checkbox" id="auto" ${r.sauvegardeAuto ? 'checked' : ''}> ${S.auto}</label>
      <div class="row" style="margin-top:14px">
        <button class="pri" id="r2go">${icone('nuage')} ${S.maintenant}</button>
        <button id="r2rest" style="background:var(--surf)">${S.restaurerR2}</button>
      </div>
      <p class="mut" id="r2msg" role="status"></p>
      ${formulaireRestauration('rr2')}
    </div>

    <h2 class="section">${S.fichier}</h2>
    <div class="card">
      <p class="mut" style="margin-top:0">${S.fichierAide}</p>
      <div class="row">
        <button class="pri" id="fexp">${icone('fichier')} ${S.exporter}</button>
        <label class="bouton-fichier" for="fimp">${S.importer}</label><input id="fimp" type="file" accept=".json,application/json" class="sr-only">
      </div>
      <p class="mut" id="fmsg" role="status"></p>
      ${formulaireRestauration('rfi')}
    </div>

    <h2 class="section">${S.securite}</h2>
    <div class="card">
      <h3 style="margin-bottom:8px">${S.changerMdp}</h3>
      <div class="grid">
        <div><label for="m0">${S.actuel}</label><input id="m0" type="password" autocomplete="current-password"></div>
        <div><label for="m1">${S.nouveau}</label><input id="m1" type="password" autocomplete="new-password"></div>
        <div><label for="m2">${V.confirmer}</label><input id="m2" type="password" autocomplete="new-password"></div>
      </div>
      <div class="row" style="margin-top:12px"><button class="pri" id="mok">${S.changerMdp}</button><span class="mut" id="mmsg" role="status"></span></div>
      <button class="large" id="lock" style="margin-top:16px;background:var(--surf)">${icone('cadenas')} ${S.verrouiller}</button>
    </div>

    <h2 class="section">${S.danger}</h2>
    <button id="rst">${S.reinitialiser}</button>`;

  const msg = (id, t) => { $(id).textContent = t; };
  const majStatut = () => { $('statut').innerHTML = tuileStatut(); };

  // R2
  $('cleok').onclick = () => { r.cleR2 = $('cle').value.trim(); enregistrer(); msg('r2msg', S.cleEnregistree); };
  $('auto').onchange = e => { r.sauvegardeAuto = e.target.checked; enregistrer(); };
  $('r2go').onclick = async () => {
    msg('r2msg', '…');
    try { await envoyerR2(); msg('r2msg', S.envoyee); } catch (e) { msg('r2msg', texteErreur(e)); }
    majStatut();
  };
  let paquetR2 = null;
  $('r2rest').onclick = async () => {
    msg('r2msg', '…');
    try { paquetR2 = await recupererR2(); msg('r2msg', ''); $('rr2').hidden = false; $('rr2-mdp').focus(); }
    catch (e) { msg('r2msg', texteErreur(e)); }
  };
  $('rr2-ok').onclick = async () => {
    try { const n = await restaurer(paquetR2, $('rr2-mdp').value); $('rr2').hidden = true; msg('r2msg', S.restauree(n)); }
    catch (e) { msg('rr2-msg', texteErreur(e)); }
  };

  // Fichier
  $('fexp').onclick = async () => {
    try { const r2 = await exporterFichier(); if (r2 !== 'annule') majStatut(); } catch (e) { msg('fmsg', texteErreur(e)); }
  };
  let paquetFichier = null;
  $('fimp').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    paquetFichier = await lireFichier(f);
    e.target.value = '';
    if (!lirePaquet(paquetFichier)) { msg('fmsg', S.erreurs.paquet); return; }
    msg('fmsg', f.name); $('rfi').hidden = false; $('rfi-mdp').focus();
  };
  $('rfi-ok').onclick = async () => {
    try { const n = await restaurer(paquetFichier, $('rfi-mdp').value); $('rfi').hidden = true; msg('fmsg', S.restauree(n)); }
    catch (e) { msg('rfi-msg', texteErreur(e)); }
  };

  // Mot de passe
  $('mok').onclick = async () => {
    const [a, n1, n2] = ['m0', 'm1', 'm2'].map(i => $(i).value);
    if (n1.length < CONFIG.motDePasseMin) return msg('mmsg', V.tropCourt(CONFIG.motDePasseMin));
    if (n1 !== n2) return msg('mmsg', V.differents);
    try { await changerMotDePasse(a, n1); ['m0', 'm1', 'm2'].forEach(i => { $(i).value = ''; }); msg('mmsg', S.mdpChange); }
    catch (e) { msg('mmsg', V.incorrect); }
  };
  $('lock').onclick = () => verrouillerApp();
  boutonConfirme('rst', S.confirmerReinit, async () => { await reinitialiser(); afficherSauvegarde(); });
}
