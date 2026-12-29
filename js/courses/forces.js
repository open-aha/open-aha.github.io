import { fix } from '../lib/svg.js';
import { label, box, seg, dot, pointer, poly, ground, circle, angle, curve } from '../lib/draw.js';
import * as F from './_fbd.js';

// a person on bathroom scales inside a lift; N and a in newtons and m/s² (a > 0 is up)
const liftFig = ({ N, a, note }) => {
  const cx = 230, foot = 230, els = [
    box(130, 30, 200, 230, 'surface-2', { rx: 6, stroke: 'ink-3' }), seg([230, 0], [230, 30], { width: 3 }),
    box(195, foot, 70, 12, 'ink-3', { rx: 3 }), label(230, 280, 'scale', { size: 13, color: 'ink-2' }),
    circle([cx, 82], 17, { fill: 'amber', stroke: 'ink', width: 2.5 }), box(cx - 20, 101, 40, 70, 'amber', { soft: true, stroke: 'ink', rx: 10 }),
    seg([cx - 10, 171], [cx - 12, foot], { width: 6 }), seg([cx + 10, 171], [cx + 12, foot], { width: 6 }),
    pointer(cx - 46, 150, cx - 46, 150 + 98, 'violet', 4), label(cx - 56, 214, 'weight mg', { size: 14, anchor: 'end', color: 'violet' }),
  ];
  if (N) els.push(pointer(cx + 46, 214, cx + 46, 214 - N / 5, 'teal', 4), label(cx + 56, 214 - N / 10 + 5, `N = ${N} N`, { size: 14, anchor: 'start', color: 'teal' }));
  if (a) els.push(pointer(400, a > 0 ? 190 : 110, 400, a > 0 ? 110 : 190, 'amber', 5), label(412, 155, `a = ${Math.abs(a)} m/s² ${a > 0 ? 'up' : 'down'}`, { size: 14, anchor: 'start' }));
  else els.push(label(412, 155, 'not accelerating', { size: 14, anchor: 'start', color: 'ink-2' }));
  if (note) els.push(label(300, 24, note, { size: 15 }));
  return els;
};

const r = String.raw;
const G = 9.8;
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const rad = (d) => (d * Math.PI) / 180;

export default {
  id: 'forces',
  subject: 'physics',
  title: 'Forces & Newton’s Laws',
  level: 'Foundational',
  cover: 'forces',
  tagline: 'Why things start, stop and turn: pushes, pulls, friction, ramps, springs and pulleys.',
  description: r`Push blocks, tilt ramps and ride elevators to discover Newton's three laws. Practice drawing free-body diagrams, predict accelerations with $F = ma$, tame friction, measure springs, connect objects with strings and pulleys, and balance forces like an engineer.`,
  prereq: 'Motion',
  chapters: [
    {
      title: 'Newton’s Three Laws',
      summary: 'Inertia, F = ma, and action–reaction.',
      lessons: [
        {
          id: 'inertia',
          title: 'Inertia',
          summary: 'Motion doesn’t need a push',
          icon: 'play',
          steps: [
            {
              type: 'explain',
              title: 'Push, then let go',
              body: r`This block sits on frictionless ice. Press **Play**: a 10 N push acts for **1 second only**, then stops. Watch the velocity graph after the push ends.`,
              widget: {
                kind: 'forces', m: 2, F: 10, muS: 0, muK: 0, pushTime: 1, T: 4, show: ['applied'], scale: 6, vgraph: { ymin: 0, ymax: 8, step: 2 },
                readout: ({ v, t }) => (t <= 1 ? r`Pushing… $\;v = ${fix(v, 2)}$ m/s` : r`No force now. $\;v = ${fix(v, 2)}$ m/s`),
                ready: true,
              },
              after: r`During the push, the velocity rises. After the push, it stays at 5 m/s. The block doesn't need a force to **keep** moving, only to **change** how it moves.`,
            },
            {
              type: 'mcq',
              title: 'The endless rink',
              body: r`Imagine a hockey puck sliding across perfectly smooth, frictionless ice that goes on forever. There's no air either.`,
              prompt: 'What happens to the puck?',
              choices: [
                { t: 'It keeps sliding at the same speed in a straight line', ok: true },
                { t: 'It slowly slows down and stops', why: 'On real ice, friction and air slow it down. Take those away, and nothing is left to change its motion.' },
                { t: 'It speeds up', why: 'Nothing is pushing it forward, so it can’t gain speed.' },
                { t: 'It curves to one side', why: 'Nothing pushes it sideways, so its direction can’t change.' },
              ],
              explain: r`With no friction and no air, nothing acts on the puck to change its motion. So it keeps the same speed and direction forever.`,
            },
            { /*anim:forces*/
              type: 'explain',
              kicker: 'Explore',
              title: 'Galileo’s ramps',
              body: r`Galileo found inertia with a thought experiment. A ball rolls down one smooth ramp and up another. Without friction, it always climbs back to the **height it started from**. Make the second ramp shallower and shallower. (Heights are stretched to make them easier to see.)`,
              widget: {
                kind: 'graph', xmin: -2.3, xmax: 15.3, ymin: -0.25, ymax: 1.55, grid: false, axes: false, height: 250,
                animate: { param: 't', speed: 1, max: 16, autoplay: true },
                params: { b: { min: 0, max: 4, step: 1, value: 0, label: 'second ramp', color: 'blue', format: (v) => ['steep (30°)', 'gentle (15°)', 'gentler (8°)', 'very gentle (4°)', 'flat'][v] } },
                extra: ({ plot, p, s }) => {
                  const g = 9.8, H = 1, al = Math.PI / 6, be = ([30, 15, 8, 4, 0][p.b] * Math.PI) / 180, v = Math.sqrt(2 * g * H);
                  const t1 = Math.sqrt((2 * H) / Math.sin(al) / (g * Math.sin(al)));
                  const t2 = be > 0 ? v / (g * Math.sin(be)) : Infinity;
                  const T = 2 * (t1 + t2);
                  const tm = be > 0 ? p.t % T : p.t % 5.5;
                  // position along the track: s < 0 on the left ramp, s > 0 on the right
                  let pos;
                  if (tm < t1) pos = -(H / Math.sin(al)) + 0.5 * g * Math.sin(al) * tm * tm;
                  else if (tm < t1 + t2) { const u = tm - t1; pos = v * u - 0.5 * g * Math.sin(be) * u * u; }
                  else if (tm < t1 + 2 * t2) { const u = tm - t1 - t2; pos = (be > 0 ? H / Math.sin(be) : 0) - 0.5 * g * Math.sin(be) * u * u; }
                  else { const u = tm - t1 - 2 * t2; pos = -v * u + 0.5 * g * Math.sin(al) * u * u; }
                  const xy = pos < 0 ? [pos * Math.cos(al), -pos * Math.sin(al)] : [pos * Math.cos(be), pos * Math.sin(be)];
                  const L2 = be > 0 ? Math.min(16, 1.25 / Math.sin(be)) : 16;
                  const els = [];
                  els.push(s('line', { x1: plot.X(-2.3), x2: plot.X(15.3), y1: plot.Y(H), y2: plot.Y(H), stroke: 'var(--amber)', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }));
                  els.push(s('text', { x: plot.X(-0.2), y: plot.Y(H) - 8, class: 'halo-text', style: 'font-size:max(calc(13px * var(--fs, 1)), var(--fmin, 0px));fill:var(--amber);font-weight:700', text: 'starting height' }));
                  const track = `M${plot.X(-1.25 * Math.cos(al) / Math.sin(al))} ${plot.Y(1.25)} L${plot.X(0)} ${plot.Y(0)} L${plot.X(L2 * Math.cos(be))} ${plot.Y(L2 * Math.sin(be))}`;
                  els.push(s('path', { d: track, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
                  // the ball sits on the track; drawn in pixels so it stays round
                  const bx = plot.X(xy[0]), by = plot.Y(xy[1]), ang = Math.atan2(plot.Y(0) - plot.Y(pos < 0 ? Math.sin(al) : Math.sin(be)), Math.abs(plot.X(pos < 0 ? Math.cos(al) : Math.cos(be)) - plot.X(0)));
                  const sx = pos < 0 ? Math.sin(ang) : -Math.sin(ang), rr = 10;
                  els.push(s('circle', { cx: bx + rr * sx, cy: by - rr * Math.cos(ang), r: rr, class: 'fl-coral' }));
                  return els;
                },
                readout: (p) => (p.b < 4 ? `start 1 m up: it rolls ${fix(1 / Math.sin(([30, 15, 8, 4][p.b] * Math.PI) / 180), 1)} m up the second ramp before it's back at that height` : '**flat**: it never gets back up to its starting height, so it **never stops**'),
              },
              after: r`The shallower the second ramp, the farther the ball must roll to climb back up. Make it perfectly flat and nothing ever slows it down: it rolls on forever. Galileo concluded that motion doesn't need a push to keep going; only **changes** in motion need a cause. Newton turned that into his first law.`,
            },
            {
              type: 'explain',
              title: 'Newton’s first law',
              body: r`::: key
An object keeps its velocity (staying at rest, or moving at a constant speed in a straight line) unless a **net force** acts on it.
:::

This tendency to keep doing what it's doing is called **inertia**.

For about 2000 years, people followed Aristotle's idea that moving things need a constant push. That matches everyday life, because things *do* slow down. Galileo's insight was that friction is an invisible force doing the stopping. Remove friction, and motion simply continues.`,
            },
            {
              type: 'mcq',
              title: 'Engines off',
              body: r`A spaceship far from any star or planet is coasting at 1000 m/s. The crew turns off the engines.`,
              prompt: 'What happens next?',
              choices: [
                { t: 'It keeps moving at 1000 m/s', ok: true },
                { t: 'It gradually slows to a stop', why: 'In empty space there’s no friction or air to slow it down.' },
                { t: 'It stops immediately', why: 'Turning off the engines removes the force that changes its speed. It doesn’t remove the speed itself.' },
              ],
              explain: r`With no net force, the velocity doesn't change. The Voyager probes, launched in 1977, are still coasting out of the solar system, decades after their launch rockets burned out.`,
            },
            {
              type: 'mcq',
              title: 'Sudden stop',
              prompt: 'Why do passengers lurch forward when a bus brakes suddenly?',
              choices: [
                { t: 'Their bodies keep moving forward while the bus slows down', ok: true },
                { t: 'A forward force pushes them', why: 'Nothing pushes you forward. Your body just keeps going while the bus (and the floor under your feet) slows down.' },
                { t: 'The bus pulls them forward', why: 'The bus slows down underneath you. It isn’t pulling you.' },
              ],
              explain: r`Your body has inertia: it keeps moving at the bus's old speed. The bus slows down underneath you, so relative to the bus you move forward. A seatbelt supplies the force that slows **you** down too.`,
            },
            {
              type: 'multi',
              title: 'Balanced or not?',
              prompt: 'In which situations is the **net force** zero? Select all that apply.',
              choices: [
                { t: 'A book resting on a table', ok: true },
                { t: 'A car cruising at a steady 100 km/h on a straight road', ok: true },
                { t: 'A skydiver falling at a constant (terminal) speed', ok: true },
                { t: 'A ball at the very top of its flight', why: 'Gravity still acts on it, and nothing balances gravity. That’s why it comes back down.' },
                { t: 'A car going around a bend at a constant speed', why: 'Its direction is changing, so its velocity is changing. That needs a net force, pointing toward the centre of the bend.' },
              ],
              explain: r`Zero net force means **constant velocity**: same speed **and** same direction. The book, the cruising car and the skydiver at terminal speed all qualify, because their forces balance out. The ball at the top is still accelerating downward, and the cornering car is changing direction.`,
            },
          ],
          recap: [
            'An object’s velocity changes only when a net force acts on it (the first law).',
            'Moving at a constant velocity needs no net force. Friction is what usually stops things.',
            'Zero net force means constant speed AND constant direction.',
          ],
        },
        {
          id: 'f-ma',
          title: 'F = ma',
          summary: 'Force, mass and acceleration',
          icon: 'bolt',
          steps: [
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Push harder, push heavier',
              body: r`A steady force pushes a block across frictionless ice. Try different forces and masses, and watch how quickly the velocity grows.`,
              widget: {
                kind: 'forces', muS: 0, muK: 0, T: 3, show: ['applied'], scale: 5, vgraph: { ymin: 0, ymax: 15, step: 3 },
                params: {
                  F: { min: 0, max: 20, step: 1, value: 8, label: '$F$', color: 'blue', format: (v) => `${v} N` },
                  m: { min: 1, max: 8, step: 1, value: 2, label: '$m$', color: 'coral', format: (v) => `${v} kg` },
                },
              },
            },
            {
              type: 'mcq',
              title: 'Predict',
              prompt: 'If you double the force on the same block, what happens to its acceleration?',
              cols: 2,
              choices: [
                { t: 'It doubles', ok: true },
                { t: 'It halves', why: 'More force means more acceleration, not less.' },
                { t: 'It stays the same', why: 'Try it in the simulation: a bigger force makes the velocity graph steeper.' },
                { t: 'It quadruples', why: 'Acceleration grows in proportion to force: twice the force gives twice the acceleration.' },
              ],
              explain: r`Acceleration is proportional to force: $a \propto F$. And for a fixed force, doubling the mass **halves** the acceleration: $a \propto 1/m$.`,
            },
            {
              type: 'explain',
              title: 'Newton’s second law',
              body: r`Put both together:
$$F_\text{net} = m\,a$$

The **net** force (all the forces added together, with direction) equals mass times acceleration.

The unit of force is the **newton**: 1 N is the force that gives 1 kg an acceleration of 1 m/s². So $1\text{ N} = 1\text{ kg}\cdot\text{m/s}^2$. An apple weighs about 1 N.`,
            },
            {
              type: 'numeric',
              title: 'Car',
              prompt: 'A 1200 kg car accelerates at 2.5 m/s². What net force acts on it?',
              unit: 'N',
              answer: 3000,
              wrong: [
                { v: 480, why: r`That's $m / a$. Use $F = m \times a$.` },
                { v: 1202.5, why: 'Multiply the mass by the acceleration. Don’t add them.' },
              ],
              explain: r`$F = ma = 1200 \times 2.5 = 3000$ N.`,
            },
            {
              type: 'interactive',
              title: 'Hit the target speed',
              body: r`The block has a mass of 3 kg and sits on frictionless ice. Choose a force so that it reaches exactly **6 m/s** after 3 seconds. Then press **Play**.`,
              widget: {
                kind: 'forces', m: 3, muS: 0, muK: 0, T: 3, show: ['applied'], scale: 6, vgraph: { ymin: 0, ymax: 12, step: 2 },
                params: { F: { min: 0, max: 12, step: 1, value: 3, label: '$F$', color: 'blue', format: (v) => `${v} N` } },
                needRun: true,
                goal: (p, st) => (p.F === 6 ? true : { ok: false, msg: `With ${p.F} N the block reached ${f2((p.F / 3) * 3)} m/s.` }),
                solution: { F: 6 },
              },
              explain: r`To reach 6 m/s in 3 s you need $a = 6/3 = 2$ m/s². Then $F = ma = 3 \times 2 = 6$ N.`,
            },
            {
              type: 'numeric',
              title: 'Tug of war',
              body: r`A 2 kg block on frictionless ice is pulled 10 N to the right and 4 N to the left.`,
              prompt: 'What is the size of its acceleration?',
              unit: 'm/s²',
              answer: 3,
              wrong: [
                { v: 7, why: r`The forces point in opposite directions, so they partly cancel: $10 - 4$, not $10 + 4$.` },
                { v: 5, why: 'That ignores the 4 N pull to the left. Use the *net* force.' },
                { v: 6, why: r`The net force is 6 N. Divide by the mass to get the acceleration.` },
              ],
              explain: r`Net force: $10 - 4 = 6$ N to the right. So $a = F_\text{net}/m = 6/2 = 3$ m/s², to the right.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Batter up',
              body: r`A 0.15 kg baseball goes from rest to 40 m/s in 0.005 s as it leaves the bat.`,
              prompt: 'What average force does the bat exert?',
              unit: 'N',
              answer: 1200,
              wrong: [
                { v: 6, why: r`That's $m \times v$. You need the acceleration first: $a = \Delta v / \Delta t$.` },
                { v: 8000, why: 'That’s the acceleration, in m/s². Now multiply by the mass.' },
              ],
              explain: r`$a = \frac{\Delta v}{\Delta t} = \frac{40}{0.005} = 8000$ m/s². Then $F = ma = 0.15 \times 8000 = 1200$ N. That's more than the weight of a 120 kg person, but it only lasts a few thousandths of a second.`,
            },
          ],
          recap: [
            r`$F_\text{net} = ma$: acceleration is proportional to the net force and inversely proportional to the mass.`,
            r`1 N = 1 kg·m/s².`,
            'Add forces with their directions before using F = ma.',
          ],
        },
        {
          id: 'action-reaction',
          title: 'Action & Reaction',
          summary: 'Forces come in pairs',
          icon: 'layers',
          steps: [
            {
              type: 'explain',
              title: 'Newton’s third law',
              body: r`::: key
If object A pushes on object B, then B pushes on A with a force of the **same size** in the **opposite direction**.
:::

The two forces in a pair:
- are always the same type (contact with contact, gravity with gravity),
- act on **different** objects, so they never cancel each other out.

You push on a wall, and the wall pushes back on you. You walk by pushing backward on the ground, and the ground pushes you forward.`,
            },
            {
              type: 'mcq',
              title: 'Splat',
              body: r`A moving truck hits a mosquito.`,
              prompt: 'Which feels the bigger force during the collision?',
              choices: [
                { t: 'They feel forces of the same size', ok: true },
                { t: 'The mosquito', why: 'The mosquito comes off worse, but that’s because of its tiny mass, not a bigger force.' },
                { t: 'The truck', why: 'The truck is bigger, but that doesn’t mean it exerts a bigger force. The forces are a matched pair.' },
              ],
              explain: r`The truck pushes the mosquito, and the mosquito pushes the truck back **equally hard**. But $a = F/m$: the same force on a tiny mass gives an enormous acceleration (splat), while the truck's change in speed is far too small to notice.`,
            },
            {
              type: 'mcq',
              title: 'Find the partner',
              body: r`An apple sits on a table. One force on it is: **Earth's gravity pulls the apple down.**`,
              prompt: 'What is the third-law partner of that force?',
              choices: [
                { t: 'The apple’s gravity pulls Earth up', ok: true },
                { t: 'The table pushes the apple up', why: 'That force is real and has the same size here, but it acts on the same object (the apple) and it’s a contact force, not gravity. It isn’t the partner.' },
                { t: 'The apple pushes down on the table', why: 'That’s the partner of the table’s upward push, a contact force. The partner of gravity has to be gravity.' },
              ],
              explain: r`Third-law pairs swap the roles of the two objects: "Earth pulls apple" pairs with "apple pulls Earth", with the same size and the same type of force. Earth's acceleration from that pull is unimaginably tiny because Earth's mass is so large.`,
            },
            {
              type: 'mcq',
              title: 'The horse and cart',
              body: r`A horse pulls a cart. By the third law, the cart pulls back on the horse just as hard.`,
              prompt: 'So how can they ever start moving?',
              choices: [
                { t: 'The two forces act on different objects, and the ground pushes the horse forward harder than the cart pulls it back', ok: true },
                { t: 'The horse pulls slightly harder than the cart pulls back', why: 'The third-law pair is always exactly equal, even while things speed up.' },
                { t: 'The forces cancel, so they can’t move. Carts really move because of momentum', why: 'Third-law forces act on different objects, so they can’t cancel each other.' },
              ],
              explain: r`To find out whether the **horse** speeds up, only add the forces **on the horse**. The cart pulls it back, but the ground pushes it forward (the horse pushes the ground backward with its hooves). If the ground's push is bigger, the horse accelerates.

The pair "horse pulls cart / cart pulls horse" never cancels, because the two forces act on different things.`,
            },
            {
              type: 'mcq',
              title: 'Rockets in space',
              prompt: 'How can a rocket speed up in empty space, where there is nothing to push against?',
              choices: [
                { t: 'It pushes hot exhaust gas backward, and the gas pushes the rocket forward', ok: true },
                { t: 'It can’t, rockets only work inside an atmosphere', why: 'Rockets work in a vacuum. In fact they work slightly better there, with no air in the way.' },
                { t: 'The exhaust pushes against the air behind it', why: 'There’s no air in space. The rocket pushes on its own exhaust.' },
              ],
              explain: r`The rocket throws mass (the exhaust) backward at high speed. By the third law, the exhaust pushes the rocket forward. It's the same reason a skateboarder rolls backward after throwing a heavy ball forward.`,
            },
            {
              type: 'numeric',
              title: 'Skaters',
              body: r`Alice (50 kg) and Bob (75 kg) stand on frictionless ice. Alice pushes Bob with a force of 150 N.`,
              prompt: 'What is the size of Alice’s acceleration?',
              unit: 'm/s²',
              answer: 3,
              wrong: [
                { v: 2, why: 'That’s Bob’s acceleration. Alice feels the same 150 N, but she has a different mass.' },
                { v: 0, why: 'Bob pushes back on Alice with 150 N, so she accelerates too.' },
                { v: 1.2, why: r`That's $150 / 125$, as if the two skaters were one object. Each skater moves separately.` },
              ],
              explain: r`Bob pushes Alice back with 150 N (third law). So $a_\text{Alice} = 150/50 = 3$ m/s², while $a_\text{Bob} = 150/75 = 2$ m/s². Same force, different masses, different accelerations, in opposite directions.`,
            },
            {
              type: 'interactive',
              title: 'Push apart',
              body: r`Two skaters push off each other. The forces are equal and opposite, so each gains the same momentum. Set the second skater’s mass so the 50 kg skater moves off **three times as fast**.`,
              widget: {
                kind: 'graph', xmin: -10, xmax: 10, ymin: -1, ymax: 2, grid: false, axes: false, height: 160,
                params: { m: { min: 25, max: 200, step: 5, value: 80, label: 'second skater’s mass', color: 'coral', format: (v) => `${v} kg` } },
                extra: ({ plot, p, s, arrow }) => { const v1 = 300 / 50, v2 = 300 / p.m; return [s('circle', { cx: plot.X(-1), cy: plot.Y(0.6), r: 14, class: 'fl-blue' }), s('circle', { cx: plot.X(1), cy: plot.Y(0.6), r: 10 + p.m / 12, class: 'fl-coral' }), arrow(plot.X(-1.5), plot.Y(0.6), plot.X(-1.5 - v1), plot.Y(0.6), { color: 'var(--blue)', width: 4 }), arrow(plot.X(1.5 + p.m / 80), plot.Y(0.6), plot.X(1.5 + p.m / 80 + v2), plot.Y(0.6), { color: 'var(--coral)', width: 4 }), s('text', { x: plot.X(-1), y: plot.Y(-0.4), 'text-anchor': 'middle', class: 'tick', text: '50 kg' })]; },
                readout: (p) => `speeds: 50 kg skater **${(300 / 50).toFixed(2)} m/s**, ${p.m} kg skater **${(300 / p.m).toFixed(2)} m/s** (same push, momentum 300 kg·m/s each way)`,
                goal: (p) => p.m === 150,
                hint: 'Equal momentum means speed is inversely proportional to mass.',
                solution: { m: 150 },
              },
              explain: r`With 150 kg, the momenta $50 \times 6 = 150 \times 2$ balance: the lighter skater moves 3 times as fast. The forces on the two are equal, but the same force gives a lighter body a bigger acceleration.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'A tempting pair',
              body: r`A book rests on a table. Its weight (20 N, down) and the normal force from the table (20 N, up) are equal and opposite.`,
              prompt: 'Are they a third-law pair?',
              choices: [
                { t: 'No: both act on the book, and they are equal because the book isn’t accelerating', ok: true },
                { t: 'Yes: they are equal and opposite', why: 'Being equal and opposite isn’t enough. A third-law pair acts on two *different* objects, and these both act on the book.' },
                { t: 'Yes, but only while the book is at rest', why: 'They are never a third-law pair. They just happen to balance when the book doesn’t accelerate.' },
              ],
              explain: r`Both forces act on the **same** object, so they aren't a third-law pair. They're equal only because the book's acceleration is zero (first law). In an accelerating elevator they would *not* be equal.

The real partners are: Earth pulls the book ↔ the book pulls Earth, and the table pushes the book up ↔ the book pushes the table down.`,
            },
          ],
          recap: [
            'Forces come in pairs: A on B and B on A, with the same size and opposite directions.',
            'The two forces in a pair act on different objects, so they never cancel each other.',
            'To predict an object’s motion, add up only the forces acting on that object.',
          ],
        },
      ],
    },
    {
      title: 'Forces in Action',
      summary: 'Weight, friction, ramps and free-body diagrams.',
      lessons: [
        {
          id: 'weight-normal',
          title: 'Weight & Normal Force',
          summary: 'Free-body diagrams and elevators',
          icon: 'down',
          steps: [
            {
              type: 'explain',
              title: 'Mass and weight are different',
              body: r`- **Mass** (kg) measures how much matter something has, and how hard it is to accelerate. It's the same everywhere.
- **Weight** (N) is the force of gravity on it: $W = mg$. It depends on where you are.

On the Moon, $g \approx 1.6$ m/s², so the same 60 kg person weighs only about 96 N, but is just as hard to push sideways.`,
            },
            {
              type: 'numeric',
              title: 'Mass vs. weight',
              prompt: r`A person has a mass of 60 kg. What is their weight on Earth? (Use $g = 9.8$ m/s².)`,
              unit: 'N',
              answer: 588,
              tol: 0.5,
              wrong: [
                { v: 60, why: 'That’s the mass, in kg. Weight is a force, measured in newtons.' },
                { v: 6.12, tol: 0.05, why: r`Multiply by $g$, don't divide: $W = mg$.` },
              ],
              explain: r`$W = mg = 60 \times 9.8 = 588$ N.`,
            },
            {
              type: 'explain',
              title: 'Free-body diagrams',
              body: r`A **free-body diagram** shows **all** the forces on **one** object, drawn as arrows from the object.

For a box resting on the floor there are two forces: its {violet:weight} pulling down, and the {teal:normal force} from the floor pushing up. "Normal" means perpendicular: surfaces push straight out from themselves.`,
              widget: { kind: 'forces', m: 5, F: 0, show: ['weight', 'normal'], scale: 1.6, height: 330, T: 1, ready: true, readout: () => r`Resting: $N = W = mg = 49$ N, so $F_\text{net} = 0$` },
              after: r`The box isn't accelerating, so the forces balance: $N = W$. But $N$ isn't *always* equal to $W$. Watch what happens in an elevator.`,
            },
            {
              type: 'mcq',
              title: 'Elevator going up',
              body: r`You stand on a bathroom scale in an elevator. The scale shows the normal force it pushes on you with. The elevator starts moving **upward**, speeding up.`,
              prompt: 'While it speeds up, the scale reads…',
              choices: [
                { t: 'More than your weight', ok: true },
                { t: 'Less than your weight', why: 'You are accelerating upward, so the upward force on you has to win.' },
                { t: 'Exactly your weight', why: 'That would mean zero net force, but you’re accelerating.' },
              ],
              explain: r`You accelerate upward, so the net force on you points up. The scale's push must be bigger than gravity's pull: $N - mg = ma$, so $N = m(g + a)$. You feel heavier.`,
            },
            {
              type: 'explain',
              title: 'Weighing yourself in a lift',
              body: r`Why does the scale read more when the lift speeds up? Use Newton's second law on **you**. Click **Next step**.`,
              widget: {
                kind: 'walk', label: 'Forces on a person in a lift',
                draw: ({ k }) => liftFig([{}, { N: 490 }, { N: 490, a: 1 }, { N: 540, a: 1 }, { N: 440, a: -1 }][k]),
                steps: [
                  r`A 50 kg person stands on a scale in a lift. Two forces act on them: their **weight** $mg$ pulling down, and the scale's **push** $N$ upwards. The scale's reading is $N$.`,
                  r`**Lift still**, or moving at a steady speed: no acceleration, so the forces balance. $N = mg = 50 \times 9.8 = 490$ N.`,
                  r`**Lift speeding up, going up**, at $a = 1$ m/s². The person speeds up too, so the net force on them must point **up**: $N$ has to beat the weight. Newton's second law: $N - mg = ma$.`,
                  r`Move $mg$ to the other side: $N = mg + ma = m(g + a) = 50 \times (9.8 + 1) = 540$ N. The scale reads **more**, and you feel heavier.`,
                  r`**Speeding up going down** at 1 m/s²: now the net force points down, $mg - N = ma$, so $N = m(g - a) = 50 \times 8.8 = 440$ N. You feel lighter.`,
                ],
              },
            },
            {
              type: 'numeric',
              title: 'How much heavier?',
              prompt: 'A 60 kg person is in an elevator accelerating upward at 2 m/s². What does the scale read?',
              hint: r`Like the walk-through: $N = m(g + a)$.`,
              unit: 'N',
              answer: 708,
              tol: 0.5,
              wrong: [
                { v: 588, tol: 0.5, why: 'That’s the person’s weight. The scale has to push harder than that to accelerate them upward.' },
                { v: 468, tol: 0.5, why: r`That would be for accelerating **downward**. Upward needs $N = m(g + a)$.` },
                { v: 120, why: r`That's just $ma$, the net force. The scale also has to cancel gravity.` },
              ],
              explain: r`$N = m(g + a) = 60 \times (9.8 + 2) = 60 \times 11.8 = 708$ N.`,
            },
            {
              type: 'numeric',
              title: 'Going down',
              prompt: 'Now the elevator accelerates **downward** at 2 m/s². What does the scale read?',
              unit: 'N',
              answer: 468,
              tol: 0.5,
              wrong: [
                { v: 708, tol: 0.5, why: r`Accelerating downward means the scale pushes *less*: $N = m(g - a)$.` },
                { v: 588, tol: 0.5, why: 'That would be true if the elevator were moving at a constant speed.' },
              ],
              explain: r`$N = m(g - a) = 60 \times 7.8 = 468$ N. You feel lighter, which is that stomach-drop feeling at the start of a descent.`,
            },
            {
              type: 'mcq',
              title: 'Snap!',
              prompt: 'If the elevator cable snapped and everything fell freely, what would the scale read?',
              cols: 2,
              choices: [
                { t: 'Zero', ok: true },
                { t: 'Your normal weight', why: r`You and the scale both fall with acceleration $g$, so the scale doesn't need to push on you at all.` },
                { t: 'Double your weight', why: 'Free fall makes the scale read less, not more.' },
              ],
              explain: r`Put $a = g$ into $N = m(g - a)$: $N = 0$. You'd float relative to the elevator: **apparent weightlessness**.

That's exactly why astronauts float on the Space Station. Gravity there is still about 90% as strong as on the ground, but the station and everyone in it are in continuous free fall around Earth.`,
            },
          ],
          recap: [
            'Weight W = mg is a force (in newtons). Mass (in kg) is the same everywhere.',
            'A free-body diagram shows every force on one object.',
            r`The normal force adjusts itself: $N = m(g + a)$ when accelerating upward. In free fall, $N = 0$.`,
          ],
        },
        {
          id: 'friction',
          title: 'Friction',
          summary: 'Static vs. kinetic',
          icon: 'hand',
          steps: [
            {
              type: 'interactive',
              kicker: 'Warm-up',
              title: 'Get it moving',
              body: r`A 5 kg crate rests on a rough floor. Find the **smallest** push that gets it sliding, to within 1 N. Adjust the force and press **Play** to test.`,
              widget: {
                kind: 'forces', m: 5, muS: 0.5, muK: 0.3, T: 2.5, show: ['applied', 'friction'], scale: 3,
                params: { F: { min: 0, max: 40, step: 0.5, value: 10, label: '$F$', color: 'blue', format: (v) => `${fix(v, 1)} N` } },
                readout: ({ F, fr, v }) => r`push $= ${fix(F, 1)}$ N, $\;$ friction $= ${fix(Math.abs(fr), 1)}$ N, $\;v = ${fix(v, 2)}$ m/s`,
                needRun: true,
                goal: (p, st) => {
                  if (!st.moved) return { ok: false, msg: `At ${p.F} N the crate didn’t budge. Push harder.` };
                  if (p.F > 25.5) return { ok: false, msg: `It moved! But could a smaller push (below ${p.F} N) do it too?` };
                  return true;
                },
                solution: { F: 25 },
              },
              explain: r`The crate starts to slide just above **24.5 N**. Below that, friction matched your push exactly and nothing moved. Where does 24.5 N come from? Read on.`,
            },
            {
              type: 'explain',
              title: 'Static friction holds on',
              body: r`Why does a surface resist at all? Even smooth surfaces are rough up close, and they only touch at tiny peaks, where they stick a little. Press them together harder and the peaks squash, so more of the surfaces really touch. Twice the pressing force $N$ gives about twice the contact, and about twice the grip.

While the crate is still, **static friction** pushes back exactly as hard as you push, but only up to a limit:
$$f_\text{s} \le \mu_\text{s} N$$
Here $\mu_\text{s}$ (the *coefficient of static friction*) is a number that depends on the two surfaces. For this crate, $\mu_\text{s} = 0.5$ and $N = mg = 49$ N, so the limit is $0.5 \times 49 = 24.5$ N.

Once it slides, **kinetic friction** takes over. It has a fixed size, $f_\text{k} = \mu_\text{k} N$, which is usually smaller than the static limit.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 40, ymin: 0, ymax: 30, grid: 5, gridY: 5, height: 300, axes: { xlabel: 'push F (N)', ylabel: 'friction (N)' },
                curves: [
                  { f: (x) => x, color: 'amber', to: () => 24.5 },
                  { f: () => 14.7, color: 'amber', from: () => 24.5 },
                  { f: (x) => x, color: 'muted', dash: true, width: 1.5 },
                ],
                extra: ({ plot, s }) => [
                  s('line', { x1: plot.X(24.5), x2: plot.X(24.5), y1: plot.Y(24.5), y2: plot.Y(14.7), stroke: 'var(--amber)', 'stroke-width': 2, 'stroke-dasharray': '3 4' }),
                  s('text', { x: plot.X(8), y: plot.Y(18), class: 'lbl', style: 'font-size:max(calc(13px * var(--fs, 1)), var(--fmin, 0px))', text: 'static: matches push' }),
                  s('text', { x: plot.X(26), y: plot.Y(11), class: 'lbl', style: 'font-size:max(calc(13px * var(--fs, 1)), var(--fmin, 0px))', text: 'kinetic: μk·N = 14.7 N' }),
                ],
              },
            },
            {
              type: 'numeric',
              title: 'A gentle push',
              prompt: 'You push the same crate with 10 N and it doesn’t move. How big is the friction force?',
              unit: 'N',
              answer: 10,
              wrong: [
                { v: 24.5, tol: 0.05, why: 'That’s the *maximum* static friction. Friction only pushes back as hard as it needs to.' },
                { v: 14.7, tol: 0.05, why: 'That’s kinetic friction, which only applies once the crate is sliding.' },
                { v: 0, why: 'If there were no friction, your 10 N push would accelerate the crate.' },
              ],
              explain: r`The crate isn't accelerating, so the net force is zero: friction must be exactly 10 N, opposite to your push. Static friction is only as strong as it needs to be.`,
            },
            {
              type: 'numeric',
              title: 'Sliding friction',
              prompt: r`Once the crate is sliding, how big is the friction force? ($\mu_\text{k} = 0.3$)`,
              unit: 'N',
              answer: 14.7,
              tol: 0.05,
              wrong: [
                { v: 1.5, tol: 0.05, why: r`Use the normal force, $N = mg = 49$ N, not the mass.` },
                { v: 24.5, tol: 0.05, why: r`That's the static limit, using $\mu_\text{s}$. Sliding uses $\mu_\text{k} = 0.3$.` },
              ],
              explain: r`$f_\text{k} = \mu_\text{k} N = 0.3 \times 49 = 14.7$ N.`,
            },
            {
              type: 'numeric',
              title: 'Keep pushing',
              prompt: 'While it slides, you push with 30 N. What is the crate’s acceleration?',
              unit: 'm/s²',
              answer: 3.06,
              tol: 0.02,
              wrong: [
                { v: 6, why: 'Don’t forget friction. Use the net force.' },
                { v: 1.1, tol: 0.02, why: r`Use kinetic friction (14.7 N) now that it's sliding, not the static limit.` },
              ],
              explain: r`Net force: $30 - 14.7 = 15.3$ N. So $a = 15.3 / 5 = 3.06$ m/s².`,
            },
            {
              type: 'mcq',
              title: 'The heavy sofa',
              prompt: 'Why is it harder to get a heavy sofa moving than to keep it moving?',
              choices: [
                { t: 'The static friction limit is bigger than kinetic friction', ok: true },
                { t: 'The sofa gets lighter once it moves', why: 'Its mass and weight don’t change.' },
                { t: 'Friction disappears once it is moving', why: 'Kinetic friction is still there. It’s just smaller than the static limit.' },
              ],
              explain: r`To start it, you have to beat $\mu_\text{s} N$. To keep it going at a constant speed, you only need to match $\mu_\text{k} N$, which is usually smaller. That's why it "breaks free" with a jolt.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Anti-lock brakes',
              prompt: 'Why do anti-lock brakes (ABS) usually help a car stop in a shorter distance?',
              choices: [
                { t: 'They keep the tyres rolling, so the grip is static friction, which can be larger than skidding friction', ok: true },
                { t: 'They make the car lighter', why: 'Braking systems don’t change the car’s mass.' },
                { t: 'They remove friction so the car glides', why: 'Friction is what stops the car. Removing it would be a disaster.' },
              ],
              explain: r`A rolling tyre's contact patch doesn't slide against the road, so it can use static friction up to $\mu_\text{s}N$. A locked, skidding tyre only gets kinetic friction $\mu_\text{k}N$, which is usually less. ABS also lets you keep steering, because rolling tyres can still grip sideways.`,
            },
          ],
          recap: [
            r`Static friction matches the push, up to $\mu_\text{s} N$. Kinetic friction while sliding is $\mu_\text{k} N$.`,
            r`Usually $\mu_\text{k} < \mu_\text{s}$: starting something moving is harder than keeping it moving.`,
            'Friction always opposes sliding or attempted sliding.',
          ],
        },
        {
          id: 'inclines',
          title: 'Ramps',
          summary: 'Splitting gravity into parts',
          icon: 'target',
          steps: [
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Tilt the ramp',
              body: r`A block sits on a frictionless ramp. Change the angle and press **Play**. The {pink:pink arrow} is the part of gravity that points **along** the slope.`,
              widget: {
                kind: 'forces', mode: 'incline', m: 2, muS: 0, muK: 0, T: 3, show: ['weight', 'normal', 'gpar'], scale: 5,
                params: { angle: { min: 5, max: 50, step: 1, value: 20, label: r`$\theta$`, color: 'violet', format: (v) => `${v}°` } },
                readout: ({ gpar, N, a }) => r`$W_\parallel = ${fix(gpar, 2)}$ N $\quad N = ${fix(N, 2)}$ N $\quad a = ${fix(a, 2)}$ m/s²`,
              },
              after: 'The steeper the ramp, the bigger the pink component, and the smaller the normal force.',
            },
            {
              type: 'explain',
              title: 'Components of gravity',
              body: r`Gravity pulls straight down, but the block can only move along the slope. So split the weight $mg$ into a part **along** the slope and a part **into** it.

Tilt a flat table by $\theta$, and the direction "straight into the table" tilts by $\theta$ too. So $\theta$ is also the angle between the weight and the into-the-slope arrow. In that right triangle the weight is the long side, the into-part lies next to $\theta$, and the along-part is opposite:

- **Along the slope:** $mg\sin\theta$. This pulls the block down the ramp.
- **Into the slope:** $mg\cos\theta$. The ramp pushes back with an equal normal force, $N = mg\cos\theta$.

A quick check that you have them the right way round: on level ground $\theta = 0$, and $\sin 0 = 0$, so nothing pulls the block along. ✓

Without friction, the block accelerates at
$$a = \frac{mg\sin\theta}{m} = g\sin\theta$$
The mass cancels out!`,
              widget: {
                kind: 'figure', w: 600, h: 300, label: 'Weight split into components on an incline',
                draw: ({ s, arrow }) => {
                  const th = (30 * Math.PI) / 180;
                  const x0 = 60, y0 = 270, L = 480;
                  const els = [s('path', { d: `M${x0} ${y0} L${x0 + L} ${y0} L${x0} ${y0 - L * Math.tan(th) * 0.55} Z`, class: 'fl-surface', stroke: 'var(--ink-3)', 'stroke-width': 2 })];
                  // surface goes from (x0, top) down to the right
                  const topY = y0 - L * Math.tan(th) * 0.55;
                  const ang = Math.atan2(y0 - topY, L);
                  const bx = x0 + 200, by = topY + 200 * Math.tan(ang);
                  const deg = (ang * 180) / Math.PI;
                  els.push(s('g', { transform: `translate(${bx},${by}) rotate(${deg})` }, s('rect', { x: -40, y: -56, width: 80, height: 56, rx: 8, class: 'fl-coral' })));
                  const cx = bx + Math.sin(ang) * 28, cy = by - Math.cos(ang) * 28;
                  const Wl = 110;
                  els.push(arrow(cx, cy, cx, cy + Wl, { color: 'var(--violet)', width: 4.5 }));
                  const par = Wl * Math.sin(ang), perp = Wl * Math.cos(ang);
                  els.push(arrow(cx, cy, cx + par * Math.cos(ang), cy + par * Math.sin(ang), { color: 'var(--pink)', width: 4.5 }));
                  els.push(arrow(cx, cy, cx - perp * Math.sin(ang), cy + perp * Math.cos(ang), { color: 'var(--blue)', width: 4.5 }));
                  els.push(s('line', { x1: cx + par * Math.cos(ang), y1: cy + par * Math.sin(ang), x2: cx, y2: cy + Wl, stroke: 'var(--ink-3)', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }));
                  els.push(s('line', { x1: cx - perp * Math.sin(ang), y1: cy + perp * Math.cos(ang), x2: cx, y2: cy + Wl, stroke: 'var(--ink-3)', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }));
                  els.push(s('text', { x: cx + 10, y: cy + Wl - 4, class: 'lbl fl-violet', text: 'mg' }));
                  els.push(s('text', { x: cx + par * Math.cos(ang) + 8, y: cy + par * Math.sin(ang) - 4, class: 'lbl', style: 'fill:var(--pink)', text: 'mg sin θ' }));
                  els.push(s('text', { x: cx - perp * Math.sin(ang) - 8, y: cy + perp * Math.cos(ang) + 18, 'text-anchor': 'end', class: 'lbl fl-blue', text: 'mg cos θ' }));
                  els.push(s('text', { x: x0 + L - 70, y: y0 - 10, class: 'lbl', text: 'θ' }));
                  return els;
                },
              },
            },
            {
              type: 'numeric',
              title: 'Sliding down',
              prompt: 'A block slides down a frictionless 30° ramp. What is its acceleration?',
              unit: 'm/s²',
              answer: 4.9,
              tol: 0.02,
              wrong: [
                { v: 8.49, tol: 0.02, why: r`That's $g\cos 30°$. The part along the slope uses $\sin$.` },
                { v: 9.8, tol: 0.02, why: 'That’s free fall. The ramp holds the block back, so only part of gravity acts along the slope.' },
              ],
              explain: r`$a = g\sin 30° = 9.8 \times 0.5 = 4.9$ m/s², exactly half of free fall.`,
            },
            {
              type: 'interactive',
              title: 'On the edge',
              body: r`Now the ramp has friction ($\mu_\text{s} = 0.4$). Find the **steepest** whole-number angle at which the block still stays put. Press **Play** to test each angle.`,
              widget: {
                kind: 'forces', mode: 'incline', m: 2, muS: 0.4, muK: 0.3, T: 2, show: ['weight', 'normal', 'friction', 'gpar'], scale: 5,
                params: { angle: { min: 5, max: 40, step: 1, value: 12, label: r`$\theta$`, color: 'violet', format: (v) => `${v}°` } },
                readout: ({ gpar, fr, N, muS }) => r`$W_\parallel = ${fix(gpar, 2)}$ N, $\;$ friction limit $\mu_\text{s}N = ${fix(muS * N, 2)}$ N`,
                needRun: true,
                goal: (p, st) => {
                  if (st.moved) return { ok: false, msg: `At ${p.angle}° it slid. Try a slightly gentler slope.` };
                  if (p.angle < 21) return { ok: false, msg: `At ${p.angle}° it holds. Can it hold on a steeper slope?` };
                  return true;
                },
                solution: { angle: 21 },
                validate() {
                  const holds = (deg) => Math.tan((deg * Math.PI) / 180) <= 0.4;
                  return holds(21) && !holds(22) ? null : 'threshold angle wrong';
                },
              },
              explain: r`The block stays put while $mg\sin\theta \le \mu_\text{s}\, mg\cos\theta$, which means $\tan\theta \le \mu_\text{s} = 0.4$. Since $\tan 21° \approx 0.384$ and $\tan 22° \approx 0.404$, it holds at 21° and slips at 22°.`,
            },
            {
              type: 'mcq',
              title: 'Heavier block?',
              prompt: 'You replace the block with one twice as heavy, made of the same material. At what angle does it start to slip?',
              choices: [
                { t: 'The same angle', ok: true },
                { t: 'A smaller angle', why: r`More weight means more pull down the slope, but also a bigger normal force and so more friction. They grow together.` },
                { t: 'A bigger angle', why: r`The extra friction is exactly balanced by the extra pull down the slope.` },
              ],
              explain: r`Both $mg\sin\theta$ and $\mu_\text{s} mg\cos\theta$ double, so $m$ cancels from the slipping condition $\tan\theta = \mu_\text{s}$. In fact, this is a simple way to **measure** $\mu_\text{s}$: tilt a surface until the object slips, then take the tangent of the angle.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Rough slide',
              body: r`A 10 kg box slides down a 30° ramp with $\mu_\text{k} = 0.2$.`,
              prompt: 'What is its acceleration?',
              unit: 'm/s²',
              answer: 3.2,
              tol: 0.03,
              wrong: [
                { v: 4.9, tol: 0.03, why: 'That ignores friction. Friction acts up the slope while the box slides down.' },
                { v: 2.94, tol: 0.03, why: r`Friction uses the normal force, $mg\cos\theta$, not the full weight $mg$.` },
                { v: 6.6, tol: 0.03, why: 'Friction opposes the sliding, so subtract it from the pull down the slope. Don’t add it.' },
              ],
              hint: r`Along the slope: $mg\sin\theta$ down, $\mu_\text{k}\, mg\cos\theta$ up.`,
              explain: r`$$a = g(\sin\theta - \mu_\text{k}\cos\theta) = 9.8\,(0.5 - 0.2 \times 0.866) = 9.8 \times 0.327 \approx 3.20\text{ m/s}^2$$
The mass cancels again: a 1 kg or a 100 kg box would accelerate at the same rate.`,
            },
          ],
          recap: [
            r`On a ramp: $mg\sin\theta$ pulls along the slope, and $N = mg\cos\theta$.`,
            r`Frictionless: $a = g\sin\theta$. With friction: $a = g(\sin\theta - \mu_\text{k}\cos\theta)$.`,
            r`An object starts to slip when $\tan\theta > \mu_\text{s}$, whatever its mass.`,
          ],
        },
        {
          id: 'free-body',
          title: 'Free-Body Diagrams',
          summary: 'Which forces act, and which way?',
          icon: 'pencil',
          steps: [
            {
              type: 'explain',
              title: 'Cut it free',
              body: r`Most mistakes with forces happen before any calculation: a force is forgotten, counted twice, or drawn the wrong way round. A **free-body diagram** prevents that. Click **Next step** to draw one for a crate being pulled along a rough floor.`,
              widget: {
                kind: 'walk', h: 330, label: 'Drawing the free-body diagram of a crate pulled by a rope', draw: F.recipe,
                steps: [
                  r`**Pick one object.** Here it's the crate. Only forces **on the crate** go in the drawing, never the forces the crate puts on other things.`,
                  r`**Start with gravity.** It acts without touching. The {violet:weight $W$} points straight down.`,
                  r`**Go round the edge.** What touches the crate? Only two things: the **floor** and the **rope**. Every other force has to come from one of these.`,
                  r`**The floor can do two things.** It pushes straight out of its surface: the {teal:normal force $N$}. It also rubs along the surface, against the sliding: the {amber:friction $f$}.`,
                  r`**The rope can only pull**, along its own length: the {blue:tension $T$}.`,
                  r`**Cut it free.** Nothing else touches the crate, so the list is complete: four forces. The surroundings can go, because the arrows now stand for everything they do to the crate.`,
                ],
              },
              after: r`Many textbooks call the push from a support, such as the normal force, a **reaction force**.`,
            },
            {
              type: 'interactive',
              title: 'Your first diagram',
              body: r`A book lies still on a table. Tap each force that acts **on the book**. Then drag the tip of its arrow until it points the right way.`,
              widget: {
                kind: 'fbd', name: 'book', ...F.book, balance: true,
                forces: [
                  { id: 'N', sym: 'N', name: 'Normal force from the table', color: 'teal', dir: 90, turn: 'The table can only push the book away from its surface. Which way is that?' },
                  { id: 'B', sym: 'B', name: 'Book’s push on the table', color: 'coral', no: 'The book does push on the table, but that force acts on the **table**. It belongs in the table’s diagram, not the book’s.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, turn: 'Gravity pulls everything straight down.' },
                ],
                hint: 'Ask of each force: does it act **on the book**? The table and the Earth are the only two things that push or pull on it.',
              },
              explain: r`Two forces act on the book: its weight, straight down, and the normal force, straight up. The book isn't accelerating, so they are equally long.

The book's push on the table is real, but it acts on the table. It's the third-law partner of $N$.`,
            },
            {
              type: 'interactive',
              title: 'Gliding puck',
              body: r`You hit a hockey puck a moment ago. Now it glides to the right over ice so smooth that friction is zero. Draw the forces acting on the puck **now**.`,
              widget: {
                kind: 'fbd', name: 'puck', ...F.puck, balance: true,
                forces: [
                  { id: 'M', sym: 'F', name: 'Force of the motion', color: 'coral', no: 'What object would be giving this push? The stick no longer touches the puck. Moving things keep moving without a force (Newton’s first law).' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, turn: 'Gravity pulls straight down, whichever way the puck is moving.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the ice', color: 'teal', dir: 90, turn: 'The ice pushes straight out of its surface.' },
                ],
                hint: 'Name the object that gives each force. If nothing touches the puck and it isn’t gravity, there is no force.',
              },
              explain: r`Only the weight and the normal force. The two balance, so the net force is zero and the puck keeps its speed.

A good test: every arrow needs a **giver**. Earth gives $W$ and the ice gives $N$. Nobody gives a "force of motion", so it isn't there.`,
            },
            {
              type: 'explain',
              title: 'Which way does each force point?',
              body: r`You don't have to guess directions. Each kind of force has its own rule.`,
              widget: { kind: 'figure', h: 400, label: 'Four rules: weight points straight down, the normal force at 90 degrees to the surface, friction against the sliding, tension along the rope', draw: F.directions },
              after: r`If you're unsure about a support, imagine taking it away. The support pushes **against** the way the object would then move. Take away the table and the book falls down, so the table pushes up.`,
            },
            {
              type: 'interactive',
              title: 'Pushing a crate',
              body: r`You push a crate to the right across a rough floor, and it speeds up. Draw all the forces on the crate.`,
              widget: {
                kind: 'fbd', name: 'crate', ...F.pushed, accel: 0,
                forces: [
                  { id: 'f', sym: 'f', name: 'Friction from the floor', color: 'amber', dir: 180, len: 2, turn: 'Friction acts along the surface, against the sliding. The crate slides to the right.' },
                  { id: 'P', sym: 'P', name: 'Push from your hands', color: 'coral', dir: 0, len: 4, turn: 'You are pushing the crate to the right.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the floor', color: 'teal', dir: 90, turn: 'The floor pushes straight out of its surface.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, turn: 'Gravity pulls straight down.' },
                ],
                hint: 'Two things touch the crate: your hands and the floor. The floor gives two forces, one straight out of its surface and one along it.',
              },
              explain: r`Four forces: gravity, one from your hands, and **two** from the floor. $N$ and $W$ balance, because the crate doesn't move up or down. The push is longer than the friction, so the net force points right and the crate speeds up.`,
            },
            {
              type: 'numeric',
              title: 'From arrows to numbers',
              widget: { kind: 'figure', h: 300, label: 'A 5 kg crate with weight 49 N down, normal force 49 N up, push 40 N right and friction 15 N left', draw: F.numbers },
              body: r`A finished diagram does the accounting for you. Take the up–down arrows and the left–right arrows separately, and use $F_\text{net} = ma$ for each.`,
              prompt: 'What is the crate’s acceleration to the right?',
              hint: 'Up and down cancel: 49 − 49 = 0. What is left over from the two sideways arrows? Divide that by the mass.',
              unit: 'm/s²',
              answer: 5,
              tol: 0.01,
              wrong: [
                { v: 8, tol: 0.01, why: 'That’s the push on its own. Friction points the other way, so subtract it.' },
                { v: 11, tol: 0.01, why: 'The friction arrow points left, against the push, so subtract it instead of adding it.' },
                { v: 25, tol: 0.01, why: 'That’s the net force in newtons. Divide it by the mass to get the acceleration.' },
              ],
              explain: r`Up–down: $49 - 49 = 0$, so there is no acceleration that way.
Left–right: $40 - 15 = 25$ N, so $a = \frac{25}{5} = 5$ m/s² to the right.`,
            },
            {
              type: 'interactive',
              title: 'Resting on a ramp',
              body: r`A block sits still on a rough 30° ramp. Draw all the forces on the block.`,
              widget: {
                kind: 'fbd', name: 'block', ...F.ramp(false), balance: true,
                forces: [
                  { id: 'N', sym: 'N', name: 'Normal force from the ramp', color: 'teal', dir: 120, len: 3.984, turn: 'The normal force is at 90° to the **surface**. This surface is tilted, so the normal force is tilted too.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 4.6, turn: 'Gravity pulls straight down, towards the centre of the Earth, even on a ramp.' },
                  { id: 'S', sym: 'F', name: r`Pull down the slope ($mg\sin\theta$)`, color: 'coral', no: r`$mg\sin\theta$ is a **part of the weight**, not an extra force. With $W$ in the diagram, it would be counted twice.` },
                  { id: 'f', sym: 'f', name: 'Friction from the ramp', color: 'amber', dir: 30, len: 2.3, turn: 'Without friction the block would slide down the ramp. Friction acts along the surface, against that.' },
                ],
                hint: 'One force comes from gravity and two come from the ramp: one at 90° to its surface, one along it. If the ramp were perfectly slippery, which way would the block go?',
              },
              explain: r`Three forces: $W$ straight down, $N$ at 90° to the ramp, and friction **up** the slope, because the block would slide down without it. The three add to zero.

You may split $W$ into $mg\sin\theta$ and $mg\cos\theta$ for the calculation. Those two **replace** $W$. They never appear next to it as extra forces.`,
            },
            {
              type: 'interactive',
              title: 'Sliding up',
              body: r`You gave the block a shove, let go, and now it is **still sliding up** the rough ramp while slowing down. Draw the forces acting on it now.`,
              widget: {
                kind: 'fbd', name: 'block', ...F.ramp(true), accel: 210,
                forces: [
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 4.6, turn: 'Gravity pulls straight down, even on a ramp.' },
                  { id: 'P', sym: 'P', name: 'The shove', color: 'coral', no: 'You have already let go. Your hand no longer touches the block, so it can’t push on it.' },
                  { id: 'f', sym: 'f', name: 'Friction from the ramp', color: 'amber', dir: 210, len: 2, turn: 'Friction acts along the surface, against the sliding. Which way is the block sliding this time?' },
                  { id: 'N', sym: 'N', name: 'Normal force from the ramp', color: 'teal', dir: 120, len: 3.984, turn: 'The normal force is at 90° to the ramp’s surface.' },
                ],
                hint: 'What touches the block now? Only the ramp. Then compare with the block at rest: which of the three arrows depends on the direction of sliding?',
              },
              explain: r`The same three forces as before, but friction has **turned round**. The block slides up, so friction points down the slope. No force points up the slope any more, which is why the block slows down.

Friction doesn't always point up a ramp. It points against the sliding.`,
            },
            {
              type: 'mcq',
              title: 'Read the equation off the diagram',
              widget: { kind: 'figure', h: 320, label: 'Forces on a block sliding up a ramp: weight down, normal force at 90 degrees to the ramp, friction down the slope', draw: F.upRamp },
              body: r`Here is the finished diagram of the block sliding up. The part of $W$ along the slope is $mg\sin\theta$.`,
              prompt: 'Counting **up the slope as positive**, which equation fits?',
              choices: [
                { t: r`$-mg\sin\theta - f = ma$`, ok: true },
                { t: r`$-mg\sin\theta + f = ma$`, why: 'The plus sign says that friction points up the slope. In the diagram it points down.' },
                { t: r`$mg\sin\theta - f = ma$`, why: r`The part of the weight along the slope points **down** the slope, so it is negative here too.` },
                { t: r`$N - mg\sin\theta - f = ma$`, why: r`$N$ is at 90° to the slope, so it has no part along it.` },
              ],
              hint: r`Give each arrow a sign: plus if it points up the slope, minus if it points down it. Does $N$ point along the slope at all?`,
              explain: r`Both arrows along the slope point down it, so both are negative: $a = -\left(g\sin\theta + \frac{f}{m}\right)$. The minus sign means that the block slows down. Pick a positive direction first, and the diagram tells you every sign.`,
            },
            {
              type: 'interactive',
              kicker: 'Challenge',
              title: 'Held against a wall',
              body: r`You press a book flat against a rough wall. It stays where it is. Draw all the forces on the book.`,
              widget: {
                kind: 'fbd', name: 'book', ...F.wall, balance: true,
                forces: [
                  { id: 'P', sym: 'P', name: 'Push from your hand', color: 'coral', dir: 0, turn: 'Your hand presses the book towards the wall.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 3, turn: 'Gravity pulls straight down.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the wall', color: 'teal', dir: 180, turn: '"Normal" doesn’t mean "up". It means at 90° to the surface, and this surface is a wall.' },
                  { id: 'f', sym: 'f', name: 'Friction from the wall', color: 'amber', dir: 90, len: 3, turn: 'If the wall were slippery, which way would the book slide? Friction points against that.' },
                ],
                hint: 'Use the rules one at a time: weight straight down, normal force at 90° to the wall, friction along the wall against the way the book would slip.',
              },
              explain: r`The normal force is **horizontal** here, because the wall's surface is vertical. It balances your push. Friction holds the book up and balances its weight.

Pressing harder doesn't make this friction bigger. It raises the limit $\mu_\text{s}N$, which makes the book harder to dislodge.`,
            },
          ],
          recap: [
            'Pick one object and draw only the forces acting on it.',
            'Start with gravity, then go round the edge: everything that touches the object can push or pull on it.',
            'Weight points straight down, the normal force at 90° to the surface, friction along the surface against sliding, and tension along the rope.',
            'Every force needs a giver. A "force of motion" has none, and the parts of the weight aren’t extra forces.',
          ],
        },
      ],
    },
    {
      title: 'Springs, Strings and Balance',
      summary: 'Elastic forces, tension and equilibrium.',
      lessons: [
        {
          id: 'springs',
          title: 'Springs & Hooke’s Law',
          summary: 'Stretch is proportional to force',
          icon: 'layers',
          steps: [
            {
              type: 'explain',
              title: 'Hooke’s law',
              body: r`Hang a weight on a spring and it stretches. In 1676 Robert Hooke found that, as long as you don't overstretch it, the extension $x$ is proportional to the force $F$:
$$F = kx$$
The **spring constant** $k$ (in N/m) measures stiffness: a stiff car suspension spring might have $k$ around $30{,}000$ N/m, a slinky well under 1 N/m. Spring scales and car suspensions rely on this simple law.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Measure the stiffness',
              prompt: r`A student hangs different weights on a spring and measures the extension (the dots). Adjust $k$ until the line $F = kx$ fits the data.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 0.45, ymin: 0, ymax: 11, grid: 0.05, gridY: 2, height: 280, padL: 48, axes: { xlabel: 'extension (m)', ylabel: 'force (N)', xfmt: (v) => v.toFixed(2) },
                params: { k: { min: 5, max: 50, step: 1, value: 15, label: 'k', color: 'violet', format: (v) => `${v} N/m` } },
                curves: [{ f: (x, p) => p.k * x, color: 'violet', width: 3 }],
                extra: ({ plot, s }) => [[0.08, 2], [0.16, 4], [0.24, 6], [0.32, 8], [0.4, 10]].map(([x, f]) => s('circle', { cx: plot.X(x), cy: plot.Y(f), r: 6, class: 'fl-coral' })),
                readout: (p) => r`$F = ${p.k}x$`,
                goal: (p) => p.k === 25,
                hint: 'Take one data point: what force gives 0.08 m of stretch? Divide force by extension.',
                solution: { k: 25 },
              },
              explain: r`$k = \frac{F}{x} = \frac{2\ \text{N}}{0.08\ \text{m}} = 25$ N/m. The slope of a force–extension graph is the spring constant.`,
            },
            {
              type: 'numeric',
              title: 'How far?',
              prompt: r`A spring with $k = 200$ N/m supports a 5 N weight. How far does it stretch, in centimetres?`,
              unit: 'cm',
              answer: 2.5,
              tol: 0.01,
              wrong: [{ v: 1000, why: r`Extension is $x = \frac{F}{k}$, not $F \times k$.` }, { v: 0.025, tol: 0.001, why: 'That’s in metres. Convert to centimetres.' }],
              explain: r`$x = \frac{F}{k} = \frac{5}{200} = 0.025$ m $= 2.5$ cm.`,
            },
            {
              type: 'mcq',
              title: 'Two springs',
              prompt: r`Two identical springs hang **side by side**, sharing a load. Compared with one spring, how stiff is the pair?`,
              choices: [
                { t: 'Twice as stiff: each spring carries half the load, so it stretches half as much', ok: true },
                { t: 'Half as stiff', why: 'That’s for springs joined end to end (in series), where each one feels the full load.' },
                { t: 'The same stiffness', why: 'Each spring now carries only half the weight, so the stretch halves.' },
              ],
              hint: 'Side by side, each spring carries only half the load. Half the force means half the stretch. Is a spring that stretches less stiffer or softer?',
              explain: r`Side by side (in parallel), the load is shared: $k_{\text{pair}} = 2k$. End to end (in series), each spring feels the full load and stretches fully, so the total stretch doubles: $k_{\text{pair}} = \frac{k}{2}$.`,
            },
            {
              type: 'numeric',
              title: 'Energy in a spring',
              body: r`Stretching a spring takes work: force times distance. But the force isn't constant. It starts at 0 and climbs steadily to $kx$, so on average you pull with half of that, $\tfrac12 kx$. Over a distance $x$ the work is $\tfrac12 kx \times x = \tfrac12 kx^2$, and it's all stored in the spring.`,
              prompt: r`A spring with stiffness 200 N/m is stretched by 10 cm. How much energy does it store, $\frac12 kx^2$, in joules?`,
              unit: 'J',
              answer: 1,
              tol: 0.001,
              explain: r`$\frac12 \times 200 \times 0.1^2 = 1$ J. Doubling the stretch quadruples the energy, which is why over-stretched springs (and bows) snap back so hard.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Too far',
              prompt: r`A student keeps adding weights to a steel spring. Eventually, after removing them, the spring stays longer than it started. What happened?`,
              choices: [
                { t: 'It passed its elastic limit and deformed permanently', ok: true },
                { t: 'Its spring constant increased', why: 'Past the elastic limit, Hooke’s law stops applying and the metal deforms plastically.' },
                { t: 'Nothing: springs always return to their original length', why: 'Only within the elastic limit. Overstretched springs are permanently deformed.' },
              ],
              explain: r`Hooke's law only holds up to the **elastic limit**. Beyond it, the material deforms permanently (plastically), like a stretched-out slinky. Engineers design springs to stay well within the limit.`,
            },
          ],
          recap: [
            r`Hooke's law: $F = kx$, valid up to the elastic limit.`,
            'The slope of a force–extension graph is the spring constant.',
            'Springs side by side are stiffer (2k); end to end, softer (k/2).',
          ],
        },
        {
          id: 'pulleys',
          title: 'Tension & Pulleys',
          summary: 'Connected objects',
          icon: 'up',
          steps: [
            {
              type: 'explain',
              title: 'Strings pull',
              body: r`A taut string pulls on whatever it's attached to with a force called **tension**. A light string over a smooth pulley has the same tension all along it: the pulley just changes the direction of the pull.

In an **Atwood machine**, two masses hang from either end of a string over a pulley. If one is heavier, both accelerate together, the heavy one down and the light one up.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Atwood machine',
              prompt: r`The left mass is 5 kg. Choose the right mass so the system accelerates at exactly **one third of $g$**.`,
              widget: {
                kind: 'graph', xmin: -3, xmax: 3, ymin: -6, ymax: 1.5, grid: false, axes: false, height: 300, maxWidth: 420, equal: true,
                params: { m: { min: 0.5, max: 10, step: 0.5, value: 4, label: 'right mass', color: 'teal', format: (v) => `${fix(v, 1)} kg` } },
                extra: ({ plot, p, s }) => {
                  const a = ((5 - p.m) / (5 + p.m)) * G, sz = (m) => 0.35 + 0.12 * Math.sqrt(m);
                  const yl = -3 - a * 0.15, yr = -3 + a * 0.15, u = plot.X(1) - plot.X(0);
                  return [
                    s('line', { x1: plot.X(-2), x2: plot.X(2), y1: plot.Y(1.3), y2: plot.Y(1.3), stroke: 'var(--ink)', 'stroke-width': 4 }),
                    s('line', { x1: plot.X(0), x2: plot.X(0), y1: plot.Y(1.3), y2: plot.Y(0), stroke: 'var(--ink)', 'stroke-width': 3 }),
                    s('circle', { cx: plot.X(0), cy: plot.Y(0), r: u, class: 'fl-surface', stroke: 'var(--ink)', 'stroke-width': 3 }),
                    s('line', { x1: plot.X(-1), x2: plot.X(-1), y1: plot.Y(0), y2: plot.Y(yl), stroke: 'var(--ink-3)', 'stroke-width': 2 }),
                    s('line', { x1: plot.X(1), x2: plot.X(1), y1: plot.Y(0), y2: plot.Y(yr), stroke: 'var(--ink-3)', 'stroke-width': 2 }),
                    s('rect', { x: plot.X(-1 - sz(5)), y: plot.Y(yl), width: 2 * sz(5) * u, height: 2 * sz(5) * u, rx: 6, class: 'fl-coral' }),
                    s('rect', { x: plot.X(1 - sz(p.m)), y: plot.Y(yr), width: 2 * sz(p.m) * u, height: 2 * sz(p.m) * u, rx: 6, class: 'fl-teal' }),
                    s('text', { x: plot.X(-1), y: plot.Y(yl - sz(5)) + 5, class: 'lbl', 'text-anchor': 'middle', style: 'fill: var(--card)', text: '5 kg' }),
                    s('text', { x: plot.X(1), y: plot.Y(yr - sz(p.m)) + 5, class: 'lbl', 'text-anchor': 'middle', style: 'fill: var(--card)', text: `${fix(p.m, 1)} kg` }),
                  ];
                },
                readout: (p) => {
                  const a = ((5 - p.m) / (5 + p.m)) * G;
                  return r`$a = \dfrac{(5 - ${fix(p.m, 1)})\,g}{5 + ${fix(p.m, 1)}} = ${fix(a, 2)}$ m/s² ${Math.abs(a) < 1e-9 ? '(balanced)' : a > 0 ? '(left side falls)' : '(right side falls)'}`;
                },
                goal: (p) => p.m === 2.5,
                hint: r`You need $\frac{5 - m}{5 + m} = \frac13$.`,
                solution: { m: 2.5 },
              },
              explain: r`The net force is the difference in weights, $(m_1 - m_2)g$, but it has to accelerate **both** masses: $a = \frac{(m_1 - m_2)g}{m_1 + m_2}$. With 5 kg and 2.5 kg: $a = \frac{2.5}{7.5}g = \frac{g}{3} \approx 3.27$ m/s². George Atwood used this device in 1784 to "slow down" gravity enough to measure it.`,
            },
            {
              type: 'numeric',
              title: 'The tension',
              prompt: r`In that machine (5 kg and 2.5 kg, $a = g/3$), what is the tension in the string? Use $T = m_2(g + a)$ for the rising 2.5 kg mass, with $g = 9.8$ m/s². (1 decimal place.)`,
              unit: 'N',
              answer: 2.5 * (G + G / 3),
              tol: 0.1,
              wrong: [{ v: 2.5 * G, tol: 0.1, why: 'That’s the small mass’s weight. The string must also accelerate it upwards, so the tension is bigger.' }, { v: 5 * G, tol: 0.1, why: 'That’s the big mass’s weight. It’s accelerating downwards, so the tension is less than its weight.' }],
              explain: r`$T = 2.5 \times (9.8 + 3.27) \approx 32.7$ N. Check from the other side: $T = 5 \times (9.8 - 3.27) \approx 32.7$ N ✓. The tension lies between the two weights (24.5 N and 49 N).`,
            },
            {
              type: 'mcq',
              title: 'Pulling a train',
              prompt: r`A locomotive pulls three identical wagons, accelerating. Where is the tension in the couplings largest?`,
              choices: [
                { t: 'Between the locomotive and the first wagon', ok: true },
                { t: 'Between the last two wagons', why: 'That coupling only has to accelerate one wagon. The first coupling accelerates all three.' },
                { t: 'It’s the same everywhere', why: 'Each coupling accelerates only the wagons behind it.' },
              ],
              explain: r`Each coupling pulls everything behind it: the first coupling accelerates 3 wagons, the second 2, the last 1. So tensions are in the ratio $3 : 2 : 1$. That's why the first coupling of a long freight train is the most likely to break.`,
            },
            {
              type: 'numeric',
              title: 'In a lift',
              prompt: r`A 70 kg person stands in a lift accelerating upward at 2 m/s². What force does the floor push up with ($m(g + a)$, $g = 9.8$ m/s²), in newtons?`,
              unit: 'N',
              answer: 70 * 11.8,
              tol: 0.5,
              explain: r`$70 \times 11.8 = 826$ N, more than their 686 N weight, so they feel heavier. A bathroom scale in the lift would read about 84 kg.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Pushing two boxes',
              widget: {
                kind: 'figure', h: 190, label: 'A 30 N push on a 2 kg box that pushes a 4 kg box', maxWidth: 520,
                draw: () => [...ground(40, 560, 150), pointer(70, 115, 170, 115, 'coral', 5), label(120, 100, '30 N', { size: 16, color: 'coral' }),
                  box(178, 80, 80, 70, 'blue', { soft: true, stroke: 'ink' }), label(218, 122, '2 kg', { size: 16, halo: false }),
                  box(258, 50, 130, 100, 'teal', { soft: true, stroke: 'ink' }), label(323, 107, '4 kg', { size: 16, halo: false }),
                  label(258, 36, 'push between the boxes = ?', { size: 14 })],
              },
              prompt: r`You push a 2 kg box with 30 N, and it pushes a 4 kg box in front of it across a frictionless floor. What force does the 2 kg box exert on the 4 kg box?`,
              hint: 'Both boxes move together. Find their shared acceleration from the whole 6 kg, then ask what force the 4 kg box alone needs.',
              unit: 'N',
              answer: 20,
              wrong: [{ v: 30, why: 'Some of your 30 N goes into accelerating the 2 kg box itself.' }, { v: 10, why: 'That’s the net force on the 2 kg box. The 4 kg box needs 4 × 5 = 20 N.' }],
              explain: r`Together: $a = \frac{30}{6} = 5$ m/s². The 4 kg box needs $4 \times 5 = 20$ N, supplied by the contact force. The 2 kg box gets $30 - 20 = 10$ N net, which accelerates it at $5$ m/s² too ✓.`,
            },
          ],
          recap: [
            'A light string over a smooth pulley has the same tension throughout.',
            r`Atwood machine: $a = \frac{(m_1 - m_2)g}{m_1 + m_2}$.`,
            'Treat connected objects as one system for the acceleration, then isolate one to find internal forces.',
          ],
        },
        {
          id: 'equilibrium',
          title: 'Balancing Forces',
          summary: 'Adding forces as arrows',
          icon: 'target',
          steps: [
            {
              type: 'explain',
              title: 'Forces add like arrows',
              body: r`Forces have direction, so they add as **vectors**: place the arrows head to tail. A 3 N force east and a 4 N force north add to a 5 N force pointing between them (by Pythagoras).

An object is in **equilibrium** when all its forces add to zero: it stays at rest or keeps moving steadily. Every bridge, shelf and hanging lamp is a problem in balancing forces.`,
            },
            {
              type: 'numeric',
              title: 'Two tugs',
              prompt: r`Two tugboats pull a ship: one with 12 kN due east, the other with 5 kN due north. What is the size of the combined pull?`,
              unit: 'kN',
              answer: 13,
              wrong: [{ v: 17, why: 'The forces are at right angles, so add them as arrows (Pythagoras), not as plain numbers.' }, { v: 7, why: 'They don’t oppose each other; they’re at right angles.' }],
              explain: r`$\sqrt{12^2 + 5^2} = 13$ kN, pointing about $23°$ north of east. To hold the ship still, a third force of 13 kN would have to point the opposite way.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Hanging a picture',
              prompt: r`A 20 N picture hangs from a wire over a nail, with both halves of the wire at angle $\theta$ above the horizontal. Find the angle at which the tension in each half **equals the picture's weight**.`,
              widget: {
                kind: 'graph', xmin: -3, xmax: 3, ymin: -2.8, ymax: 0.5, grid: false, axes: false, equal: true, maxWidth: 460,
                params: { th: { min: 5, max: 85, step: 1, value: 60, label: 'wire angle', color: 'blue', format: (v) => `${v}°` } },
                extra: ({ plot, p, s }) => {
                  const a = rad(p.th), half = 1.6, dy = -half * Math.tan(a), yb = Math.max(-2.2, dy);
                  const hx = Math.abs(yb / Math.tan(a));
                  return [
                    s('circle', { cx: plot.X(0), cy: plot.Y(0), r: 5, class: 'fl-ink' }),
                    s('line', { x1: plot.X(0), y1: plot.Y(0), x2: plot.X(-hx), y2: plot.Y(yb), stroke: 'var(--blue)', 'stroke-width': 3 }),
                    s('line', { x1: plot.X(0), y1: plot.Y(0), x2: plot.X(hx), y2: plot.Y(yb), stroke: 'var(--blue)', 'stroke-width': 3 }),
                    s('rect', { x: plot.X(-hx - 0.2), y: plot.Y(yb), width: plot.X(hx + 0.2) - plot.X(-hx - 0.2), height: plot.Y(yb - 0.5) - plot.Y(yb), rx: 4, class: 'fl-amber-soft', stroke: 'var(--amber)', 'stroke-width': 3 }),
                  ];
                },
                readout: (p) => r`each half: $T = \dfrac{20}{2\sin ${p.th}°} = ${(20 / (2 * Math.sin(rad(p.th)))).toFixed(1)}$ N`,
                goal: (p) => p.th === 30,
                hint: r`Each half supports half the weight vertically: $2T\sin\theta = 20$. You want $T = 20$.`,
                solution: { th: 30 },
              },
              explain: r`The vertical parts of the two tensions hold up the weight: $2T\sin\theta = W$. For $T = W$, $\sin\theta = \frac12$, so $\theta = 30°$. Shallower than that, each half of the wire pulls harder than the whole picture weighs!`,
            },
            {
              type: 'mcq',
              title: 'A perfectly straight rope?',
              prompt: r`Why can't you pull a heavy rope (or a washing line) so tight that it's perfectly straight and horizontal?`,
              choices: [
                { t: 'Its weight needs an upward force, and a horizontal rope’s tension has no vertical part, so the tension would have to be infinite', ok: true },
                { t: 'Ropes are too stretchy', why: 'Even an unstretchable rope would sag. The issue is the vertical force balance.' },
                { t: 'You can, with enough effort', why: r`As the sag angle $\theta \to 0$, $T = \frac{W}{2\sin\theta} \to \infty$.` },
              ],
              explain: r`Tension $T = \frac{W}{2\sin\theta}$ grows without limit as the angle shrinks. Every heavy cable sags a little; power lines are deliberately hung with sag to keep tensions manageable.`,
            },
            {
              type: 'numeric',
              title: 'Holding a box on a slope',
              prompt: r`A 10 kg box rests on a smooth ramp inclined at $30°$. What force along the slope is needed to hold it in place ($mg\sin\theta$), in newtons?`,
              unit: 'N',
              answer: 10 * 9.8 * 0.5,
              tol: 0.1,
              explain: r`$10 \times 9.8 \times \sin 30° = 49$ N along the slope, half its weight. The other component of gravity, $mg\cos 30° \approx 85$ N, presses straight into the ramp and is balanced by the ramp's normal force. (The two components combine as vectors, not by simple addition, to make the full 98 N weight.)`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'A traffic light',
              widget: {
                kind: 'figure', h: 220, label: 'A traffic light hanging from the middle of a cable, each half at 10° to the horizontal',
                draw: () => {
                  const L = [50, 60], R = [550, 60], M = [300, 60 + 250 * Math.tan((10 * Math.PI) / 180)];
                  return [box(36, 40, 14, 170, 'ink-3', { rx: 2 }), box(550, 40, 14, 170, 'ink-3', { rx: 2 }), seg(L, M, { width: 3 }), seg(M, R, { width: 3 }),
                    seg([M[0] - 150, M[1]], [M[0] + 150, M[1]], { color: 'ink-3', width: 1.5, dash: '5 5' }),
                    ...angle(M, [M[0] - 150, M[1]], L, { r: 70, text: '10°', color: 'amber', lr: 92 }), ...angle(M, [M[0] + 150, M[1]], R, { r: 70, text: '10°', color: 'amber', lr: 92 }),
                    box(M[0] - 16, M[1] + 4, 32, 70, 'night', { rx: 6 }), dot(M[0], M[1] + 20, 'coral', 8), dot(M[0], M[1] + 39, 'amber', 8), dot(M[0], M[1] + 58, 'teal', 8),
                    pointer(M[0] + 40, M[1] + 30, M[0] + 40, M[1] + 100, 'violet', 4), label(M[0] + 50, M[1] + 80, '300 N', { size: 15, anchor: 'start', color: 'violet' })];
                },
              },
              prompt: r`A 300 N traffic light hangs from the middle of a cable, each half making $10°$ with the horizontal. What's the tension in the cable? (Nearest newton.)`,
              hint: r`Each half of the cable pulls up with $T \sin 10°$. Together they hold the light: $2T\sin 10° = 300$.`,
              unit: 'N',
              answer: Math.round(300 / (2 * Math.sin(rad(10)))),
              tol: 2,
              wrong: [{ v: 150, why: r`Only the vertical part, $T\sin 10°$, supports the light: $2T\sin 10° = 300$.` }, { v: 152, tol: 1, why: r`That uses $\cos 10°$. The vertical component is $T\sin\theta$.` }],
              explain: r`$T = \frac{300}{2\sin 10°} = \frac{300}{0.347} \approx 864$ N: nearly three times the light's weight. Shallow angles mean big tensions.`,
            },
          ],
          recap: [
            'Forces add as vectors; in equilibrium they sum to zero.',
            r`Two symmetric supports at angle $\theta$: $T = \frac{W}{2\sin\theta}$.`,
            'Shallow angles make tensions far larger than the weight.',
          ],
        },
        {
          id: 'free-body-workshop',
          title: 'Free-Body Workshop',
          summary: 'Reaction forces, stacks, strings and ladders',
          icon: 'pencil',
          steps: [
            {
              type: 'interactive',
              kicker: 'Warm-up',
              title: 'A lamp on two wires',
              body: r`A lamp hangs still from two wires, each at 30° to the ceiling. Draw all the forces on the lamp.`,
              widget: {
                kind: 'fbd', name: 'lamp', ...F.lamp, balance: true,
                forces: [
                  { id: 'T1', sym: 'L', name: 'Tension in the left wire', color: 'blue', dir: 150, turn: 'A wire pulls along its own length, away from the lamp.' },
                  { id: 'N', sym: 'N', name: 'Normal force', color: 'teal', no: 'A normal force comes from a surface pressing on the lamp. No surface touches it, only the two wires do.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, turn: 'Gravity pulls straight down.' },
                  { id: 'T2', sym: 'R', name: 'Tension in the right wire', color: 'coral', dir: 30, turn: 'A wire pulls along its own length, away from the lamp.' },
                ],
                hint: 'What touches the lamp? Each wire gives one pull, along the wire.',
              },
              explain: r`Three forces. The sideways parts of the two tensions cancel, and their upward parts together hold up the weight. At 30° each tension is exactly as big as the weight, so all three arrows are equally long.`,
            },
            {
              type: 'interactive',
              title: 'Steady speed',
              body: r`You push a crate that weighs 40 N with a force of 30 N. It slides to the right at a **steady speed**. Your push and the weight are already drawn. Add the two missing forces, and drag each tip to set its direction **and its length**.`,
              widget: {
                kind: 'fbd', name: 'crate', ...F.pushed, balance: true, sizes: { per: 10 },
                forces: [
                  { id: 'P', sym: 'P', name: 'Push from your hands', color: 'coral', dir: 0, len: 3, fixed: true },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 4, fixed: true },
                  { id: 'N', sym: 'N', name: 'Normal force from the floor', color: 'teal', dir: 90, len: 4, turn: 'The floor pushes straight out of its surface.', size: 'The crate moves neither up nor down, so the two vertical forces must balance.' },
                  { id: 'f', sym: 'f', name: 'Friction from the floor', color: 'amber', dir: 180, len: 3, turn: 'Friction acts along the floor, against the sliding.', size: 'A **steady** speed means no acceleration. What must the net force be?' },
                ],
                hint: 'Steady speed in a straight line means zero acceleration, so the net force has to be zero. Watch the net force under the drawing.',
              },
              explain: r`Steady speed means $a = 0$, so all the forces balance: $N = 40$ N and $f = 30$ N.

Many people make the push a little bigger than the friction, "because the crate is moving". But a bigger push would make it **speed up**.`,
            },
            {
              type: 'interactive',
              title: 'Parcel in a lift',
              body: r`A 4 kg parcel lies on the floor of a lift. The lift speeds up **upward** at 2.5 m/s². Add the force from the floor, with the right direction and length. (Use $g = 10$ m/s², so the weight is 40 N.)`,
              widget: {
                kind: 'fbd', name: 'parcel', ...F.lift, accel: 90, sizes: { per: 10 },
                forces: [
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 4, fixed: true },
                  { id: 'U', sym: 'F', name: 'Upward force of the lift’s motion', color: 'coral', no: 'The moving lift acts on the parcel only through its floor, and that push is the normal force. It isn’t a second force.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the floor', color: 'teal', dir: 90, len: 5, turn: 'The floor pushes the parcel away from its surface.', size: r`The net force has to be $ma = 4 \times 2.5 = 10$ N upward. How long must $N$ be to beat the weight by exactly that much?` },
                ],
                hint: r`First find the net force the parcel needs: $F_\text{net} = ma$. Then make $N$ longer than $W$ by that amount.`,
              },
              explain: r`The parcel needs a net force of $4 \times 2.5 = 10$ N upward, so $N - 40 = 10$ and $N = 50$ N.

The normal force isn't always equal to the weight. The diagram plus $F_\text{net} = ma$ tells you how big it is.`,
            },
            {
              type: 'interactive',
              title: 'The box underneath',
              body: r`Box A (20 N) stands on box B (30 N), which stands on the floor. Nothing moves. Draw all the forces on **box B**.`,
              widget: {
                kind: 'fbd', name: 'box B', ...F.stacked, balance: true, unit: 21,
                forces: [
                  { id: 'A', sym: 'P', name: 'Box A’s push on B', color: 'coral', dir: 270, len: 2, turn: 'Box A stands on top of B, so it presses B away from itself.' },
                  { id: 'WA', sym: 'G', name: 'Weight of box A', color: 'pink', no: 'The weight of A is the Earth pulling on **A**, so it belongs in A’s diagram. B only feels the push where A touches it.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the floor', color: 'teal', dir: 90, len: 5, turn: 'The floor pushes up, out of its surface.' },
                  { id: 'W', sym: 'W', name: 'Weight of box B', color: 'violet', dir: 270, len: 3, turn: 'Gravity pulls straight down.' },
                ],
                hint: 'Go round the edge of B only. What touches it from above? What touches it from below? Then add gravity on B itself.',
              },
              explain: r`Three forces on B: its own weight, the push from A, and the normal force from the floor.

A's push on B **equals** A's weight here (20 N), but it is a different force: a contact force on B, not gravity on A. In an accelerating lift the two wouldn't even be the same size.`,
            },
            {
              type: 'numeric',
              title: 'Add it up',
              widget: { kind: 'figure', h: 330, label: 'Box A weighing 20 N on top of box B weighing 30 N, on the floor', draw: () => [...F.stacked.scene(), ...F.stacked.body()] },
              prompt: 'How hard does the floor push up on box B?',
              hint: 'Box B is at rest, so up equals down. Two forces push or pull B down: its own weight and the push from A.',
              unit: 'N',
              answer: 50,
              wrong: [
                { v: 30, why: 'That only holds up B itself. Box A presses down on B as well.' },
                { v: 20, why: 'That’s the push between A and B. The floor has to hold up B as well.' },
                { v: 10, why: 'Both of the other forces on B point down, so they add. They don’t cancel each other.' },
              ],
              explain: r`$N = 20 + 30 = 50$ N. As a check, treat both boxes as one object that weighs 50 N: the floor has to hold up all of it.`,
            },
            {
              type: 'mcq',
              title: 'Pairs across two diagrams',
              widget: { kind: 'figure', h: 270, label: 'Separate free-body diagrams for box A and box B', draw: F.twoBoxes },
              body: r`Here are both boxes, each cut free with its own forces.`,
              prompt: 'Which force is the third-law partner of "A pushes B down"?',
              choices: [
                { t: 'B pushes A up', ok: true },
                { t: 'The floor pushes B up', why: 'That force acts on B too. The two forces in a third-law pair act on **different** objects.' },
                { t: 'The weight of A', why: 'It has the same size here, but it is gravity from the Earth. The partner has to be a contact force between the same two boxes.' },
                { t: 'The weight of B', why: 'That’s the Earth pulling on B. The partner of "A on B" is "B on A".' },
              ],
              hint: 'Swap the two names: "A pushes B" becomes "B pushes A".',
              explain: r`"A on B" pairs with "B on A": the two pink arrows, equally long and in opposite directions. The two forces in a pair always sit in **different** diagrams. If two arrows are in the same diagram, they can't be a third-law pair, even if they balance.`,
            },
            {
              type: 'interactive',
              title: 'Box on a truck',
              body: r`A box lies on the flat bed of a truck. The truck speeds up to the right, and the box **moves along with it** without slipping. Draw all the forces on the box.`,
              widget: {
                kind: 'fbd', name: 'box', ...F.truck, accel: 0,
                forces: [
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, turn: 'Gravity pulls straight down.' },
                  { id: 'f', sym: 'f', name: 'Friction from the truck bed', color: 'blue', dir: 0, len: 3, turn: 'The box speeds up to the right, so something has to push it that way. Friction is the only sideways force there is.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the truck bed', color: 'teal', dir: 90, turn: 'The truck bed pushes straight out of its surface.' },
                  { id: 'B', sym: 'F', name: 'Backward pull from speeding up', color: 'coral', no: 'Which object would pull the box backward? None. If the bed were slippery, the truck would simply drive out from under the box.' },
                ],
                hint: 'Imagine a perfectly slippery bed: the box would be left behind, sliding backward **compared with the truck**. Friction acts against that.',
              },
              explain: r`Friction points **forward**. It is the only sideways force on the box, and it's what speeds the box up.

Friction doesn't always slow things down. It acts against slipping between the two surfaces, and here that means pulling the box along with the truck.`,
            },
            {
              type: 'interactive',
              title: 'Over the edge',
              body: r`A 3 kg block lies on a very smooth table (no friction). A string runs from it over a pulley to a hanging 2 kg block. Draw all the forces on the **3 kg block**.`,
              widget: {
                kind: 'fbd', name: '3 kg block', ...F.table, accel: 0,
                forces: [
                  { id: 'H', sym: 'G', name: 'Weight of the hanging block', color: 'coral', no: 'That’s the Earth pulling on the **hanging** block. The 3 kg block only feels the string that is tied to it.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the table', color: 'teal', dir: 90, len: 4, turn: 'The table pushes straight out of its surface.' },
                  { id: 'T', sym: 'T', name: 'Tension in the string', color: 'blue', dir: 0, len: 3, turn: 'A string pulls along its own length, away from the block. Look at the piece of string that is tied to this block.' },
                  { id: 'W', sym: 'W', name: 'Weight of the 3 kg block', color: 'violet', dir: 270, len: 4, turn: 'Gravity pulls straight down.' },
                ],
                hint: 'What touches the 3 kg block? The table and the string. The hanging block doesn’t touch it.',
              },
              explain: r`$W$ and $N$ balance, and the tension $T$ pulls the block to the right. The hanging block acts on it only through the string.`,
            },
            {
              type: 'numeric',
              title: 'One diagram each',
              widget: { kind: 'figure', h: 270, label: 'The 3 kg block with tension to the right, and the 2 kg block with tension up and weight 19.6 N down', draw: F.tablePair },
              body: r`Each block gets its own diagram and its own equation. The string ties them together, so both have the **same** acceleration $a$ and feel the same tension $T$.`,
              prompt: 'What is the acceleration? (2 decimal places)',
              hint: r`The 3 kg block: $T = 3a$. The hanging block: $19.6 - T = 2a$. Put the first equation into the second.`,
              unit: 'm/s²',
              answer: 3.92,
              tol: 0.02,
              wrong: [
                { v: 6.53, tol: 0.02, why: 'That uses the whole 19.6 N as the tension. The hanging block is accelerating downward, so the string pulls on it with less than its weight.' },
                { v: 9.8, tol: 0.02, why: 'That’s free fall. The hanging block also has to drag the 3 kg block along.' },
              ],
              explain: r`The 3 kg block: $T = 3a$. The 2 kg block: $19.6 - T = 2a$. Together, $19.6 = 5a$, so $a = 3.92$ m/s² and $T = 3 \times 3.92 \approx 11.8$ N. That is less than 19.6 N, as it should be: the hanging block is speeding up downward.`,
            },
            {
              type: 'interactive',
              kicker: 'Challenge',
              title: 'The ladder',
              body: r`A ladder leans against a **smooth** wall (no friction) and stands on **rough** ground. It stays still. Draw all the forces on the ladder. Each arrow starts where its force acts.`,
              widget: {
                kind: 'fbd', name: 'ladder', ...F.ladder, h: 355, balance: true, unit: 34,
                forces: [
                  { id: 'H', sym: 'H', name: 'Normal force from the wall', color: 'coral', at: F.LADDER.top, dir: 0, len: 1.5, turn: 'The wall can only push the ladder away from itself, at 90° to its surface.' },
                  { id: 'W', sym: 'W', name: 'Weight (gravity)', color: 'violet', dir: 270, len: 4, turn: 'Gravity pulls straight down.' },
                  { id: 'U', sym: 'F', name: 'Friction from the wall', color: 'pink', at: F.LADDER.top, len: 1.5, no: 'The wall is smooth, so it can’t rub along the ladder. It can only push at 90° to its surface.' },
                  { id: 'N', sym: 'N', name: 'Normal force from the ground', color: 'teal', at: F.LADDER.foot, dir: 90, len: 4, turn: 'The ground pushes straight out of its surface.' },
                  { id: 'f', sym: 'f', name: 'Friction from the ground', color: 'amber', at: F.LADDER.foot, dir: 180, len: 1.5, turn: 'On slippery ground, which way would the foot of the ladder slide? Friction points against that.' },
                ],
                hint: 'Take away one support at a time. Without the wall, the top would fall to the left. Without friction, the foot would slide to the right. Each support pushes against that movement.',
              },
              explain: r`Up and down: $N$ balances $W$. Left and right: the wall pushes the top away with $H$, and friction at the foot pushes back towards the wall, so $f = H$.

That's why a ladder on a slippery floor is dangerous. Without friction nothing balances the wall's push, and the foot slides out.`,
            },
          ],
          recap: [
            'A support pushes against the way the object would move if the support weren’t there.',
            'Steady speed means that the arrows balance. When the object accelerates, the net force points along the acceleration.',
            'Give each object its own diagram. The two forces of a third-law pair always sit in different diagrams.',
            'Friction acts against slipping, so it can also push an object forward.',
          ],
        },
      ],
    },
  ],
};
