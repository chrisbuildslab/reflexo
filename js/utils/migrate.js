// Converts data saved by older versions of the app to the current format.
//
// Version 1 (before the code was translated, Dec. 2026) used French names:
//   { clients: [{ nom, naissance, tel, motif, antecedents, traitements, ci: [label] }],
//     seances: [{ motif, zones: { 'G:foie': n }, notes: { avant, obs, reactions, conseils } }],
//     reglages: { sauvegardeAuto, cleR2 } }
// Version 2 (current): see the description at the top of js/utils/storage.js.
//
// migrate() is called on every data load (unlock, restore, old unencrypted data), so old backups still open.
// The tables below are frozen: they describe the old format and must not follow later changes.

export const SCHEMA_VERSION = 2;

const ZONE_IDS = {
  tete: 'head', hypo: 'pituitary', sinus: 'sinuses', cou: 'neck', yeux: 'eyes', oreilles: 'ears',
  thyro: 'thyroid', poumons: 'lungs', epaule: 'shoulder', plexus: 'solar-plexus', surr: 'adrenal',
  rein: 'kidney', uretere: 'ureter', transv: 'transverse-colon', grele: 'small-intestine', vessie: 'bladder',
  bassin: 'pelvis', sciatique: 'sciatic-nerve', colonne: 'spine',
  foie: 'liver', vb: 'gallbladder', estomac: 'stomach', duod: 'duodenum', pancreas: 'pancreas',
  asc: 'ascending-colon', ileo: 'ileocecal-valve',
  coeur: 'heart', rate: 'spleen', desc: 'descending-colon', sigm: 'sigmoid-colon',
};
const SIDES = { G: 'L', D: 'R' };

// Old contraindications were stored as their displayed text.
const CONTRAINDICATION_IDS = {
  'Grossesse': 'pregnancy',
  'Thrombose / phlébite': 'thrombosis',
  'Plaie, infection ou mycose au pied': 'foot-wound',
  'Fracture ou entorse récente': 'recent-injury',
  'Fièvre / état infectieux aigu': 'fever',
  'Diabète avec neuropathie': 'diabetic-neuropathy',
  'Traitement anticoagulant': 'anticoagulant',
  'Épilepsie': 'epilepsy',
  'Pacemaker': 'pacemaker',
};

// 'G:foie' → 'R:liver' (an unknown zone keeps its id, only the side is converted).
function zoneKey(key) {
  const [side, id] = String(key).split(':');
  return `${SIDES[side] || side}:${ZONE_IDS[id] || id}`;
}

function clientV1(c) {
  return {
    id: c.id, name: c.nom ?? '', birthDate: c.naissance ?? '', phone: c.tel ?? '', email: c.email ?? '',
    reason: c.motif ?? '', history: c.antecedents ?? '', treatments: c.traitements ?? '',
    contraindications: (c.ci || []).map(t => CONTRAINDICATION_IDS[t] || t),
  };
}

function sessionV1(s) {
  const n = s.notes || {};
  return {
    id: s.id, clientId: s.clientId, date: s.date, reason: s.motif ?? '',
    zones: Object.fromEntries(Object.entries(s.zones || {}).map(([k, v]) => [zoneKey(k), v])),
    points: s.points || [],
    notes: { before: n.avant ?? '', observations: n.obs ?? '', reactions: n.reactions ?? '', advice: n.conseils ?? '' },
  };
}

// Returns the data in the current format (the object passed in is not modified).
export function migrate(db) {
  if (!db || typeof db !== 'object') return db;
  if (db.schema >= SCHEMA_VERSION) return db;
  const old = db.reglages || {};
  return {
    schema: SCHEMA_VERSION,
    clients: (db.clients || []).map(clientV1),
    sessions: (db.seances || []).map(sessionV1),
    settings: { autoBackup: old.sauvegardeAuto ?? true, backupKey: old.cleR2 ?? '' },
  };
}
