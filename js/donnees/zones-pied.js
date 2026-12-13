// Zones réflexes de la plante du pied (carte schématique, à valider selon l'école).
//
// Coordonnées : dessin de 200 × 470, orteils en haut, talon en bas,
// décrit pour le PIED DROIT avec le bord intérieur (gros orteil) à gauche.
// Le pied gauche est dessiné en miroir.
//
// Pour ajouter une zone : ajouter une ligne dans la bonne liste avec
//   id        identifiant unique, sans espace ni accent (il sert de clé dans les séances : ne pas le changer ensuite)
//   nom       nom affiché
//   systeme   clé de SYSTEMES ci-dessous
//   formes    une ou plusieurs formes : rect(x, y, largeur, hauteur), ellipse(cx, cy, rx, ry), cercle(cx, cy, r), trace('M…')

import { rect, ellipse, cercle, trace } from '../outils/formes.js';

// Systèmes du corps : nom et couleur (utilisée par le style C).
export const SYSTEMES = {
  resp: { nom: 'Respiratoire', couleur: '#9FE1CB' },
  dig:  { nom: 'Digestif', couleur: '#FAC775' },
  uri:  { nom: 'Urinaire', couleur: '#B5D4F4' },
  nerv: { nom: 'Tête, nerfs et glandes', couleur: '#CECBF6' },
  sq:   { nom: 'Squelette', couleur: '#F5C4B3' },
  circ: { nom: 'Cœur et circulation', couleur: '#F7C1C1' },
};

// Zones présentes sur les deux pieds.
const COMMUNES = [
  { id: 'tete',     nom: 'Tête / cerveau',          systeme: 'nerv', formes: [ellipse(48, 38, 20, 20)] },
  { id: 'hypo',     nom: 'Hypophyse',               systeme: 'nerv', formes: [cercle(48, 64, 6)] },
  { id: 'sinus',    nom: 'Sinus',                   systeme: 'resp', formes: [cercle(96, 44, 8), cercle(127, 54, 7), cercle(154, 68, 6), cercle(177, 86, 6)] },
  { id: 'cou',      nom: 'Cou / gorge',             systeme: 'resp', formes: [rect(26, 84, 44, 14)] },
  { id: 'yeux',     nom: 'Yeux',                    systeme: 'nerv', formes: [rect(84, 88, 56, 12)] },
  { id: 'oreilles', nom: 'Oreilles',                systeme: 'nerv', formes: [rect(144, 100, 42, 12)] },
  { id: 'thyro',    nom: 'Thyroïde',                systeme: 'nerv', formes: [ellipse(46, 124, 18, 12)] },
  { id: 'poumons',  nom: 'Poumons / bronches',      systeme: 'resp', formes: [rect(72, 116, 96, 44)] },
  { id: 'epaule',   nom: 'Épaule',                  systeme: 'sq',   formes: [ellipse(178, 140, 9, 20)] },
  { id: 'plexus',   nom: 'Plexus solaire',          systeme: 'nerv', formes: [cercle(92, 176, 9)] },
  { id: 'surr',     nom: 'Surrénale',               systeme: 'nerv', formes: [cercle(100, 236, 6)] },
  { id: 'rein',     nom: 'Rein',                    systeme: 'uri',  formes: [ellipse(100, 262, 13, 18)] },
  { id: 'transv',   nom: 'Côlon transverse',        systeme: 'dig',  formes: [rect(60, 286, 108, 13)] },
  { id: 'grele',    nom: 'Intestin grêle',          systeme: 'dig',  formes: [rect(72, 302, 72, 38)] },
  { id: 'vessie',   nom: 'Vessie',                  systeme: 'uri',  formes: [ellipse(58, 340, 12, 10)] },
  { id: 'bassin',   nom: 'Bassin / nerf sciatique', systeme: 'sq',   formes: [ellipse(105, 412, 46, 32)] },
  { id: 'colonne',  nom: 'Colonne vertébrale',      systeme: 'sq',   formes: [trace('M27 104 C21 150 25 200 46 248 C55 278 52 318 49 352')] },
];

// Zones du pied droit seulement.
const DROIT = [
  { id: 'foie',     nom: 'Foie',              systeme: 'dig', formes: [rect(104, 170, 70, 56)] },
  { id: 'vb',       nom: 'Vésicule biliaire', systeme: 'dig', formes: [cercle(142, 214, 7)] },
  { id: 'estomac',  nom: 'Estomac',           systeme: 'dig', formes: [rect(40, 170, 42, 26)] },
  { id: 'duod',     nom: 'Duodénum',          systeme: 'dig', formes: [rect(44, 199, 38, 14)] },
  { id: 'pancreas', nom: 'Pancréas',          systeme: 'dig', formes: [rect(58, 216, 40, 11)] },
  { id: 'asc',      nom: 'Côlon ascendant',   systeme: 'dig', formes: [rect(150, 230, 17, 56)] },
  { id: 'ileo',     nom: 'Valve iléo-cæcale', systeme: 'dig', formes: [cercle(158, 306, 7)] },
];

// Zones du pied gauche seulement (mêmes coordonnées, le dessin est retourné).
const GAUCHE = [
  { id: 'coeur',    nom: 'Cœur',             systeme: 'circ', formes: [ellipse(100, 152, 16, 11)] },
  { id: 'estomac',  nom: 'Estomac',          systeme: 'dig',  formes: [rect(40, 170, 58, 40)] },
  { id: 'rate',     nom: 'Rate',             systeme: 'dig',  formes: [rect(128, 172, 46, 40)] },
  { id: 'pancreas', nom: 'Pancréas',         systeme: 'dig',  formes: [rect(58, 214, 52, 11)] },
  { id: 'desc',     nom: 'Côlon descendant', systeme: 'dig',  formes: [rect(150, 299, 17, 42)] },
  { id: 'sigm',     nom: 'Côlon sigmoïde',   systeme: 'dig',  formes: [rect(76, 346, 92, 11)] },
];

// Zones par pied : 'G' = gauche, 'D' = droit.
export const ZONES_PIED = {
  G: [...COMMUNES, ...GAUCHE],
  D: [...COMMUNES, ...DROIT],
};
