// Écran « Fiche client » : alertes, séances, évolution, fiche et contre-indications.

import { T } from '../textes/index.js';
import { SENSIBILITE } from '../config.js';
import { CONTRE_INDICATIONS } from '../donnees/cabinet.js';
import { store, enregistrer, client, seancesDe } from '../outils/stockage.js';
import { $, $$, app, message, allerA, boutonConfirme } from '../outils/dom.js';
import { esc, pluriel, identifiant } from '../outils/texte.js';
import { aujourdhui, dateLongue, dateCourte, age } from '../outils/dates.js';
import { deuxPieds, nomZone, legendeSensibilite } from '../composants/pied.js';

const CHAMPS_COURTS = [['nom'], ['naissance', 'date'], ['tel', 'tel'], ['email', 'email']];
const CHAMPS_LONGS = ['motif', 'antecedents', 'traitements'];
const niveaux = T.sensibilite.niveaux;

/* ---------- Évolution ---------- */

function barres(seances) {
  const compte = seances.map(s => [1, 2, 3].map(n => Object.values(s.zones).filter(v => v === n).length));
  const max = Math.max(1, ...compte.map(c => c[0] + c[1] + c[2]));
  return seances.map((s, i) => {
    const c = compte[i];
    const segments = c.map((n, j) => n ? `<span style="width:${n / max * 100}%;background:${SENSIBILITE.couleurs[j + 1]}" title="${niveaux[j + 1]} : ${n}"></span>` : '').join('');
    return `<div class="b"><span>${dateCourte(s.date)}</span><div class="t">${segments}</div><strong>${c[0] + c[1] + c[2]}</strong></div>`;
  }).join('');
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
    : `<p class="mut">${T.commun.aucune}</p>`;
  $('cmp').innerHTML = `
    <div class="grid" style="margin-top:14px">
      <div><p class="mut" style="text-align:center">A · ${dateCourte(a.date)}</p>${deuxPieds(a.zones, { petit: true })}</div>
      <div><p class="mut" style="text-align:center">B · ${dateCourte(b.date)}</p>${deuxPieds(b.zones, { petit: true })}</div>
    </div>
    <div class="grid" style="margin-top:14px">
      <div><h3 style="font-size:16px">${T.client.ameliorees}</h3>${liste(ameliorees)}</div>
      <div><h3 style="font-size:16px">${T.client.aggravees}</h3>${liste(aggravees)}</div>
      <div><h3 style="font-size:16px">${T.client.nouvelles}</h3>${liste(nouvelles)}</div>
    </div>`;
}

function blocEvolution(ss) {
  if (!ss.length) return '';
  const options = defaut => ss.map((s, i) => `<option value="${s.id}" ${i === defaut ? 'selected' : ''}>${dateLongue(s.date)}</option>`).join('');
  const comparaison = ss.length > 1 ? `
    <h3 style="margin:24px 0 10px;font-size:18px">${T.client.comparer}</h3>
    <div class="grid">
      <div><label for="ca">${T.client.seanceA}</label><select id="ca">${options(0)}</select></div>
      <div><label for="cb">${T.client.seanceB}</label><select id="cb">${options(ss.length - 1)}</select></div>
    </div><div id="cmp"></div>` : '';
  return `<div class="card"><h2>${T.client.evolution}</h2><p class="mut">${T.client.evolutionAide}</p>
    <div class="bars">${barres(ss)}</div>${legendeSensibilite(false)}${comparaison}</div>`;
}

/* ---------- Écran ---------- */

function ligneSeance(s) {
  const n = Object.values(s.zones).filter(v => v > 0).length;
  const pts = s.points.length ? ' · ' + s.points.join(', ') : '';
  return `<a class="item" href="#seance-${s.id}"><div class="between"><strong>${dateLongue(s.date)}</strong>
    <span class="mut">${pluriel(n, T.client.zoneSensible, T.client.zonesSensibles)}${pts}</span></div><div class="mut">${esc(s.motif)}</div></a>`;
}

export function afficherClient(id) {
  const c = client(id);
  if (!c) { allerA('clients'); return; }
  const ss = seancesDe(id);
  const a = age(c.naissance);
  const sousTitre = [a !== null ? a + T.client.ans : '', c.motif].filter(Boolean).map(esc).join(' · ');

  app().innerHTML = `
    <a class="back" href="#clients">${T.client.retour}</a>
    <div class="pagehead"><div><h1>${esc(c.nom)}</h1><div class="mut">${sousTitre}</div></div><button class="pri" id="news">${T.client.nouvelleSeance}</button></div>
    ${c.ci.length ? `<div class="alert"><strong>${T.client.ciSignalees}</strong> ${c.ci.map(esc).join(', ')}</div>` : ''}
    ${c.consent ? '' : `<div class="alert">${T.client.sansConsentement}</div>`}
    <div class="card"><h2>${T.client.seances}</h2><div class="list">${ss.slice().reverse().map(ligneSeance).join('') || `<p class="mut">${T.client.aucuneSeance}</p>`}</div></div>
    ${blocEvolution(ss)}
    <div class="card"><h2>${T.client.fiche}</h2>
      <div class="grid">${CHAMPS_COURTS.map(([k, type]) => `<div><label for="f-${k}">${T.client.champs[k]}</label><input id="f-${k}" data-f="${k}" type="${type || 'text'}" value="${esc(c[k])}"></div>`).join('')}</div>
      ${CHAMPS_LONGS.map(k => `<div style="margin-top:12px"><label for="f-${k}">${T.client.champs[k]}</label><textarea id="f-${k}" data-f="${k}">${esc(c[k])}</textarea></div>`).join('')}
      <h3 style="margin:18px 0 8px;font-size:17px">${T.client.ci}</h3><p class="mut" style="margin-top:0">${T.client.ciAide}</p>
      <div>${CONTRE_INDICATIONS.map(x => `<button class="chip ${c.ci.includes(x) ? 'on' : ''}" data-ci="${esc(x)}" aria-pressed="${c.ci.includes(x)}">${esc(x)}</button>`).join('')}</div>
      <label class="case"><input type="checkbox" id="cons" ${c.consent ? 'checked' : ''}> ${T.client.consentement}${c.consentDate ? T.client.le + dateLongue(c.consentDate) : ''}</label>
      <div class="row" style="margin-top:16px"><button class="pri" id="savec">${T.client.enregistrer}</button><button id="delc">${T.client.supprimer}</button><span id="msg" class="mut"></span></div>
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
    enregistrer(); afficherClient(id); message(T.client.enregistree);
  };
  boutonConfirme('delc', T.commun.confirmerSuppression, () => {
    store.db.clients = store.db.clients.filter(x => x.id !== id);
    store.db.seances = store.db.seances.filter(s => s.clientId !== id);
    enregistrer(); allerA('clients');
  });
  $('news').onclick = () => {
    store.brouillon = { id: identifiant('s'), clientId: id, date: aujourdhui(), motif: '', zones: {}, points: [], notes: { avant: '', obs: '', reactions: '', conseils: '' } };
    allerA('seance-' + store.brouillon.id);
  };
  if (ss.length > 1) {
    const ca = $('ca'), cb = $('cb');
    const maj = () => comparer(ss.find(s => s.id === ca.value), ss.find(s => s.id === cb.value));
    ca.onchange = cb.onchange = maj;
    maj();
  }
}
