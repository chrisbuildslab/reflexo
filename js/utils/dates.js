// Dates in 'YYYY-MM-DD' format (local date, no time zone).
import { CONFIG } from '../config.js';

const pad = n => String(n).padStart(2, '0');
export const toIso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => toIso(new Date());
export const daysAgo = days => { const d = new Date(); d.setDate(d.getDate() - days); return toIso(d); };

const parse = s => new Date(s + 'T12:00');
export const longDate = s => s ? parse(s).toLocaleDateString(CONFIG.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
export const shortDate = s => s ? parse(s).toLocaleDateString(CONFIG.locale, { day: 'numeric', month: 'short' }) : '';

export function age(birthDate) {
  if (!birthDate) return null;
  const b = parse(birthDate), now = new Date();
  let years = now.getFullYear() - b.getFullYear();
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) years--;
  return years;
}
