// Small drawing kit for hand-made figures (walk-through examples and question diagrams).
// Figures are 600 units wide and scaled down on phones, so every font size goes through fsz().
import { s, arrow } from './svg.js';

export const fsz = (px) => `font-size:max(calc(${px}px * var(--fs, 1)), var(--fmin, 0px))`;

// a text label; color is a palette name ('coral', 'blue', 'ink-2', ...); halo keeps it readable over lines
export function label(x, y, text, { size = 15, anchor = 'middle', color, weight, halo = true, italic } = {}) {
  if (color === 'amber') color = null; // amber text is too faint on the light background; amber arcs and arrows keep the colour
  const style = fsz(size) + (color ? `;fill:var(--${color})` : '') + (weight ? `;font-weight:${weight}` : '') + (italic ? ';font-style:italic' : '');
  return s('text', { x, y, 'text-anchor': anchor, class: halo ? 'lbl halo-text' : 'lbl', style, text });
}

export const wire = (d, { color = 'ink', width = 4, dash } = {}) =>
  s('path', { d, fill: 'none', stroke: `var(--${color})`, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });

// zigzag resistor centred on (x, y), 80 long; lit draws an amber glow behind it
export function resistor(x, y, { vertical = false, color = 'coral', lit = false } = {}) {
  return s('g', { transform: `translate(${x},${y})${vertical ? ' rotate(90)' : ''}` },
    lit ? s('rect', { x: -50, y: -24, width: 100, height: 48, rx: 12, fill: 'var(--amber-soft)', stroke: 'var(--amber)', 'stroke-width': 2.5 }) : null,
    s('rect', { x: -40, y: -16, width: 80, height: 32, fill: lit ? 'var(--amber-soft)' : 'var(--surface)' }),
    s('path', { d: 'M-40 0 L-30 0 L-25 -12 L-15 12 L-5 -12 L5 12 L15 -12 L25 12 L30 0 L40 0', fill: 'none', stroke: `var(--${color})`, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
}

// battery on a vertical wire, centred on (x, y), + terminal at the top (80 tall)
export function cell(x, y) {
  return s('g', {},
    s('rect', { x: x - 30, y: y - 40, width: 60, height: 80, fill: 'var(--surface)' }),
    s('line', { x1: x - 26, x2: x + 26, y1: y - 10, y2: y - 10, stroke: 'var(--ink)', 'stroke-width': 4 }),
    s('line', { x1: x - 14, x2: x + 14, y1: y + 10, y2: y + 10, stroke: 'var(--ink)', 'stroke-width': 8 }),
    s('line', { x1: x, x2: x, y1: y - 40, y2: y - 10, stroke: 'var(--ink)', 'stroke-width': 4 }),
    s('line', { x1: x, x2: x, y1: y + 10, y2: y + 40, stroke: 'var(--ink)', 'stroke-width': 4 }),
    label(x + 34, y - 14, '+', { size: 16 }));
}

// dashed amber box that points at part of a drawing
export const ring = (x, y, w, h) => s('rect', { x, y, width: w, height: h, rx: 12, fill: 'none', stroke: 'var(--amber)', 'stroke-width': 3, 'stroke-dasharray': '7 5' });

// arrow in a palette colour
export const pointer = (x1, y1, x2, y2, color = 'blue', width = 3) => arrow(x1, y1, x2, y2, { color: `var(--${color})`, width });

// filled dot (a junction, a point)
export const dot = (x, y, color = 'ink', r = 6) => s('circle', { cx: x, cy: y, r, fill: `var(--${color})` });

// rectangle with a palette fill
export const box = (x, y, w, h, color, { rx = 6, soft = false, stroke } = {}) =>
  s('rect', { x, y, width: w, height: h, rx, fill: `var(--${color}${soft && ['blue', 'coral', 'teal', 'amber', 'violet', 'pink'].includes(color) ? '-soft' : ''})`, stroke: stroke ? `var(--${stroke})` : null, 'stroke-width': stroke ? 2 : null });

// open circle: a terminal or connection point
export const terminal = (x, y, r = 7) => s('circle', { cx: x, cy: y, r, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 3 });

// ---- geometry: points are [x, y] in figure units (y grows downwards, as in SVG) ----
// only the palette colours have a -soft tint; any other colour token is used as it is
const SOFT = new Set(['blue', 'coral', 'teal', 'amber', 'violet', 'pink']);
const tint = (c, soft) => `var(--${c}${soft && SOFT.has(c) ? '-soft' : ''})`;
const rad = (d) => (d * Math.PI) / 180;
export const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// point on a circle at an angle in degrees, measured anticlockwise from "east" as in maths
export const onCircle = (c, r, deg) => [c[0] + r * Math.cos(rad(deg)), c[1] - r * Math.sin(rad(deg))];

export const seg = (a, b, { color = 'ink', width = 3, dash } = {}) =>
  s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: `var(--${color})`, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });

export const poly = (pts, { fill, soft = true, stroke = 'ink', width = 3, dash } = {}) =>
  s('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: fill ? tint(fill, soft) : 'none', stroke: stroke ? `var(--${stroke})` : 'none', 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-dasharray': dash || null });

export const circle = (c, r, { fill, soft = true, stroke = 'ink', width = 3, dash } = {}) =>
  s('circle', { cx: c[0], cy: c[1], r, fill: fill ? tint(fill, soft) : 'none', stroke: stroke ? `var(--${stroke})` : 'none', 'stroke-width': width, 'stroke-dasharray': dash || null });

// a labelled point
export function point(p, text, { dx = 0, dy = -14, color = 'ink', size = 15, r = 5, anchor = 'middle' } = {}) {
  return [dot(p[0], p[1], color, r), text ? label(p[0] + dx, p[1] + dy, text, { size, anchor, color: color === 'ink' ? null : color }) : null];
}

// label beside the middle of segment a–b, pushed sideways by off (the sign picks the side)
export function sideLabel(a, b, text, { off = 18, color = 'ink-2', size = 14, weight = 700 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const m = mid(a, b);
  return label(m[0] + (dy / L) * off, m[1] - (dx / L) * off + size * 0.35, text, { size, color, weight });
}

// arc marking the angle at vertex v between the rays towards a and b (the smaller one), with a label
export function angle(v, a, b, { r = 30, text, color = 'coral', size = 14, lr, fill = true } = {}) {
  let t1 = Math.atan2(a[1] - v[1], a[0] - v[0]), t2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = t2 - t1;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  const p1 = [v[0] + r * Math.cos(t1), v[1] + r * Math.sin(t1)], p2 = [v[0] + r * Math.cos(t1 + d), v[1] + r * Math.sin(t1 + d)];
  const sweep = d > 0 ? 1 : 0;
  const els = [];
  // a light, see-through tint, so the lines that form the angle stay visible through it
  if (fill) els.push(s('path', { d: `M${v[0]} ${v[1]} L${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`, fill: `var(--${color}-soft)`, 'fill-opacity': 0.5, stroke: 'none' }));
  els.push(s('path', { d: `M${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`, fill: 'none', stroke: `var(--${color})`, 'stroke-width': 2.5 }));
  if (text) {
    const tm = t1 + d / 2, R = lr || r + 16;
    els.push(label(v[0] + R * Math.cos(tm), v[1] + R * Math.sin(tm) + size * 0.35, text, { size, color }));
  }
  return els;
}

// small square marking a right angle at v between the rays towards a and b
export function rightAngle(v, a, b, size = 14, color = 'ink-2') {
  const u = (p) => { const dx = p[0] - v[0], dy = p[1] - v[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const [ax, ay] = u(a), [bx, by] = u(b);
  const p1 = [v[0] + ax * size, v[1] + ay * size], p2 = [v[0] + (ax + bx) * size, v[1] + (ay + by) * size], p3 = [v[0] + bx * size, v[1] + by * size];
  return s('path', { d: `M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} L${p3[0]} ${p3[1]}`, fill: 'none', stroke: `var(--${color})`, 'stroke-width': 2 });
}

// flat ground with hatching underneath, from x1 to x2 at height y
export function ground(x1, x2, y, { color = 'ink-3' } = {}) {
  const els = [seg([x1, y], [x2, y], { color: 'ink', width: 3 })];
  for (let x = x1 + 6; x < x2; x += 16) els.push(seg([x, y + 3], [x - 9, y + 13], { color, width: 1.5 }));
  return els;
}

// open polyline through points (a path, a trajectory)
export const curve = (pts, { color = 'ink', width = 3, dash } = {}) =>
  s('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: `var(--${color})`, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': dash || null });
