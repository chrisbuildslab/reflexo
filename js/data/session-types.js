// Kinds of care. A session can mix several (2026-12-20): they are stored in session.types.
// Never change an id: it is stored in the sessions.
export const SESSION_TYPES = [
  { id: 'reflexology', icon: 'foot' },
  { id: 'emotional',   icon: 'heart' },
  { id: 'tcm',         icon: 'atlas' },
  { id: 'massage',     icon: 'hand' },
];
const ORDER = SESSION_TYPES.map(t => t.id);

// Practices of a session, in the order above. A session saved before the mix (one "type", or none) still reads right.
export const typesOf = s => {
  const list = s.types && s.types.length ? s.types : [s.type || 'reflexology'];
  return ORDER.filter(id => list.includes(id));
};
export const hasType = (s, id) => typesOf(s).includes(id);
// Sessions that use the foot map (zones and points): reflexology, emotional reflexology, TCM.
export const usesFeet = s => typesOf(s).some(id => id !== 'massage');
