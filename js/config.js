// Réglages généraux de l'application.

export const CONFIG = {
  // Style de la carte plantaire :
  //   'plein' = zones grises pleines, noms au toucher (actuel, style C de l'interface)
  //   'B'     = trait fin, zones en pointillé, noms des grandes zones écrits
  //   'C'     = zones colorées par système
  styleCarte: 'plein',
  // Clés de stockage dans le navigateur. Ne pas changer : les données existantes seraient perdues.
  cleStockage: 'carnet-soins-v1',           // ancien format en clair (migré puis effacé au premier mot de passe)
  cleStockageChiffre: 'carnet-soins-v2',    // données chiffrées
  // Sécurité
  verrouillageMinutes: 5,                   // verrouillage automatique après ce temps sans utilisation
  motDePasseMin: 12,                        // longueur minimale d'un NOUVEAU mot de passe (les anciens restent valables)
  // Sauvegarde vers Cloudflare R2, par le worker du site (même adresse que le site).
  urlSauvegarde: '/api/backup',
  delaiSauvegardeAuto: 3000,                // ms après le dernier enregistrement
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
