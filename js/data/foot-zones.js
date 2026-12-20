// Reflex zones of the sole (schematic map, to be checked against your school).
//
// Coordinates: 200 × 470 drawing, toes at the top, heel at the bottom,
// inner edge (big toe) on the left, for both feet (each foot has its own list below).
// On screen the feet are seen from below (practitioner's view): the right foot is drawn mirrored, on the left.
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
  { id: 'adrenal',      name: 'Surrénale',      system: 'nervous', shapes: [circle(90, 220, 6)] },
  { id: 'kidney',       name: 'Rein',           system: 'urinary', shapes: [path('M84 230 C96 226 106 232 106 246 C106 262 102 276 92 280 C82 282 74 272 76 254 C77 242 78 234 84 230 Z')] },
  { id: 'ureter',       name: 'Uretère',        system: 'urinary', shapes: [line('M88 281 C82 300 68 318 58 334')] },
  // Below the waist
  { id: 'transverse-colon', name: 'Côlon transverse', system: 'digestive', shapes: [path('M54 262 C90 266 130 266 150 260 L150 274 C120 280 86 280 54 276 Z')] },
  { id: 'small-intestine',  name: 'Intestin grêle', system: 'digestive', shapes: [path('M60 282 C90 286 120 286 146 280 L146 320 C120 330 88 332 64 326 C58 312 56 296 60 282 Z')] },
  { id: 'bladder',      name: 'Vessie',         system: 'urinary', shapes: [path('M46 336 C56 330 70 334 72 344 C72 354 62 360 52 358 C44 356 42 344 46 336 Z')] },
  // Heel
  { id: 'pelvis',       name: 'Bassin / talon', system: 'skeletal', shapes: [path('M48 372 C80 366 130 366 164 372 C168 400 160 436 132 452 C110 460 80 456 60 440 C46 424 42 396 48 372 Z')] },
  { id: 'sciatic-nerve', name: 'Nerf sciatique', system: 'nervous', shapes: [line('M50 400 C82 395 130 395 162 401')] },
  // Inner edge
  { id: 'spine',        name: 'Colonne vertébrale', system: 'skeletal', shapes: [line('M34 112 C30 150 38 210 52 248 C62 280 60 318 58 352')] },
];

// Right foot only.
const RIGHT = [
  { id: 'liver',        name: 'Foie',              system: 'digestive', shapes: [path('M126 180 C146 182 164 181 180 176 C178 206 172 232 166 250 C150 252 128 248 114 238 C110 222 116 200 126 180 Z')] },
  { id: 'gallbladder',  name: 'Vésicule biliaire', system: 'digestive', shapes: [path('M126 224 C133 219 142 224 140 232 C138 239 129 239 126 233 Z')] },
  { id: 'stomach',      name: 'Estomac',           system: 'digestive', shapes: [path('M30 180 C40 178 52 178 60 182 C62 194 58 204 50 208 C42 210 34 204 32 196 C30 190 29 184 30 180 Z')] },
  { id: 'duodenum',     name: 'Duodénum',          system: 'digestive', shapes: [path('M48 214 C60 214 74 214 80 220 C78 228 66 230 54 228 C48 226 46 220 48 214 Z')] },
  { id: 'pancreas',     name: 'Pancréas',          system: 'digestive', shapes: [path('M110 234 C118 230 128 232 132 240 C130 248 122 251 114 250 C110 248 108 240 110 234 Z')] },
  { id: 'ascending-colon', name: 'Côlon ascendant', system: 'digestive', shapes: [path('M150 258 C160 256 168 258 168 266 L166 298 C162 302 154 302 150 298 Z')] },
  { id: 'ileocecal-valve', name: 'Valve iléo-cæcale', system: 'digestive', shapes: [path('M154 302 C161 299 166 306 162 313 C158 317 151 315 150 309 Z')] },
];

// Left foot only (same coordinates; on screen the left foot is drawn as is, on the right).
const LEFT = [
  { id: 'heart',        name: 'Cœur',             system: 'circulatory', shapes: [path('M84 146 C92 138 110 138 116 148 C118 160 106 168 96 166 C86 164 82 156 84 146 Z')] },
  { id: 'stomach',      name: 'Estomac',          system: 'digestive', shapes: [path('M34 178 C56 176 86 176 104 182 C106 200 100 216 88 222 C66 226 46 220 38 210 C32 200 30 188 34 178 Z')] },
  { id: 'spleen',       name: 'Rate',             system: 'digestive', shapes: [path('M132 182 C150 182 168 182 180 178 C178 202 172 222 166 236 C150 236 136 230 128 220 C126 204 128 192 132 182 Z')] },
  { id: 'pancreas',     name: 'Pancréas',         system: 'digestive', shapes: [path('M58 228 C66 224 76 226 80 234 C80 244 74 250 66 250 C60 248 56 240 58 228 Z')] },
  { id: 'descending-colon', name: 'Côlon descendant', system: 'digestive', shapes: [path('M150 258 C160 256 168 258 168 266 L166 322 C162 328 154 328 150 322 Z')] },
  { id: 'sigmoid-colon',    name: 'Côlon sigmoïde',   system: 'digestive', shapes: [path('M162 330 C166 344 158 358 140 362 C116 366 92 364 70 354 C62 348 66 340 74 342 C94 350 118 352 138 349 C150 346 155 340 155 330 Z')] },
];

// Zones per foot: 'L' = left, 'R' = right.
export const FOOT_ZONES = {
  L: [...SHARED, ...LEFT],
  R: [...SHARED, ...RIGHT],
};
