// Draw a free-body diagram: tap a force to add its arrow, then drag the tip to turn it (in 15° steps).
// With `sizes`, dragging also sets the length, in whole units. When the diagram is right the
// surroundings fade away, which leaves the object "cut free" with its arrows.
// spec: {
//   name: 'crate'                  the object, used in feedback
//   at: [x, y]                     where the arrows start, in figure units (600 wide)
//   scene: () => elements          surroundings (fade when solved)
//   body: () => elements           the object itself (stays)
//   forces: [{
//     id, sym: 'N', name: 'Normal force from the floor', color,
//     dir: 90, len: 4              the right answer: degrees anticlockwise from "right", length in units
//     turn: '...'                  feedback when it points the wrong way
//     size: '...'                  feedback when its length is wrong (only with sizes)
//     miss: '...'                  feedback when it is missing (optional)
//     no: '...'                    this force does NOT belong: why (then no dir)
//     fixed: true                  already drawn and locked
//     at: [x, y]                   its own starting point (e.g. the foot of a ladder)
//   }],
//   unit: 24                       figure units per unit of length
//   sizes: { per: 10 }             learner sets lengths too; one unit is worth `per` newtons
//   balance: true | accel: deg     checked by the validator: the right arrows add to zero, or along deg
//   h, hint, label
// }
import { h } from '../lib/dom.js';
import { mdi } from '../lib/md.js';
import { s, svgRoot, arrow, draggable, sticky, clamp, keepInside } from '../lib/svg.js';
import { label, dot } from '../lib/draw.js';

const STEP = 15, MAX_LEN = 6;
// a new arrow starts in a direction that is never the answer, so every arrow has to be thought about
const STARTS = [45, 135, 75, 105, 165];
const DEF_LEN = 4;
const rad = (d) => (d * Math.PI) / 180;
const norm = (d) => ((d % 360) + 360) % 360;
const startDirs = (forces) => { let k = 0; return forces.map((f) => (f.fixed ? norm(f.dir) : STARTS[k++ % STARTS.length])); };

// "straight up", "30° above right", ... for screen readers and the net-force line
export function dirName(deg) {
  const d = Math.round(norm(deg)) % 360;
  const flat = { 0: 'to the right', 90: 'straight up', 180: 'to the left', 270: 'straight down' };
  if (flat[d]) return flat[d];
  const side = d < 90 || d > 270 ? 'right' : 'left', up = d < 180;
  const tilt = d < 90 ? d : d < 180 ? 180 - d : d < 270 ? d - 180 : 360 - d;
  return `${tilt}° ${up ? 'above' : 'below'} ${side}`;
}

function sum(list) {
  let x = 0, y = 0;
  for (const f of list) { x += f.len * Math.cos(rad(f.dir)); y += f.len * Math.sin(rad(f.dir)); }
  return { x, y, size: Math.hypot(x, y), dir: norm((Math.atan2(y, x) * 180) / Math.PI) };
}

// used by scripts/validate.mjs: are the answer and its feedback complete, and is the physics right?
export function fbdProblems(spec) {
  const out = [], ids = new Set();
  const right = spec.forces.filter((f) => !f.no);
  const starts = startDirs(spec.forces);
  spec.forces.forEach((f, i) => {
    if (ids.has(f.id)) out.push(`duplicate force "${f.id}"`);
    ids.add(f.id);
    if (!f.sym || !f.name || !f.color) out.push(`force "${f.id}" needs sym, name and color`);
    if (f.no) return;
    if (typeof f.dir !== 'number' || f.dir % STEP) out.push(`force "${f.id}": dir must be a multiple of ${STEP}`);
    if (f.fixed) return;
    if (norm(f.dir) === starts[i]) out.push(`force "${f.id}" starts in the right direction`);
    if (!f.turn) out.push(`force "${f.id}" has no "turn" feedback`);
    if (spec.sizes && (!f.size || !Number.isInteger(f.len) || f.len < 1 || f.len > MAX_LEN)) out.push(`force "${f.id}" needs "size" feedback and a whole len from 1 to ${MAX_LEN}`);
  });
  const net = sum(right.map((f) => ({ dir: f.dir, len: f.len ?? DEF_LEN })));
  if (spec.balance) { if (net.size > 0.1) out.push(`forces should balance but add to ${net.size.toFixed(2)} units`); }
  else if (typeof spec.accel === 'number') {
    const off = Math.abs(((net.dir - spec.accel + 540) % 360) - 180);
    if (net.size < 0.3 || off > 2) out.push(`net force points at ${net.dir.toFixed(0)}°, expected ${spec.accel}°`);
  } else out.push('needs balance: true or accel: degrees');
  return out;
}

export function fbd(box, spec, api) {
  const W = 600, H = spec.h || 330, U = spec.unit || 24;
  const starts = startDirs(spec.forces);
  const forces = spec.forces.map((f, i) => ({
    ...f, start: starts[i],
    on: !!f.fixed,
    now: starts[i],
    // without sizes the arrow shows its true length; with sizes the learner has to find it
    size: f.fixed || !spec.sizes ? f.len ?? DEF_LEN : 2,
    want: f.len ?? DEF_LEN, tooLong: f.size,
  }));
  const free = forces.filter((f) => !f.fixed);
  let sel = null, locked = false;

  const svg = svgRoot(W, H);
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', spec.label || `Free-body diagram of the ${spec.name}`);
  const scene = s('g', { class: 'fbd-scene' }, ...[spec.scene?.()].flat(Infinity).filter(Boolean));
  const body = s('g', {}, ...[spec.body?.()].flat(Infinity).filter(Boolean));
  const layer = s('g', {});
  svg.append(scene, body, layer);

  const origin = (f) => f.at || spec.at;
  // arrows from the same point in the same direction sit side by side instead of on top of each other
  function shiftOf(f) {
    const [ox, oy] = origin(f);
    const same = forces.filter((g) => g.on && g.now === f.now && origin(g)[0] === ox && origin(g)[1] === oy);
    const k = (same.indexOf(f) - (same.length - 1) / 2) * 22;
    return [k * Math.sin(rad(f.now)), k * Math.cos(rad(f.now))];
  }

  for (const f of forces) {
    f.g = s('g', { class: f.fixed ? '' : 'handle' });
    f.arrow = arrow(0, 0, 1, 1, { color: `var(--${f.color})`, width: 5, head: 15 });
    f.text = label(0, 0, '', { size: 17, color: f.color });
    f.g.append(f.arrow);
    if (!f.fixed) {
      f.halo = s('circle', { r: 17, class: 'halo', fill: `var(--${f.color})` });
      f.hit = s('circle', { r: 28, fill: 'transparent' });
      f.g.append(f.halo, f.hit);
      f.g.setAttribute('tabindex', '0');
      f.g.setAttribute('role', 'slider');
      f.g.setAttribute('aria-label', `${f.name}: direction${spec.sizes ? ' and size' : ''}`);
      f.g.setAttribute('aria-valuemin', 0);
      f.g.setAttribute('aria-valuemax', 345);
      draggable(f.g, svg, {
        onStart: () => { if (!locked) { sel = f; render(); } },
        onMove: (p) => {
          if (locked) return;
          // measured from the true starting point: a side-by-side shift would skew the angle
          const o = origin(f), dx = p.x - o[0], dy = o[1] - p.y, d = Math.hypot(dx, dy);
          if (d < 14) return; // too close to the start of the arrow to tell a direction
          const diff = ((Math.atan2(dy, dx) * 180) / Math.PI - f.now + 540) % 360 - 180;
          const dir = norm(f.now + sticky(0, diff, -180, 180, STEP));
          const len = spec.sizes ? sticky(f.size, d / U, 1, MAX_LEN, 1) : f.size;
          change(f, dir, len);
        },
      });
      f.g.addEventListener('focus', () => { if (!locked && sel !== f) { sel = f; render(); } });
      f.g.addEventListener('keydown', (e) => {
        if (locked) return;
        const turn = { ArrowLeft: 1, ArrowRight: -1 }[e.key], grow = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (!turn && !grow) return;
        e.preventDefault();
        if (turn || !spec.sizes) nudge(f, turn || grow, 0);
        else nudge(f, 0, grow);
      });
    }
    layer.append(f.g, f.text);
  }
  const start = s('g', {});
  layer.append(start);

  const chips = h('div.fbd-chips', { role: 'group', 'aria-label': `Forces that might act on the ${spec.name}` });
  for (const f of free) {
    f.chip = h('button.seg.fbd-chip', { type: 'button', html: `<b>${f.sym}</b><span>${mdi(f.name)}</span>`, onClick: () => {
      if (locked) return;
      f.on = !f.on;
      if (f.on) sel = f;
      else {
        f.now = f.start;
        if (spec.sizes) f.size = 2;
        if (sel === f) sel = null;
      }
      render();
      api.onChange?.();
    } });
    f.chip.style.setProperty('--sc', `var(--${f.color})`);
    chips.append(f.chip);
  }

  // buttons that do the same as dragging, for keyboards, shaky hands and small screens
  const ic = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const mini = (html, name, fn) => h('button.sl-nudge', { type: 'button', 'aria-label': name, html, onClick: () => { if (sel && !locked) fn(); } });
  const turnText = h('span', { 'aria-live': 'polite' });
  const tools = [
    mini(ic('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3.5v4.6h4.6"/>'), 'Turn the arrow anticlockwise', () => nudge(sel, 1, 0)),
    turnText,
    mini(ic('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3.5v4.6h-4.6"/>'), 'Turn the arrow clockwise', () => nudge(sel, -1, 0)),
  ];
  const sizeTools = spec.sizes ? [
    mini(ic('<path d="M5 12h14"/>'), 'Make the arrow shorter', () => nudge(sel, 0, -1)),
    h('span', 'Length'),
    mini(ic('<path d="M5 12h14M12 5v14"/>'), 'Make the arrow longer', () => nudge(sel, 0, 1)),
  ] : null;
  const row = h('div.fbd-tools', h('div', tools), sizeTools ? h('div', sizeTools) : null);
  const readout = spec.sizes ? h('div.w-readout') : null;
  box.append(...[svg, readout, chips, row].filter(Boolean));

  function change(f, dir, len) {
    if (dir === f.now && len === f.size) return;
    f.now = dir;
    f.size = len;
    render();
    api.onChange?.();
  }
  const nudge = (f, turn, grow) => change(f, norm(f.now + turn * STEP), clamp(f.size + grow, 1, MAX_LEN));

  function render() {
    for (const f of forces) {
      f.g.style.display = f.text.style.display = f.on ? '' : 'none';
      if (f.chip) {
        f.chip.classList.toggle('on', f.on);
        f.chip.setAttribute('aria-pressed', f.on ? 'true' : 'false');
        f.chip.disabled = locked;
      }
      if (!f.on) continue;
      const o = origin(f), sh = shiftOf(f), x0 = o[0] + sh[0], y0 = o[1] + sh[1];
      const ux = Math.cos(rad(f.now)), uy = -Math.sin(rad(f.now)), L = f.size * U;
      const x = x0 + ux * L, y = y0 + uy * L;
      f.arrow.update(x0, y0, x, y);
      const txt = spec.sizes ? `${f.sym} = ${f.size * spec.sizes.per} N` : f.sym;
      const side = ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle', off = f.fixed || locked ? 10 : 20;
      f.text.textContent = txt;
      f.text.setAttribute('text-anchor', side);
      f.text.setAttribute('x', x + ux * off);
      f.text.setAttribute('y', y + uy * (off + 2) + (uy > 0.3 ? 12 : uy < -0.3 ? 0 : 6));
      if (f.halo) {
        for (const c of [f.halo, f.hit]) { c.setAttribute('cx', x - ux * 6); c.setAttribute('cy', y - uy * 6); }
        f.halo.style.display = locked ? 'none' : '';
        f.halo.style.opacity = sel === f ? 0.3 : '';
        f.g.style.pointerEvents = locked ? 'none' : '';
        f.g.setAttribute('tabindex', locked ? -1 : 0);
        f.g.setAttribute('aria-valuenow', f.now);
        f.g.setAttribute('aria-valuetext', dirName(f.now) + (spec.sizes ? `, ${f.size * spec.sizes.per} newtons` : ''));
      }
    }
    const starts = new Map(forces.filter((f) => f.on).map((f) => [origin(f).join(), origin(f)]));
    start.replaceChildren(...[...starts.values()].map(([x, y]) => dot(x, y, 'ink', 5)));
    scene.style.opacity = locked ? 0.13 : '';
    turnText.textContent = sel ? `Turn ${sel.sym}` : 'Turn';
    row.querySelectorAll('button').forEach((b) => { b.disabled = !sel || locked; });
    if (readout) {
      const net = sum(forces.filter((f) => f.on).map((f) => ({ dir: f.now, len: f.size * spec.sizes.per })));
      readout.innerHTML = mdi(`Net force: **${net.size < 0.5 ? 'zero' : `${Math.round(net.size)} N, ${dirName(net.dir)}`}**`);
    }
    keepInside(svg);
  }
  render();

  function finish() {
    locked = true;
    sel = null;
    render();
  }

  return {
    ready: () => free.some((f) => f.on),
    check() {
      const extra = free.find((f) => f.on && f.no);
      if (extra) return { ok: false, msg: extra.no };
      const missing = free.find((f) => !f.on && !f.no);
      if (missing) return { ok: false, msg: missing.miss || `A force is missing. Go round the edge of the ${spec.name}: everything that touches it can push or pull on it. Then add gravity, which works without touching.` };
      const turned = free.find((f) => f.on && f.now !== norm(f.dir));
      const sized = spec.sizes && free.find((f) => f.on && f.size !== f.want);
      const bad = turned || sized;
      if (bad) {
        sel = bad;
        render();
        return { ok: false, msg: `**${bad.sym}** (${bad.name}): ${turned ? bad.turn : bad.tooLong}` };
      }
      finish();
      return { ok: true };
    },
    reveal() {
      for (const f of free) {
        f.on = !f.no;
        if (f.no) continue;
        f.now = norm(f.dir);
        f.size = f.want;
      }
      finish();
    },
  };
}
