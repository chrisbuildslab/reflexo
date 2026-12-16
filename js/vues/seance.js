// Écran « Séance » : carte plantaire à noter, points travaillés, notes.

import { T } from '../textes/index.js';
import { SENSIBILITE } from '../config.js';
import { MODELES_NOTES } from '../donnees/cabinet.js';
import { POINTS, pointParCode } from '../donnees/meridiens.js';
import { store, enregistrer, client, seance } from '../outils/stockage.js';
import { $, $$, app, allerA, boutonConfirme } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { aujourdhui, dateLongue } from '../outils/dates.js';
import { deuxPieds, plante, nomZone, legendeSensibilite } from '../composants/pied.js';
import { activerLoupe, aideLoupe } from '../composants/loupe.js';

const niveaux = T.sensibilite.niveaux;

export function afficherSeance(id) {
  let s = seance(id), nouvelle = false;
  if (!s && store.brouillon && store.brouillon.id === id) { s = store.brouillon; nouvelle = true; }
  if (!s) { allerA('clients'); return; }
  const c = client(s.clientId);
  const cur = structuredClone(s);

  app().innerHTML = `
    <a class="back" href="#client-${c.id}">← ${esc(c.nom)}</a>
    <div class="pagehead"><h1>${nouvelle ? T.seance.nouvelle : T.seance.du + dateLongue(s.date)}</h1></div>
    ${c.ci.length ? `<div class="alert"><strong>${T.seance.attention}</strong> ${c.ci.map(esc).join(', ')}</div>` : ''}
    <div class="card"><div class="grid">
      <div><label for="sd">${T.seance.date}</label><input type="date" id="sd" value="${esc(cur.date)}"></div>
      <div><label for="sm">${T.seance.motif}</label><input id="sm" value="${esc(cur.motif)}" placeholder="${T.seance.motifExemple}"></div>
    </div></div>
    <div class="card"><h2>${T.seance.carte}</h2><p class="mut" style="margin-top:-6px">${T.seance.carteAide}</p>
      <div id="fm"></div>${aideLoupe()}<div id="zinfo" aria-live="polite"></div>${legendeSensibilite()}<div id="zl" style="margin-top:12px"></div></div>
    <div class="card"><h2>${T.seance.points}</h2>
      <input id="pin" list="pl" placeholder="${T.seance.ajouterPoint}" aria-label="${T.seance.ajouterPoint}">
      <datalist id="pl">${POINTS.map(p => `<option value="${p.code} ${p.nom} – ${esc(p.meridien.nom)}">`).join('')}</datalist>
      <div id="pc" style="margin-top:10px"></div></div>
    <div class="card"><h2>${T.seance.notes}</h2>${Object.keys(MODELES_NOTES).map(k => `
      <div style="margin-bottom:14px"><label for="n-${k}">${T.seance.rubriques[k]}</label>
        <div>${MODELES_NOTES[k].map(t => `<button class="chip" data-tp="${k}">${esc(t)}</button>`).join('')}</div>
        <textarea id="n-${k}" data-n="${k}">${esc(cur.notes[k])}</textarea></div>`).join('')}</div>
    <div class="row"><button class="pri" id="ss">${T.seance.enregistrer}</button>${nouvelle ? '' : `<button id="sdel">${T.commun.supprimer}</button>`}<a href="#client-${c.id}" class="back" style="margin:0 8px">${T.commun.annuler}</a></div>`;

  // Carte plantaire
  const dessinerCarte = () => {
    $('fm').innerHTML = deuxPieds(cur.zones, { interactif: true });
    const cles = Object.keys(cur.zones).filter(k => cur.zones[k] > 0).sort((a, b) => cur.zones[b] - cur.zones[a]);
    $('zl').innerHTML = cles.map(k => {
      const couleur = SENSIBILITE.couleurs[cur.zones[k]];
      return `<span class="chip" style="border-color:${couleur}"><i class="pastille-couleur" style="background:${couleur}"></i>${esc(nomZone(k))}</span>`;
    }).join('');
  };
  dessinerCarte();
  const decrire = k => nomZone(k) + ' : ' + niveaux[cur.zones[k] || 0].toLowerCase();
  activerLoupe($('fm'), {
    dessiner: cote => plante(cote, cur.zones),
    surZone: k => {
      const n = ((cur.zones[k] || 0) + 1) % 4;
      if (n) cur.zones[k] = n; else delete cur.zones[k];
      dessinerCarte();
      $('zinfo').textContent = decrire(k);
    },
    info: decrire,
  });
  $('fm').addEventListener('mouseover', e => {
    const k = e.target.dataset?.z;
    if (k) $('zinfo').textContent = decrire(k);
  });

  // Points travaillés
  const dessinerPoints = () => {
    $('pc').innerHTML = cur.points.map(code => {
      const p = pointParCode(code);
      return `<button class="chip on" data-rp="${code}" aria-label="${T.seance.retirer} ${code}">${code}${p ? ' ' + p.nom : ''} ✕</button>`;
    }).join('') || `<span class="mut">${T.seance.aucunPoint}</span>`;
    $$('[data-rp]').forEach(b => b.onclick = () => { cur.points = cur.points.filter(x => x !== b.dataset.rp); dessinerPoints(); });
  };
  dessinerPoints();
  const pin = $('pin');
  pin.onchange = () => {
    const v = pin.value.trim().toLowerCase();
    const p = POINTS.find(p => v.startsWith(p.code.toLowerCase() + ' ') || v === p.code.toLowerCase() || v === p.nom.toLowerCase());
    if (p && !cur.points.includes(p.code)) cur.points.push(p.code);
    pin.value = '';
    dessinerPoints();
  };

  // Notes : les mots proposés s'ajoutent au texte
  $$('[data-tp]').forEach(b => b.onclick = () => {
    const t = $('n-' + b.dataset.tp);
    t.value = (t.value.trim() ? t.value.trim() + ', ' : '') + b.textContent;
  });

  // Enregistrer / supprimer
  $('ss').onclick = () => {
    cur.date = $('sd').value || aujourdhui();
    cur.motif = $('sm').value.trim();
    $$('[data-n]').forEach(t => { cur.notes[t.dataset.n] = t.value.trim(); });
    const i = store.db.seances.findIndex(x => x.id === cur.id);
    if (i >= 0) store.db.seances[i] = cur; else store.db.seances.push(cur);
    store.brouillon = null;
    enregistrer();
    allerA('client-' + c.id);
  };
  boutonConfirme('sdel', T.commun.confirmerSuppression, () => {
    store.db.seances = store.db.seances.filter(x => x.id !== id);
    enregistrer();
    allerA('client-' + c.id);
  });
}
