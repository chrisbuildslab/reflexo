// Dates au format 'AAAA-MM-JJ' (date locale, sans fuseau).
import { CONFIG } from '../config.js';

const deux = n => String(n).padStart(2, '0');
export const versIso = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
export const aujourdhui = () => versIso(new Date());
export const ilYa = jours => { const d = new Date(); d.setDate(d.getDate() - jours); return versIso(d); };

const lire = s => new Date(s + 'T12:00');
export const dateLongue = s => s ? lire(s).toLocaleDateString(CONFIG.langue, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
export const dateCourte = s => s ? lire(s).toLocaleDateString(CONFIG.langue, { day: 'numeric', month: 'short' }) : '';

export function age(naissance) {
  if (!naissance) return null;
  const n = lire(naissance), now = new Date();
  let a = now.getFullYear() - n.getFullYear();
  if (now < new Date(now.getFullYear(), n.getMonth(), n.getDate())) a--;
  return a;
}
