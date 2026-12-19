// "Réflexologie émotionnelle" page (Pratiques tab): the five elements, their emotions and reflex zones.

import { T } from '../i18n/index.js';
import { EMOTION_ELEMENTS, elementById, elementZonesCss } from '../data/emotions.js';
import { ELEMENTS, pointByCode } from '../data/meridians.js';
import { FOOT_ZONES } from '../data/foot-zones.js';
import { $$, app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { bothFeet } from '../components/foot.js';
import { icon } from '../components/icons.js';

const E = T.emotional;
let current = 'wood';

const zoneLabel = id => (FOOT_ZONES.L.find(z => z.id === id) || FOOT_ZONES.R.find(z => z.id === id))?.name || id;

export function showEmotional() {
  const el = elementById(current);
  const strong = ELEMENTS[el.id].color;
  app().innerHTML = `
    <a class="back" href="#practices">${icon('back')}${T.practices.back}</a>
    <div class="pagehead"><h1>${E.title}</h1></div>
    <div class="elements" role="group" aria-label="${E.pick}">${EMOTION_ELEMENTS.map(x => `
      <button class="element${x.id === current ? ' on' : ''}" data-element="${x.id}" aria-pressed="${x.id === current}"><i style="background:${x.soft}"></i>${ELEMENTS[x.id].name}</button>`).join('')}</div>
    <div class="card">
      <div class="eyebrow-el" style="color:${strong}">${ELEMENTS[el.id].name} · ${esc(el.organs)}</div>
      <div class="emotion-title">${esc(el.emotion)}</div>
      <div class="muted">${E.balance} ${esc(el.balance)}</div>
      <style>${elementZonesCss('#emotion-feet', [el])}</style>
      <div id="emotion-feet" style="margin-top:12px">${bothFeet({}, { small: true })}</div>
      <div>${el.zones.map(z => `<span class="chip static">${esc(zoneLabel(z))}</span>`).join('')}</div>
    </div>
    <div class="card" style="margin-top:12px"><strong>${E.tips}</strong>
      <ul class="tips">
        <li>${E.tipZones}</li>
        <li>${E.tipPoints} ${el.points.map(p => `<a href="#atlas">${p}</a>${pointByCode(p) ? ` (${esc(pointByCode(p).name)})` : ''}`).join(', ')}</li>
        <li>${E.tipQuestions}<br>${el.questions.map(q => `« ${esc(q)} »`).join('<br>')}</li>
      </ul>
    </div>
    <p class="muted" style="margin-top:10px">${E.note}</p>`;
  $$('[data-element]').forEach(b => b.onclick = () => { current = b.dataset.element; showEmotional(); });
}
