// Appearance: 'auto' (follows the phone), 'light' or 'dark'.
// Kept unencrypted on this device (it must apply before unlocking, on the lock screen too).
// Also the colour palette (setPalette below). The colours themselves are in css/theme.css (:root[data-theme=…]); index.html applies the saved choice
// before the first paint, so the page does not flash.

const KEY = 'reflexo-theme';
export const THEMES = ['auto', 'light', 'dark'];

export function getTheme() {
  try { const t = localStorage.getItem(KEY); return THEMES.includes(t) ? t : 'auto'; } catch (e) { return 'auto'; }
}

export function applyTheme(theme = getTheme()) {
  const root = document.documentElement;
  if (theme === 'auto') delete root.dataset.theme; else root.dataset.theme = theme;
  // Browser bar / iPhone status bar colour: follows the system in auto, else the chosen theme.
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    const forLight = m.media.includes('light');
    m.content = theme === 'auto' ? (forLight ? '#ffffff' : '#000000') : (theme === 'dark' ? '#000000' : '#ffffff');
  });
}

// Colour palette (soft pastels). 'sage' is the default and needs no attribute.
const PALETTE_KEY = 'reflexo-palette';
export const PALETTES = ['sage', 'lavender', 'peach', 'sky', 'rose'];
export function getPalette() {
  try { const p = localStorage.getItem(PALETTE_KEY); return PALETTES.includes(p) ? p : 'sage'; } catch (e) { return 'sage'; }
}
export function applyPalette(palette = getPalette()) {
  if (palette === 'sage') delete document.documentElement.dataset.palette;
  else document.documentElement.dataset.palette = palette;
}
export function setPalette(palette) {
  try { if (palette === 'sage') localStorage.removeItem(PALETTE_KEY); else localStorage.setItem(PALETTE_KEY, palette); } catch (e) { /* ignored */ }
  applyPalette(palette);
}

export function setTheme(theme) {
  try { if (theme === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, theme); } catch (e) { /* ignored */ }
  applyTheme(theme);
}
