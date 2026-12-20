// Position of TCM points on the foot drawings (200 × 470 frame, big toe on the left; the right foot is drawn mirrored).
// view: 'top' or 'sole'. The code must exist in js/data/meridians.js.
// label (optional): where to write the code relative to the point — 'right' (default on the left of the drawing), 'left', 'above', 'below'.

export const FOOT_POINTS = [
  { code: 'LR2',  view: 'top',  x: 84, y: 108, label: 'left' },
  { code: 'LR3',  view: 'top',  x: 88, y: 160 },
  { code: 'ST44', view: 'top',  x: 117, y: 110, label: 'below' },
  { code: 'GB41', view: 'top',  x: 158, y: 182, label: 'left' },
  { code: 'SP3',  view: 'top',  x: 24, y: 160 },
  { code: 'BL67', view: 'top',  x: 186, y: 100, label: 'above' },
  { code: 'KI1',  view: 'sole', x: 108, y: 140 },
];
