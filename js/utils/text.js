// Small text helpers.

// Escapes text before inserting it into HTML (always use it for user-entered data).
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "1 zone", "3 zones".
export const plural = (n, singular, pluralForm = singular + 's') => `${n} ${n > 1 ? pluralForm : singular}`;

// Short unique id: prefix + 7 characters (letters and digits).
export const newId = prefix => prefix + Math.random().toString(36).slice(2, 9);
