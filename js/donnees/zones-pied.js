// Zones réflexes de la plante du pied (carte schématique, à valider selon l'école).
//
// Coordonnées : dessin de 200 × 470, orteils en haut, talon en bas,
// décrit pour le PIED DROIT avec le bord intérieur (gros orteil) à gauche.
// Le pied gauche est dessiné en miroir.
//
// Lignes repères (voir LIGNES_REPERES) : base des orteils y≈103, diaphragme y≈172, taille y≈258, talon y≈364.
//
// Pour ajouter une zone : ajouter une ligne dans la bonne liste avec
//   id        identifiant unique, sans espace ni accent (il sert de clé dans les séances : ne pas le changer ensuite)
//   nom       nom affiché
//   systeme   clé de SYSTEMES ci-dessous
//   formes    une ou plusieurs formes : chemin('M… Z') surface libre, trace('M…') ligne,
//             ou rect(x, y, l, h), ellipse(cx, cy, rx, ry), cercle(cx, cy, r)

import { cercle, trace, chemin } from '../outils/formes.js';

// Systèmes du corps : nom et couleur (utilisée par le style C).
export const SYSTEMES = {
  resp: { nom: 'Respiratoire', couleur: '#9FE1CB' },
  dig:  { nom: 'Digestif', couleur: '#FAC775' },
  uri:  { nom: 'Urinaire', couleur: '#B5D4F4' },
  nerv: { nom: 'Tête, nerfs et glandes', couleur: '#CECBF6' },
  sq:   { nom: 'Squelette', couleur: '#F5C4B3' },
  circ: { nom: 'Cœur et circulation', couleur: '#F7C1C1' },
};

// Lignes repères des planches de réflexologie (affichables en option).
export const LIGNES_REPERES = [
  { y: 103, nom: 'Base des orteils' },
  { y: 172, nom: 'Diaphragme' },
  { y: 258, nom: 'Taille' },
  { y: 364, nom: 'Talon' },
];

// Zones présentes sur les deux pieds.
const COMMUNES = [
  // Orteils : tête et sinus
  { id: 'tete',     nom: 'Tête / cerveau', systeme: 'nerv', formes: [chemin('M30 60 C30 40 42 28 54 28 C68 28 76 42 74 62 C72 78 62 86 52 86 C40 86 30 76 30 60 Z')] },
  { id: 'hypo',     nom: 'Hypophyse',      systeme: 'nerv', formes: [cercle(52, 58, 6)] },
  { id: 'sinus',    nom: 'Sinus',          systeme: 'resp', formes: [
    chemin('M90 52 C92 42 106 40 110 52 C112 62 106 70 100 70 C94 70 90 64 90 52 Z'),
    chemin('M122 64 C124 56 136 54 139 64 C140 72 134 78 130 78 C125 78 122 72 122 64 Z'),
    chemin('M149 78 C151 71 161 70 163 78 C164 85 159 90 156 90 C152 90 149 85 149 78 Z'),
    chemin('M171 96 C172 90 181 90 183 96 C184 102 180 106 177 106 C173 106 171 102 171 96 Z')] },
  { id: 'cou',      nom: 'Cou / gorge',    systeme: 'resp', formes: [chemin('M26 94 C34 102 50 106 68 102 L76 94 C76 104 70 112 60 114 C46 116 32 110 26 102 Z')] },
  // Base des orteils
  { id: 'yeux',     nom: 'Yeux',           systeme: 'nerv', formes: [chemin('M84 108 C100 112 120 112 142 112 C144 120 140 126 130 126 C112 126 96 124 86 120 Z')] },
  { id: 'oreilles', nom: 'Oreilles',       systeme: 'nerv', formes: [chemin('M146 114 C156 114 168 118 178 122 C178 130 170 134 160 132 C152 130 146 126 146 120 Z')] },
  // Coussinet sous les orteils (jusqu'au diaphragme)
  { id: 'thyro',    nom: 'Thyroïde',       systeme: 'nerv', formes: [chemin('M24 124 C32 118 48 118 62 122 C66 134 62 148 50 154 C38 156 26 150 22 140 Z')] },
  { id: 'poumons',  nom: 'Poumons / bronches', systeme: 'resp', formes: [chemin('M66 128 C96 134 140 136 180 132 C184 146 182 160 178 170 C150 176 110 176 70 168 C64 154 62 140 66 128 Z')] },
  { id: 'epaule',   nom: 'Épaule',         systeme: 'sq',   formes: [chemin('M182 128 C189 138 189 160 183 176 C178 170 177 150 178 136 Z')] },
  // Sous le diaphragme
  { id: 'plexus',   nom: 'Plexus solaire', systeme: 'nerv', formes: [chemin('M96 176 C108 172 124 172 128 182 C130 192 118 198 106 196 C96 194 92 184 96 176 Z')] },
  { id: 'surr',     nom: 'Surrénale',      systeme: 'nerv', formes: [cercle(104, 246, 5)] },
  { id: 'rein',     nom: 'Rein',           systeme: 'uri',  formes: [chemin('M98 250 C106 246 114 250 114 260 C114 272 110 284 102 286 C94 286 90 276 92 262 C93 255 94 252 98 250 Z')] },
  { id: 'uretere',  nom: 'Uretère',        systeme: 'uri',  formes: [trace('M100 287 C94 306 80 324 64 338')] },
  // Sous la taille
  { id: 'transv',   nom: 'Côlon transverse', systeme: 'dig', formes: [chemin('M54 262 C90 266 130 266 150 260 L150 274 C120 280 86 280 54 276 Z')] },
  { id: 'grele',    nom: 'Intestin grêle', systeme: 'dig',  formes: [chemin('M60 282 C90 286 120 286 146 280 L146 320 C120 330 88 332 64 326 C58 312 56 296 60 282 Z')] },
  { id: 'vessie',   nom: 'Vessie',         systeme: 'uri',  formes: [chemin('M46 336 C56 330 70 334 72 344 C72 354 62 360 52 358 C44 356 42 344 46 336 Z')] },
  // Talon
  { id: 'bassin',   nom: 'Bassin / talon', systeme: 'sq',   formes: [chemin('M48 372 C80 366 130 366 164 372 C168 400 160 436 132 452 C110 460 80 456 60 440 C46 424 42 396 48 372 Z')] },
  { id: 'sciatique', nom: 'Nerf sciatique', systeme: 'nerv', formes: [trace('M50 382 C82 377 130 377 162 383')] },
  // Bord intérieur
  { id: 'colonne',  nom: 'Colonne vertébrale', systeme: 'sq', formes: [trace('M34 112 C30 150 38 210 52 248 C62 280 60 318 58 352')] },
];

// Zones du pied droit seulement.
const DROIT = [
  { id: 'foie',     nom: 'Foie',              systeme: 'dig', formes: [chemin('M132 178 C150 180 168 180 180 176 C178 206 172 232 166 250 C150 252 132 246 122 238 C118 220 122 196 132 178 Z')] },
  { id: 'vb',       nom: 'Vésicule biliaire', systeme: 'dig', formes: [chemin('M143 226 C150 221 159 226 157 234 C155 241 146 241 143 235 Z')] },
  { id: 'estomac',  nom: 'Estomac',           systeme: 'dig', formes: [chemin('M34 178 C50 176 70 176 86 180 C88 192 84 204 76 210 C62 214 46 210 40 202 C34 194 32 186 34 178 Z')] },
  { id: 'duod',     nom: 'Duodénum',          systeme: 'dig', formes: [chemin('M48 214 C60 214 74 214 80 220 C78 228 66 230 54 228 C48 226 46 220 48 214 Z')] },
  { id: 'pancreas', nom: 'Pancréas',          systeme: 'dig', formes: [chemin('M84 224 C96 220 108 222 116 230 C114 238 104 241 94 240 C88 238 84 232 84 224 Z')] },
  { id: 'asc',      nom: 'Côlon ascendant',   systeme: 'dig', formes: [chemin('M150 258 C160 256 168 258 168 266 L166 326 C162 332 154 332 150 326 Z')] },
  { id: 'ileo',     nom: 'Valve iléo-cæcale', systeme: 'dig', formes: [chemin('M155 334 C162 331 167 338 163 345 C159 349 152 347 151 341 Z')] },
];

// Zones du pied gauche seulement (mêmes coordonnées, le dessin est retourné).
const GAUCHE = [
  { id: 'coeur',    nom: 'Cœur',             systeme: 'circ', formes: [chemin('M84 146 C92 138 110 138 116 148 C118 160 106 168 96 166 C86 164 82 156 84 146 Z')] },
  { id: 'estomac',  nom: 'Estomac',          systeme: 'dig',  formes: [chemin('M34 178 C56 176 86 176 104 182 C106 200 100 216 88 222 C66 226 46 220 38 210 C32 200 30 188 34 178 Z')] },
  { id: 'rate',     nom: 'Rate',             systeme: 'dig',  formes: [chemin('M132 182 C150 182 168 182 180 178 C178 202 172 222 166 236 C150 236 136 230 128 220 C126 204 128 192 132 182 Z')] },
  { id: 'pancreas', nom: 'Pancréas',         systeme: 'dig',  formes: [chemin('M80 226 C98 224 116 226 122 234 C120 242 104 244 92 242 C84 240 80 234 80 226 Z')] },
  { id: 'desc',     nom: 'Côlon descendant', systeme: 'dig',  formes: [chemin('M150 258 C160 256 168 258 168 266 L166 322 C162 328 154 328 150 322 Z')] },
  { id: 'sigm',     nom: 'Côlon sigmoïde',   systeme: 'dig',  formes: [chemin('M78 330 C104 336 136 336 162 328 C164 338 158 346 146 347 C122 349 98 347 80 342 Z')] },
];

// Zones par pied : 'G' = gauche, 'D' = droit.
export const ZONES_PIED = {
  G: [...COMMUNES, ...GAUCHE],
  D: [...COMMUNES, ...DROIT],
};
