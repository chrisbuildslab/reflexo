// Réglages généraux de l'application.

export const CONFIG = {
  // Style de la carte plantaire : 'B' = trait fin (actuel), 'C' = zones colorées par système.
  styleCarte: 'B',
  // Clé de sauvegarde dans le navigateur. Ne pas changer : les données existantes seraient perdues.
  cleStockage: 'carnet-soins-v1',
  // Format des dates.
  langue: 'fr-CH',
  // Surface minimale (en unités du dessin) pour afficher le nom d'une zone sur la carte.
  surfaceNomZone: 1700,
};

// Couleurs des niveaux de sensibilité (0 = aucune, 1 = légère, 2 = modérée, 3 = forte).
export const SENSIBILITE = {
  couleurs: ['', '#ED93B1', '#D4537E', '#72243E'],
  contour: '#4B1528',
};

// Couleurs des points MTC sur les dessins.
export const POINT = { couleur: '#D4537E', couleurActif: '#72243E' };
