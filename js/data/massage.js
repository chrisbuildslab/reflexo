// Wellness massage: pressures, oils and example protocols (the practitioner adds their own,
// stored in db.protocols). Contents are common practice, to be adapted to your training.
//
// Oil: id (stored in sessions and protocols: never change it), name, kind ('carrier' or 'essential'),
//      use (short), caution (short text), avoid: contraindication ids (js/data/practice.js) that call for care.

export const PRESSURES = [
  { id: 'soft', name: 'Douce' },
  { id: 'medium', name: 'Moyenne' },
  { id: 'firm', name: 'Ferme' },
];
export const pressureName = id => PRESSURES.find(p => p.id === id)?.name || '';

export const OILS = [
  { id: 'sweet-almond', name: 'Amande douce', kind: 'carrier', use: 'Huile de base polyvalente, nourrissante', caution: 'Éviter en cas d’allergie aux fruits à coque.', avoid: [] },
  { id: 'apricot-kernel', name: 'Noyau d’abricot', kind: 'carrier', use: 'Fluide, peaux sensibles et visage', caution: '', avoid: [] },
  { id: 'jojoba', name: 'Jojoba', kind: 'carrier', use: 'Ne graisse pas, se conserve bien', caution: '', avoid: [] },
  { id: 'macadamia', name: 'Macadamia', kind: 'carrier', use: 'Pénétrante, jambes et circulation', caution: 'Éviter en cas d’allergie aux fruits à coque.', avoid: [] },
  { id: 'arnica', name: 'Macérât d’arnica', kind: 'carrier', use: 'Muscles fatigués, après l’effort', caution: 'Jamais sur une plaie ou une peau lésée.', avoid: ['foot-wound'] },
  { id: 'calendula', name: 'Macérât de calendula', kind: 'carrier', use: 'Peaux sensibles ou irritées', caution: '', avoid: [] },
  { id: 'lavender', name: 'Lavande vraie', kind: 'essential', use: 'Détente, sommeil', caution: 'Toujours diluée.', avoid: ['pregnancy'] },
  { id: 'petitgrain', name: 'Petit grain bigarade', kind: 'essential', use: 'Apaisante, stress', caution: 'Toujours diluée.', avoid: ['pregnancy'] },
  { id: 'marjoram', name: 'Marjolaine à coquilles', kind: 'essential', use: 'Détente musculaire et nerveuse', caution: 'Toujours diluée.', avoid: ['pregnancy'] },
  { id: 'lemon-eucalyptus', name: 'Eucalyptus citronné', kind: 'essential', use: 'Muscles et articulations', caution: 'Toujours diluée.', avoid: ['pregnancy'] },
  { id: 'wintergreen', name: 'Gaulthérie', kind: 'essential', use: 'Courbatures, tensions', caution: 'Déconseillée avec des anticoagulants, en cas d’allergie à l’aspirine et pendant la grossesse.', avoid: ['pregnancy', 'anticoagulant'] },
  { id: 'peppermint', name: 'Menthe poivrée', kind: 'essential', use: 'Effet frais, jambes lourdes, sur petite surface', caution: 'Petite surface seulement. Déconseillée pendant la grossesse et en cas d’épilepsie.', avoid: ['pregnancy', 'epilepsy'] },
];
export const oilById = id => OILS.find(o => o.id === id);
export const oilName = id => oilById(id)?.name || id;

// Oils that call for care with this client's contraindications: [{ oil, reasons: [contraindication id] }].
export const oilWarnings = (oilIds, contraindications) => oilIds
  .map(id => oilById(id)).filter(Boolean)
  .map(oil => ({ oil, reasons: oil.avoid.filter(c => contraindications.includes(c)) }))
  .filter(w => w.reasons.length);

// Example protocols, always available (built in, not editable: "Copier" makes an editable one).
export const BUILTIN_PROTOCOLS = [
  { id: 'p-back', builtin: true, name: 'Relaxant du dos', minutes: 30, pressure: 'soft', oils: ['sweet-almond', 'lavender'],
    steps: ['Accueil : mains posées, quelques respirations ensemble', 'Effleurages sur tout le dos pour répartir l’huile', 'Pétrissage des trapèzes et des épaules', 'Lissages de part et d’autre de la colonne, du bas vers le haut', 'Travail du bas du dos et du haut des fessiers', 'Effleurages enveloppants pour terminer'] },
  { id: 'p-neck', builtin: true, name: 'Nuque et épaules', minutes: 15, pressure: 'medium', oils: ['arnica', 'marjoram'],
    steps: ['Effleurages des épaules vers la nuque', 'Pétrissage des trapèzes', 'Pressions glissées le long de la nuque', 'Étirement doux du cou, côté par côté', 'Effleurages de fin'] },
  { id: 'p-legs', builtin: true, name: 'Jambes légères', minutes: 20, pressure: 'soft', oils: ['macadamia', 'peppermint'],
    avoid: ['thrombosis'],
    steps: ['Effleurages des pieds vers les cuisses, toujours vers le cœur', 'Pressions glissées sur les mollets', 'Drainage doux de l’arrière des genoux', 'Remontées le long des cuisses', 'Effleurages de fin, jambes surélevées si possible'] },
  { id: 'p-full', builtin: true, name: 'Massage complet', minutes: 60, pressure: 'medium', oils: ['sweet-almond', 'petitgrain'],
    steps: ['Dos : effleurages, pétrissages, lissages', 'Arrière des jambes', 'Retournement, nuque et épaules', 'Bras et mains', 'Avant des jambes et pieds', 'Ventre, en cercles dans le sens des aiguilles d’une montre', 'Visage et cuir chevelu', 'Effleurages enveloppants et temps de repos'] },
];
