// Position des points MTC sur les dessins du pied (pied droit, repère 200 × 470).
// vue : 'dessus' ou 'plante'. Le code doit exister dans js/donnees/meridiens.js.
// etiquette (facultatif) : où écrire le code par rapport au point — 'droite' (défaut à gauche du dessin), 'gauche', 'dessus', 'dessous'.

export const POINTS_PIED = [
  { code: 'LR2',   vue: 'dessus', x: 84, y: 108, etiquette: 'gauche' },
  { code: 'LR3',   vue: 'dessus', x: 88, y: 160 },
  { code: 'ST44',  vue: 'dessus', x: 117, y: 110, etiquette: 'dessous' },
  { code: 'GB41',  vue: 'dessus', x: 158, y: 182, etiquette: 'gauche' },
  { code: 'SP3',   vue: 'dessus', x: 24, y: 160 },
  { code: 'BL67',  vue: 'dessus', x: 186, y: 100, etiquette: 'dessus' },
  { code: 'KI1',  vue: 'plante', x: 108, y: 140 },
];
