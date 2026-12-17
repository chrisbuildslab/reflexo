// Écran « Séance » : carte plantaire à noter, points travaillés, notes.

import { T } from '../textes/index.js';
import { SENSIBILITE } from '../config.js';
import { MODELES_NOTES } from '../donnees/cabinet.js';
import { POINTS, pointParCode } from '../donnees/meridiens.js';
import { POINTS_PIED } from '../donnees/points-pied.js';
import { store, enregistrer, client, seance, seancesDe } from '../outils/stockage.js';
import { $, $$, app, allerA, boutonConfirme } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { aujourdhui, dateLongue } from '../outils/dates.js';
import { deuxPieds, plante, dessus, pointsSvg, nomZone, legendeSensibilite } from '../composants/pied.js';
import { activerLoupe, aideLoupe } from '../composants/loupe.js';
import { icone } from '../composants/icones.js';

const niveaux = T.sensibilite.niveaux;
const S = T.seance;

// Mots d'une note séparés par des virgules.
const mots = texte => texte.split(',').map(m => m.trim()).filter(Boolean);

export function afficherSeance(id) {
  let s = seance(id), nouvelle = false;
  if (!s && store.brouillon && store.brouillon.id === id) { s = store.brouillon; nouvelle = true; }
  if (!s) { allerA('clients'); return; }
  const c = client(s.clientId);
  const cur = structuredClone(s);
  // Séance précédente du même client, pour le rappel en pointillé.
  const precedente = seancesDe(c.id).filter(x => x.id !== cur.id && x.date <= cur.date).pop();
  const rappel = precedente ? precedente.zones : null;

  app().innerHTML = `
    <a class="back" href="#client-${c.id}">${icone('retour')}${esc(c.nom)}</a>
    <div class="pagehead"><h1>${nouvelle ? S.nouvelle : S.du + dateLongue(s.date)}</h1></div>
    ${c.ci.length ? `<div class="alert">${icone('alerte')}<span><strong>${S.attention}</strong> ${c.ci.map(esc).join(', ')}</span></div>` : ''}
    <div class="grid" style="margin-bottom:16px">
      <div><label for="sd">${S.date}</label><input type="date" id="sd" value="${esc(cur.date)}"></div>
      <div><label for="sm">${S.motif}</label><input id="sm" value="${esc(cur.motif)}" placeholder="${S.motifExemple}"></div>
    </div>

    <h2>${S.carte}</h2>
    <p class="mut" style="margin:-4px 0 10px">${S.carteAide}</p>
    <div class="pieds-fond"><div id="fm"></div>${aideLoupe()}</div>
    <div id="zinfo" aria-live="polite"></div>${legendeSensibilite()}
    ${precedente ? `<p class="mut" style="text-align:center;margin:6px 0 0">${S.rappel(dateLongue(precedente.date))}</p>` : ''}
    <div id="zl" style="margin-top:12px"></div>

    <h2 class="section">${S.points}</h2>
    <p class="mut" style="margin:-4px 0 10px">${S.pointsAide}</p>
    <div class="pieds-fond" id="pm"></div>
    <div class="recherche" style="margin-top:12px">${icone('chercher')}<input id="pin" type="search" autocomplete="off" placeholder="${S.ajouterPoint}" aria-label="${S.ajouterPoint}"></div>
    <div id="psug" class="lignes" style="margin-top:8px"></div>
    <div id="pc" style="margin-top:10px"></div>

    <h2 class="section">${S.notes}</h2>
    ${Object.keys(MODELES_NOTES).map(k => `
      <div class="card" style="margin-bottom:10px"><label for="n-${k}" style="font-size:15px;color:var(--ink);font-weight:700;margin-bottom:8px">${S.rubriques[k]}</label>
        <div>${MODELES_NOTES[k].map(t => `<button class="chip" data-tp="${k}">${esc(t)}</button>`).join('')}</div>
        <textarea id="n-${k}" data-n="${k}">${esc(cur.notes[k])}</textarea></div>`).join('')}

    <div class="row" style="margin-top:16px"><button class="pri" id="ss" style="flex:1">${S.enregistrer}</button>${nouvelle ? '' : `<button id="sdel">${T.commun.supprimer}</button>`}<a href="#client-${c.id}" class="back">${T.commun.annuler}</a></div>`;

  // Carte plantaire
  const decrire = k => nomZone(k) + ' : ' + niveaux[cur.zones[k] || 0].toLowerCase();
  const dessinerCarte = () => {
    $('fm').innerHTML = deuxPieds(cur.zones, { interactif: true, rappel });
    const cles = Object.keys(cur.zones).filter(k => cur.zones[k] > 0).sort((a, b) => cur.zones[b] - cur.zones[a]);
    $('zl').innerHTML = cles.length ? `<h3 style="margin-bottom:8px">${T.client.zonesNotees}</h3>` + cles.map(k => {
      const n = cur.zones[k];
      return `<button class="chip" data-zn="${k}" style="background:${SENSIBILITE.couleurs[n]};color:${n === 1 ? '#5a1630' : '#fff'}" aria-label="${esc(nomZone(k))} : ${niveaux[n].toLowerCase()}, toucher pour changer">${esc(nomZone(k))} · ${niveaux[n].toLowerCase()}</button>`;
    }).join('') + `<p class="mut" style="margin:2px 0 0">${S.pastillesAide}</p>` : '';
    $$('[data-zn]').forEach(b => b.onclick = () => changerZone(b.dataset.zn));
  };
  // Toucher une zone (sur le pied ou sa pastille) : légère → modérée → forte → effacée.
  function changerZone(k) {
    const n = ((cur.zones[k] || 0) + 1) % 4;
    if (n) cur.zones[k] = n; else delete cur.zones[k];
    dessinerCarte();
    $('zinfo').textContent = decrire(k);
  }
  dessinerCarte();
  activerLoupe($('fm'), {
    dessiner: cote => plante(cote, cur.zones, { rappel }),
    surZone: k => changerZone(k),
    info: decrire,
  });
  $('fm').addEventListener('mouseover', e => { const k = e.target.dataset?.z; if (k) $('zinfo').textContent = decrire(k); });

  // Points travaillés : carte du pied (toucher = cocher / décocher), recherche, pastilles.
  const basculerPoint = code => {
    cur.points = cur.points.includes(code) ? cur.points.filter(x => x !== code) : [...cur.points, code];
    dessinerPoints();
  };
  const dessinerPoints = () => {
    const vue = v => pointsSvg(POINTS_PIED.filter(x => x.vue === v), 'D', cur.points);
    const horsPied = cur.points.filter(code => !POINTS_PIED.some(x => x.code === code));
    $('pm').innerHTML = `<div class="feet">${dessus('D', { pardessus: vue('dessus') })}${plante('D', {}, { sansZones: true, pardessus: vue('plante'), legende: T.pied.plante })}</div>`
      + (horsPied.length ? `<p style="margin:10px 4px 0;font-size:14px"><strong>${S.horsPied}</strong> ${horsPied.map(code => { const p = pointParCode(code); return `${code}${p ? ' ' + p.nom : ''}`; }).join(', ')}</p>` : '');
    $('pc').innerHTML = cur.points.map(code => {
      const p = pointParCode(code);
      return `<button class="chip on" data-rp="${code}" aria-label="${S.retirer} ${code}">${code}${p ? ' ' + p.nom : ''} ${icone('fermer', 'ico petite')}</button>`;
    }).join('') || `<span class="mut">${S.aucunPoint}</span>`;
    $$('[data-rp]').forEach(b => b.onclick = () => basculerPoint(b.dataset.rp));
    $$('#pm [data-p]').forEach(g => g.onclick = () => basculerPoint(g.dataset.p));
  };
  dessinerPoints();

  // Recherche : suggestions maison (la liste déroulante du navigateur ne marche pas partout, ex. iPhone).
  const pin = $('pin');
  const suggerer = () => {
    const q = pin.value.trim().toLowerCase();
    const trouves = q ? POINTS.filter(p => `${p.code} ${p.nom} ${p.meridien.nom} ${p.meridien.abreviation}`.toLowerCase().includes(q)).slice(0, 8) : [];
    $('psug').innerHTML = trouves.map(p => `<button class="ligne" data-sug="${p.code}" style="min-height:48px;padding:8px 12px">
      <span class="corps"><span class="titre">${p.code} ${p.nom}</span> <span class="sous">· ${esc(p.meridien.nom)}</span></span>
      ${cur.points.includes(p.code) ? `<span class="tendance mieux">${S.dejaAjoute}</span>` : icone('plus')}</button>`).join('')
      || (q ? `<p class="mut" style="margin:0">${S.aucunTrouve}</p>` : '');
    $$('[data-sug]').forEach(b => b.onclick = () => {
      if (!cur.points.includes(b.dataset.sug)) basculerPoint(b.dataset.sug);
      pin.value = ''; suggerer(); pin.focus();
    });
  };
  pin.addEventListener('input', suggerer);
  pin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('psug').querySelector('[data-sug]')?.click(); } });

  // Notes : les mots proposés s'ajoutent ou se retirent ; en jaune quand ils sont dans le texte.
  const marquer = k => {
    const presents = mots($('n-' + k).value).map(m => m.toLowerCase());
    $$(`[data-tp="${k}"]`).forEach(b => b.classList.toggle('jaune', presents.includes(b.textContent.toLowerCase())));
  };
  Object.keys(MODELES_NOTES).forEach(k => { marquer(k); $('n-' + k).addEventListener('input', () => marquer(k)); });
  $$('[data-tp]').forEach(b => b.onclick = () => {
    const k = b.dataset.tp, t = $('n-' + k), mot = b.textContent;
    const liste = mots(t.value);
    const i = liste.findIndex(m => m.toLowerCase() === mot.toLowerCase());
    if (i >= 0) liste.splice(i, 1); else liste.push(mot);
    t.value = liste.join(', ');
    marquer(k);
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
