// Reflex zones of the sole (schematic map, to be checked against your school).
//
// Coordinates: 200 × 470 drawing, toes at the top, heel at the bottom,
// described for the RIGHT FOOT with the inner edge (big toe) on the left.
// The left foot is drawn mirrored.
//
// Guide lines (see GUIDE_LINES): toe base y≈103, diaphragm y≈172, waist y≈258, heel y≈364.
//
// To add a zone: add a line to the right list with
//   id      unique id, lowercase with dashes (it is the key stored in sessions: never change it afterwards)
//   name    displayed name
//   system  key of SYSTEMS below
//   shapes  one or more shapes: path('M… Z') free-form area, line('M…') stroke,
//           or rect(x, y, w, h), ellipse(cx, cy, rx, ry), circle(cx, cy, r)

import { circle, line, path } from '../utils/shapes.js';

// Body systems: name and colour (used by the 'system' map style).
export const SYSTEMS = {
  respiratory: { name: 'Respiratoire', color: '#9FE1CB' },
  digestive:   { name: 'Digestif', color: '#FAC775' },
  urinary:     { name: 'Urinaire', color: '#B5D4F4' },
  nervous:     { name: 'Tête, nerfs et glandes', color: '#CECBF6' },
  skeletal:    { name: 'Squelette', color: '#F5C4B3' },
  circulatory: { name: 'Cœur et circulation', color: '#F7C1C1' },
};

// Guide lines of reflexology charts (optional display).
export const GUIDE_LINES = [
  { y: 103, name: 'Base des orteils' },
  { y: 172, name: 'Diaphragme' },
  { y: 258, name: 'Taille' },
  { y: 364, name: 'Talon' },
];

// Zones present on both feet.
const SHARED = [
  // Toes: head and sinuses
  { id: 'head',         name: 'Tête / cerveau', system: 'nervous', shapes: [path('M30 60 C30 40 42 28 54 28 C68 28 76 42 74 62 C72 78 62 86 52 86 C40 86 30 76 30 60 Z')] },
  { id: 'pituitary',    name: 'Hypophyse',      system: 'nervous', shapes: [circle(52, 58, 6)] },
  { id: 'sinuses',      name: 'Sinus',          system: 'respiratory', shapes: [
    path('M90 52 C92 42 106 40 110 52 C112 62 106 70 100 70 C94 70 90 64 90 52 Z'),
    path('M122 64 C124 56 136 54 139 64 C140 72 134 78 130 78 C125 78 122 72 122 64 Z'),
    path('M149 78 C151 71 161 70 163 78 C164 85 159 90 156 90 C152 90 149 85 149 78 Z'),
    path('M171 96 C172 90 181 90 183 96 C184 102 180 106 177 106 C173 106 171 102 171 96 Z')] },
  { id: 'neck',         name: 'Cou / gorge',    system: 'respiratory', shapes: [path('M26 94 C34 102 50 106 68 102 L76 94 C76 104 70 112 60 114 C46 116 32 110 26 102 Z')] },
  // Toe base
  { id: 'eyes',         name: 'Yeux',           system: 'nervous', shapes: [path('M84 108 C100 112 120 112 142 112 C144 120 140 126 130 126 C112 126 96 124 86 120 Z')] },
  { id: 'ears',         name: 'Oreilles',       system: 'nervous', shapes: [path('M146 114 C156 114 168 118 178 122 C178 130 170 134 160 132 C152 130 146 126 146 120 Z')] },
  // Ball of the foot (down to the diaphragm)
  { id: 'thyroid',      name: 'Thyroïde',       system: 'nervous', shapes: [path('M24 124 C32 118 48 118 62 122 C66 134 62 148 50 154 C38 156 26 150 22 140 Z')] },
  { id: 'lungs',        name: 'Poumons / bronches', system: 'respiratory', shapes: [path('M66 128 C96 134 140 136 180 132 C184 146 182 160 178 170 C150 176 110 176 70 168 C64 154 62 140 66 128 Z')] },
  { id: 'shoulder',     name: 'Épaule',         system: 'skeletal', shapes: [path('M182 128 C189 138 189 160 183 176 C178 170 177 150 178 136 Z')] },
  // Below the diaphragm
  { id: 'solar-plexus', name: 'Plexus solaire', system: 'nervous', shapes: [path('M96 176 C108 172 124 172 128 182 C130 192 118 198 106 196 C96 194 92 184 96 176 Z')] },
  { id: 'adrenal',      name: 'Surrénale',      system: 'nervous', shapes: [circle(104, 246, 5)] },
  { id: 'kidney',       name: 'Rein',           system: 'urinary', shapes: [path('M98 250 C106 246 114 250 114 260 C114 272 110 284 102 286 C94 286 90 276 92 262 C93 255 94 252 98 250 Z')] },
  { id: 'ureter',       name: 'Uretère',        system: 'urinary', shapes: [line('M100 287 C94 306 80 324 64 338')] },
  // Below the waist
  { id: 'transverse-colon', name: 'Côlon transverse', system: 'digestive', shapes: [path('M54 262 C90 266 130 266 150 260 L150 274 C120 280 86 280 54 276 Z')] },
  { id: 'small-intestine',  name: 'Intestin grêle', system: 'digestive', shapes: [path('M60 282 C90 286 120 286 146 280 L146 320 C120 330 88 332 64 326 C58 312 56 296 60 282 Z')] },
  { id: 'bladder',      name: 'Vessie',         system: 'urinary', shapes: [path('M46 336 C56 330 70 334 72 344 C72 354 62 360 52 358 C44 356 42 344 46 336 Z')] },
  // Heel
  { id: 'pelvis',       name: 'Bassin / talon', system: 'skeletal', shapes: [path('M48 372 C80 366 130 366 164 372 C168 400 160 436 132 452 C110 460 80 456 60 440 C46 424 42 396 48 372 Z')] },
  { id: 'sciatic-nerve', name: 'Nerf sciatique', system: 'nervous', shapes: [line('M50 382 C82 377 130 377 162 383')] },
  // Inner edge
  { id: 'spine',        name: 'Colonne vertébrale', system: 'skeletal', shapes: [line('M34 112 C30 150 38 210 52 248 C62 280 60 318 58 352')] },
];

// Right foot only.
const RIGHT = [
  { id: 'liver',        name: 'Foie',              system: 'digestive', shapes: [path('M132 178 C150 180 168 180 180 176 C178 206 172 232 166 250 C150 252 132 246 122 238 C118 220 122 196 132 178 Z')] },
  { id: 'gallbladder',  name: 'Vésicule biliaire', system: 'digestive', shapes: [path('M143 226 C150 221 159 226 157 234 C155 241 146 241 143 235 Z')] },
  { id: 'stomach',      name: 'Estomac',           system: 'digestive', shapes: [path('M34 178 C50 176 70 176 86 180 C88 192 84 204 76 210 C62 214 46 210 40 202 C34 194 32 186 34 178 Z')] },
  { id: 'duodenum',     name: 'Duodénum',          system: 'digestive', shapes: [path('M48 214 C60 214 74 214 80 220 C78 228 66 230 54 228 C48 226 46 220 48 214 Z')] },
  { id: 'pancreas',     name: 'Pancréas',          system: 'digestive', shapes: [path('M84 224 C96 220 108 222 116 230 C114 238 104 241 94 240 C88 238 84 232 84 224 Z')] },
  { id: 'ascending-colon', name: 'Côlon ascendant', system: 'digestive', shapes: [path('M150 258 C160 256 168 258 168 266 L166 326 C162 332 154 332 150 326 Z')] },
  { id: 'ileocecal-valve', name: 'Valve iléo-cæcale', system: 'digestive', shapes: [path('M155 334 C162 331 167 338 163 345 C159 349 152 347 151 341 Z')] },
];

// Left foot only (same coordinates, the drawing is mirrored).
const LEFT = [
  { id: 'heart',        name: 'Cœur',             system: 'circulatory', shapes: [path('M84 146 C92 138 110 138 116 148 C118 160 106 168 96 166 C86 164 82 156 84 146 Z')] },
  { id: 'stomach',      name: 'Estomac',          system: 'digestive', shapes: [path('M34 178 C56 176 86 176 104 182 C106 200 100 216 88 222 C66 226 46 220 38 210 C32 200 30 188 34 178 Z')] },
  { id: 'spleen',       name: 'Rate',             system: 'digestive', shapes: [path('M132 182 C150 182 168 182 180 178 C178 202 172 222 166 236 C150 236 136 230 128 220 C126 204 128 192 132 182 Z')] },
  { id: 'pancreas',     name: 'Pancréas',         system: 'digestive', shapes: [path('M80 226 C98 224 116 226 122 234 C120 242 104 244 92 242 C84 240 80 234 80 226 Z')] },
  { id: 'descending-colon', name: 'Côlon descendant', system: 'digestive', shapes: [path('M150 258 C160 256 168 258 168 266 L166 322 C162 328 154 328 150 322 Z')] },
  { id: 'sigmoid-colon',    name: 'Côlon sigmoïde',   system: 'digestive', shapes: [path('M78 330 C104 336 136 336 162 328 C164 338 158 346 146 347 C122 349 98 347 80 342 Z')] },
];

// Zones per foot: 'L' = left, 'R' = right.
export const FOOT_ZONES = {
  L: [...SHARED, ...LEFT],
  R: [...SHARED, ...RIGHT],
};
