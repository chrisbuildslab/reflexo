// Icônes au trait (24 × 24), dessinées en SVG dans le code : aucune dépendance extérieure.
// Tracés d'après Tabler Icons (licence MIT), sauf « pied » (contour maison).
// Utilisation : icone('accueil') → <svg …>. Pour ajouter une icône : une entrée dans TRACES.

import { CONTOUR_PLANTE } from '../data/foot-outlines.js';

const TRACES = {
  accueil:   ['M5 12l-2 0l9 -9l9 9l-2 0', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7', 'M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6'],
  clients:   ['M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2', 'M16 3.13a4 4 0 0 1 0 7.75', 'M21 21v-2a4 4 0 0 0 -3 -3.85'],
  atlas:     ['M8 16l2 -6l6 -2l-2 6l-6 2', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0'],
  revision:  ['M22 9l-10 -4l-10 4l10 4l10 -4v6', 'M6 10.6v5.4a6 3 0 0 0 12 0v-5.4'],
  plus:      ['M12 5l0 14', 'M5 12l14 0'],
  retour:    ['M15 6l-6 6l6 6'],
  suite:     ['M9 6l6 6l-6 6'],
  chercher:  ['M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M21 21l-6 -6'],
  alerte:    ['M12 9v4', 'M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z', 'M12 16h.01'],
  horloge:   ['M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M12 7v5l3 3'],
  fermer:    ['M18 6l-12 12', 'M6 6l12 12'],
  cadenas:   ['M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z', 'M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0', 'M8 11v-4a4 4 0 1 1 8 0v4'],
  nuage:     ['M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878', 'M9 15l3 -3l3 3', 'M12 12v9'],
  fichier:   ['M14 3v4a1 1 0 0 0 1 1h4', 'M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z'],
};

export function icone(nom, classe = 'ico') {
  if (nom === 'pied') {
    // Contour de la plante, rempli, réduit dans un carré 24 × 24.
    return `<svg class="${classe}" viewBox="-135 -5 470 470" aria-hidden="true"><path d="${CONTOUR_PLANTE}" fill="currentColor"/></svg>`;
  }
  const traces = TRACES[nom] || [];
  return `<svg class="${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${traces.map(d => `<path d="${d}"/>`).join('')}</svg>`;
}
