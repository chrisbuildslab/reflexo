// Petits outils sur le texte.

// Échappe un texte avant de l'insérer dans du HTML (toujours l'utiliser pour les données saisies).
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// « 1 zone », « 3 zones ».
export const pluriel = (n, singulier, pluriel = singulier + 's') => `${n} ${n > 1 ? pluriel : singulier}`;

// Identifiant court et unique : préfixe + 7 caractères (lettres et chiffres).
export const identifiant = prefixe => prefixe + Math.random().toString(36).slice(2, 9);
