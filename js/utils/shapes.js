// Geometric shapes of the drawings (foot drawing coordinates: 200 × 470).
// Used to describe the zones in js/data/, then to draw them as SVG.

export const rect = (x, y, w, h) => ({ type: 'rect', x, y, w, h });
export const ellipse = (cx, cy, rx, ry) => ({ type: 'ellipse', cx, cy, rx, ry });
export const circle = (cx, cy, r) => ({ type: 'circle', cx, cy, r });
export const line = d => ({ type: 'line', d });   // stroke (spine, ureter, nerve…)
export const path = d => ({ type: 'path', d });   // free-form area (closed SVG path)

// Bounding box of an SVG path (from its coordinates; good enough for our curves).
const boxes = new Map();
function boundingBox(d) {
  if (!boxes.has(d)) {
    const n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
    boxes.set(d, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  return boxes.get(d);
}

// Approximate area, to draw small zones on top of large ones.
export function area(s) {
  if (s.type === 'rect') return s.w * s.h;
  if (s.type === 'ellipse') return Math.PI * s.rx * s.ry;
  if (s.type === 'circle') return Math.PI * s.r * s.r;
  if (s.type === 'path') { const b = boundingBox(s.d); return (b.x1 - b.x0) * (b.y1 - b.y0) * 0.75; }
  return 0;
}

// Centre of the shape, to write a name there.
export function center(s) {
  if (s.type === 'rect') return [s.x + s.w / 2, s.y + s.h / 2];
  if (s.type === 'path') { const b = boundingBox(s.d); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]; }
  if (s.type === 'line') return [0, 0];
  return [s.cx, s.cy];
}

// Is the point (x, y) inside the shape? (for a path: inside its bounding box)
export function contains(s, x, y) {
  if (s.type === 'rect') return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  if (s.type === 'ellipse') return ((x - s.cx) / s.rx) ** 2 + ((y - s.cy) / s.ry) ** 2 <= 1;
  if (s.type === 'circle') return (x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r ** 2;
  if (s.type === 'path') { const b = boundingBox(s.d); return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; }
  return false;
}

// SVG element for the shape, with extra attributes.
export function shapeSvg(s, attrs = '') {
  if (s.type === 'rect') return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="6" ${attrs}/>`;
  if (s.type === 'ellipse') return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" ${attrs}/>`;
  if (s.type === 'circle') return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${attrs}/>`;
  return `<path d="${s.d}" ${attrs}/>`;
}
