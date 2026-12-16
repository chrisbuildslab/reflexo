// Écran « Fiche client » : en-tête, chiffres clés, séances, évolution, fiche et contre-indications.

import { T } from '../textes/index.js';
import { SENSIBILITE } from '../config.js';
import { CONTRE_INDICATIONS } from '../donnees/cabinet.js';
import { store, enregistrer, client, seancesDe } from '../outils/stockage.js';
import { $, $$, app, message, allerA, boutonConfirme } from '../outils/dom.js';
import { esc, pluriel, identifiant } from '../outils/texte.js';
import { aujourdhui, dateLongue, dateCourte, age } from '../outils/dates.js';
import { deuxPieds, nomZone, legendeSensibilite } from '../composants/pied.js';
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

/* ---------- Évolution ---------- */

function barres(seances) {
  const compte = seances.map(s => [1, 2, 3].map(n => Object.values(s.zones).filter(v => v === n).length));
  const max = Math.max(1, ...compte.map(c => c[0] + c[1] + c[2]));
  return `<div class="barres">${seances.map((s, i) => {
    const c = compte[i], total = c[0] + c[1] + c[2];
    const pile = c.map((n, j) => n ? `<span style="height:${n / max * 80}px;background:${SENSIBILITE.couleurs[j + 1]}" title="${niveaux[j + 1]} : ${n}"></span>` : '').join('');
    return `<div class="col"><span class="total">${total}</span><div class="pile">${pile}</div><span class="date">${dateCourte(s.date)}</span></div>`;
  }).join('')}</div>`;
}

function comparer(a, b) {
  const cles = [...new Set([...Object.keys(a.zones), ...Object.keys(b.zones)])];
  const aggravees = [], ameliorees = [], nouvelles = [];
  cles.forEach(k => {
    const x = a.zones[k] || 0, y = b.zones[k] || 0;
    if (y < x) ameliorees.push([k, x, y]);
    else if (y > x) (x ? aggravees : nouvelles).push([k, x, y]);
  });
  const liste = l => l.length
    ? '<ul class="diff">' + l.map(([k, x, y]) => `<li>${esc(nomZone(k))} : ${niveaux[x].toLowerCase()} → ${niveaux[y].toLowerCase()}</li>`).join('') + '</ul>'
    : `<p class="mut" style="margin:4px 0 0">${T.commun.aucune}</p>`;
  $('cmp').innerHTML = `
    <div class="grid" style="margin-top:14px">
      <div><p class="mut" style="text-align:center;margin:0 0 6px">A · ${dateCourte(a.date)}</p>${deuxPieds(a.zones, { petit: true })}</div>
      <div><p class="mut" style="text-align:center;margin:0 0 6px">B · ${dateCourte(b.date)}</p>${deuxPieds(b.zones, { petit: true })}</div>
    </div>
    <div class="grid" style="margin-top:14px">
      <div><h3>${C.ameliorees}</h3>${liste(ameliorees)}</div>
      <div><h3>${C.aggravees}</h3>${liste(aggravees)}</div>
      <div><h3>${C.nouvelles}</h3>${liste(nouvelles)}</div>
    </div>`;
}

function blocEvolution(ss) {
  if (!ss.length) return '';
  const options = defaut => ss.map((s, i) => `<option value="${s.id}" ${i === defaut ? 'selected' : ''}>${dateLongue(s.date)}</option>`).join('');
  const comparaison = ss.length > 1 ? `
    <h3 style="margin:20px 0 10px">${C.comparer}</h3>
    <div class="grid">
      <div><label for="ca">${C.seanceA}</label><select id="ca">${options(0)}</select></div>
      <div><label for="cb">${C.seanceB}</label><select id="cb">${options(ss.length - 1)}</select></div>
    </div><div id="cmp"></div>` : '';
  return `<h2 class="section">${C.evolution}</h2>
    <div class="card"><p class="mut" style="margin:0">${C.evolutionAide}</p>${barres(ss)}${legendeSensibilite(false)}${comparaison}</div>`;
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
  const ecart = nbSensibles(ss[ss.length - 1]) - nbSensibles(ss[0]);
  const ecartTexte = ss.length > 1 ? (ecart > 0 ? '+' : ecart < 0 ? '−' : '') + Math.abs(ecart) : '—';
  return `<div class="tuiles trois" style="margin-bottom:12px">
    <div class="tuile petite nuit"><span class="tuile-chiffre">${ss.length}</span><span class="tuile-sous">${C.statSeances(ss.length)}</span></div>
    <div class="tuile petite menthe"><span class="tuile-chiffre">${ecartTexte}</span><span class="tuile-sous">${C.statProgres}</span></div>
    <div class="tuile petite jaune"><span class="tuile-chiffre">${C.ilYa(joursDepuis(ss[ss.length - 1].date))}</span><span class="tuile-sous">${C.statDerniere}</span></div>
  </div>`;
}

export function afficherClient(id) {
  const c = client(id);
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
    ${c.consent ? '' : `<div class="alert">${icone('alerte')}<span>${C.sansConsentement}</span></div>`}
    ${tuilesChiffres(ss)}
    <button class="pri large" id="news">${icone('plus')} ${C.nouvelleSeance}</button>

    <h2 class="section">${C.seances}</h2>
    <div class="lignes">${ss.slice().reverse().map(ligneSeance).join('') || `<p class="mut">${C.aucuneSeance}</p>`}</div>

    ${blocEvolution(ss)}

    <h2 class="section">${C.fiche}</h2>
    <div class="card">
      <div class="grid">${CHAMPS_COURTS.map(([k, type]) => `<div><label for="f-${k}">${C.champs[k]}</label><input id="f-${k}" data-f="${k}" type="${type || 'text'}" value="${esc(c[k])}"></div>`).join('')}</div>
      ${CHAMPS_LONGS.map(k => `<div style="margin-top:12px"><label for="f-${k}">${C.champs[k]}</label><textarea id="f-${k}" data-f="${k}">${esc(c[k])}</textarea></div>`).join('')}
      <h3 style="margin:18px 0 4px">${C.ci}</h3><p class="mut" style="margin:0 0 10px">${C.ciAide}</p>
      <div>${CONTRE_INDICATIONS.map(x => `<button class="chip ${c.ci.includes(x) ? 'on' : ''}" data-ci="${esc(x)}" aria-pressed="${c.ci.includes(x)}">${esc(x)}</button>`).join('')}</div>
      <label class="case"><input type="checkbox" id="cons" ${c.consent ? 'checked' : ''}> ${C.consentement}${c.consentDate ? C.le + dateLongue(c.consentDate) : ''}</label>
      <div class="row" style="margin-top:16px"><button class="pri" id="savec">${C.enregistrer}</button><button id="delc" style="background:var(--surf)">${C.supprimer}</button><span id="msg" class="mut"></span></div>
    </div>`;

  $$('[data-ci]').forEach(b => b.onclick = () => {
    const v = b.dataset.ci;
    c.ci = c.ci.includes(v) ? c.ci.filter(x => x !== v) : [...c.ci, v];
    enregistrer(); afficherClient(id);
  });
  $('cons').onchange = e => { c.consent = e.target.checked; c.consentDate = c.consent ? aujourdhui() : ''; enregistrer(); afficherClient(id); };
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
  if (ss.length > 1) {
    const ca = $('ca'), cb = $('cb');
    const maj = () => comparer(ss.find(s => s.id === ca.value), ss.find(s => s.id === cb.value));
    ca.onchange = cb.onchange = maj;
    maj();
  }
}
