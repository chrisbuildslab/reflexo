// Écran « Fiche client » : en-tête, chiffres clés, séances, évolution, fiche et contre-indications.

import { T } from '../textes/index.js';
import { SENSIBILITE } from '../config.js';
import { CONTRE_INDICATIONS } from '../donnees/cabinet.js';
import { store, enregistrer, client, seancesDe } from '../outils/stockage.js';
import { $, $$, app, message, allerA, boutonConfirme } from '../outils/dom.js';
import { esc, pluriel, identifiant } from '../outils/texte.js';
import { aujourdhui, dateLongue, dateCourte, age } from '../outils/dates.js';
import { deuxPieds, zoneDeCle } from '../composants/pied.js';
import { icone } from '../composants/icones.js';
import { initiales } from './clients.js';

const CHAMPS_COURTS = [['nom'], ['naissance', 'date'], ['tel', 'tel'], ['email', 'email']];
const CHAMPS_LONGS = ['motif', 'antecedents', 'traitements'];
const niveaux = T.sensibilite.niveaux;
const C = T.client;

const nbSensibles = s => Object.values(s.zones).filter(v => v > 0).length;
const joursDepuis = date => Math.round((new Date(aujourdhui() + 'T12:00') - new Date(date + 'T12:00')) / 86400000);

// Ouvre une nouvelle séance (brouillon) pour ce client.
export function commencerSeance(clientId) {
  store.brouillon = { id: identifiant('s'), clientId, date: aujourdhui(), motif: '', zones: {}, points: [], notes: { avant: '', obs: '', reactions: '', conseils: '' } };
  allerA('seance-' + store.brouillon.id);
}

/* ---------- Dernière séance et suivi ---------- */

// Libellé court d'une zone : « Foie · droit ».
function libelle(cle) {
  const r = zoneDeCle(cle);
  return r ? `${esc(r.zone.nom)} <span class="mut">· ${r.cote === 'G' ? 'gauche' : 'droit'}</span>` : esc(cle);
}

// Tendance d'une zone entre la séance d'avant (a) et la dernière (b).
function tendance(a, b) {
  if (!a && b) return ['nouvelle', C.tendances.nouvelle];
  if (b < a) return ['mieux', C.tendances.mieux];
  if (b > a) return ['pire', C.tendances.pire];
  return ['stable', C.tendances.stable];
}

function blocDerniere(ss) {
  if (!ss.length) return '';
  const der = ss[ss.length - 1], avant = ss[ss.length - 2];
  const cles = Object.keys(der.zones).filter(k => der.zones[k] > 0).sort((a, b) => der.zones[b] - der.zones[a]);
  const lignes = cles.map(k => {
    const n = der.zones[k];
    const t = avant ? tendance(avant.zones[k] || 0, n) : null;
    return `<div class="ligne" style="min-height:48px;padding:10px 12px"><span class="pastille-couleur" style="width:12px;height:12px;background:${SENSIBILITE.couleurs[n]}"></span>
      <span class="corps"><span class="titre">${libelle(k)}</span> <span class="mut">· ${niveaux[n].toLowerCase()}</span></span>
      ${t ? `<span class="tendance ${t[0]}">${t[1]}</span>` : ''}</div>`;
  }).join('') || `<p class="mut">${C.aucuneZone}</p>`;
  let chiffres = '';
  if (avant) {
    const toutes = new Set([...Object.keys(avant.zones), ...Object.keys(der.zones)]);
    let mieux = 0, nouvelles = 0, disparues = 0;
    toutes.forEach(k => {
      const a = avant.zones[k] || 0, b = der.zones[k] || 0;
      if (a && !b) disparues++; else if (!a && b) nouvelles++; else if (b < a) mieux++;
    });
    chiffres = `<div class="tuiles trois" style="margin-top:10px">
      <div class="tuile petite menthe"><span class="tuile-chiffre">${mieux}</span><span class="tuile-sous">${C.nbMieux}</span></div>
      <div class="tuile petite" style="background:var(--alerte);color:var(--alerte-texte)"><span class="tuile-chiffre">${nouvelles}</span><span class="tuile-sous">${C.nbNouvelles}</span></div>
      <div class="tuile petite" style="background:var(--card);color:var(--ink)"><span class="tuile-chiffre">${disparues}</span><span class="tuile-sous">${C.nbDisparues}</span></div>
    </div>`;
  }
  const sous = avant ? C.compareeA(dateLongue(der.date)) + dateLongue(avant.date) : C.seule(dateLongue(der.date));
  return `<h2 class="section" style="margin-bottom:2px">${C.derniere}</h2><p class="mut" style="margin:0 0 10px">${sous}</p>
    <div class="lignes">${lignes}</div>${chiffres}`;
}

let suiviChoisi = null;   // zone sélectionnée dans le tableau de suivi

function blocSuivi(ss) {
  if (ss.length < 2) return '';
  const colonnes = ss.slice(-8);   // les 8 dernières séances
  const der = colonnes[colonnes.length - 1];
  const cles = [...new Set(colonnes.flatMap(s => Object.keys(s.zones).filter(k => s.zones[k] > 0)))]
    .sort((a, b) => (der.zones[b] || 0) - (der.zones[a] || 0) || Math.max(...colonnes.map(s => s.zones[b] || 0)) - Math.max(...colonnes.map(s => s.zones[a] || 0)));
  const grille = `grid-template-columns:minmax(120px,1fr) repeat(${colonnes.length},34px)`;
  const entete = `<div class="suivi-ligne" style="${grille}"><span></span>${colonnes.map(s => `<span class="suivi-date">${dateCourte(s.date)}</span>`).join('')}</div>`;
  const lignes = cles.map(k => `<button class="suivi-ligne ${suiviChoisi === k ? 'on' : ''}" style="${grille}" data-suivi="${k}" aria-pressed="${suiviChoisi === k}">
      <span class="suivi-nom">${libelle(k)}</span>${colonnes.map(s => `<span class="suivi-case" style="background:${SENSIBILITE.couleurs[s.zones[k] || 0] || 'var(--zone-plein)'}"></span>`).join('')}</button>`).join('');
  const legende = `<div class="legend gauche" style="margin-top:8px">${niveaux.map((n, i) => `<span><i style="border-radius:3px;background:${SENSIBILITE.couleurs[i] || 'var(--zone-plein)'}"></i>${i ? n : C.rien}</span>`).join('')}</div>`;
  const detail = suiviChoisi ? `<div class="pieds-fond" style="margin-top:12px">${deuxPieds({}, { petit: true, surbrillance: suiviChoisi, sansNoms: true })}
      <p style="text-align:center;margin:8px 0 0"><strong>${libelle(suiviChoisi)}</strong><br><span class="mut">${C.parcours}${colonnes.map(s => s.zones[suiviChoisi] ? niveaux[s.zones[suiviChoisi]].toLowerCase() : '—').join(' → ')}</span></p></div>` : '';
  return `<h2 class="section" style="margin-bottom:2px">${C.suivi}</h2><p class="mut" style="margin:0 0 10px">${C.suiviAide}</p>
    <div class="card" style="padding:12px"><div class="scroll">${entete}${lignes}</div>${legende}</div>${detail}`;
}

/* ---------- Écran ---------- */

function ligneSeance(s) {
  const n = nbSensibles(s);
  const pts = s.points.length ? ' · ' + s.points.join(', ') : '';
  return `<a class="ligne" href="#seance-${s.id}"><span class="corps"><span class="titre">${dateLongue(s.date)}</span><br>
    <span class="sous">${esc(s.motif) || '—'} · ${pluriel(n, C.zoneSensible, C.zonesSensibles)}${pts}</span></span>${icone('suite')}</a>`;
}

function tuilesChiffres(ss) {
  if (!ss.length) return '';
  const der = ss[ss.length - 1];
  return `<div class="tuiles trois" style="margin-bottom:12px">
    <div class="tuile petite nuit"><span class="tuile-chiffre">${ss.length}</span><span class="tuile-sous">${C.statSeances(ss.length)}</span></div>
    <div class="tuile petite menthe"><span class="tuile-chiffre">${nbSensibles(der)}</span><span class="tuile-sous">${C.statSensibles}</span></div>
    <div class="tuile petite jaune"><span class="tuile-chiffre">${C.ilYa(joursDepuis(der.date))}</span><span class="tuile-sous">${C.statDerniere}</span></div>
  </div>`;
}

export function afficherClient(id) {
  const c = client(id);
  if (afficherClient.dernier !== id) { suiviChoisi = null; afficherClient.dernier = id; }
  if (!c) { allerA('clients'); return; }
  const ss = seancesDe(id);
  const a = age(c.naissance);
  const sousTitre = [a !== null ? a + C.ans : '', c.motif].filter(Boolean).map(esc).join(' · ');

  app().innerHTML = `
    <a class="back" href="#clients">${icone('retour')}${C.retour}</a>
    <div class="row" style="margin:4px 0 16px;flex-wrap:nowrap">
      <span class="avatar grand">${esc(initiales(c.nom))}</span>
      <div><h1 style="font-size:clamp(26px,6vw,34px);font-weight:800">${esc(c.nom)}</h1><div class="mut">${sousTitre}</div></div>
    </div>
    ${c.ci.length ? `<div class="alert">${icone('alerte')}<span><strong>${C.ciSignalees}</strong> ${c.ci.map(esc).join(', ')}</span></div>` : ''}
    ${tuilesChiffres(ss)}
    <button class="pri large" id="news">${icone('plus')} ${C.nouvelleSeance}</button>

    <h2 class="section">${C.seances}</h2>
    <div class="lignes">${ss.slice().reverse().map(ligneSeance).join('') || `<p class="mut">${C.aucuneSeance}</p>`}</div>

    ${blocDerniere(ss)}
    <div id="suivi">${blocSuivi(ss)}</div>

    <h2 class="section">${C.fiche}</h2>
    <div class="card">
      <div class="grid">${CHAMPS_COURTS.map(([k, type]) => `<div><label for="f-${k}">${C.champs[k]}</label><input id="f-${k}" data-f="${k}" type="${type || 'text'}" value="${esc(c[k])}"></div>`).join('')}</div>
      ${CHAMPS_LONGS.map(k => `<div style="margin-top:12px"><label for="f-${k}">${C.champs[k]}</label><textarea id="f-${k}" data-f="${k}">${esc(c[k])}</textarea></div>`).join('')}
      <h3 style="margin:18px 0 4px">${C.ci}</h3><p class="mut" style="margin:0 0 10px">${C.ciAide}</p>
      <div>${CONTRE_INDICATIONS.map(x => `<button class="chip ${c.ci.includes(x) ? 'on' : ''}" data-ci="${esc(x)}" aria-pressed="${c.ci.includes(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="pri" id="savec">${C.enregistrer}</button><button id="delc" style="background:var(--surf)">${C.supprimer}</button><span id="msg" class="mut"></span></div>
    </div>`;

  $$('[data-ci]').forEach(b => b.onclick = () => {
    const v = b.dataset.ci;
    c.ci = c.ci.includes(v) ? c.ci.filter(x => x !== v) : [...c.ci, v];
    enregistrer(); afficherClient(id);
  });
  $('savec').onclick = () => {
    $$('[data-f]').forEach(i => { c[i.dataset.f] = i.value.trim(); });
    if (!c.nom) c.nom = T.clients.sansNom;
    enregistrer(); afficherClient(id); message(C.enregistree);
  };
  boutonConfirme('delc', T.commun.confirmerSuppression, () => {
    store.db.clients = store.db.clients.filter(x => x.id !== id);
    store.db.seances = store.db.seances.filter(s => s.clientId !== id);
    enregistrer(); allerA('clients');
  });
  $('news').onclick = () => commencerSeance(id);
  activerSuivi(ss);
}

function activerSuivi(ss) {
  $$('[data-suivi]').forEach(b => b.onclick = () => {
    suiviChoisi = suiviChoisi === b.dataset.suivi ? null : b.dataset.suivi;
    $('suivi').innerHTML = blocSuivi(ss);
    activerSuivi(ss);
  });
}
