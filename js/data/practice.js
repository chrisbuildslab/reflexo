// Practice-specific lists: adapt them to your training and method.

// Contraindications offered on the client file.
// The id is what is stored for the client: never change an existing id (the box would be unticked for existing clients).
// The label is the text shown on screen and can be changed freely.
export const CONTRAINDICATIONS = [
  { id: 'pregnancy',      label: 'Grossesse' },
  { id: 'thrombosis',     label: 'Thrombose / phlébite' },
  { id: 'foot-wound',     label: 'Plaie, infection ou mycose au pied' },
  { id: 'recent-injury',  label: 'Fracture ou entorse récente' },
  { id: 'fever',          label: 'Fièvre / état infectieux aigu' },
  { id: 'diabetic-neuropathy', label: 'Diabète avec neuropathie' },
  { id: 'anticoagulant',  label: 'Traitement anticoagulant' },
  { id: 'epilepsy',       label: 'Épilepsie' },
  { id: 'pacemaker',      label: 'Pacemaker' },
];

// Label of a stored contraindication (an unknown value is shown as it is).
export const contraindicationLabel = id => CONTRAINDICATIONS.find(c => c.id === id)?.label || id;

// Session note sections and the words offered for each one.
// The key (before, observations…) is what is stored; the displayed title is in js/i18n/fr.js (session.sections).
export const NOTE_TEMPLATES = {
  before:       ['Fatigue', 'Stress', 'Troubles du sommeil', 'Digestion difficile', 'Douleurs lombaires', 'Maux de tête'],
  observations: ['Pieds froids', 'Peau sèche', 'Callosités', 'Tensions', 'Œdème léger', 'Cristaux perçus'],
  reactions:    ['Détente profonde', 'Bâillements', 'Sensibilité vive', 'Endormissement', 'Émotion', 'Borborygmes'],
  advice:       ['Bien s’hydrater', 'Repos après la séance', 'Marche douce', 'Automassage de KI1', 'Revoir dans 2 semaines'],
};
