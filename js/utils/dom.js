// Raccourcis pour manipuler la page.

export const $ = id => document.getElementById(id);
export const $$ = sel => document.querySelectorAll(sel);

// Zone principale où chaque écran s'affiche.
export const app = () => $('app');

// Message court à côté d'un bouton (élément #msg).
export const message = t => { const m = $('msg'); if (m) m.textContent = t; };

// Aller à un écran.
export const allerA = hash => { location.hash = hash; };

// Champ de recherche qui redessine l'écran à chaque frappe sans perdre le curseur.
export function rechercheVive(id, surSaisie) {
  const champ = $(id);
  if (!champ) return;
  champ.oninput = () => {
    surSaisie(champ.value);
    const n = $(id);
    if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
  };
}

// Bouton à deux temps : le premier clic demande confirmation, le second agit.
export function boutonConfirme(id, texteConfirmation, action) {
  const b = $(id);
  if (!b) return;
  b.onclick = () => {
    if (b.dataset.confirme) action();
    else { b.dataset.confirme = '1'; b.textContent = texteConfirmation; }
  };
}
