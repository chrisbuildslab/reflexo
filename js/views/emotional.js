// "Réflexologie émotionnelle" page (Pratiques tab): the five elements, their emotions and reflex zones.

import { T } from '../i18n/index.js';
import { EMOTION_ELEMENTS, elementById, elementZonesCss, elementsOfZone } from '../data/emotions.js';
import { ELEMENTS, pointByCode } from '../data/meridians.js';
import { FOOT_ZONES } from '../data/foot-zones.js';
import { $, $$, app } from '../utils/dom.js';
import { esc } from '../utils/text.js';
import { bothFeet, sole } from '../components/foot.js';
import { enableMagnifier, magnifierHelp } from '../components/magnifier.js';
import { icon } from '../components/icons.js';

const E = T.emotional;
let current = 'wood';
let picked = null;   // zone id chosen on the feet or in the chips (both feet), null = none

const zoneLabel = id => (FOOT_ZONES.L.find(z => z.id === id) || FOOT_ZONES.R.find(z => z.id === id))?.name || id;

// Text about the chosen zone: its name and the element(s) it belongs to (plain text inside the magnifier).
function pickedInfo(plain = false) {
  if (!picked) return plain ? '' : `<p class="muted" style="margin:8px 0 0">${E.touchZone}</p>`;
  const els = elementsOfZone(picked);
  const what = els.length
    ? els.map(x => `${ELEMENTS[x.id].name} · ${x.emotion.toLowerCase()}`).join(' ; ')
    : E.noElement;
  if (plain) return `${zoneLabel(picked)} — ${what}`;
  return `<div class="zone-answer"><strong>${esc(zoneLabel(picked))}</strong><br>${els.length
    ? els.map(x => `<span style="color:${ELEMENTS[x.id].color};font-weight:700">${ELEMENTS[x.id].name}</span> · ${esc(x.organs)} · ${esc(x.emotion.toLowerCase())}`).join('<br>')
    : `<span class="muted">${E.noElement}</span>`}</div>`;
}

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
      <style>${elementZonesCss(['#emotion-feet', '.magnifier'], [el])}
        ${picked ? `#emotion-feet [data-z$=":${picked}"]:not(.line-target), .magnifier [data-z$=":${picked}"]:not(.line-target) { stroke: var(--ink) !important; stroke-width: 4 !important; }` : ''}</style>
      <div class="feet-panel" style="margin-top:12px"><div id="emotion-feet">${bothFeet({}, { interactive: true })}</div>${magnifierHelp()}</div>
      <div>${el.zones.map(z => `<button class="chip${picked === z ? ' on' : ''}" data-pick-zone="${z}" aria-pressed="${picked === z}">${esc(zoneLabel(z))}</button>`).join('')}</div>
      <div id="zone-answer" aria-live="polite">${pickedInfo()}</div>
    </div>
    <div class="card" style="margin-top:12px"><strong>${E.tips}</strong>
      <ul class="tips">
        <li>${E.tipZones}</li>
        <li>${E.tipPoints} ${el.points.map(p => `<a href="#atlas">${p}</a>${pointByCode(p) ? ` (${esc(pointByCode(p).name)})` : ''}`).join(', ')}</li>
        <li>${E.tipQuestions}<br>${el.questions.map(q => `« ${esc(q)} »`).join('<br>')}</li>
      </ul>
    </div>
    <p class="muted" style="margin-top:10px">${E.note}</p>`;
  $$('[data-element]').forEach(b => b.onclick = () => { current = b.dataset.element; picked = null; showEmotional(); });
  // Organ → zone: a chip outlines its zone on both feet (touch again to clear).
  $$('[data-pick-zone]').forEach(b => b.onclick = () => { picked = picked === b.dataset.pickZone ? null : b.dataset.pickZone; showEmotional(); });
  // Zone → organ and element: touching a zone names it, and shows the element it belongs to.
  let touched = false;
  const pickZone = key => {
    const id = key.split(':')[1];
    picked = picked === id ? null : id;
    const els = picked ? elementsOfZone(picked) : [];
    if (els.length && !els.some(x => x.id === current)) current = els[0].id;
    touched = true;
  };
  enableMagnifier($('emotion-feet'), {
    draw: side => sole(side, {}),
    onZone: key => { pickZone(key); if (!document.querySelector('.magnifier')) showEmotional(); else refreshMagnifier(); },
    info: () => pickedInfo(true),
    onClose: () => { if (touched) showEmotional(); },
  });
  // Inside the magnifier, keep the outline and the colours in step without closing it.
  const refreshMagnifier = () => {
    const style = document.querySelector('#app .card style');
    if (style) style.textContent = elementZonesCss(['#emotion-feet', '.magnifier'], [elementById(current)])
      + (picked ? `\n.magnifier [data-z$=":${picked}"]:not(.line-target) { stroke: var(--ink) !important; stroke-width: 4 !important; }` : '');
  };
}
