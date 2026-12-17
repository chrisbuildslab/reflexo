// Réglages généraux de l'application.

export const CONFIG = {
  // Style de la carte plantaire :
  //   'plein' = zones grises pleines, noms au toucher (actuel, style C de l'interface)
  //   'B'     = trait fin, zones en pointillé, noms des grandes zones écrits
  //   'C'     = zones colorées par système
  styleCarte: 'plein',
  // Clé de sauvegarde dans le navigateur. Ne pas changer : les données existantes seraient perdues.
  cleStockage: 'carnet-soins-v1',
  // Format des dates.
  langue: 'fr-CH',
  // Nombre de clients récents sur l'accueil.
  clientsRecents: 3,
  // Surface minimale (en unités du dessin) pour afficher le nom d'une zone sur la carte.
  surfaceNomZone: 1700,
};

// Couleurs des niveaux de sensibilité (0 = aucune, 1 = légère, 2 = modérée, 3 = forte).
export const SENSIBILITE = {
  couleurs: ['', '#ED93B1', '#D4537E', '#72243E'],
  contour: '#4B1528',
};

// Couleurs des points MTC sur les dessins.
// Repos : bleu ardoise discret ; actif (sélectionné ou travaillé) : rose, comme la sensibilité.
export const POINT = { couleur: 'var(--point-repos)', couleurActif: '#D4537E' };
