// Drawings for the free-body diagram lessons (Forces & Newton's Laws).
// In each scene the coloured thing is the object being studied; its surroundings are grey.
import { s } from '../lib/svg.js';
import { label, box, seg, dot, pointer, poly, ground, circle, wire, rightAngle } from '../lib/draw.js';

const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
const hatch = (x, y1, y2, side) => {
  const els = [seg([x, y1], [x, y2], { width: 3 })];
  for (let y = y1 + 8; y < y2; y += 16) els.push(seg([x + 3 * side, y], [x + 13 * side, y - 9], { color: 'ink-3', width: 1.5 }));
  return els;
};
const speedLines = (x, y, dir = 1, deg = 0) => s('g', { transform: `translate(${x},${y}) rotate(${-deg})` },
  [-16, 0, 16].map((d, i) => seg([0, d], [-dir * (i === 1 ? 44 : 30), d], { color: 'ink-3', width: 3 })));
const note = (x, y, t, o = {}) => label(x, y, t, { size: 14, color: 'ink-2', ...o });

// one see-through group, so overlapping limbs don't darken where they cross
const faint = (...els) => s('g', { style: 'opacity:.42' }, ...els);
// a person leaning towards something with both hands at (hx, hy)
const person = (x, foot, hx, hy) => faint(
  circle([x + 14, foot - 128], 15, { fill: 'ink', stroke: null, soft: false }),
  seg([x + 10, foot - 112], [x - 6, foot - 56], { width: 9 }),
  seg([x - 6, foot - 56], [x + 12, foot - 28], { width: 7 }), seg([x + 12, foot - 28], [x + 4, foot - 2], { width: 7 }),
  seg([x - 6, foot - 56], [x - 26, foot - 2], { width: 7 }),
  seg([x + 9, foot - 104], [hx, hy], { width: 6 }));

// ---------- scenes: { at, scene, body } for the fbd widget ----------
export const book = {
  at: [300, 170],
  scene: () => [box(110, 192, 380, 14, 'surface-2', { stroke: 'ink-3', rx: 3 }), box(140, 206, 14, 104, 'surface-2', { stroke: 'ink-3', rx: 2 }), box(446, 206, 14, 104, 'surface-2', { stroke: 'ink-3', rx: 2 })],
  body: () => [box(240, 148, 120, 44, 'teal', { soft: true, stroke: 'ink' })],
};

export const puck = {
  at: [300, 190],
  scene: () => [...ground(40, 560, 212), speedLines(232, 186), note(460, 246, 'very smooth ice'), note(150, 150, 'sliding to the right')],
  body: () => [box(246, 168, 108, 44, 'blue', { soft: true, stroke: 'ink', rx: 10 })],
};

const crate = (cx, foot, color = 'amber') => [box(cx - 48, foot - 84, 96, 84, color, { soft: true, stroke: 'ink', rx: 4 })];
export const pushed = {
  at: [310, 188],
  scene: () => [...ground(40, 560, 230), person(196, 230, 260, 172), note(490, 264, 'rough floor')],
  body: () => crate(310, 230),
};
export const pulled = {
  at: [290, 188],
  scene: () => [...ground(40, 560, 230), seg([338, 188], [560, 188], { color: 'ink-3', width: 4 }), note(490, 264, 'rough floor'), note(520, 172, 'rope')],
  body: () => crate(290, 230),
};

// a block centred on (cx, cy) on a 30° ramp that rises to the right
const rampAt = (cx, cy, half, base) => {
  const px = cx + S30 * half, py = cy + C30 * half, t = Math.tan(Math.PI / 6), xr = 520;
  return [[px - (base - py) / t, base], [xr, base], [xr, py - (xr - px) * t]];
};
const tilted = (cx, cy, w, half, color) => s('g', { transform: `translate(${cx},${cy}) rotate(-30)` }, box(-w / 2, -half, w, 2 * half, color, { soft: true, stroke: 'ink', rx: 4 }));
export const ramp = (motion) => ({
  at: [300, 160],
  scene: () => {
    const p = rampAt(300, 160, 34, 300);
    return [poly(p, { fill: 'surface-2', stroke: 'ink-3' }), label(p[0][0] + 74, 292, '30°', { size: 15, color: 'ink-2', halo: false }),
      motion ? [speedLines(238, 196, 1, 30), note(110, 150, 'still sliding up')] : note(110, 150, 'not moving')];
  },
  body: () => [tilted(300, 160, 100, 34, 'coral')],
});

export const wall = {
  at: [336, 165],
  scene: () => [...hatch(360, 20, 310, 1), faint(seg([90, 200], [250, 170], { width: 16 }), seg([250, 170], [300, 166], { width: 14 }), box(298, 138, 13, 56, 'ink', { rx: 6 })), note(440, 300, 'rough wall'), note(170, 226, 'your hand')],
  body: () => [box(312, 105, 48, 120, 'teal', { soft: true, stroke: 'ink', rx: 4 })],
};

export const lamp = {
  at: [300, 170],
  scene: () => { const dx = 140 * Math.sqrt(3); return [
    seg([30, 30], [570, 30], { width: 3 }), ...Array.from({ length: 34 }, (_, i) => seg([38 + i * 16, 27], [47 + i * 16, 17], { color: 'ink-3', width: 1.5 })),
    seg([300, 170], [300 - dx, 30], { color: 'ink-3', width: 4 }), seg([300, 170], [300 + dx, 30], { color: 'ink-3', width: 4 }),
    note(112, 100, 'left wire'), note(488, 100, 'right wire'), note(108, 48, '30°'), note(492, 48, '30°')]; },
  body: () => [circle([300, 170], 32, { fill: 'amber' })],
};

export const lift = {
  at: [270, 200],
  scene: () => [box(160, 24, 220, 220, 'surface-2', { stroke: 'ink-3', rx: 6 }), seg([270, 0], [270, 24], { color: 'ink-3', width: 4 }),
    pointer(450, 200, 450, 110, 'ink-2', 3), note(466, 150, 'lift speeds up:', { anchor: 'start' }), note(466, 170, '2.5 m/s² upward', { anchor: 'start' })],
  body: () => [box(222, 160, 96, 84, 'amber', { soft: true, stroke: 'ink', rx: 4 })],
};

export const stacked = {
  at: [300, 200],
  scene: () => [...ground(80, 520, 242), box(250, 88, 100, 70, 'surface-2', { stroke: 'ink-3', rx: 4 }), label(268, 128, 'A', { size: 18, color: 'ink-2', halo: false }), note(366, 128, '20 N', { anchor: 'start' }), note(382, 216, '30 N', { anchor: 'start' })],
  body: () => [box(226, 158, 148, 84, 'blue', { soft: true, stroke: 'ink', rx: 4 }), label(244, 184, 'B', { size: 18, halo: false })],
};

const wheel = (x, y) => [circle([x, y], 20, { fill: 'surface-2', stroke: 'ink-3' }), dot(x, y, 'ink-3', 4)];
export const truck = {
  at: [250, 154],
  scene: () => [...ground(40, 560, 262), box(120, 192, 340, 26, 'surface-2', { stroke: 'ink-3', rx: 4 }),
    poly([[400, 192], [400, 96], [456, 96], [492, 148], [492, 218], [460, 218], [460, 192]], { fill: 'surface-2', stroke: 'ink-3' }),
    poly([[424, 110], [450, 110], [474, 146], [424, 146]], { fill: 'surface', stroke: 'ink-3', width: 2 }),
    wheel(180, 240), wheel(430, 240), note(446, 54, 'truck speeds up'), pointer(400, 72, 492, 72, 'ink-2', 3)],
  body: () => [box(202, 116, 96, 76, 'amber', { soft: true, stroke: 'ink', rx: 4 })],
};

export const table = {
  at: [230, 154],
  scene: () => [box(70, 192, 366, 14, 'surface-2', { stroke: 'ink-3', rx: 3 }), box(100, 206, 14, 104, 'surface-2', { stroke: 'ink-3', rx: 2 }), box(380, 206, 14, 104, 'surface-2', { stroke: 'ink-3', rx: 2 }),
    seg([436, 199], [462, 174], { color: 'ink-3', width: 5 }), circle([462, 174], 20, { fill: 'surface-2', stroke: 'ink-3' }), dot(462, 174, 'ink-3', 4),
    seg([284, 154], [462, 154], { color: 'ink-3', width: 3 }), seg([482, 174], [482, 230], { color: 'ink-3', width: 3 }),
    box(450, 230, 64, 58, 'surface-2', { stroke: 'ink-3', rx: 4 }), label(482, 265, '2 kg', { size: 15, color: 'ink-2', halo: false }), note(372, 142, 'string')],
  body: () => [box(176, 116, 108, 76, 'coral', { soft: true, stroke: 'ink', rx: 4 }), label(203, 182, '3 kg', { size: 15, halo: false })],
};

export const LADDER = { mid: [270, 183], foot: [350, 290], top: [190, 76] };
export const ladder = {
  at: LADDER.mid,
  scene: () => [...hatch(186, 20, 294, -1), ...ground(186, 540, 294), note(90, 76, 'smooth wall'), note(460, 326, 'rough ground')],
  body: () => {
    const { foot: [fx, fy], top: [tx, ty] } = LADDER, L = Math.hypot(tx - fx, ty - fy), nx = (-(ty - fy) / L) * 7, ny = ((tx - fx) / L) * 7;
    const els = [];
    for (let k = 1; k < 10; k++) { const x = fx + ((tx - fx) * k) / 10, y = fy + ((ty - fy) * k) / 10; els.push(seg([x - nx, y - ny], [x + nx, y + ny], { color: 'blue', width: 3 })); }
    for (const q of [-1, 1]) els.push(seg([fx + q * nx, fy + q * ny], [tx + q * nx, ty + q * ny], { color: 'blue', width: 4 }));
    return els;
  },
};

// ---------- figures for explanations and questions ----------
// the recipe, step by step, for a crate pulled by a rope
export const recipe = ({ k }) => {
  const [x, y] = pulled.at, els = [s('g', { style: `opacity:${k === 5 ? 0.13 : 1}` }, ...pulled.scene().flat(Infinity)), ...pulled.body()];
  if (k === 0) els.push(s('rect', { x: x - 62, y: y - 56, width: 124, height: 112, rx: 14, fill: 'none', stroke: 'var(--select)', 'stroke-width': 3, 'stroke-dasharray': '8 6' }));
  if (k === 2) els.push(s('path', { d: `M${x - 54} 238 H${x + 54}`, stroke: 'var(--select)', 'stroke-width': 7, 'stroke-linecap': 'round' }), dot(x + 48, y, 'select', 9));
  if (k >= 1) els.push(pointer(x, y, x, y + 96, 'violet', 5), label(x + 14, y + 98, 'W', { size: 17, anchor: 'start', color: 'violet' }));
  if (k >= 3) els.push(pointer(x, y, x, y - 96, 'teal', 5), label(x, y - 106, 'N', { size: 17, color: 'teal' }), pointer(x, y, x - 72, y, 'amber', 5), label(x - 82, y + 6, 'f', { size: 17, anchor: 'end' }));
  if (k >= 4) els.push(pointer(x, y, x + 120, y, 'blue', 5), label(x + 130, y + 6, 'T', { size: 17, anchor: 'start', color: 'blue' }));
  if (k >= 1) els.push(dot(x, y, 'ink', 5));
  return els;
};

// which way does each kind of force point? four small pictures
export const directions = () => {
  const els = [seg([300, 14], [300, 386], { color: 'line-2', width: 2 }), seg([14, 200], [586, 200], { color: 'line-2', width: 2 })];
  const head = (x, y, t) => label(x, y, t, { size: 16 });
  // gravity
  els.push(head(150, 32, 'Weight: straight down'), poly([[60, 178], [250, 178], [250, 110]], { fill: 'surface-2', stroke: 'ink-3', width: 2 }), tilted(150, 118, 48, 17, 'coral'), pointer(150, 118, 150, 184, 'violet', 5), label(164, 172, 'W', { size: 16, anchor: 'start', color: 'violet' }));
  // normal force
  const n = [450, 146];
  els.push(head(450, 32, 'Normal: 90° to the surface'), poly([[340, 190], [560, 190], [560, 83]], { fill: 'surface-2', stroke: 'ink-3', width: 2 }));
  const tilt = Math.atan2(107, 220), ux = Math.cos(tilt), uy = -Math.sin(tilt), P = [n[0], 190 - 110 * Math.tan(tilt)], Q = [P[0] + uy * 78, P[1] - ux * 78];
  els.push(pointer(P[0], P[1], Q[0], Q[1], 'teal', 5), rightAngle(P, Q, [P[0] + ux * 40, P[1] + uy * 40], 14), label(Q[0] - 10, Q[1] + 6, 'N', { size: 16, anchor: 'end', color: 'teal' }));
  // friction
  els.push(head(150, 232, 'Friction: against the sliding'), ...ground(40, 260, 336), box(116, 280, 70, 56, 'coral', { soft: true, stroke: 'ink', rx: 4 }), speedLines(108, 304), pointer(151, 332, 74, 332, 'amber', 5), label(64, 326, 'f', { size: 16, anchor: 'end' }), label(196, 312, 'slides right', { size: 14, anchor: 'start', color: 'ink-2' }));
  // rope
  els.push(head(450, 232, 'Tension: along the rope'), box(350, 310, 70, 56, 'coral', { soft: true, stroke: 'ink', rx: 4 }), seg([420, 330], [560, 262], { color: 'ink-3', width: 3 }), pointer(420, 330, 498, 292, 'blue', 5), label(494, 322, 'T', { size: 16, color: 'blue' }), label(504, 366, 'pulls, never pushes', { size: 14, color: 'ink-2' }));
  return els;
};

// a finished diagram with numbers, to scale: a 5 kg crate pushed at 40 N against 15 N of friction
export const numbers = () => {
  const x = 300, y = 150, u = 2.7;
  return [box(x - 32, y - 32, 64, 64, 'amber', { soft: true, stroke: 'ink', rx: 4 }), label(x - 42, y + 46, '5 kg', { size: 15, anchor: 'end' }),
    pointer(x, y, x, y + 49 * u, 'violet', 5), label(x + 14, y + 49 * u - 4, 'W = 49 N', { size: 16, anchor: 'start', color: 'violet' }),
    pointer(x, y, x, y - 49 * u, 'teal', 5), label(x + 14, y - 49 * u + 14, 'N = 49 N', { size: 16, anchor: 'start', color: 'teal' }),
    pointer(x, y, x + 40 * u, y, 'coral', 5), label(x + 40 * u + 10, y + 6, 'P = 40 N', { size: 16, anchor: 'start', color: 'coral' }),
    pointer(x, y, x - 15 * u, y, 'amber', 5), label(x - 15 * u - 10, y + 6, 'f = 15 N', { size: 16, anchor: 'end' }), dot(x, y, 'ink', 5)];
};

// the block still sliding up a ramp, with its finished diagram
export const upRamp = () => {
  const x = 300, y = 160, m = ramp(true), v = (deg, L, c, t, a, dx, dy) => {
    const X = x + L * Math.cos((deg * Math.PI) / 180), Y = y - L * Math.sin((deg * Math.PI) / 180);
    return [pointer(x, y, X, Y, c, 5), label(X + dx, Y + dy, t, { size: 17, anchor: a, color: c })];
  };
  return [...m.scene(), ...m.body(), ...v(270, 110, 'violet', 'W', 'start', 12, 0), ...v(120, 96, 'teal', 'N', 'middle', -4, -10), ...v(210, 48, 'amber', 'f', 'end', -8, 10), dot(x, y, 'ink', 5)];
};

// boxes A (20 N) and B (30 N), each cut free; arrows to scale
export const twoBoxes = () => {
  const u = 2.4, y = 150, els = [];
  els.push(box(110, y - 35, 100, 70, 'surface-2', { stroke: 'ink-3', rx: 4 }), label(126, y - 11, 'A', { size: 17, halo: false }));
  els.push(pointer(160, y, 160, y + 20 * u, 'violet', 5), label(160, y + 20 * u + 20, 'weight of A', { size: 14, color: 'violet' }), pointer(160, y, 160, y - 20 * u, 'pink', 5), label(160, y - 20 * u - 10, 'B pushes A up', { size: 14, color: 'pink' }), dot(160, y, 'ink', 5));
  els.push(box(376, y - 37, 128, 74, 'blue', { soft: true, stroke: 'ink', rx: 4 }), label(392, y - 13, 'B', { size: 17, halo: false }));
  els.push(pointer(429, y, 429, y + 20 * u, 'pink', 5), label(418, y + 20 * u + 14, 'A pushes B down', { size: 14, anchor: 'end', color: 'pink' }), pointer(451, y, 451, y + 30 * u, 'violet', 5), label(462, y + 30 * u + 6, 'weight of B', { size: 14, anchor: 'start', color: 'violet' }), pointer(440, y, 440, y - 50 * u, 'teal', 5), label(440, y - 50 * u - 10, 'floor pushes B up', { size: 14, color: 'teal' }), dot(440, y, 'ink', 5));
  return els;
};

// the block on the table and the hanging block, each cut free; arrows to scale (T = 11.8 N)
export const tablePair = () => {
  const u = 3.6, y = 145, T = 11.76 * u;
  return [
    box(156, y - 30, 68, 60, 'coral', { soft: true, stroke: 'ink', rx: 4 }), label(146, y + 6, '3 kg', { size: 15, anchor: 'end' }),
    pointer(190, y, 190, y + 29.4 * u, 'violet', 5), label(204, y + 29.4 * u, '29.4 N', { size: 15, anchor: 'start', color: 'violet' }),
    pointer(190, y, 190, y - 29.4 * u, 'teal', 5), label(204, y - 29.4 * u + 12, '29.4 N', { size: 15, anchor: 'start', color: 'teal' }),
    pointer(190, y, 190 + T, y, 'blue', 5), label(190 + T + 10, y + 6, 'T', { size: 17, anchor: 'start', color: 'blue' }), dot(190, y, 'ink', 5),
    box(410, y - 28, 60, 56, 'surface-2', { stroke: 'ink-3', rx: 4 }), label(400, y + 6, '2 kg', { size: 15, anchor: 'end' }),
    pointer(440, y, 440, y + 19.6 * u, 'violet', 5), label(454, y + 19.6 * u + 4, '19.6 N', { size: 15, anchor: 'start', color: 'violet' }),
    pointer(440, y, 440, y - T, 'blue', 5), label(440, y - T - 10, 'T', { size: 17, color: 'blue' }), dot(440, y, 'ink', 5),
  ];
};
