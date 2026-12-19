// Page helpers.

export const $ = id => document.getElementById(id);
export const $$ = sel => document.querySelectorAll(sel);

// Main area where each screen is rendered. On a computer the client screens share it in two panes
// (app.js → renderSplit): app('list') = the client list, app('detail') = the open client; without
// the split, both are the whole area.
export const app = pane => (pane && $('pane-' + pane)) || $('app');

// Short message next to a button (element #msg).
export const message = t => { const m = $('msg'); if (m) m.textContent = t; };

// Go to a screen.
export const goTo = hash => { location.hash = hash; };

// Search field that re-renders the screen on each keystroke without losing the cursor.
export function liveSearch(id, onInput) {
  const field = $(id);
  if (!field) return;
  field.oninput = () => {
    onInput(field.value);
    const f = $(id);
    if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
  };
}

// Two-step button: the first click asks for confirmation, the second one acts.
export function confirmButton(id, confirmText, action) {
  const b = $(id);
  if (!b) return;
  b.onclick = () => {
    if (b.dataset.confirmed) action();
    else { b.dataset.confirmed = '1'; b.textContent = confirmText; }
  };
}
