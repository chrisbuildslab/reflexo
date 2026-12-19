// Kinds of session, chosen when a session starts (names in js/i18n/fr.js → sessionTypes).
// Never change an id: it is stored in the sessions. A session without a type is a foot reflexology one.
export const SESSION_TYPES = [
  { id: 'reflexology', icon: 'foot' },
  { id: 'emotional',   icon: 'heart' },
  { id: 'tcm',         icon: 'atlas' },
  { id: 'massage',     icon: 'hand' },
];
export const typeOf = session => session.type || 'reflexology';
