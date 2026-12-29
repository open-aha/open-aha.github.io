import { fix } from '../lib/svg.js';
import { label, wire, resistor, cell, ring, pointer, dot, box, terminal } from '../lib/draw.js';

const r = String.raw;
// live readouts keep a fixed number of decimals, so they never change length (DESIGN.md, Live numbers)
const f2 = (v) => fix(v, 2);

// battery with emf 12 V and internal resistance 2 Ω driving a load R
const loadPower = (R) => (144 * R) / (R + 2) ** 2;
// voltage divider from 5 V with R1 = 10 kΩ
const vdiv = (R2) => (5 * R2) / (10 + R2);

// ---- drawings for the step-by-step worked examples (walk widget) ----
// Ohm's law triangle: cover the quantity you want
const ohmWalk = ({ k }) => {
  const cx = 190, top = 40, base = 250, half = 130, mid = 165;
  const want = [null, 'V', 'I', 'R'][k];
  const cover = { V: [cx - 40, 80, 80, 66], I: [cx - 92, 182, 78, 60], R: [cx + 14, 182, 78, 60] };
  const res = { V: ['V = I × R', '= 2 × 3 = 6 V'], I: ['I = V ÷ R', '= 6 ÷ 3 = 2 A'], R: ['R = V ÷ I', '= 6 ÷ 2 = 3 Ω'] };
  const els = [
    wire(`M${cx} ${top} L${cx + half} ${base} L${cx - half} ${base} Z`, { color: 'ink-2', width: 3 }),
    wire(`M${cx - 66} ${mid} L${cx + 66} ${mid}`, { color: 'ink-2', width: 3 }),
    wire(`M${cx} ${mid} L${cx} ${base}`, { color: 'ink-2', width: 3 }),
    want === 'V' ? null : label(cx, 136, 'V', { size: 34, color: 'amber', halo: false }),
    want === 'I' ? null : label(cx - 52, 225, 'I', { size: 34, color: 'blue', halo: false }),
    want === 'R' ? null : label(cx + 52, 225, 'R', { size: 34, color: 'coral', halo: false }),
  ];
  if (!want) els.push(label(430, 140, 'V on top,', { size: 18, anchor: 'start', weight: 600 }), label(430, 170, 'I × R underneath', { size: 18, anchor: 'start', weight: 600 }));
  else {
    const [x, y, w, h] = cover[want];
    els.push(box(x, y, w, h, 'card', { rx: 10, stroke: 'ink-3' }), label(x + w / 2, y + h / 2 + 11, '?', { size: 30, color: 'ink-3', halo: false }));
    els.push(label(400, 140, res[want][0], { size: 22, anchor: 'start' }), label(400, 176, res[want][1], { size: 18, anchor: 'start', weight: 600, color: 'ink-2' }));
  }
  return els;
};

// series loop: 9 V battery, R1 = 1 Ω, R2 = 2 Ω
const seriesWalk = ({ k }) => {
  const L = 90, R = 510, T = 100, B = 250, by = 175, x1 = 200, x2 = 400;
  const els = [
    wire(`M${L} ${by - 40} L${L} ${T} L${R} ${T} L${R} ${B} L${L} ${B} L${L} ${by + 40}`), cell(L, by), label(L - 40, by + 6, '9 V', { anchor: 'end' }),
    resistor(x1, T, { color: 'teal', lit: k === 1 || k === 3 }), resistor(x2, T, { color: 'violet', lit: k === 1 || k === 4 }),
    label(x1, T - 32, 'R₁ = 1 Ω', { color: 'teal' }), label(x2, T - 32, 'R₂ = 2 Ω', { color: 'violet' }),
  ];
  if (k === 1) els.push(label((x1 + x2) / 2, T - 66, 'one after the other: 1 Ω + 2 Ω = 3 Ω'));
  if (k >= 2) els.push(
    pointer(110, T, 150, T), label(130, T - 14, '3 A', { color: 'blue', size: 14 }),
    pointer(R, 152, R, 204), label(R + 14, 184, '3 A', { color: 'blue', size: 14, anchor: 'start' }),
    pointer(330, B, 270, B), label(300, B + 28, '3 A', { color: 'blue', size: 14 }));
  if (k >= 3) els.push(label(x1, T + 52, 'V₁ = 3 × 1 = 3 V', { color: 'teal', size: 14, weight: k === 3 ? 700 : 600 }));
  if (k >= 4) els.push(label(x2, T + 52, 'V₂ = 3 × 2 = 6 V', { color: 'violet', size: 14, weight: k === 4 ? 700 : 600 }));
  if (k >= 5) els.push(box(160, 174, 100, 30, 'teal', { soft: true, stroke: 'teal' }), box(260, 174, 200, 30, 'violet', { soft: true, stroke: 'violet' }),
    label(210, 195, '3 V', { size: 14 }), label(360, 195, '6 V', { size: 14 }), label(310, 230, '3 V + 6 V = 9 V, the whole battery', { size: 14, weight: 600 }));
  return els;
};

// parallel branches: 12 V battery, R1 = 4 Ω, R2 = 12 Ω
const parallelWalk = ({ k }) => {
  const L = 90, T = 70, B = 260, by = 165, x1 = 300, x2 = 470;
  const els = [
    wire(`M${L} ${by - 40} L${L} ${T} L${x2} ${T} L${x2} ${B} L${L} ${B} L${L} ${by + 40}`), wire(`M${x1} ${T} L${x1} ${B}`),
    dot(x1, T), dot(x1, B), cell(L, by), label(L - 40, by + 6, '12 V', { anchor: 'end' }),
    resistor(x1, by, { vertical: true, color: 'teal', lit: k === 1 || k === 2 }), resistor(x2, by, { vertical: true, color: 'violet', lit: k === 1 || k === 2 }),
    label(x1 + 26, by - 6, 'R₁ = 4 Ω', { color: 'teal', anchor: 'start', size: 14 }), label(x2 + 26, by - 6, 'R₂ = 12 Ω', { color: 'violet', anchor: 'start', size: 14 }),
  ];
  if (k >= 1) els.push(label(x1 + 26, by + 18, 'gets 12 V', { anchor: 'start', size: 13, weight: 600, color: 'ink-2' }), label(x2 + 26, by + 18, 'gets 12 V', { anchor: 'start', size: 13, weight: 600, color: 'ink-2' }));
  if (k >= 2) els.push(
    pointer(x1, T + 10, x1, T + 52), label(x1 - 12, T + 40, '3 A', { color: 'blue', size: 14, anchor: 'end' }),
    pointer(x2, T + 10, x2, T + 52), label(x2 - 12, T + 40, '1 A', { color: 'blue', size: 14, anchor: 'end' }));
  if (k >= 3) els.push(pointer(140, T, 200, T, 'blue', 4), label(170, T - 14, '4 A', { color: 'blue', size: 15 }));
  if (k === 3) els.push(label(330, 34, '3 A + 1 A = 4 A from the battery', { weight: 600 }));
  if (k >= 4) els.push(label(195, B + 30, 'the battery sees 12 V ÷ 4 A = 3 Ω', { size: 14, weight: 600 }));
  return els;
};

// power: one heater on a battery
const powerWalk = ({ k }) => {
  const L = 110, R = 490, T = 80, B = 250, by = 165;
  const ex = [
    { V: 'V', I: 'I', R: 'R', P: 'P = V × I' },
    { V: 'V', I: 'I', R: 'R', P: 'P = I × R × I = I²R' },
    { V: 'V', I: 'I', R: 'R', P: 'P = V × V ÷ R = V²/R' },
    { V: '', I: '2 A', R: '6 Ω', P: 'P = I²R = 2² × 6 = 24 W' },
    { V: '120 V', I: '', R: '240 Ω', P: 'P = V²/R = 120² ÷ 240 = 60 W' },
    { V: '120 V', I: '', R: 'R = ?', P: '60 W  →  R = 120² ÷ 60 = 240 Ω' },
  ][k];
  const els = [wire(`M${L} ${by - 40} L${L} ${T} L${R} ${T} L${R} ${B} L${L} ${B} L${L} ${by + 40}`), cell(L, by), label(L - 40, by + 6, ex.V, { anchor: 'end', color: 'amber' }),
    resistor(300, T, { lit: k >= 3 }), label(300, T - 34, ex.R, { color: 'coral' })];
  if (ex.I) els.push(pointer(R, 130, R, 190), label(R + 14, 166, ex.I, { anchor: 'start', color: 'blue' }));
  els.push(label(300, 180, ex.P, { size: 18 }));
  return els;
};

// a real battery: ideal EMF plus internal resistance r, driving a load
const batteryWalk = ({ k }) => {
  const L = 110, R = 470, T = 50, B = 270, cy = 112, ry = 205;
  const I = [0, 4, 4, 4, 8, 24][k], lost = I * 0.5, V = 12 - lost;
  const els = [];
  els.push(
    box(36, 70, 214, 188, 'surface-2', { rx: 16 }),
    wire(`M${L} ${cy - 40} L${L} ${T} L${R} ${T} L${R} ${k === 5 ? T : B} M${R} ${B} L${L} ${B} L${L} ${ry + 40} M${L} ${cy + 40} L${L} ${ry - 40}`),
    cell(L, cy), resistor(L, ry, { vertical: true, color: 'coral', lit: k === 2 || k === 5 }),
    label(160, 92, 'battery case', { size: 12, anchor: 'start', color: 'ink-3', weight: 600, halo: false }),
    label(L + 30, cy + 16, 'ε = 12 V', { anchor: 'start', size: 14, color: 'amber' }),
    label(L + 30, ry + 6, 'r = 0.5 Ω', { anchor: 'start', size: 14, color: 'coral' }),
    dot(250, T, 'ink', 7), dot(250, B, 'ink', 7));
  if (k === 5) els.push(wire(`M${R} ${T} L${R} ${B}`, { color: 'ink', width: 5 }), label(R + 14, 165, 'bare wire', { anchor: 'start', size: 14 }));
  else els.push(resistor(R, 160, { vertical: true, color: 'violet' }), label(R + 26, 165, 'load', { anchor: 'start', size: 14, color: 'violet' }));
  if (k >= 1) els.push(pointer(300, T, 360, T), label(330, T - 14, `${I} A`, { color: 'blue', size: 14 }));
  if (k >= 2) els.push(label(L - 16, ry + 6, `${lost} V lost`, { anchor: 'end', size: 13, color: 'coral', weight: 700 }));
  if (k >= 3) els.push(pointer(300, T + 30, 300, B - 30, 'amber', 3), pointer(300, B - 30, 300, T + 30, 'amber', 3), label(314, 166, `V = ${V} V`, { anchor: 'start', color: 'amber', size: 16 }));
  return els;
};

// voltage divider: 9 V across R1 = 2 kΩ (top) and R2 = 1 kΩ (bottom), output across R2
const dividerWalk = ({ k }) => {
  const L = 90, X = 320, T = 40, B = 280, by = 160, y1 = 100, y2 = 220, mid = 160, out = 470;
  const els = [
    wire(`M${L} ${by - 40} L${L} ${T} L${X} ${T} L${X} ${B} L${L} ${B} L${L} ${by + 40}`), cell(L, by), label(L - 40, by + 6, '9 V', { anchor: 'end' }),
    wire(`M${X} ${mid} L${out} ${mid} M${X} ${B} L${out} ${B}`, { color: 'ink-2', width: 3 }), dot(X, mid), dot(X, B),
    terminal(out, mid), terminal(out, B),
    resistor(X, y1, { vertical: true, color: 'teal', lit: k === 1 }), resistor(X, y2, { vertical: true, color: 'violet', lit: k >= 2 }),
    label(X - 26, y1 + 5, 'R₁ = 2 kΩ', { anchor: 'end', color: 'teal', size: 14 }), label(X - 26, y2 + 5, 'R₂ = 1 kΩ', { anchor: 'end', color: 'violet', size: 14 }),
    label(out + 14, (mid + B) / 2 + 6, k >= 2 ? 'V out = 3 V' : 'V out', { anchor: 'start', size: 15, color: k >= 2 ? 'violet' : 'ink' }),
  ];
  if (k >= 1) els.push(pointer(X + 30, y1 - 26, X + 30, y1 + 14), label(X + 40, y1 + 2, '3 mA', { anchor: 'start', color: 'blue', size: 13 }));
  return els;
};

export default {
  id: 'electricity',
  subject: 'physics',
  title: 'Electricity & Circuits',
  level: 'Intermediate',
  cover: 'circuits',
  tagline: 'Charge, current, voltage and resistance: build circuits, light bulbs, batteries and voltage dividers.',
  description: r`What actually flows through a wire? Discover current, voltage and resistance, master Ohm's law, and build series and parallel circuits to see why your house is wired the way it is. Then meet real batteries, Kirchhoff's laws and the voltage dividers inside every sensor.`,
  prereq: 'Energy',
  chapters: [
    {
      title: 'The Basics',
      summary: 'Charge, current, voltage and resistance.',
      lessons: [
        {
          id: 'current',
          title: 'Charge & Current',
          summary: 'What flows in a wire',
          icon: 'bolt',
          steps: [
            { /*anim:electricity*/
              type: 'explain',
              kicker: 'Explore',
              title: 'A pipe already full',
              body: r`The wire is packed with free electrons all the way round, jiggling about randomly. Watch what happens when the switch closes, and follow the {coral:marked electron}.`,
              widget: {
                kind: 'graph', equal: true, xmin: -0.5, xmax: 10.5, ymin: -0.6, ymax: 5.6, grid: false, axes: false, maxWidth: 520,
                animate: { param: 't', speed: 1, max: 16, autoplay: true },
                extra: ({ plot, p, s }) => {
                  const on = p.t >= 3, L = 30, els = [];
                  // the loop: a rectangle 10 × 5, measured by distance u along it
                  const at = (u) => { u = ((u % L) + L) % L; return u < 10 ? [u, 0] : u < 15 ? [10, u - 10] : u < 25 ? [25 - u, 5] : [0, 30 - u]; };
                  els.push(s('rect', { x: plot.X(0), y: plot.Y(5), width: plot.X(10) - plot.X(0), height: plot.Y(0) - plot.Y(5), fill: 'none', stroke: 'var(--line-2)', 'stroke-width': 14, 'stroke-linejoin': 'round' }));
                  if (!on) els.push(s('rect', { x: plot.X(9.6), y: plot.Y(3.0), width: plot.X(0.8) - plot.X(0), height: plot.Y(0) - plot.Y(1.0), class: 'fl-surface' })); // the gap at the open switch
                  // battery on the left side, bulb on the top, switch on the right
                  els.push(s('rect', { x: plot.X(-0.35), y: plot.Y(3.2), width: plot.X(0.7) - plot.X(0), height: plot.Y(0) - plot.Y(1.4), rx: 4, class: 'fl-ink' }));
                  els.push(s('circle', { cx: plot.X(5), cy: plot.Y(5), r: plot.X(0.55) - plot.X(0), class: on ? 'fl-amber' : 'fl-surface', stroke: 'var(--ink)', 'stroke-width': 2 }));
                  if (on) els.push(s('circle', { cx: plot.X(5), cy: plot.Y(5), r: plot.X(1.0) - plot.X(0), class: 'fl-amber', opacity: 0.25 }));
                  els.push(s('line', { x1: plot.X(10), y1: plot.Y(2.0), x2: on ? plot.X(10) : plot.X(10.6), y2: on ? plot.Y(3.0) : plot.Y(2.8), stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
                  const drift = on ? 0.25 * (p.t - 3) : 0;
                  for (let k = 0; k < 75; k++) {
                    const u0 = (k * L) / 75, j = 0.12 * Math.sin(7.3 * p.t + k * 2.1), [x, y] = at(u0 + drift + j);
                    if (Math.abs(x - 10) < 0.01 && y > 1.8 && y < 3.2 && !on) continue;
                    els.push(s('circle', { cx: plot.X(x), cy: plot.Y(y), r: k === 0 ? 6 : 3.5, class: k === 0 ? 'fl-coral' : 'fl-blue' }));
                  }
                  return els;
                },
                readout: (p) => (p.t < 3 ? 'switch open: the electrons only jiggle on the spot' : `switch closed: the bulb lit at once · the marked electron has crept ${(0.25 * (p.t - 3) * 3.3).toFixed(1)} cm (scaled up: really about ${((p.t - 3) * 0.1).toFixed(1)} mm)`),
              },
              after: r`Closing the switch sets up an electric field all round the circuit almost instantly (close to the speed of light), so **every** electron, including those already inside the bulb's filament, starts drifting at the same moment. The bulb lights straight away, even though each electron creeps along at only about a tenth of a millimetre per second, far slower than a snail. It's like a hosepipe that's already full of water: turn on the tap and water comes out the far end at once.`,
            },
            {
              type: 'mcq',
              title: 'Flip the switch',
              body: r`You flip a light switch and the bulb, several metres of wire away, lights up almost instantly.`,
              prompt: 'How fast do the electrons in the wire actually move?',
              choices: [
                { t: 'Very slowly: about a millimetre per second or less', ok: true },
                { t: 'Close to the speed of light', why: 'The *signal* travels at close to light speed, but each electron only creeps along.' },
                { t: 'About the speed of sound', why: 'Much slower than that. Electrons drift through a wire at less than a millimetre per second.' },
              ],
              explain: r`The wire is already full of electrons. Closing the switch makes them all start drifting at once, like water in a full hose: turn the tap and water comes out the far end immediately, even though no single drop travelled the whole way. Each electron's **drift speed** is typically well under 1 mm/s.`,
            },
            {
              type: 'explain',
              title: 'Charge',
              body: r`Matter is made of atoms, with positive protons and negative electrons. **Charge** is measured in **coulombs** (C). A single electron carries a tiny charge, $-1.6 \times 10^{-19}$ C, so one coulomb is about $6 \times 10^{18}$ electrons.

In metals, some electrons are free to wander between atoms. These free electrons carry electric current.`,
            },
            {
              type: 'explain',
              title: 'Current',
              body: r`**Current** is the rate at which charge flows past a point:
$$I = \frac{Q}{t}$$
It's measured in **amperes** (A). One amp is one coulomb per second.

Turned round, it tells you how much charge passes: $Q = I \times t$. For example, 3 A for 5 seconds moves $3 \times 5 = 15$ coulombs.

Watch the moving dots: they represent the current. The bigger the current, the faster they flow.`,
              widget: { kind: 'circuit', layout: 'single', loads: 'bulb', params: { V: { min: 1, max: 12, step: 1, value: 6, label: '$V$' } }, R1: 6, readout: ({ I }) => r`Current $I = ${f2(I)}$ A $= ${f2(I)}$ coulombs every second`, ready: true },
              after: r`By convention, current flows from the battery's **+** terminal around to its **−** terminal. Electrons actually drift the opposite way. This convention was chosen long before electrons were discovered, and it stuck.`,
            },
            {
              type: 'numeric',
              title: 'Count the charge',
              prompt: 'A current of 2 A flows for 10 seconds. How much charge passes through the wire?',
              hint: r`Each second, 2 coulombs go past. Use $Q = I \times t$.`,
              unit: 'C',
              answer: 20,
              wrong: [{ v: 5, why: r`$Q = I \times t$: multiply, don't divide.` }, { v: 0.2, why: r`$Q = It = 2 \times 10$.` }],
              explain: r`$Q = It = 2 \times 10 = 20$ C. That's about $1.2 \times 10^{20}$ electrons.`,
            },
            {
              type: 'mcq',
              title: 'Used up?',
              body: r`Current flows through a bulb in a simple loop.`,
              prompt: 'How does the current leaving the bulb compare with the current entering it?',
              choices: [
                { t: 'It’s the same', ok: true },
                { t: 'It’s smaller: the bulb uses some up', why: 'The bulb uses up *energy*, not charge. Every electron that enters also leaves.' },
                { t: 'It’s larger', why: 'Charge can’t be created inside the bulb.' },
              ],
              explain: r`Charge is never used up. In a single loop, the current is the same everywhere. What the bulb takes is **energy** from each passing charge, which it turns into light and heat. That energy is described by **voltage**, coming next.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Phone charge',
              body: r`A phone battery is rated 3000 mAh (milliamp-hours): it can deliver 3000 mA for 1 hour.`,
              prompt: 'How much charge is that, in coulombs?',
              hint: r`Change to amps and seconds first: 3000 mA = 3 A, and 1 hour = 3600 s. Then $Q = I \times t$.`,
              unit: 'C',
              answer: 10800,
              wrong: [
                { v: 3000, why: r`Convert: 3000 mA is 3 A, and 1 h is 3600 s.` },
                { v: 3, why: 'That’s the current in amps. Multiply by the time in seconds.' },
              ],
              explain: r`$Q = It = 3 \text{ A} \times 3600 \text{ s} = 10{,}800$ C.`,
            },
          ],
          recap: [
            'Current is charge per second: I = Q/t, measured in amps (1 A = 1 C/s).',
            'Electrons drift slowly, but the whole wire starts moving at once.',
            'In a single loop, the current is the same everywhere. Charge is never used up.',
          ],
        },
        {
          id: 'ohms-law',
          title: 'Voltage & Ohm’s Law',
          summary: 'Push, flow and resistance',
          icon: 'sigma',
          steps: [
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Push and resist',
              body: r`Change the battery's **voltage** and the bulb's **resistance**. Watch the current and the glow.`,
              widget: {
                kind: 'circuit', layout: 'single', loads: 'bulb', maxPower: 20,
                params: { V: { min: 1, max: 12, step: 1, value: 6, label: '$V$' }, R1: { min: 1, max: 12, step: 1, value: 3, label: '$R$' } },
                readout: ({ I, V, R1 }) => r`$I = ${f2(I)}$ A`,
                ready: true,
              },
              after: 'More voltage means more current. More resistance means less current.',
            },
            {
              type: 'explain',
              title: 'Voltage',
              body: r`**Voltage** (potential difference, measured in **volts**, V) is the energy each coulomb of charge gains or loses:
$$1 \text{ volt} = 1 \text{ joule per coulomb}$$
A 6 V battery gives every coulomb that passes through it 6 J of energy. The charge then gives that energy away in the bulb.

A helpful picture is water in pipes: voltage is like the **pressure** (or the height a pump lifts water to), current is the **flow rate**, and resistance is how **narrow** the pipe is.`,
            },
            {
              type: 'explain',
              title: 'Ohm’s law',
              body: r`For many materials, current is proportional to voltage. The constant of proportionality defines the **resistance** $R$, measured in **ohms** (Ω):
$$V = I R$$
Double the voltage and you double the current. Double the resistance and you halve it. The same law answers three different questions, because you can divide both sides by $R$ to get $I$ on its own, or by $I$ to get $R$. The triangle is just a picture of that. Click **Next step** to see how.`,
              widget: {
                kind: 'walk', h: 290, label: 'Ohm’s law triangle',
                draw: ohmWalk,
                steps: [
                  r`Pack $V = I \times R$ into a triangle: $V$ on top, $I$ and $R$ side by side underneath.`,
                  r`**Want the voltage?** Cover $V$. What's left is $I \times R$. Example: 2 A through 3 Ω needs $V = 2 \times 3 = 6$ V.`,
                  r`**Want the current?** Cover $I$. What's left is $V$ over $R$, so $I = \dfrac{V}{R}$. Example: 6 V across 3 Ω drives $I = \dfrac{6}{3} = 2$ A.`,
                  r`**Want the resistance?** Cover $R$: $R = \dfrac{V}{I}$. Example: 6 V pushes 2 A through a lamp, so the lamp has $R = \dfrac{6}{2} = 3$ Ω.`,
                ],
              },
            },
            {
              type: 'numeric',
              title: 'Find the current',
              prompt: 'A 12 V battery is connected to a 4 Ω resistor. What current flows?',
              widget: { kind: 'circuit', layout: 'single', loads: 'resistor', V: 12, R1: 4, tags: { V: '12 V', R1: '4 Ω   I = ?' }, readout: false },
              hint: r`Cover $I$ in the triangle: $I = \dfrac{V}{R}$.`,
              unit: 'A',
              answer: 3,
              wrong: [{ v: 48, why: r`$I = V/R$, not $V \times R$.` }, { v: 0.33, tol: 0.01, why: r`$I = V/R = 12/4$, not $4/12$.` }],
              explain: r`$I = \frac{V}{R} = \frac{12}{4} = 3$ A.`,
            },
            {
              type: 'interactive',
              title: 'Set the current',
              body: r`The bulb has a resistance of 4 Ω. Choose a battery voltage that makes exactly **1.5 A** flow.`,
              widget: {
                kind: 'circuit', layout: 'single', loads: 'bulb', R1: 4,
                params: { V: { min: 1, max: 12, step: 1, value: 2, label: '$V$' } },
                readout: ({ I }) => r`$I = ${f2(I)}$ A`,
                goal: (p, res) => Math.abs(res.I - 1.5) < 1e-9,
                hint: r`Use $V = IR$.`,
                solution: { V: 6 },
              },
              explain: r`$V = IR = 1.5 \times 4 = 6$ V.`,
            },
            {
              type: 'numeric',
              title: 'Find the resistance',
              prompt: 'A torch bulb draws 0.5 A from a 3 V battery. What is its resistance?',
              hint: r`Cover $R$ in the triangle: $R = \dfrac{V}{I}$.`,
              unit: 'Ω',
              answer: 6,
              wrong: [{ v: 1.5, why: r`$R = V/I = 3/0.5$, not $3 \times 0.5$.` }],
              explain: r`$R = \frac{V}{I} = \frac{3}{0.5} = 6$ Ω.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Why birds don’t get shocked',
              prompt: 'A bird stands on a single high-voltage power line without being harmed. Why?',
              choices: [
                { t: 'Both its feet are at (almost) the same voltage, so almost no current flows through it', ok: true },
                { t: 'Birds have extremely high resistance', why: 'They don’t, especially compared with air. The key is that there’s no voltage *difference* across the bird.' },
                { t: 'The line carries too little current', why: 'Power lines carry large currents. The bird just isn’t part of a path with a voltage difference across it.' },
              ],
              explain: r`Current flows because of a voltage **difference**. Both feet touch the same wire, a few centimetres apart, so the difference between them is tiny and almost no current flows through the bird. If it touched two wires, or a wire and a grounded pole, it would complete a circuit, with deadly results.`,
            },
          ],
          recap: [
            'Voltage is energy per charge (1 V = 1 J/C). It pushes current around the circuit.',
            r`Ohm's law: $V = IR$, with resistance in ohms (Ω).`,
            'Current flows only where there is a voltage difference.',
          ],
        },
      ],
    },
    {
      title: 'Circuits',
      summary: 'Series, parallel and power.',
      lessons: [
        {
          id: 'series',
          title: 'Series Circuits',
          summary: 'One path, shared voltage',
          icon: 'layers',
          steps: [
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Two in a row',
              body: r`Adjust the two resistances. Watch the current, which is the same through both bulbs, and the voltage each one gets.`,
              widget: {
                kind: 'circuit', layout: 'series', loads: 'bulb', V: 12,
                params: { R1: { min: 1, max: 12, step: 1, value: 4, label: '$R_1$' }, R2: { min: 1, max: 12, step: 1, value: 4, label: '$R_2$' } },
                readout: ({ I, branch, Req }) => r`$I = ${f2(I)}$ A, $\;V_1 = ${f2(branch.R1.V)}$ V, $\;V_2 = ${f2(branch.R2.V)}$ V, $\;R_\text{total} = ${f2(Req)}$ Ω`,
                ready: true,
              },
            },
            {
              type: 'explain',
              title: 'Series rules, step by step',
              body: r`Here's a series circuit with real numbers. Click **Next step** to work out everything about it: the current, and the voltage each resistor gets.`,
              widget: {
                kind: 'walk', label: 'Series circuit worked example',
                draw: seriesWalk,
                steps: [
                  r`A 9 V battery drives current through two resistors in a row: $R_1 = 1$ Ω and $R_2 = 2$ Ω.`,
                  r`**1. Total resistance.** There's only one path, so the current must get through both resistors, one after the other. Their resistances add: $R_\text{total} = 1 + 2 = 3$ Ω.`,
                  r`**2. The current.** Ohm's law for the whole loop: $I = \dfrac{V}{R_\text{total}} = \dfrac{9}{3} = 3$ A. With only one path, the same 3 A flows through **every** part of the loop.`,
                  r`**3. Zoom in on $R_1$.** Ohm's law also works for one resistor on its own: its voltage is the current through it times **its own** resistance. $V_1 = I \times R_1 = 3 \times 1 = 3$ V.`,
                  r`**4. The same for $R_2$.** $V_2 = I \times R_2 = 3 \times 2 = 6$ V. The bigger resistor takes the bigger share.`,
                  r`**Check.** $3 + 6 = 9$ V: the shares add up to the battery's voltage, because each coulomb hands over all the energy the battery gave it on the way round.`,
                ],
              },
              after: r`**Series rules**
- The same current flows through every part.
- Resistances add: $R_\text{total} = R_1 + R_2$.
- Each resistor's voltage is the current times its own resistance, and these voltages add up to the battery's.`,
            },
            {
              type: 'mcq',
              title: 'Add a bulb',
              body: r`One bulb is lit by a battery. You add a second identical bulb **in series**, in the same loop, one after the other.`,
              prompt: 'How bright are the bulbs now, compared with the single bulb?',
              choices: [
                { t: 'Both are dimmer', ok: true },
                { t: 'Both are just as bright', why: 'Two bulbs in a row make it harder for current to flow, so the current drops.' },
                { t: 'The first is bright, the second dim', why: 'The current is the same all the way around the loop, so identical bulbs glow equally.' },
              ],
              explain: r`Two bulbs in series double the total resistance, so the current halves. Each bulb also gets only half the battery's voltage. Both glow more dimly, and equally.`,
            },
            {
              type: 'numeric',
              title: 'Total current',
              prompt: 'A 12 V battery is connected in series with a 2 Ω and a 4 Ω resistor. What current flows?',
              widget: { kind: 'circuit', layout: 'series', loads: 'resistor', V: 12, R1: 2, R2: 4, tags: { V: '12 V', R1: '2 Ω', R2: '4 Ω' }, readout: false },
              hint: r`Steps 1 and 2 of the worked example: add the resistances, then $I = \dfrac{V}{R_\text{total}}$.`,
              unit: 'A',
              answer: 2,
              wrong: [
                { v: 6, why: r`That's $12/2$, using only one resistor. In series the resistances add: $2 + 4 = 6$ Ω.` },
                { v: 9, why: r`Add the resistances first: $I = 12/(2 + 4)$.` },
              ],
              explain: r`$R_\text{total} = 2 + 4 = 6$ Ω, so $I = 12/6 = 2$ A.`,
            },
            {
              type: 'numeric',
              title: 'Voltage share',
              body: r`The same circuit: 12 V across a 2 Ω and a 4 Ω resistor in series. You just found that **2 A** flows, through both of them.`,
              widget: { kind: 'circuit', layout: 'series', loads: 'resistor', V: 12, R1: 2, R2: 4, tags: { V: '12 V', R1: '2 Ω', R2: '4 Ω:  V = ?' }, mark: 'R2', readout: false },
              prompt: 'What is the voltage across the 4 Ω resistor (in the dashed box)?',
              hint: r`Step 3 of the worked example: voltage across one resistor = the current through it × its own resistance.`,
              unit: 'V',
              answer: 8,
              wrong: [
                { v: 4, why: r`That's the voltage across the 2 Ω resistor. Across the 4 Ω one: $V = IR = 2 \times 4$.` },
                { v: 12, why: 'The 12 V is shared between the two resistors.' },
                { v: 6, why: r`The voltage doesn't split equally. The bigger resistor gets more: $V = IR$.` },
              ],
              explain: r`$V = IR = 2 \times 4 = 8$ V. The 2 Ω resistor gets $2 \times 2 = 4$ V, and $8 + 4 = 12$ V. ✓`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Old Christmas lights',
              prompt: 'Old strings of Christmas lights were wired in series. What happened when one bulb burned out?',
              choices: [
                { t: 'The whole string went dark', ok: true },
                { t: 'Only that bulb went out', why: 'In series there’s only one path. Break it anywhere and current stops everywhere.' },
                { t: 'The others got brighter', why: 'With the loop broken, no current flows at all.' },
              ],
              explain: r`A burned-out bulb breaks the only path, so the current stops and every bulb goes dark. Finding the bad bulb was a famous holiday chore. Later sets used bulbs with a bypass, or parallel wiring.`,
            },
          ],
          recap: [
            'Series: one path, so the same current flows through everything.',
            r`Resistances add: $R = R_1 + R_2$. The voltages share the battery voltage, in proportion to resistance.`,
            'Break the loop anywhere and everything stops.',
          ],
        },
        {
          id: 'parallel',
          title: 'Parallel Circuits',
          summary: 'Many paths, same voltage',
          icon: 'layers',
          steps: [
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Branches',
              body: r`The current splits at the junction, flows through both branches, and joins up again. Adjust the resistances.`,
              widget: {
                kind: 'circuit', layout: 'parallel', loads: 'bulb', V: 12, maxPower: 30,
                params: { R1: { min: 2, max: 12, step: 1, value: 6, label: '$R_1$' }, R2: { min: 2, max: 12, step: 1, value: 12, label: '$R_2$' } },
                readout: ({ I, branch, Req }) => r`$I_1 = ${f2(branch.R1.I)}$ A, $\;I_2 = ${f2(branch.R2.I)}$ A, $\;I_\text{total} = ${f2(I)}$ A, $\;R_\text{total} = ${f2(Req)}$ Ω`,
                ready: true,
              },
            },
            {
              type: 'explain',
              title: 'Parallel rules, step by step',
              body: r`Now the resistors sit side by side, each on its own branch. Click **Next step** to work out the currents.`,
              widget: {
                kind: 'walk', label: 'Parallel circuit worked example',
                draw: parallelWalk,
                steps: [
                  r`A 12 V battery with two branches: $R_1 = 4$ Ω and $R_2 = 12$ Ω.`,
                  r`**1. Same voltage.** Each branch connects straight across the battery, so **each** resistor gets the full 12 V.`,
                  r`**2. Branch currents.** Use Ohm's law on each branch separately: $I_1 = \dfrac{12}{4} = 3$ A and $I_2 = \dfrac{12}{12} = 1$ A.`,
                  r`**3. Currents add.** The branches split off the main wire and join again, so the battery supplies $3 + 1 = 4$ A.`,
                  r`**4. Combined resistance.** The battery pushes 4 A with 12 V, as if it saw a single $R_\text{total} = \dfrac{12}{4} = 3$ Ω. That's **less** than either branch: a second path makes it easier for current to flow.`,
                  r`**Shortcut.** Add the flipped resistances, then flip the answer: $\dfrac{1}{R_\text{total}} = \dfrac14 + \dfrac1{12} = \dfrac{3}{12} + \dfrac{1}{12} = \dfrac{4}{12} = \dfrac13$, so $R_\text{total} = 3$ Ω. ✓`,
                ],
              },
              after: r`**Parallel rules**
- Every branch gets the battery's full voltage.
- Branch currents add: $I = I_1 + I_2$.
- $\dfrac{1}{R_\text{total}} = \dfrac{1}{R_1} + \dfrac{1}{R_2}$, so the total is always less than the smallest branch.

The last rule is really the second one in disguise. Each branch current is $\frac{V}{R}$, so "branch currents add" says $\frac{V}{R_\text{total}} = \frac{V}{R_1} + \frac{V}{R_2}$. Divide by $V$ and there it is. The flipped resistance $\frac1R$ measures how **easily** current gets through, and side by side, it's the ease that adds up.`,
            },
            {
              type: 'mcq',
              title: 'Side by side',
              body: r`A battery lights one bulb. Now a second identical bulb is added **in parallel**, on its own branch connected directly across the battery.`,
              prompt: 'How bright is each bulb, compared with a single bulb on its own?',
              choices: [
                { t: 'Just as bright', ok: true },
                { t: 'Dimmer', why: 'Each branch is connected straight across the battery, so each bulb gets the full voltage.' },
                { t: 'Brighter', why: 'Each bulb gets the same voltage as before, so the same current, and the same brightness.' },
              ],
              explain: r`Each bulb gets the full battery voltage, so each draws the same current as it would alone. Both are fully bright. The battery supplies twice the total current, so it runs down twice as fast.`,
            },
            {
              type: 'numeric',
              title: 'Combine',
              prompt: 'What is the total resistance of a 6 Ω and a 3 Ω resistor in parallel?',
              widget: { kind: 'circuit', layout: 'parallel', loads: 'resistor', V: 12, R1: 6, R2: 3, tags: { R1: '6 Ω', R2: '3 Ω' }, readout: false },
              hint: r`Use the shortcut: $\dfrac{1}{R} = \dfrac16 + \dfrac13$. Write both with sixths, add, then flip.`,
              unit: 'Ω',
              answer: 2,
              wrong: [
                { v: 9, why: 'That’s the series total. In parallel, the total is smaller than either resistor.' },
                { v: 4.5, why: r`That's the average. Use $\frac{1}{R} = \frac16 + \frac13 = \frac12$.` },
                { v: 0.5, why: r`That's $1/R$. Flip it to get $R$.` },
              ],
              explain: r`$\frac{1}{R} = \frac16 + \frac13 = \frac16 + \frac26 = \frac36 = \frac12$, so $R = 2$ Ω. That's less than either resistor on its own.`,
            },
            {
              type: 'numeric',
              title: 'Total current',
              body: r`The same two resistors, 6 Ω and 3 Ω in parallel, are now connected to a 12 V battery.`,
              widget: { kind: 'circuit', layout: 'parallel', loads: 'resistor', V: 12, R1: 6, R2: 3, tags: { V: '12 V', R1: '6 Ω', R2: '3 Ω' }, readout: false },
              prompt: 'What total current does the battery supply?',
              hint: 'Find the current in each branch (each gets the full 12 V), then add them.',
              unit: 'A',
              answer: 6,
              wrong: [{ v: 1.33, tol: 0.01, why: r`That uses the series resistance of 9 Ω. In parallel, $R = 2$ Ω.` }],
              explain: r`Branch currents: $12/6 = 2$ A and $12/3 = 4$ A, for a total of 6 A. Or use the combined resistance: $12/2 = 6$ A. ✓`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Your house',
              prompt: 'Household sockets and lights are wired in parallel. What is one main reason?',
              choices: [
                { t: 'Every appliance gets the full mains voltage and can be switched on and off independently', ok: true },
                { t: 'It uses less current overall', why: 'Parallel wiring actually draws *more* total current as you add appliances. That’s why circuits have fuses and breakers.' },
                { t: 'So that one fault turns everything off for safety', why: 'Parallel wiring is the opposite: one appliance failing doesn’t affect the others.' },
              ],
              explain: r`In parallel, each appliance sits directly across the supply (about 230 V in Europe, 120 V in North America), so each works properly on its own. The downside: every appliance adds current through the main wires, so fuses and circuit breakers stop the total getting dangerously high.`,
            },
          ],
          recap: [
            'Parallel: same voltage across each branch, and the branch currents add.',
            r`$\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$, so adding branches lowers the total resistance.`,
            'Household wiring is parallel, so appliances work independently.',
          ],
        },
        {
          id: 'electric-power',
          title: 'Electric Power',
          summary: 'Watts, heat and power lines',
          icon: 'sparkle',
          steps: [
            {
              type: 'mcq',
              kicker: 'Warm-up',
              title: 'Energy per second',
              body: r`Voltage is energy per coulomb. Current is coulombs per second.`,
              prompt: 'So what does voltage × current give you?',
              choices: [
                { t: 'Energy per second, which is power', ok: true },
                { t: 'Resistance', why: r`Resistance is $V/I$, not $V \times I$.` },
                { t: 'Total charge', why: r`$\frac{\text{J}}{\text{C}} \times \frac{\text{C}}{\text{s}} = \frac{\text{J}}{\text{s}}$. The coulombs cancel, leaving joules per second.` },
              ],
              explain: r`$\frac{\text{J}}{\text{C}} \times \frac{\text{C}}{\text{s}} = \frac{\text{J}}{\text{s}} = $ watts. Electrical power is $P = VI$.`,
            },
            {
              type: 'explain',
              title: 'Three forms of the power formula',
              body: r`Mixing $P = VI$ with Ohm's law gives two more versions of the power formula. Click **Next step** to build them and use them.`,
              widget: {
                kind: 'walk', label: 'Power formula worked examples',
                draw: powerWalk,
                steps: [
                  r`Start from $P = V \times I$: joules per coulomb times coulombs per second gives joules per second, which is watts.`,
                  r`Ohm's law says $V = I \times R$. Put that in place of $V$: $P = (I \times R) \times I = I^2 R$. Handy when you know the **current** and the resistance.`,
                  r`Or put $I = \dfrac{V}{R}$ in place of $I$: $P = V \times \dfrac{V}{R} = \dfrac{V^2}{R}$. Handy when you know the **voltage** and the resistance.`,
                  r`**Example.** A 6 Ω heater carries 2 A. You know $I$ and $R$, so use $P = I^2R = 2^2 \times 6 = 24$ W.`,
                  r`**Example.** A 240 Ω lamp runs on 120 V. You know $V$ and $R$, so use $P = \dfrac{V^2}{R} = \dfrac{120^2}{240} = \dfrac{14{,}400}{240} = 60$ W.`,
                  r`**Backwards.** Know the power and the voltage, but not $R$? Multiply both sides of $P = \dfrac{V^2}{R}$ by $R$, then divide by $P$: $R = \dfrac{V^2}{P}$. The 60 W, 120 V lamp: $R = \dfrac{14{,}400}{60} = 240$ Ω. ✓`,
                ],
              },
              after: r`$$P = VI = I^2 R = \frac{V^2}{R}$$ Pick the form that uses the two things you know.`,
            },
            {
              type: 'numeric',
              title: 'Kettle current',
              prompt: 'A 2300 W kettle runs on a 230 V supply. What current does it draw?',
              hint: r`You know $P$ and $V$. Turn $P = V \times I$ round: $I = \dfrac{P}{V}$.`,
              unit: 'A',
              answer: 10,
              wrong: [{ v: 529000, why: r`$I = P/V$: divide, don't multiply.` }, { v: 0.1, why: r`$I = P/V = 2300/230$, not $230/2300$.` }],
              explain: r`$I = \frac{P}{V} = \frac{2300}{230} = 10$ A. That's why kettles have thick cables, and why a 13 A fuse is common in UK plugs.`,
            },
            {
              type: 'numeric',
              title: 'Heater resistance',
              prompt: 'A 1000 W heater runs on 230 V. What is its resistance?',
              hint: r`Like the last example: $R = \dfrac{V^2}{P}$.`,
              unit: 'Ω',
              answer: (230 * 230) / 1000,
              tol: 0.1,
              wrong: [{ v: 0.23, tol: 0.01, why: r`Use $R = V^2/P = 230^2/1000$.` }],
              explain: r`$R = \frac{V^2}{P} = \frac{230^2}{1000} = \frac{52{,}900}{1000} \approx 52.9$ Ω.`,
            },
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Two bulbs, two ways',
              body: r`A 100 Ω bulb and a second bulb of adjustable resistance are connected to 230 V, either one after the other (series) or side by side (parallel). Compare the power each one gets.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 10, ymin: 0, ymax: 1100, grid: false, axes: { ylabel: 'power (W)', yticks: 200, xticks: 20 }, maxWidth: 440, height: 280,
                params: { R: { min: 50, max: 800, step: 10, value: 100, label: 'second bulb', color: 'amber', format: (v) => `${v} Ω` }, par: { min: 0, max: 1, step: 1, value: 0, label: 'wiring', color: 'ink', format: (v) => (v ? 'parallel' : 'series') } },
                extra: ({ plot, p, s }) => { let P1, P2; if (p.par) { P1 = 230 ** 2 / 100; P2 = 230 ** 2 / p.R; } else { const I = 230 / (100 + p.R); P1 = I * I * 100; P2 = I * I * p.R; } return [[P1, 2, 'coral', '100 Ω'], [P2, 6, 'amber', `${p.R} Ω`]].flatMap(([P, x, c, t]) => [s('rect', { x: plot.X(x), y: plot.Y(Math.min(P, 1100)), width: plot.X(2) - plot.X(0), height: plot.Y(0) - plot.Y(Math.min(P, 1100)), rx: 4, class: `fl-${c}` }), s('text', { x: plot.X(x + 1), y: plot.Y(Math.min(P, 1100)) - 6, 'text-anchor': 'middle', class: 'lbl', style: 'font-size:max(calc(13px * var(--fs, 1)), var(--fmin, 0px))', fill: 'var(--ink-2)', text: `${t}: ${P.toFixed(0)} W` })]); },
                readout: (p) => { if (p.par) return `parallel: each bulb gets the full 230 V · total **${(230 ** 2 / 100 + 230 ** 2 / p.R).toFixed(0)} W**`; const I = 230 / (100 + p.R); return `series: same current ${I.toFixed(2)} A through both · total **${(230 * I).toFixed(0)} W**`; },
              },
              after: r`In parallel each bulb gets the full voltage, and the lower-resistance bulb is brighter ($P = V^2/R$). In series they share one current, so the **higher**-resistance bulb gets more power ($P = I^2R$) and the total is far smaller. Household wiring is parallel so each appliance works independently at full voltage.`,
            },
            {
              type: 'mcq',
              title: 'Brighter in parallel',
              body: r`Two identical bulbs can be wired to the same battery either in series or in parallel.`,
              prompt: 'Which setup gives more total light?',
              choices: [
                { t: 'Parallel, with 4 times the total power of series', ok: true },
                { t: 'Series', why: r`In series each bulb gets half the voltage, and since $P = V^2/R$, each gives only a quarter of the power.` },
                { t: 'They give the same', why: r`Compare $P = V^2/R$ for each bulb in each case.` },
              ],
              explain: r`Series: each bulb gets $V/2$, so its power is $\frac{(V/2)^2}{R} = \frac{V^2}{4R}$. Total: $\frac{V^2}{2R}$. Parallel: each gets $V$, so the total is $\frac{2V^2}{R}$. That's 4 times as much.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'High-voltage lines',
              body: r`A power station sends power $P$ along long cables with resistance $R$. The cables waste power as heat: $P_\text{loss} = I^2 R$.`,
              prompt: 'Why are power lines run at very high voltage (hundreds of thousands of volts)?',
              choices: [
                { t: 'For the same power, higher voltage means less current, and the losses fall as current squared', ok: true },
                { t: 'High voltage makes electricity travel faster', why: 'The signal travels at nearly light speed regardless. The benefit is lower current.' },
                { t: 'High voltage increases the cables’ resistance', why: 'The cables’ resistance depends on their material and size, not the voltage.' },
              ],
              explain: r`$P = VI$, so for a fixed power, raising $V$ ten times cuts $I$ ten times, and the heat loss $I^2R$ falls a **hundredfold**. Transformers step the voltage up for transmission, then back down to safe levels for your home.`,
            },
          ],
          recap: [
            r`Power $P = VI = I^2R = V^2/R$, in watts.`,
            'Parallel bulbs each get the full voltage, so they are brighter than series bulbs.',
            'High-voltage transmission cuts current, which slashes the I²R losses.',
          ],
        },
      ],
    },
    {
      title: 'Real Circuits',
      summary: 'Batteries, junctions and dividers.',
      lessons: [
        {
          id: 'battery',
          title: 'Real Batteries',
          summary: 'Internal resistance and maximum power',
          icon: 'bolt',
          steps: [
            {
              type: 'explain',
              title: 'Not quite ideal',
              body: r`A real battery has some resistance inside it, its **internal resistance** $r$. Its chemistry provides an **EMF** $\varepsilon$ (the energy given to each coulomb), but some of that is lost inside the battery itself. Click **Next step** to see where it goes.`,
              widget: {
                kind: 'walk', label: 'Internal resistance worked example',
                draw: batteryWalk,
                steps: [
                  r`Picture a real battery as a perfect 12 V "push" (its EMF, $\varepsilon$) plus a small resistance $r = 0.5$ Ω, both inside the case.`,
                  r`Connect a load and a current flows, say $I = 4$ A. It flows **through $r$ too**: the inside of the battery is part of the loop.`,
                  r`Ohm's law on $r$ alone: $I \times r = 4 \times 0.5 = 2$ V is used up inside the battery, warming it.`,
                  r`What's left reaches the terminals (the two dots): $V = \varepsilon - Ir = 12 - 2 = 10$ V.`,
                  r`Draw more current and more is lost inside. At 8 A: $V = 12 - 8 \times 0.5 = 8$ V. The terminal voltage **sags**.`,
                  r`The extreme: join the terminals with a bare wire (a **short circuit**). Nothing outside takes any voltage, so the whole 12 V drives current through $r$ alone: $I = \dfrac{\varepsilon}{r} = \dfrac{12}{0.5} = 24$ A.`,
                ],
              },
              after: r`$$V = \varepsilon - Ir$$ The more current you draw, the lower the voltage at the terminals.`,
            },
            {
              type: 'numeric',
              title: 'Terminal voltage',
              prompt: r`A 9 V battery has an internal resistance of 1 Ω and delivers 2 A. What voltage appears across its terminals?`,
              hint: r`First the voltage lost inside, $I \times r$. Then subtract it from 9 V.`,
              unit: 'V',
              answer: 7,
              wrong: [{ v: 9, why: 'Some voltage is lost inside: Ir = 2 V.' }, { v: 11, why: 'The internal drop subtracts from the EMF.' }],
              explain: r`$V = 9 - 2 \times 1 = 7$ V. The missing 2 V heats the battery, which is why batteries get warm when they work hard.`,
            },
            {
              type: 'mcq',
              title: 'Dimming headlights',
              prompt: r`When a car's starter motor turns, the headlights briefly dim. Why?`,
              choices: [
                { t: 'The starter draws a huge current, so the drop across the battery’s internal resistance is large and the terminal voltage falls', ok: true },
                { t: 'The headlights switch off to save power', why: 'Nothing switches them off; the voltage supplying them drops.' },
                { t: 'The battery’s EMF changes', why: 'The EMF stays about the same; the internal voltage drop is what changes.' },
              ],
              explain: r`A starter motor can draw 150 A or more. Even 0.02 Ω of internal resistance then drops 3 V, out of 12. Cold batteries have higher internal resistance, which is why cars are harder to start on frosty mornings.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Maximum power',
              prompt: r`A battery with EMF 12 V and internal resistance 2 Ω drives a load resistor $R$. The power delivered to the load is $\frac{\varepsilon^2 R}{(R + r)^2}$. Drag to the load resistance that receives the **most** power.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 12, ymin: 0, ymax: 20, grid: 1, gridY: 5, height: 260, axes: { xlabel: 'load resistance R (Ω)', ylabel: 'power to load (W)' },
                params: { R: { min: 0.2, max: 12, step: 0.2, value: 8, slider: false } },
                curves: [{ f: (R) => loadPower(R), color: 'violet', width: 3 }],
                points: [{ x: (p) => p.R, y: (p) => loadPower(p.R), drag: { x: 'R' }, color: 'coral' }],
                readout: (p) => r`$R = ${p.R.toFixed(1)}\ \Omega$: current $${(12 / (p.R + 2)).toFixed(2)}$ A, power to load $${loadPower(p.R).toFixed(2)}$ W`,
                goal: (p) => Math.abs(p.R - 2) < 1e-9,
                hint: 'Too small a load wastes power inside the battery; too large and hardly any current flows.',
                solution: { R: 2 },
              },
              explain: r`The peak is at $R = r = 2\ \Omega$, delivering 18 W. This is the **maximum power transfer theorem**: a source gives the most power to a load that matches its internal resistance. Audio amplifiers and radio antennas are matched to their speakers and cables this way.`,
            },
            {
              type: 'numeric',
              title: 'Short circuit',
              prompt: r`An AA battery has an EMF of 1.5 V and an internal resistance of about 0.15 Ω. If its terminals are joined by a thick wire (resistance ≈ 0), what current flows?`,
              hint: r`The last step of the worked example: with a bare wire, the whole EMF drives current through $r$, so $I = \dfrac{\varepsilon}{r}$.`,
              unit: 'A',
              answer: 10,
              wrong: [{ v: 0.225, tol: 0.01, why: 'Divide the EMF by the internal resistance.' }],
              explain: r`$I = \frac{\varepsilon}{r} = \frac{1.5}{0.15} = 10$ A, all of it heating the battery's inside. That's why shorting a battery is dangerous; a car battery's internal resistance is tiny, allowing hundreds of amps.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Matching for efficiency?',
              prompt: r`At maximum power transfer ($R = r$), what fraction of the battery's energy ends up in the load?`,
              choices: [
                { t: 'Half: the other half is wasted in the internal resistance', ok: true },
                { t: 'All of it', why: 'The same current flows through r and R; with R = r they dissipate equal power.' },
                { t: 'Almost none', why: 'Half reaches the load.' },
              ],
              explain: r`With equal resistances in series, the power splits 50–50. That's fine for a radio signal, but terrible for a power station, which keeps its internal resistance tiny compared with the load to waste as little energy as possible.`,
            },
          ],
          recap: [
            r`Terminal voltage $V = \varepsilon - Ir$ falls as current rises.`,
            'Maximum power reaches the load when its resistance equals the internal resistance.',
            'At that point efficiency is only 50%.',
          ],
        },
        {
          id: 'kirchhoff',
          title: 'Kirchhoff & Dividers',
          summary: 'Two laws for any circuit',
          icon: 'grip',
          steps: [
            {
              type: 'explain',
              title: 'Kirchhoff’s laws',
              body: r`In 1845, Gustav Kirchhoff summed up circuits in two rules:
- **Junction rule:** the current flowing into any junction equals the current flowing out. (Charge isn't created or lost.)
- **Loop rule:** around any closed loop, the voltage rises (batteries) equal the voltage drops (resistors). (Energy is conserved.)`,
              widget: {
                kind: 'figure', h: 270, label: 'A junction and a loop',
                draw: () => {
                  const J = [150, 125], L = 360, R = 560, T = 55, B = 205;
                  return [
                    label(140, 26, 'Junction rule', { size: 15, color: 'ink-2' }),
                    pointer(30, J[1], J[0] - 10, J[1], 'blue', 4), label(80, J[1] - 14, '5 A in', { color: 'blue', size: 14 }),
                    pointer(J[0] + 8, J[1] - 6, 250, 60, 'blue', 4), label(256, 58, '2 A', { color: 'blue', size: 14, anchor: 'start' }),
                    pointer(J[0] + 8, J[1] + 6, 250, 190, 'blue', 4), label(256, 200, '3 A', { color: 'blue', size: 14, anchor: 'start' }),
                    dot(J[0], J[1], 'ink', 8), label(140, 250, 'in = out:  5 = 2 + 3', { size: 15 }),
                    label(460, 26, 'Loop rule', { size: 15, color: 'ink-2' }),
                    wire(`M${L} ${(T + B) / 2 - 40} L${L} ${T} L${R} ${T} L${R} ${B} L${L} ${B} L${L} ${(T + B) / 2 + 40}`), cell(L, (T + B) / 2),
                    label(L + 36, (T + B) / 2 + 16, '12 V', { anchor: 'start', size: 14, color: 'amber' }),
                    resistor(460, T), label(460, T + 40, '7 V', { size: 14, color: 'coral' }),
                    resistor(R, (T + B) / 2, { vertical: true }), label(R - 28, (T + B) / 2 + 5, '5 V', { size: 14, color: 'coral', anchor: 'end' }),
                    label(460, 250, 'rises = drops:  12 = 7 + 5', { size: 15 }),
                  ];
                },
              },
              after: 'With these two rules, any circuit, however tangled, can be solved.',
            },
            {
              type: 'numeric',
              title: 'At a junction',
              prompt: r`3 A flows into a junction and splits into two branches. One branch carries 1.2 A. What does the other carry?`,
              unit: 'A',
              answer: 1.8,
              wrong: [{ v: 4.2, why: 'The branches share the incoming current; they don’t add to it.' }],
              explain: r`$3 - 1.2 = 1.8$ A. What flows in must flow out.`,
            },
            {
              type: 'numeric',
              title: 'Around a loop',
              prompt: r`A 9 V battery drives current through two resistors in series. The voltage across the first is 4 V. What's the voltage across the second?`,
              unit: 'V',
              answer: 5,
              wrong: [{ v: 13, why: 'The drops must add up to the battery’s 9 V.' }],
              explain: r`$9 - 4 = 5$ V: the drops around the loop add up to the rise across the battery.`,
            },
            {
              type: 'explain',
              title: 'The voltage divider',
              body: r`Two resistors in series share the supply voltage. Take the output across just one of them and you get a **voltage divider**. Click **Next step** to find its output.`,
              widget: {
                kind: 'walk', label: 'Voltage divider worked example',
                draw: dividerWalk,
                steps: [
                  r`A 9 V supply feeds $R_1 = 2$ kΩ (2,000 Ω) and $R_2 = 1$ kΩ (1,000 Ω) in series. The output is the voltage across $R_2$.`,
                  r`**1. The current.** In series the resistances add to 3,000 Ω, so $I = \dfrac{9}{3000} = 0.003$ A (3 mA), through both.`,
                  r`**2. The output.** Ohm's law on $R_2$ alone: $V_\text{out} = I \times R_2 = 0.003 \times 1000 = 3$ V.`,
                  r`**3. One formula.** Put steps 1 and 2 together: $V_\text{out} = \dfrac{V_\text{in}}{R_1 + R_2} \times R_2$, usually written $$V_\text{out} = V_\text{in}\,\frac{R_2}{R_1 + R_2} = 9 \times \frac{1}{3} = 3 \text{ V}$$`,
                  r`So the output is the **fraction** $\dfrac{R_2}{R_1 + R_2}$ of the input. $R_2$'s share of the total resistance is its share of the voltage.`,
                ],
              },
              after: r`Dividers turn one supply voltage into another, and, with a sensor as one of the resistors, turn light or temperature into a voltage a microcontroller can read.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Make 3.3 volts',
              prompt: r`A 5 V supply feeds a divider with $R_1 = 10$ kΩ. Choose $R_2$ to get **3.3 V** out, the voltage many microchips run on.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 50, ymin: 0, ymax: 5, grid: 5, gridY: 1, height: 260, axes: { xlabel: 'R₂ (kΩ)', ylabel: 'V out (V)' },
                params: { R2: { min: 0.5, max: 50, step: 0.1, value: 5, slider: false } },
                curves: [{ f: (x) => vdiv(x), color: 'violet', width: 3 }, { f: () => 3.3, color: 'coral', dash: true, width: 1.5 }],
                points: [{ x: (p) => p.R2, y: (p) => vdiv(p.R2), drag: { x: 'R2' }, color: 'teal' }],
                readout: (p) => r`$R_2 = ${p.R2.toFixed(1)}$ kΩ: $V_{\text{out}} = 5 \times \frac{${p.R2.toFixed(1)}}{${(10 + p.R2).toFixed(1)}} = ${vdiv(p.R2).toFixed(2)}$ V`,
                goal: (p) => Math.abs(vdiv(p.R2) - 3.3) < 0.02,
                hint: r`Solve $5 \times \frac{R_2}{10 + R_2} = 3.3$.`,
                solution: { R2: 19.4 },
              },
              explain: r`$R_2 = \frac{3.3 \times 10}{5 - 3.3} \approx 19.4$ kΩ. In practice you'd use a standard 20 kΩ resistor (3.33 V). Notice how the output never reaches 5 V, however large $R_2$ is.`,
            },
            {
              type: 'mcq',
              title: 'A night light',
              prompt: r`A light-dependent resistor (LDR) has high resistance in the dark and low resistance in bright light. It's used as $R_2$ in a divider. What happens to $V_{\text{out}}$ at night?`,
              choices: [
                { t: 'It rises, because R₂ takes a bigger share of the total resistance', ok: true },
                { t: 'It falls', why: r`$V_{\text{out}} = V_{\text{in}}\frac{R_2}{R_1 + R_2}$ grows as $R_2$ grows.` },
                { t: 'It stays the same', why: 'Changing R₂ changes how the voltage is shared.' },
              ],
              explain: r`In the dark, $R_2$ dominates and $V_{\text{out}}$ approaches $V_{\text{in}}$. A circuit can switch on street lights when this voltage passes a threshold.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Loading the divider',
              prompt: r`A divider with $R_1 = R_2 = 10$ kΩ gives 2.5 V from 5 V. A device with 10 kΩ resistance is connected across $R_2$ (in parallel with it). What does $V_{\text{out}}$ become? (2 decimal places.)`,
              widget: {
                kind: 'figure', h: 290, label: 'Divider with a device across the lower resistor',
                draw: () => {
                  const L = 90, X = 300, D = 460, T = 40, B = 270, mid = 155;
                  return [
                    wire(`M${L} ${mid - 40} L${L} ${T} L${X} ${T} L${X} ${B} L${L} ${B} L${L} ${mid + 40}`), cell(L, mid), label(L - 40, mid + 6, '5 V', { anchor: 'end' }),
                    wire(`M${X} ${mid} L${D} ${mid} L${D} ${B} L${X} ${B}`), dot(X, mid), dot(X, B),
                    resistor(X, 97, { vertical: true, color: 'teal' }), label(X - 26, 102, 'R₁ 10 kΩ', { anchor: 'end', color: 'teal', size: 14 }),
                    resistor(X, 212, { vertical: true, color: 'violet' }), label(X - 26, 217, 'R₂ 10 kΩ', { anchor: 'end', color: 'violet', size: 14 }),
                    resistor(D, 212, { vertical: true, color: 'amber' }), label(D + 26, 210, 'device', { anchor: 'start', color: 'amber', size: 14 }), label(D + 26, 230, '10 kΩ', { anchor: 'start', color: 'amber', size: 14 }),
                  ];
                },
              },
              hint: r`First combine $R_2$ and the device: two 10 kΩ resistors in parallel. Then use the divider formula with that combined value as the lower resistor.`,
              unit: 'V',
              answer: 5 / 3,
              tol: 0.01,
              wrong: [{ v: 2.5, why: 'The device in parallel lowers the bottom resistance to 5 kΩ.' }],
              explain: r`10 kΩ in parallel with 10 kΩ is 5 kΩ, so $V_{\text{out}} = 5 \times \frac{5}{15} \approx 1.67$ V. Connecting a load changes a divider's output, a common surprise in electronics. Engineers use dividers with much smaller resistances than the load, or add a buffer amplifier.`,
            },
          ],
          recap: [
            'Junction rule: current in = current out. Loop rule: rises = drops.',
            r`Voltage divider: $V_{\text{out}} = V_{\text{in}} R_2 / (R_1 + R_2)$.`,
            'A sensor in a divider turns light or temperature into a voltage; loads change the output.',
          ],
        },
      ],
    },
  ],
};
