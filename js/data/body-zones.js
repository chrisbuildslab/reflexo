// Body silhouette for wellness massage: front and back views, 120 × 260 drawing, centre x = 60.
//
// Each zone: id (stored in sessions as 'F:chest', 'B:calf-l'… never change it afterwards), name,
// path. Zones with pair: true exist on both sides: the path is drawn for the left side of the
// drawing and mirrored for the other; their ids end in -l / -r (the person's left and right).
// On the front view the person's right is on the drawing's left; on the back view it is the other way.

const FRONT = [
  { id: 'face', name: 'Visage', path: 'M60 4 C68 4 73 11 73 20 C73 30 67 37 60 37 C53 37 47 30 47 20 C47 11 52 4 60 4 Z' },
  { id: 'neck', name: 'Cou', path: 'M54 37 C56 39 64 39 66 37 L67 46 C63 48 57 48 53 46 Z' },
  { id: 'chest', name: 'Poitrine', path: 'M53 49 C57 51 63 51 67 49 L76 52 C80 54 81 58 81 64 L81 84 L39 84 L39 64 C39 58 40 54 44 52 Z' },
  { id: 'shoulder', name: 'Épaule', pair: true, path: 'M52 46 C44 47 36 48 32 52 C28 56 27 61 28 66 L38 64 C39 58 40 54 44 52 L52 50 Z' },
  { id: 'abdomen', name: 'Ventre', path: 'M39 86 L81 86 C80 96 80 104 82 112 L38 112 C40 104 40 96 39 86 Z' },
  { id: 'hip', name: 'Hanche', pair: true, path: 'M37 114 L58 114 L58 132 L36 132 C34 126 35 120 37 114 Z' },
  { id: 'arm', name: 'Bras', pair: true, path: 'M28 68 L38 66 C37 76 35 88 33 98 L24 97 C24 87 26 76 28 68 Z' },
  { id: 'forearm', name: 'Avant-bras', pair: true, path: 'M24 99 L33 100 C31 111 28 122 26 131 L18 130 C19 120 21 109 24 99 Z' },
  { id: 'hand', name: 'Main', pair: true, path: 'M18 132 L26 133 C27 139 26 146 22 149 C18 150 14 146 14 141 C14 137 16 134 18 132 Z' },
  { id: 'thigh', name: 'Cuisse', pair: true, path: 'M36 134 L58 134 C58 152 57 170 56 186 L42 186 C39 170 36 152 36 134 Z' },
  { id: 'shin', name: 'Jambe', pair: true, path: 'M42 189 L56 189 C56 206 55 222 54 238 L45 238 C43 222 42 206 42 189 Z' },
  { id: 'foot', name: 'Pied', pair: true, path: 'M45 240 L54 240 C56 244 57 249 55 252 C51 254 44 254 41 252 C40 248 42 243 45 240 Z' },
];

const P = id => FRONT.find(z => z.id === id).path;

const BACK = [
  { id: 'scalp', name: 'Tête', path: P('face') },
  { id: 'nape', name: 'Nuque', path: P('neck') },
  { id: 'upper-back', name: 'Haut du dos', path: P('chest') },
  { id: 'trapezius', name: 'Trapèze', pair: true, path: P('shoulder') },
  { id: 'lower-back', name: 'Bas du dos', path: P('abdomen') },
  { id: 'glute', name: 'Fessier', pair: true, path: P('hip') },
  { id: 'arm', name: 'Bras', pair: true, path: P('arm') },
  { id: 'forearm', name: 'Avant-bras', pair: true, path: P('forearm') },
  { id: 'hand', name: 'Main', pair: true, path: P('hand') },
  { id: 'hamstring', name: 'Arrière de la cuisse', pair: true, path: P('thigh') },
  { id: 'calf', name: 'Mollet', pair: true, path: P('shin') },
  { id: 'sole', name: 'Plante du pied', pair: true, path: P('foot') },
];

export const BODY_VIEWS = { F: FRONT, B: BACK };

// Zone key → displayed name ("Mollet droit", "Haut du dos").
export function bodyZoneName(key) {
  const [view, rest] = key.split(':');
  const side = rest.endsWith('-l') ? 'l' : rest.endsWith('-r') ? 'r' : '';
  const id = side ? rest.slice(0, -2) : rest;
  const z = (BODY_VIEWS[view] || []).find(x => x.id === id);
  if (!z) return key;
  const feminine = ['shoulder', 'hip', 'hand', 'thigh', 'shin', 'sole'].includes(id);
  if (!side) return z.name;
  return `${z.name} ${side === 'l' ? 'gauche' : feminine ? 'droite' : 'droit'}`;
}

// Key of a paired zone drawn on the drawing's left (mirrored = false) or right half.
// Front view: the drawing's left is the person's right; back view: the person's left.
export const pairKey = (view, id, mirrored) => `${view}:${id}-${(view === 'F') === mirrored ? 'l' : 'r'}`;
