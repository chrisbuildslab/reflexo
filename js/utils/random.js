// Random draws (quiz).

export const shuffle = list => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const pickOne = list => list[Math.floor(Math.random() * list.length)];

// The right answer and three other, distinct ones, shuffled.
export const choices = (right, candidates) =>
  shuffle([right, ...shuffle([...new Set(candidates.filter(x => x !== right))]).slice(0, 3)]);
