// Contours dessinés du pied (même repère 200 × 470 que les zones, pied droit, bord intérieur à gauche).

// Plante du pied : la semelle, puis chaque orteil séparé (gros orteil → petit orteil).
export const SEMELLE = 'M60 118 C40 112 24 122 20 150 C16 182 26 214 40 244 C50 266 52 290 48 316 C44 344 40 372 44 404 C50 440 76 462 108 462 C142 462 164 438 166 402 C168 366 162 330 164 296 C166 262 176 232 182 200 C188 168 190 140 184 122 C178 108 164 104 150 106 C128 108 92 120 60 118 Z';
export const ORTEILS = [
  'M24 104 C16 78 20 36 46 22 C66 12 82 30 82 58 C82 84 76 104 62 112 C48 118 30 116 24 104 Z',
  'M86 100 C82 80 84 44 98 36 C110 30 118 44 116 70 C115 90 110 104 100 106 C92 107 88 104 86 100 Z',
  'M118 104 C114 84 118 56 130 50 C141 46 147 60 144 82 C142 98 136 108 128 108 C122 108 119 106 118 104 Z',
  'M146 108 C142 92 146 70 156 66 C166 62 171 76 168 94 C166 106 160 114 154 114 C149 113 147 111 146 108 Z',
  'M168 118 C164 104 168 88 176 86 C185 84 190 96 188 110 C186 120 180 126 175 125 C171 124 169 121 168 118 Z',
];
// Contour complet (semelle + orteils), pour les icônes et les vues sans zones.
export const CONTOUR_PLANTE = [SEMELLE, ...ORTEILS].join(' ');

// Ombre légère de la voûte plantaire (bord intérieur).
export const VOUTE = 'M30 150 C34 200 46 240 50 290';

// Dessus du pied, avec la cheville et les malléoles dans le contour (option C).
export const CONTOUR_DESSUS = 'M64 468 L62 410 C54 400 44 386 46 364 C48 344 56 326 50 292 C38 232 20 165 24 100 C22 60 30 18 52 16 C74 14 80 45 78 80 C80 60 84 30 98 28 C112 26 114 55 112 82 C114 62 118 42 130 41 C142 40 143 66 140 88 C143 70 147 56 157 56 C167 56 168 78 165 98 C168 84 172 76 180 77 C190 78 191 98 186 116 C188 175 178 236 164 292 C158 322 162 348 168 370 C172 392 160 408 146 414 L144 468';

// Repères en pointillé sur le dessus (tendons extenseurs).
export const REPERES_DESSUS = [
  'M100 400 C98 330 92 250 84 110',
  'M112 380 C120 300 130 220 150 120',
];

// Ongles visibles sur le dessus : [cx, cy, rx, ry].
export const ONGLES = [[52, 30, 11, 8], [98, 38, 6, 5], [130, 50, 5, 4], [157, 64, 4, 4], [180, 85, 4, 3]];
