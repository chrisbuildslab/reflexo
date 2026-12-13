// Formes géométriques des dessins (coordonnées du dessin du pied : 200 × 470).
// Utilisées pour décrire les zones dans js/donnees/, puis pour les dessiner en SVG.

export const rect = (x, y, l, h) => ({ type: 'rect', x, y, l, h });
export const ellipse = (cx, cy, rx, ry) => ({ type: 'ellipse', cx, cy, rx, ry });
export const cercle = (cx, cy, r) => ({ type: 'cercle', cx, cy, r });
export const trace = d => ({ type: 'trace', d });   // ligne libre (ex. colonne vertébrale)

// Surface approximative, pour dessiner les petites zones par-dessus les grandes.
export function surface(f) {
  if (f.type === 'rect') return f.l * f.h;
  if (f.type === 'ellipse') return Math.PI * f.rx * f.ry;
  if (f.type === 'cercle') return Math.PI * f.r * f.r;
  return 0;
}

// Centre de la forme, pour y écrire un nom.
export function centre(f) {
  if (f.type === 'rect') return [f.x + f.l / 2, f.y + f.h / 2];
  if (f.type === 'trace') return [0, 0];
  return [f.cx, f.cy];
}

// Le point (x, y) est-il dans la forme ?
export function contient(f, x, y) {
  if (f.type === 'rect') return x >= f.x && x <= f.x + f.l && y >= f.y && y <= f.y + f.h;
  if (f.type === 'ellipse') return ((x - f.cx) / f.rx) ** 2 + ((y - f.cy) / f.ry) ** 2 <= 1;
  if (f.type === 'cercle') return (x - f.cx) ** 2 + (y - f.cy) ** 2 <= f.r ** 2;
  return false;
}

// Élément SVG de la forme, avec des attributs en plus.
export function svgForme(f, attrs = '') {
  if (f.type === 'rect') return `<rect x="${f.x}" y="${f.y}" width="${f.l}" height="${f.h}" rx="6" ${attrs}/>`;
  if (f.type === 'ellipse') return `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" ${attrs}/>`;
  if (f.type === 'cercle') return `<circle cx="${f.cx}" cy="${f.cy}" r="${f.r}" ${attrs}/>`;
  return `<path d="${f.d}" ${attrs}/>`;
}
