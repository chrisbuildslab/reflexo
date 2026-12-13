// Listes propres au cabinet : à adapter selon votre formation et votre méthode.

// Contre-indications proposées sur la fiche client.
// Attention : le texte sert de valeur enregistrée ; le changer décoche la case chez les clients existants.
export const CONTRE_INDICATIONS = [
  'Grossesse',
  'Thrombose / phlébite',
  'Plaie, infection ou mycose au pied',
  'Fracture ou entorse récente',
  'Fièvre / état infectieux aigu',
  'Diabète avec neuropathie',
  'Traitement anticoagulant',
  'Épilepsie',
  'Pacemaker',
];

// Rubriques de notes de séance et mots proposés pour chacune.
// La clé (avant, obs…) sert à l'enregistrement ; le titre affiché est dans js/textes/fr.js (seance.rubriques).
export const MODELES_NOTES = {
  avant:     ['Fatigue', 'Stress', 'Troubles du sommeil', 'Digestion difficile', 'Douleurs lombaires', 'Maux de tête'],
  obs:       ['Pieds froids', 'Peau sèche', 'Callosités', 'Tensions', 'Œdème léger', 'Cristaux perçus'],
  reactions: ['Détente profonde', 'Bâillements', 'Sensibilité vive', 'Endormissement', 'Émotion', 'Borborygmes'],
  conseils:  ['Bien s’hydrater', 'Repos après la séance', 'Marche douce', 'Automassage de KI1', 'Revoir dans 2 semaines'],
};
