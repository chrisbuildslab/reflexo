// Écran « Révision » : questions sur les zones réflexes et la MTC.
// Pour ajouter un type de question : écrire une fonction qui renvoie
// { question, figure?, reponses, bonne, explication } et l'ajouter à QUESTIONS_MTC ou QUESTIONS_REFLEXO.

import { T } from '../textes/index.js';
import { MERIDIENS, POINTS, ELEMENTS } from '../donnees/meridiens.js';
import { ZONES_PIED } from '../donnees/zones-pied.js';
import { $, $$, app } from '../outils/dom.js';
import { esc } from '../outils/texte.js';
import { auHasard, choix } from '../outils/hasard.js';
import { deuxPieds, zonesTriees, cleZone } from '../composants/pied.js';

const R = T.revision;
const meridiensHoraires = () => MERIDIENS.filter(m => m.heures);

const QUESTIONS_REFLEXO = [
  () => {
    const cote = auHasard(['G', 'D']), z = auHasard(zonesTriees(cote));
    const noms = [...ZONES_PIED.G, ...ZONES_PIED.D].map(x => x.nom);
    return { question: R.qZone, figure: deuxPieds({}, { surbrillance: cleZone(cote, z.id), sansNoms: true }),
      reponses: choix(z.nom, noms), bonne: z.nom, explication: R.exZone(z.nom.toLowerCase(), T.pied[cote]) };
  },
];

const QUESTIONS_MTC = [
  () => { const p = auHasard(POINTS); return { question: R.qLoc(p.code), reponses: choix(p.loc, POINTS.map(x => x.loc)), bonne: p.loc, explication: R.exLoc(p) }; },
  () => { const p = auHasard(POINTS); return { question: R.qCode(p.nom), reponses: choix(p.code, POINTS.map(x => x.code)), bonne: p.code, explication: R.exCode(p) }; },
  () => { const m = auHasard(meridiensHoraires()); return { question: R.qElement(m), reponses: choix(m.element, Object.keys(ELEMENTS)), bonne: m.element, explication: R.exElement(m) }; },
  () => {
    const ms = meridiensHoraires(), m = auHasard(ms), h = T.atlas.heures(m.heures);
    return { question: R.qHeure(m), reponses: choix(h, ms.map(x => T.atlas.heures(x.heures))), bonne: h, explication: R.exHeure(m, h) };
  },
];

// Mode mélangé : deux fois plus de questions de réflexologie que de MTC.
function nouvelleQuestion(mode) {
  const famille = mode === 'mix' ? auHasard(['r', 'r', 'm']) : mode;
  return auHasard(famille === 'r' ? QUESTIONS_REFLEXO : QUESTIONS_MTC)();
}

let etat = { mode: 'mix', justes: 0, total: 0, q: null, repondu: false, choisi: null };

// Score de la session en cours (affiché sur l'accueil).
export const scoreRevision = () => ({ justes: etat.justes, total: etat.total });

export function afficherRevision() {
  if (!etat.q) { etat.q = nouvelleQuestion(etat.mode); etat.repondu = false; }
  const q = etat.q;
  const classe = (r, i) => !etat.repondu ? '' : r === q.bonne ? 'juste' : etat.choisi === i ? 'faux' : 'autre';

  app().innerHTML = `
    <div class="pagehead"><h1>${R.titre}</h1><span class="chip jaune" style="margin:0;font-weight:700">${R.score}${etat.justes} / ${etat.total}</span></div>
    <div class="segments" role="group">${Object.entries(R.modes).map(([k, nom]) => `<button class="${etat.mode === k ? 'on' : ''}" data-qm="${k}" aria-pressed="${etat.mode === k}">${nom}</button>`).join('')}</div>
    <div class="card"><h2>${esc(q.question)}</h2>${q.figure ? `<div style="margin:8px 0 14px;background:var(--surf);border-radius:14px;padding:10px">${q.figure}</div>` : ''}
      <div class="reponses">${q.reponses.map((r, i) => `<button data-o="${i}" class="${classe(r, i)}" ${etat.repondu ? 'disabled' : ''}>${esc(r)}</button>`).join('')}</div>
      ${etat.repondu ? `<p style="margin:16px 0 10px"><strong>${q.reponses[etat.choisi] === q.bonne ? R.exact : R.faux}</strong> ${esc(q.explication)}</p><button class="pri large" id="nx">${R.suivante}</button>` : ''}
    </div>
    <p class="sample">${T.commun.schematique}</p>`;

  $$('[data-qm]').forEach(b => b.onclick = () => { etat = { mode: b.dataset.qm, justes: 0, total: 0, q: null }; afficherRevision(); });
  $$('[data-o]').forEach(b => b.onclick = () => {
    if (etat.repondu) return;
    etat.choisi = +b.dataset.o; etat.repondu = true; etat.total++;
    if (q.reponses[etat.choisi] === q.bonne) etat.justes++;
    afficherRevision();
  });
  const nx = $('nx');
  if (nx) nx.onclick = () => { etat.q = null; afficherRevision(); };
}
