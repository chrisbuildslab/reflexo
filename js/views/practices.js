// "Pratiques" tab: one entry per practice (reflexology, emotional reflexology, TCM, wellness massage).
// To add a practice: a line in PRACTICES (route = its screen in app.js, texts in fr.js → practices).

import { T } from '../i18n/index.js';
import { app } from '../utils/dom.js';
import { icon } from '../components/icons.js';

const P = T.practices;
// ready: false = shown as "Bientôt" until its screen exists.
const PRACTICES = [
  { id: 'reflexology', route: 'map',       icon: 'foot',  ready: true },
  { id: 'emotional',   route: 'emotional', icon: 'heart', ready: false },
  { id: 'tcm',         route: 'atlas',     icon: 'atlas', ready: true },
  { id: 'massage',     route: 'massage',   icon: 'hand',  ready: false },
];

export function showPractices() {
  app().innerHTML = `
    <div class="pagehead"><h1>${P.title}</h1></div>
    <div class="list practices">${PRACTICES.map(p => {
      const inner = `<span class="avatar practice-icon">${icon(p.icon, 'ico small')}</span>
        <span class="item-body"><span class="item-title">${P[p.id].name}</span><br><span class="item-sub">${P[p.id].sub}</span></span>`;
      return p.ready
        ? `<a class="item" href="#${p.route}">${inner}${icon('chevron')}</a>`
        : `<div class="item soon" aria-disabled="true">${inner}<span class="badge-soon">${P.soon}</span></div>`;
    }).join('')}</div>`;
}
