// "Quiz" screen (opened from Settings → Révision): questions on reflex zones and TCM.
// To add a question type: write a function that returns
// { question, figure?, answers, right, explanation } and add it to TCM_QUESTIONS or REFLEXOLOGY_QUESTIONS.

import { T } from '../i18n/index.js';
import { MERIDIANS, POINTS, ELEMENTS, elementName } from '../data/meridians.js';
import { FOOT_ZONES } from '../data/foot-zones.js';
import { $, $$, app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { pickOne, choices } from '../utils/random.js';
import { bothFeet, sortedZones, zoneKey } from '../components/foot.js';
import { icon } from '../components/icons.js';

const Q = T.quiz;
const clockMeridians = () => MERIDIANS.filter(m => m.hours);

const REFLEXOLOGY_QUESTIONS = [
  () => {
    const side = pickOne(['L', 'R']), z = pickOne(sortedZones(side));
    const names = [...FOOT_ZONES.L, ...FOOT_ZONES.R].map(x => x.name);
    return { question: Q.qZone, figure: bothFeet({}, { highlight: zoneKey(side, z.id), noLabels: true }),
      answers: choices(z.name, names), right: z.name, explanation: Q.aZone(z.name.toLowerCase(), T.foot[side]) };
  },
];

const TCM_QUESTIONS = [
  () => { const p = pickOne(POINTS); return { question: Q.qLocation(p.code), answers: choices(p.location, POINTS.map(x => x.location)), right: p.location, explanation: Q.aLocation(p) }; },
  () => { const p = pickOne(POINTS); return { question: Q.qCode(p.name), answers: choices(p.code, POINTS.map(x => x.code)), right: p.code, explanation: Q.aCode(p) }; },
  () => {
    const m = pickOne(clockMeridians()), element = elementName(m);
    return { question: Q.qElement(m), answers: choices(element, Object.values(ELEMENTS).map(e => e.name)), right: element, explanation: Q.aElement(m, element) };
  },
  () => {
    const ms = clockMeridians(), m = pickOne(ms), h = T.atlas.hours(m.hours);
    return { question: Q.qHours(m), answers: choices(h, ms.map(x => T.atlas.hours(x.hours))), right: h, explanation: Q.aHours(m, h) };
  },
];

// Mixed mode: twice as many reflexology questions as TCM ones.
function newQuestion(mode) {
  const family = mode === 'mixed' ? pickOne(['reflexology', 'reflexology', 'tcm']) : mode;
  return pickOne(family === 'reflexology' ? REFLEXOLOGY_QUESTIONS : TCM_QUESTIONS)();
}

let state = { mode: 'mixed', right: 0, total: 0, q: null, answered: false, picked: null };

// Score of the current session (shown on the home screen).
export const quizScore = () => ({ right: state.right, total: state.total });

export function showQuiz() {
  if (!state.q) { state.q = newQuestion(state.mode); state.answered = false; }
  const q = state.q;
  const cls = (a, i) => !state.answered ? '' : a === q.right ? 'correct' : state.picked === i ? 'wrong' : 'other';

  app().innerHTML = `
    <a class="back" href="#settings">${icon('back')}${T.settings.title}</a>
    <div class="pagehead"><h1>${Q.title}</h1><span class="chip yellow" style="margin:0;font-weight:700">${Q.score}${state.right} / ${state.total}</span></div>
    <div class="segments" role="group">${Object.entries(Q.modes).map(([k, name]) => `<button class="${state.mode === k ? 'on' : ''}" data-quiz-mode="${k}" aria-pressed="${state.mode === k}">${name}</button>`).join('')}</div>
    <div class="card"><h2>${esc(q.question)}</h2>${q.figure ? `<div style="margin:8px 0 14px;background:var(--surf);border-radius:14px;padding:10px">${q.figure}</div>` : ''}
      <div class="answers">${q.answers.map((a, i) => `<button data-answer="${i}" class="${cls(a, i)}" ${state.answered ? 'disabled' : ''}>${esc(a)}</button>`).join('')}</div>
      ${state.answered ? `<p style="margin:16px 0 10px"><strong>${q.answers[state.picked] === q.right ? Q.right : Q.wrong}</strong> ${esc(q.explanation)}</p><button class="pri large" id="next-question">${Q.next}</button>` : ''}
    </div>
    <p class="sample">${T.common.schematic}</p>`;

  $$('[data-quiz-mode]').forEach(b => b.onclick = () => { state = { mode: b.dataset.quizMode, right: 0, total: 0, q: null }; showQuiz(); });
  $$('[data-answer]').forEach(b => b.onclick = () => {
    if (state.answered) return;
    state.picked = +b.dataset.answer; state.answered = true; state.total++;
    if (q.answers[state.picked] === q.right) state.right++;
    showQuiz();
  });
  const next = $('next-question');
  if (next) next.onclick = () => { state.q = null; showQuiz(); };
}
