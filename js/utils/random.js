// Tirages au hasard (révision).

export const melanger = liste => {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const auHasard = liste => liste[Math.floor(Math.random() * liste.length)];

// La bonne réponse et trois autres, différentes, mélangées.
export const choix = (bonne, candidats) =>
  melanger([bonne, ...melanger([...new Set(candidats.filter(x => x !== bonne))]).slice(0, 3)]);
