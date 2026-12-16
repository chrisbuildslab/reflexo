// Loupe pour les petits écrans (téléphone) : toucher un pied l'ouvre agrandi par-dessus la page.
// Sur grand écran, on touche directement les zones, sans loupe.
//
// activerLoupe(conteneur, { dessiner, surZone, info, surFermeture })
//   conteneur      élément qui contient deuxPieds(…) (chaque <figure> porte data-cote)
//   dessiner(cote) HTML du pied agrandi (une plante())
//   surZone(cle)   appelé quand on touche une zone (sur le petit ou le grand pied)
//   info(cle)      texte affiché sous le pied agrandi après un toucher (facultatif)
//   surFermeture() appelé à la fermeture de la loupe, pour redessiner l'écran (facultatif)

import { T } from '../textes/index.js';
import { esc } from '../outils/texte.js';

export const petitEcran = () => window.matchMedia('(max-width: 600px)').matches;

export function activerLoupe(conteneur, { dessiner, surZone, info, surFermeture }) {
  if (!conteneur) return;
  conteneur.addEventListener('click', e => {
    const cle = e.target.dataset?.z;
    if (!petitEcran()) { if (cle) surZone(cle); return; }
    const figure = e.target.closest('[data-cote]');
    if (figure) ouvrir(figure.dataset.cote, { dessiner, surZone, info, surFermeture });
  });
}

function ouvrir(cote, { dessiner, surZone, info, surFermeture }) {
  const fond = document.createElement('div');
  fond.className = 'loupe';
  fond.setAttribute('role', 'dialog');
  fond.setAttribute('aria-modal', 'true');
  fond.innerHTML = `<div class="loupe-boite">
      <div class="between loupe-tete"><strong>${T.loupe.agrandi(cote)}</strong><button class="pri" data-fermer>${T.loupe.fermer}</button></div>
      <div class="loupe-pied int">${dessiner(cote)}</div>
      <div class="loupe-info" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(fond);
  document.body.style.overflow = 'hidden';

  const fermer = () => {
    fond.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', echap);
    if (surFermeture) surFermeture();
  };
  const echap = e => { if (e.key === 'Escape') fermer(); };
  document.addEventListener('keydown', echap);

  fond.addEventListener('click', e => {
    if (e.target === fond || e.target.closest('[data-fermer]')) { fermer(); return; }
    const cle = e.target.dataset?.z;
    if (!cle) return;
    surZone(cle);
    const pied = fond.querySelector('.loupe-pied');
    const defilement = pied.scrollTop;
    pied.innerHTML = dessiner(cote);
    pied.scrollTop = defilement;
    if (info) fond.querySelector('.loupe-info').textContent = info(cle);
  });
  fond.querySelector('[data-fermer]').focus();
}

export const aideLoupe = () => `<p class="mut que-mobile" style="text-align:center;margin:6px 0 0">${esc(T.loupe.aide)}</p>`;
