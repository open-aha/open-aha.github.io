import { fix, s } from '../lib/svg.js';
import { label, box, poly, seg } from '../lib/draw.js';

const r = String.raw;

// fraction bar: a/b shaded
const bar = (plot, s, y, a, b, cls) => {
  const els = [];
  for (let i = 0; i < b; i++) {
    const x0 = (i / b) * 10, x1 = ((i + 1) / b) * 10;
    els.push(s('rect', { x: plot.X(x0) + 1, y: plot.Y(y + 1), width: plot.X(x1) - plot.X(x0) - 2, height: plot.Y(0) - plot.Y(1), rx: 4, class: i < a ? cls : 'fl-card', stroke: 'var(--line-2)', 'stroke-width': 1.5 }));
  }
  return els;
};
// isometric cube made of n × n × n small cubes, centred on (ox, oy), edge of a small cube u; lit: face to colour amber
const isoCube = (ox, oy, n, u, lit) => {
  const c = Math.cos(Math.PI / 6);
  const P = (x, y, z) => [ox + (x - y) * u * c, oy + (x + y) * u * 0.5 - z * u];
  const faces = [
    ['top', [P(0, 0, n), P(n, 0, n), P(n, n, n), P(0, n, n)], 'blue'],
    ['right', [P(n, 0, 0), P(n, n, 0), P(n, n, n), P(n, 0, n)], 'teal'],
    ['left', [P(0, n, 0), P(n, n, 0), P(n, n, n), P(0, n, n)], 'violet'],
  ];
  const els = faces.map(([k, pts, col]) => poly(pts, { fill: lit === k || lit === 'all' ? 'amber' : col, stroke: 'ink', width: 2.5 }));
  for (let i = 1; i < n; i++) {
    els.push(seg(P(i, 0, n), P(i, n, n), { width: 1.5 }), seg(P(0, i, n), P(n, i, n), { width: 1.5 }));
    els.push(seg(P(n, i, 0), P(n, i, n), { width: 1.5 }), seg(P(n, 0, i), P(n, n, i), { width: 1.5 }));
    els.push(seg(P(i, n, 0), P(i, n, n), { width: 1.5 }), seg(P(0, n, i), P(n, n, i), { width: 1.5 }));
  }
  return els;
};
// a pie cut into equal slices; shade: slice index -> palette colour
const pie = (cx, cy, r, n, shade) => [...Array(n)].map((_, i) => {
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const P = (a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  return s('path', { d: `M${cx} ${cy} L${P(a0)} A${r} ${r} 0 0 1 ${P(a1)} Z`, fill: `var(--${shade[i] || 'surface-2'})`, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
});

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const simplest = (a, b) => {
  const g = gcd(a, b) || 1;
  return `${a / g} : ${b / g}`;
};

export default {
  id: 'ratios',
  subject: 'math',
  title: 'Ratios & Percentages',
  level: 'Foundational',
  cover: 'ratios',
  tagline: 'Fractions, rates, proportion, scale, interest, and the percentage traps everyone falls for.',
  description: r`The everyday maths of recipes, prices, maps, savings and news headlines. Build intuition for fractions and ratios, recognise proportional and inversely proportional relationships, work with scale drawings, master percentage changes and compound interest, and learn to spot the misleading percentages hiding in adverts and news stories.`,
  chapters: [
    {
      title: 'Fractions and Ratios',
      summary: 'Parts of a whole, and comparisons.',
      lessons: [
        {
          id: 'fractions',
          title: 'Fractions',
          summary: 'Parts of a whole',
          icon: 'layers',
          steps: [
            {
              type: 'explain',
              title: 'What a fraction means',
              body: r`A fraction like $\tfrac38$ describes part of a whole.

- The **bottom** number (the *denominator*) says how many **equal pieces** the whole is cut into: here, 8.
- The **top** number (the *numerator*) says how many of those pieces you **have**: here, 3.

So $\tfrac38$ of a pizza is 3 slices of a pizza cut into 8 equal slices.

A bigger bottom number means the whole is cut into more pieces, so each piece is **smaller**: $\tfrac18$ of a pizza is less than $\tfrac14$ of it.`,
            },
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Equivalent fractions',
              body: r`Cut each piece of a fraction bar into $k$ smaller pieces. The shaded **amount** doesn't change, but the fraction's name does: $\tfrac23 = \tfrac46 = \tfrac69 = \cdots$`,
              widget: {
                kind: 'graph', xmin: -0.2, xmax: 10.2, ymin: -0.3, ymax: 3.3, grid: false, axes: false, height: 200,
                params: { k: { min: 1, max: 5, step: 1, value: 2, label: 'cut each piece into', color: 'blue', format: (v) => `${v}` } },
                extra: ({ plot, p, s }) => [...bar(plot, s, 2, 2, 3, 'fl-blue'), ...bar(plot, s, 0.3, 2 * p.k, 3 * p.k, 'fl-teal')],
                readout: (p) => r`$\dfrac{2}{3} = \dfrac{2 \times ${p.k}}{3 \times ${p.k}} = \dfrac{${2 * p.k}}{${3 * p.k}}$`,
              },
              after: r`Multiplying (or dividing) the top and bottom by the same number gives an **equivalent fraction**. Simplifying means dividing both by a common factor: $\tfrac{12}{18} = \tfrac{2}{3}$.`,
            },
            {
              type: 'explain',
              title: 'Comparing fractions',
              body: r`**Same bottom number?** Then the pieces are the same size, so just compare the tops: $\tfrac58$ is bigger than $\tfrac38$.

**Different bottom numbers?** Rename both fractions so their bottoms match, using equivalent fractions. Pick a number that both bottoms go into. Multiplying the two bottoms together always works.

Example: which is bigger, $\tfrac23$ or $\tfrac34$? Both 3 and 4 go into 12, so use twelfths:
- $\tfrac23 = \tfrac{8}{12}$ (top and bottom times 4)
- $\tfrac34 = \tfrac{9}{12}$ (top and bottom times 3)

Now the pieces match: 9 twelfths beats 8 twelfths, so $\tfrac34$ is bigger.`,
            },
            {
              type: 'mcq',
              title: 'Which is bigger?',
              prompt: r`Which is bigger: $\tfrac{3}{8}$ or $\tfrac{2}{5}$?`,
              cols: 2,
              choices: [
                { t: r`$\tfrac25$`, ok: true },
                { t: r`$\tfrac38$`, why: r`It has bigger numbers, but compare properly: $\tfrac38 = 0.375$ and $\tfrac25 = 0.4$.` },
                { t: 'They’re equal', why: r`$\tfrac38 = \tfrac{15}{40}$ and $\tfrac25 = \tfrac{16}{40}$: not quite equal.` },
              ],
              explain: r`Rewrite both with the same denominator: $\tfrac38 = \tfrac{15}{40}$ and $\tfrac25 = \tfrac{16}{40}$. So $\tfrac25$ is slightly bigger.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Fractions are numbers',
              prompt: r`Every fraction is a point on the number line. The line from 0 to 1 is split into eighths. Drag the point to $\tfrac58$.`,
              widget: {
                kind: 'graph', xmin: -0.08, xmax: 1.08, ymin: -0.5, ymax: 0.6, grid: false, axes: false, height: 150,
                params: { v: { min: 0, max: 1, step: 0.125, value: 0.25, slider: false } },
                points: [{ x: (p) => p.v, y: () => 0, drag: { x: 'v' }, color: 'coral' }],
                extra: ({ plot, s }) => {
                  const els = [s('line', { x1: plot.X(0), x2: plot.X(1), y1: plot.Y(0), y2: plot.Y(0), stroke: 'var(--ink)', 'stroke-width': 3 })];
                  for (let i = 0; i <= 8; i++) {
                    els.push(s('line', { x1: plot.X(i / 8), x2: plot.X(i / 8), y1: plot.Y(i % 4 ? 0.12 : 0.22), y2: plot.Y(i % 4 ? -0.12 : -0.22), stroke: 'var(--ink)', 'stroke-width': 2 }));
                  }
                  els.push(s('text', { x: plot.X(0), y: plot.Y(-0.42), class: 'lbl', 'text-anchor': 'middle', text: '0' }));
                  els.push(s('text', { x: plot.X(0.5), y: plot.Y(-0.42), class: 'lbl', 'text-anchor': 'middle', text: '½' }));
                  els.push(s('text', { x: plot.X(1), y: plot.Y(-0.42), class: 'lbl', 'text-anchor': 'middle', text: '1' }));
                  return els;
                },
                readout: (p) => r`the point is at $\tfrac{${Math.round(p.v * 8)}}{8} = ${p.v.toFixed(3)}$`,
                goal: (p) => Math.abs(p.v - 0.625) < 1e-9,
                hint: r`$\tfrac58$ is five steps of $\tfrac18$: one step past halfway.`,
                solution: { v: 0.625 },
              },
              explain: r`$\tfrac58 = 0.625$: one eighth past $\tfrac12 = \tfrac48$. Seeing fractions as positions makes comparisons obvious: whichever is further right is bigger.`,
            },
            {
              type: 'explain',
              title: 'Adding and subtracting',
              body: r`You can only add pieces **of the same size**.

**Same bottom number:** add the tops and keep the bottom. One fifth plus two fifths is three fifths: $\tfrac15 + \tfrac25 = \tfrac35$.

**Different bottom numbers:** first rename both into same-size pieces, exactly as when comparing. For $\tfrac14 + \tfrac16$, both 4 and 6 go into 12:
$$\tfrac14 + \tfrac16 = \tfrac{3}{12} + \tfrac{2}{12} = \tfrac{5}{12}$$

Never add the bottoms. Putting pieces together doesn't change how big each piece is, so the bottom number stays the same.

Subtracting works the same way: $\tfrac34 - \tfrac14 = \tfrac24 = \tfrac12$.`,
            },
            {
              type: 'numeric',
              title: 'Add fractions',
              prompt: r`What is $\tfrac12 + \tfrac13$? (Type a fraction like 3/4.)`,
              answer: 5 / 6,
              tol: 0.002,
              wrong: [{ v: 2 / 5, tol: 0.002, why: r`You can't add tops and bottoms separately. Use a common denominator: $\tfrac36 + \tfrac26$.` }],
              explain: r`Use sixths: $\tfrac12 = \tfrac36$ and $\tfrac13 = \tfrac26$, so the sum is $\tfrac56$. (Adding tops and bottoms, $\tfrac25$, would give less than $\tfrac12$ alone, which can't be right.)`,
            },
            {
              type: 'explain',
              kicker: 'Discover',
              title: 'A part of a part',
              body: r`What is $\tfrac23$ **of** $\tfrac34$? "Of" means multiply, so this is $\tfrac23 \times \tfrac34$. Cut up a rectangle and see.`,
              widget: {
                kind: 'walk', h: 250, label: 'Two thirds of three quarters of a rectangle',
                draw: ({ k }) => {
                  const x0 = 180, y0 = 20, w = 60, hh = 62, els = [];
                  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
                    const inA = i < 3, inB = inA && j < 2;
                    const c = k >= 1 && inB ? 'violet' : inA ? 'blue' : null;
                    els.push(box(x0 + i * w, y0 + j * hh, w, hh, c || 'surface', { soft: !!c, rx: 0 }));
                  }
                  for (let i = 0; i <= 4; i++) els.push(seg([x0 + i * w, y0], [x0 + i * w, y0 + 3 * hh], { width: 2 }));
                  for (let j = 0; j <= 3; j++) if (k >= 1 || j === 0 || j === 3) els.push(seg([x0, y0 + j * hh], [x0 + 4 * w, y0 + j * hh], { width: 2 }));
                  if (k >= 2) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) els.push(label(x0 + (i + 0.5) * w, y0 + (j + 0.5) * hh + 6, i < 3 && j < 2 ? String(j * 3 + i + 1) : '', { size: 17, weight: 700, halo: false }));
                  els.push(label(x0 + 1.5 * w, y0 + 3 * hh + 28, '¾ of the rectangle', { size: 15, color: 'blue' }));
                  if (k >= 1) els.push(label(x0 - 14, y0 + hh + 5, '⅔ of that', { size: 15, color: 'violet', anchor: 'end' }));
                  return els;
                },
                steps: [
                  r`Start with $\tfrac34$: cut a rectangle into **4** columns and shade **3** of them.`,
                  r`Now take $\tfrac23$ of the shaded part: cut across into **3** rows and keep **2** of them.`,
                  r`How big is one little piece? There are 4 columns and 3 rows, so the whole is cut into $3 \times 4 = 12$ equal pieces. We kept 2 rows of 3 pieces: $2 \times 3 = 6$.`,
                  r`So $\tfrac23 \times \tfrac34 = \dfrac{2 \times 3}{3 \times 4} = \tfrac{6}{12} = \tfrac12$. The bottoms multiply because the cuts cross; the tops multiply because the kept pieces form a small rectangle. **Tops times tops, bottoms times bottoms.**`,
                ],
              },
            },
            {
              type: 'explain',
              kicker: 'Discover',
              title: 'How many fit?',
              body: r`Dividing asks "how many of these fit into that?". Your scoop holds $\tfrac34$ of a cup. How many scoops fill **6** cups? That's $6 \div \tfrac34$.`,
              widget: {
                kind: 'walk', h: 210, label: 'Six cups cut into quarters and grouped into scoops of three quarters',
                draw: ({ k }) => {
                  const els = [], w = 84, q = 32;
                  for (let c = 0; c < 6; c++) {
                    const x = 24 + c * (w + 10);
                    for (let j = 0; j < 4; j++) {
                      const n = c * 4 + j, sc = Math.floor(n / 3);
                      els.push(box(x, 20 + (3 - j) * q, w, q, k >= 2 ? ['blue', 'coral', 'teal', 'amber'][sc % 4] : 'blue', { soft: true, rx: 0 }));
                      if (k >= 2) els.push(label(x + w / 2, 20 + (3 - j) * q + 22, String(sc + 1), { size: 16, weight: 700, halo: false }));
                      if (k >= 1 && j) els.push(seg([x, 20 + j * q], [x + w, 20 + j * q], { width: 1.5, color: 'ink-3' }));
                    }
                    els.push(seg([x, 20], [x, 20 + 4 * q], { width: 2.5 }), seg([x + w, 20], [x + w, 20 + 4 * q], { width: 2.5 }), seg([x, 20 + 4 * q], [x + w, 20 + 4 * q], { width: 2.5 }));
                  }
                  els.push(label(300, 186, k === 0 ? '6 cups' : k === 1 ? '6 × 4 = 24 quarters' : '24 ÷ 3 = 8 scoops', { size: 17, weight: 700 }));
                  return els;
                },
                steps: [
                  r`Six cups of rice, and a scoop that takes three quarters of a cup.`,
                  r`Cut every cup into quarters. Each cup gives 4 of them, so there are $6 \times \blue{4} = 24$ quarters.`,
                  r`Each scoop uses up 3 quarters. The numbers show which scoop each quarter goes into: $24 \div \coral{3} = 8$ scoops.`,
                  r`Look at what you did to the 6: **times 4, divided by 3**. That's the same as multiplying by $\tfrac43$: $$6 \div \tfrac34 = 6 \times \tfrac43 = 8$$`,
                ],
              },
              after: r`So dividing by a fraction means multiplying by the fraction **flipped over** (its *reciprocal*). The bottom number says how many pieces each cup gives; the top says how many each scoop uses.

One more thing for the next question. A **mixed number** like $2\tfrac13$ means $2 + \tfrac13$. Before multiplying or dividing, turn it into one fraction: 2 wholes are $\tfrac63$, so $2\tfrac13 = \tfrac63 + \tfrac13 = \tfrac73$.`,
            },
            {
              type: 'numeric',
              title: 'Scoops of rice',
              prompt: r`You have $4\tfrac12$ cups of rice and a scoop that holds $\tfrac34$ of a cup. How many full scoops is that?`,
              unit: 'scoops',
              answer: 6,
              wrong: [{ v: 3.375, tol: 0.01, why: r`That's $4.5 \times \frac34$. Dividing by $\frac34$ means multiplying by $\frac43$.` }],
              explain: r`$4\tfrac12 \div \tfrac34 = \tfrac92 \times \tfrac43 = \tfrac{36}{6} = 6$ scoops.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Pizza share',
              widget: {
                kind: 'figure', h: 250, label: 'A pizza with one quarter eaten',
                draw: () => [
                  ...pie(300, 125, 105, 4, ['coral-soft', 'amber-soft', 'amber-soft', 'amber-soft']),
                  label(352, 82, 'you', { size: 15, color: 'coral' }), label(352, 102, '¼', { size: 18, color: 'coral' }),
                  label(160, 70, 'what’s left: ¾', { size: 15, anchor: 'end' }),
                  label(160, 92, 'your friend eats', { size: 14, anchor: 'end', weight: 600, color: 'ink-2' }),
                  label(160, 112, '⅔ of this part', { size: 14, anchor: 'end', weight: 600, color: 'ink-2' }),
                ],
              },
              prompt: r`You eat $\tfrac14$ of a pizza, and your friend eats $\tfrac23$ of what's left. What fraction of the whole pizza remains?`,
              hint: r`"$\tfrac23$ of what's left" means $\tfrac23 \times \tfrac34$. Work out how much your friend eats, then subtract.`,
              answer: 0.25,
              tol: 0.002,
              wrong: [{ v: 1 / 12, tol: 0.002, why: r`Your friend ate $\tfrac23$ of the remaining $\tfrac34$, which is $\tfrac12$ of the pizza. So $\tfrac34 - \tfrac12$ is left.` }],
              explain: r`After you: $\tfrac34$ left. Your friend eats $\tfrac23 \times \tfrac34 = \tfrac12$ of the pizza. Remaining: $\tfrac34 - \tfrac12 = \tfrac14$. ("Of" means multiply.)`,
            },
          ],
          recap: [
            'Equivalent fractions: multiply or divide the top and bottom by the same number.',
            'Fractions are points on the number line; to add them, use a common denominator.',
            '“A fraction of” means multiply; dividing by a fraction means multiplying by its reciprocal.',
          ],
        },
        {
          id: 'ratios',
          title: 'Ratios & Rates',
          summary: 'Scaling recipes and best buys',
          icon: 'target',
          steps: [
            {
              type: 'explain',
              title: 'Ratios and unit rates',
              body: r`A **ratio** compares quantities: a 2 : 3 mix of juice to water means 2 parts juice for every 3 parts water. That's $\tfrac25$ juice overall: a ratio compares part to part, while a fraction compares part to whole.

A **unit rate** tells you how much per one unit: price per gram, km per hour, people per square km. Unit rates make comparisons easy.`,
            },
            {
              type: 'numeric',
              title: 'Pancakes',
              prompt: 'A recipe for 4 people uses 300 g of flour. How much flour do you need for 10 people?',
              unit: 'g',
              answer: 750,
              wrong: [{ v: 306, why: r`Scale proportionally: 10 people is $\tfrac{10}{4} = 2.5$ times the recipe.` }, { v: 1200, why: 'That’s for 16 people. Each person needs 300 ÷ 4 = 75 g.' }],
              explain: r`Per person: $300 / 4 = 75$ g. For 10: $75 \times 10 = 750$ g. Or scale by $\tfrac{10}{4} = 2.5$.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Mix the squash',
              prompt: r`The label says: mix squash and water in the ratio **2 : 3**. You've poured 8 cups of squash. Add the right amount of water.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 21, ymin: 0, ymax: 3, grid: false, axes: false, height: 160,
                params: { w: { min: 0, max: 20, step: 1, value: 4, label: 'cups of water', color: 'blue' } },
                extra: ({ plot, p, s }) => {
                  const els = [];
                  for (let i = 0; i < 8; i++) els.push(s('rect', { x: plot.X(0.5 + i) + 1, y: plot.Y(2.6), width: plot.X(1) - plot.X(0) - 3, height: plot.Y(1.7) - plot.Y(2.6), rx: 4, class: 'fl-amber' }));
                  for (let i = 0; i < p.w; i++) els.push(s('rect', { x: plot.X(0.5 + i) + 1, y: plot.Y(1.2), width: plot.X(1) - plot.X(0) - 3, height: plot.Y(0.3) - plot.Y(1.2), rx: 4, class: 'fl-blue' }));
                  return els;
                },
                readout: (p) => r`squash : water $= 8 : ${p.w}${p.w ? ` = ${simplest(8, p.w)}` : ''}$; $\;$ squash is $${p.w ? Math.round((800 / (8 + p.w))) : 100}\%$ of the drink`,
                goal: (p) => p.w === 12,
                hint: r`2 : 3 means 3 cups of water for every 2 cups of squash. 8 cups is 4 lots of 2.`,
                solution: { w: 12 },
              },
              explain: r`8 cups of squash is $4 \times 2$, so you need $4 \times 3 = 12$ cups of water: $8 : 12 = 2 : 3$. The drink is $\tfrac{8}{20} = 40\%$ squash, matching $\tfrac{2}{2 + 3} = \tfrac25$.`,
            },
            {
              type: 'mcq',
              title: 'Best buy',
              prompt: 'Which is the better deal?',
              choices: [
                { t: r`750 g of cereal for \$4.50`, ok: true },
                { t: r`500 g of cereal for \$3.20`, why: r`Per 100 g: $3.20 / 5 = 64$¢, versus $4.50 / 7.5 = 60$¢.` },
                { t: 'They’re the same value', why: 'Compare the price per 100 g: 60¢ vs 64¢.' },
              ],
              explain: r`Unit prices: $\$4.50 / 7.5 = \$0.60$ per 100 g, versus $\$3.20 / 5 = \$0.64$ per 100 g. The bigger box is cheaper per gram here, but that's not always the case, so check!`,
            },
            {
              type: 'numeric',
              title: 'A speed is a rate',
              prompt: r`A cyclist covers 36 km in 1 hour 30 minutes. What is her average speed in km/h?`,
              unit: 'km/h',
              answer: 24,
              wrong: [{ v: 27.7, tol: 0.1, why: r`1 hour 30 minutes is 1.5 hours, not 1.3.` }, { v: 36, why: 'She took longer than one hour. Divide by 1.5 hours.' }],
              explain: r`$36 \div 1.5 = 24$ km/h. Speed is just a unit rate: distance per one unit of time.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Mixing paint',
              widget: {
                kind: 'figure', h: 200, label: 'Bar model of the ratio 2 : 5',
                draw: () => [
                  ...[...Array(7)].map((_, i) => box(90 + i * 60, 70, 60, 54, i < 2 ? 'blue' : 'amber', { soft: true, stroke: 'ink', rx: 4 })),
                  label(150, 56, 'blue: 2 parts', { size: 14, color: 'blue' }), label(360, 56, 'yellow: 5 parts', { size: 14 }),
                  seg([90, 140], [90, 152], { width: 2 }), seg([510, 140], [510, 152], { width: 2 }), seg([90, 152], [510, 152], { width: 2 }),
                  label(300, 178, 'all 7 parts together: 21 litres', { size: 15 }),
                ],
              },
              prompt: 'Green paint is mixed from blue and yellow in the ratio 2 : 5. How much blue do you need to make 21 litres of green?',
              unit: 'L',
              answer: 6,
              wrong: [{ v: 8.4, why: r`The parts add to $2 + 5 = 7$. Blue is $\tfrac27$ of the total.` }, { v: 15, why: 'That’s the yellow paint.' }],
              hint: 'Count the parts: 2 parts blue and 5 parts yellow make 7 parts, and those 7 parts are 21 litres. How much is one part?',
              explain: r`$2 + 5 = 7$ parts. Each part is $21 / 7 = 3$ L, so blue is $2 \times 3 = 6$ L and yellow is $15$ L.`,
            },
          ],
          recap: [
            'Scale recipes by multiplying every amount by the same factor.',
            'A ratio a : b means a/(a + b) of the total is the first part.',
            'Compare deals and speeds with unit rates (amount per one unit).',
          ],
        },
        {
          id: 'proportional',
          title: 'Proportional Relationships',
          summary: 'Straight lines through the origin',
          icon: 'right',
          steps: [
            {
              type: 'explain',
              title: 'Double one, double the other',
              body: r`Two quantities are **proportional** when their ratio never changes: double one and the other doubles, triple one and the other triples. We write
$$y = k\,x$$
where $k$ is the **constant of proportionality**: the unit rate. Pay at £15 an hour: pay $= 15 \times$ hours. Petrol at £1.50 a litre: cost $= 1.5 \times$ litres.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Find the rate',
              prompt: r`The dots show a babysitter's pay for different numbers of hours. Adjust the line $y = kx$ until it passes through all the dots.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 9, ymin: 0, ymax: 140, grid: 1, gridY: 20, height: 280, padL: 48, axes: { xlabel: 'hours', ylabel: 'pay (£)' },
                params: { k: { min: 5, max: 25, step: 1, value: 10, label: 'rate k', color: 'violet', format: (v) => `£${v} per hour` } },
                curves: [{ f: (x, p) => p.k * x, color: 'violet', width: 3 }],
                extra: ({ plot, s }) => [2, 4, 6, 8].map((h) => s('circle', { cx: plot.X(h), cy: plot.Y(15 * h), r: 7, class: 'fl-coral' })),
                readout: (p) => r`$y = ${p.k}x$`,
                goal: (p) => p.k === 15,
                hint: 'Read off one dot: how much for 2 hours? Divide by 2.',
                solution: { k: 15 },
              },
              explain: r`£30 for 2 hours, £60 for 4, … always £15 per hour: $y = 15x$. A proportional relationship always graphs as a **straight line through the origin** (0 hours, £0), and its slope is the unit rate.`,
            },
            {
              type: 'mcq',
              title: 'Proportional or not?',
              prompt: r`A taxi charges a £3 pick-up fee plus £2 per km. Is the fare proportional to the distance?`,
              choices: [
                { t: 'No: a 0 km trip still costs £3, so the graph doesn’t pass through the origin', ok: true },
                { t: 'Yes: it goes up by £2 for each km', why: 'It increases steadily, but doubling the distance doesn’t double the fare: 1 km costs £5, 2 km costs £7.' },
                { t: 'Yes, because the graph is a straight line', why: 'Straight isn’t enough. A proportional graph must also pass through the origin.' },
              ],
              explain: r`Fare $= 3 + 2d$ is **linear** but not proportional. Check: 1 km costs £5, 2 km costs £7, not £10. The ratio fare/distance changes, so there's no single constant of proportionality.`,
            },
            {
              type: 'numeric',
              title: 'Use the constant',
              prompt: r`A printer prints 84 pages in 6 minutes, at a steady rate. How many pages does it print in 25 minutes?`,
              unit: 'pages',
              answer: 350,
              wrong: [{ v: 103, why: 'Pages are proportional to time: find the rate per minute first, 84 ÷ 6.' }],
              explain: r`$k = \frac{84}{6} = 14$ pages per minute, so $14 \times 25 = 350$ pages.`,
            },
            {
              type: 'numeric',
              title: 'Scaling a recipe',
              prompt: r`A recipe for 4 people uses 300 g of flour. How much flour do you need for 6 people?`,
              unit: 'g',
              answer: 450,
              explain: r`Flour is proportional to people: $300 \times \frac64 = 450$ g. The constant of proportionality is 75 g per person.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Exchange rates',
              prompt: r`On a holiday exchange board, £50 buys €58. At the same rate, how many pounds do you need for €203?`,
              unit: '£',
              answer: 175,
              wrong: [{ v: 235.48, tol: 0.1, why: 'That converts the wrong way. Euros per pound is 58/50, so pounds = euros ÷ 1.16.' }],
              explain: r`The rate is $\frac{58}{50} = 1.16$ euros per pound, so $203 \div 1.16 = £175$. Proportional relationships work both ways: the reverse rate is $\frac{1}{1.16}$ pounds per euro.`,
            },
          ],
          recap: [
            r`Proportional: $y = kx$, with a constant ratio $k$ (the unit rate).`,
            'The graph is a straight line through the origin.',
            'A fixed fee breaks proportionality, even if the graph is straight.',
          ],
        },
        {
          id: 'inverse',
          title: 'Inverse Proportion',
          summary: 'More workers, less time',
          icon: 'hand',
          steps: [
            {
              type: 'explain',
              title: 'When one goes up, the other goes down',
              body: r`Some quantities are linked the other way round: double one and the other **halves**. The number of painters and the days to paint a house; speed and journey time for a fixed distance; the width and length of a rectangle with fixed area. Their **product** stays constant:
$$x \times y = k \qquad\text{or}\qquad y = \frac{k}{x}$$
This is **inverse proportion**.`,
            },
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'A journey of 120 km',
              body: r`The time for a 120 km journey depends on your speed. Change the speed.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 130, ymin: 0, ymax: 8, grid: 20, gridY: 1, height: 260, axes: { xlabel: 'speed (km/h)', ylabel: 'time (h)' },
                params: { v: { min: 20, max: 120, step: 10, value: 60, label: 'speed', color: 'coral', format: (v) => `${v} km/h` } },
                curves: [{ f: (x) => 120 / x, from: () => 15, color: 'violet', width: 3 }],
                points: [{ x: (p) => p.v, y: (p) => 120 / p.v, color: 'coral' }],
                readout: (p) => r`time $= \dfrac{120}{${p.v}} = ${(120 / p.v).toFixed(2)}$ h, $\;$ speed × time $= 120$`,
              },
              after: r`Doubling the speed from 30 to 60 km/h halves the time from 4 h to 2 h. The graph is a curve (a **hyperbola**), not a straight line, and it never reaches zero: no finite speed gets you there instantly.`,
            },
            {
              type: 'numeric',
              title: 'Painting a fence',
              prompt: r`6 painters take 10 days to paint a long fence. How many days would 4 painters take, working at the same rate?`,
              unit: 'days',
              answer: 15,
              wrong: [{ v: 6.67, tol: 0.02, why: 'Fewer painters take longer, not shorter. The total work is 6 × 10 = 60 painter-days.' }, { v: 8, why: 'Inverse proportion multiplies, not subtracts: 60 painter-days ÷ 4 painters.' }],
              explain: r`The job takes $6 \times 10 = 60$ painter-days. With 4 painters: $60 \div 4 = 15$ days.`,
            },
            {
              type: 'mcq',
              title: 'Spot the type',
              prompt: r`Which pair of quantities is inversely proportional?`,
              choices: [
                { t: 'The number of people sharing a £60 bill equally, and each person’s share', ok: true },
                { t: 'The number of tickets bought and the total cost', why: 'More tickets means a proportionally bigger cost: direct proportion.' },
                { t: 'A person’s age and height', why: 'Neither direct nor inverse: height grows, then stops.' },
              ],
              explain: r`Share $= \frac{60}{\text{people}}$: people × share stays £60. Twice as many people, half the share each.`,
            },
            {
              type: 'numeric',
              title: 'A faster drive',
              prompt: r`A journey takes 3 hours at 80 km/h. How long does it take at 120 km/h, in hours?`,
              unit: 'h',
              answer: 2,
              wrong: [{ v: 4.5, why: 'Faster means less time, not more: speed and time are inversely proportional here.' }],
              explain: r`The distance is fixed: $80 \times 3 = 240$ km. At 120 km/h that takes $\frac{240}{120} = 2$ hours. Speed × time stays constant, so 1.5 times the speed means $\frac{1}{1.5}$ of the time.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Faster pumps',
              prompt: r`Three identical pumps empty a pool in 8 hours. After 2 hours, a fourth identical pump joins in. How many hours does the whole job take in total?`,
              unit: 'hours',
              answer: 6.5,
              tol: 0.01,
              wrong: [{ v: 6, why: r`The first 2 hours use 3 pumps (6 pump-hours). The remaining 18 pump-hours are shared by 4 pumps.` }, { v: 8, why: 'The extra pump speeds things up after it joins.' }],
              explain: r`The job is $3 \times 8 = 24$ pump-hours. In the first 2 hours, 3 pumps do 6 pump-hours, leaving 18. Four pumps finish that in $18 \div 4 = 4.5$ hours. Total: $2 + 4.5 = 6.5$ hours.`,
            },
          ],
          recap: [
            r`Inverse proportion: $xy = k$, or $y = k/x$.`,
            'Double one quantity and the other halves; the graph is a hyperbola.',
            'Work problems: find the total work (e.g. painter-days), then divide.',
          ],
        },
        {
          id: 'scale',
          title: 'Scale Drawings & Maps',
          summary: 'Lengths, areas and volumes',
          icon: 'grip',
          steps: [
            {
              type: 'explain',
              title: 'Scale factors',
              body: r`A map with scale **1 : 25,000** shows everything 25,000 times smaller than in real life: 1 cm on the map is 25,000 cm $= 250$ m on the ground. A model car at 1 : 18 is 18 times shorter than the real car in every direction.

The number that multiplies every length is the **scale factor**.`,
            },
            {
              type: 'numeric',
              title: 'Reading a map',
              prompt: r`On a 1 : 25,000 map, two villages are 6 cm apart. How far apart are they in reality, in km?`,
              unit: 'km',
              answer: 1.5,
              tol: 0.001,
              wrong: [{ v: 150, why: '6 × 25,000 = 150,000 cm. Convert to km: 100,000 cm make 1 km.' }, { v: 15, why: 'Check the conversion: 150,000 cm = 1,500 m = 1.5 km.' }],
              explain: r`$6 \times 25{,}000 = 150{,}000$ cm $= 1500$ m $= 1.5$ km.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Scaling areas',
              prompt: r`Enlarge the small rectangle by a scale factor. Find the scale factor that makes its **area** 9 times bigger.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 14, ymin: 0, ymax: 8, grid: 1, equal: true, axes: false, maxWidth: 520,
                params: { k: { min: 1, max: 4, step: 0.5, value: 2, label: 'scale factor', color: 'teal', format: (v) => `× ${fix(v, 1)}` } },
                extra: ({ plot, p, s }) => [
                  s('rect', { x: plot.X(0.5), y: plot.Y(1.5 + 1), width: plot.X(2) - plot.X(0.5), height: plot.Y(1.5) - plot.Y(2.5), class: 'fl-coral-soft', stroke: 'var(--coral)', 'stroke-width': 2.5 }),
                  s('rect', { x: plot.X(3), y: plot.Y(0.5 + p.k), width: plot.X(3 + 1.5 * p.k) - plot.X(3), height: plot.Y(0.5) - plot.Y(0.5 + p.k), class: 'fl-teal-soft', stroke: 'var(--teal)', 'stroke-width': 2.5 }),
                ],
                readout: (p) => r`lengths $\times ${fix(p.k, 1)}$, $\;$ area $\times ${fix(p.k, 1)}^2 = ${fix(p.k * p.k, 2)}$`,
                goal: (p) => p.k === 3,
                hint: r`Both the width and the height get multiplied by the scale factor.`,
                solution: { k: 3 },
              },
              explain: r`A scale factor of 3 multiplies the width by 3 **and** the height by 3, so the area grows $3 \times 3 = 9$ times. In general: lengths scale by $k$, areas by $k^2$, and volumes by $k^3$.`,
            },
            {
              type: 'numeric',
              title: 'Model paint',
              prompt: r`A 1 : 10 scale model of a boat needs 0.3 litres of paint to cover its hull. How much paint would the real boat's hull need?`,
              unit: 'L',
              answer: 30,
              wrong: [{ v: 3, why: r`Paint covers area, which scales by $10^2 = 100$, not 10.` }, { v: 300, why: r`That's the volume factor, $10^3$. Paint covers area: $10^2$.` }],
              explain: r`Areas scale by $10^2 = 100$: $0.3 \times 100 = 30$ litres. (If it were filled with water instead, the factor would be $10^3 = 1000$.)`,
            },
            {
              type: 'explain',
              title: 'From squares to cubes',
              body: r`Paint covers **area**. But water fills **volume**, and volume grows even faster. Click **Next step** to see why.`,
              widget: {
                kind: 'walk', h: 330, label: 'Scaling a cube',
                draw: ({ k }) => {
                  const n = k >= 3 ? 3 : 2, lit = k === 1 ? 'top' : k >= 2 ? 'all' : null;
                  return [
                    ...isoCube(150, 280 - 38, 1, 38, lit === 'top' ? 'top' : lit === 'all' ? 'all' : null), label(150, 314, 'edge 1', { size: 14 }),
                    ...isoCube(390, 280 - 38 * n, n, 38, lit), label(390, 314, `edge ${n}: scale factor ${n}`, { size: 14 }),
                    k === 1 ? label(390, 30, `top face: ${n} × ${n} = ${n * n} squares`, { size: 15 }) : null,
                    k >= 2 ? label(390, 30, `${n} × ${n} × ${n} = ${n ** 3} small cubes`, { size: 15 }) : null,
                  ];
                },
                steps: [
                  r`A small cube with edges of 1, and a copy scaled up by a factor of 2: every edge is now 2.`,
                  r`**Area.** Each face of the big cube is $2 \times 2 = 4$ small squares. Areas grow by $2^2 = 4$.`,
                  r`**Volume.** The big cube is 2 layers, each $2 \times 2$: that's $2 \times 2 \times 2 = 8$ small cubes. Volumes grow by $2^3 = 8$.`,
                  r`Scale by 3 instead: each face holds $3^2 = 9$ squares, and the cube holds $3^3 = 27$ small cubes.`,
                  r`**The rule for any scale factor $k$:** lengths grow $k$ times, areas $k^2$ times, volumes $k^3$ times. Paint follows area; water, weight and the amount of material follow volume.`,
                ],
              },
            },
            {
              type: 'numeric',
              title: 'Volumes scale by the cube',
              prompt: r`A 1 : 50 scale model of a water tank holds 1 litre. How many litres does the real tank hold?`,
              hint: r`Water fills volume, so multiply by $50^3$.`,
              unit: 'L',
              answer: 125000,
              explain: r`Volumes scale by $50^3 = 125{,}000$, so the tank holds 125,000 litres. Lengths scale by 50, areas by 2,500, volumes by 125,000.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'A giant’s weight',
              prompt: r`A statue is an exact copy of a 70 kg person, scaled up 3 times in every direction, made of material with the same density. What is its mass, in kg?`,
              unit: 'kg',
              answer: 1890,
              wrong: [{ v: 210, why: 'Mass depends on volume, which scales by 3³ = 27.' }, { v: 630, why: 'That’s the area factor (9). Mass goes with volume: 27.' }],
              explain: r`Volume (and so mass) scales by $3^3 = 27$: $70 \times 27 = 1890$ kg. Its leg bones' cross-sections only grow by $3^2 = 9$, so each square centimetre of bone carries three times the load. That's why real giants would collapse, an idea Galileo explained in 1638.`,
            },
          ],
          recap: [
            'A scale of 1 : n means real lengths are n times the drawn ones.',
            r`Scale lengths by $k$: areas scale by $k^2$, volumes by $k^3$.`,
            'This square–cube law limits how big animals and structures can grow.',
          ],
        },
      ],
    },
    {
      title: 'Percentages',
      summary: 'Per hundred, changes, interest and traps.',
      lessons: [
        {
          id: 'percent',
          title: 'Per Hundred',
          summary: 'Percent of a number',
          icon: 'sigma',
          steps: [
            {
              type: 'explain',
              title: 'Percent means per hundred',
              body: r`"Per cent" means "out of 100", so $1\%$ is just another name for $\tfrac{1}{100}$, and $35\%$ is 35 of those: $\tfrac{35}{100} = 0.35$.

**Finding a percentage of something.** What is 35% of £200? Cut £200 into 100 equal parts: each is £2. Take 35 of them: £70. Dividing by 100 and multiplying by 35 is the same as multiplying by $\tfrac{35}{100}$:
$$35\% \text{ of } 200 = \tfrac{35}{100} \times 200 = 70$$

**Finding what percentage it is.** What percentage is 9 out of 12? As a fraction it's $\tfrac{9}{12} = 0.75$. Now ask how many hundredths that is: 0.75 is 75 hundredths, so 75%. That's why you divide, then multiply by 100.`,
            },
            {
              type: 'numeric',
              title: 'A tip',
              prompt: r`What is 15% of \$60?`,
              unit: 'dollars',
              answer: 9,
              wrong: [{ v: 4, why: r`15% means $\tfrac{15}{100}$: $0.15 \times 60$.` }, { v: 900, why: 'Divide by 100: 15% is 0.15.' }],
              explain: r`$15\% = 0.15$, and $0.15 \times 60 = 9$. Mental shortcut: 10% is \$6, 5% is \$3, so 15% is \$9.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Shade the percentage',
              prompt: r`A basketball player scores 18 of her 24 free throws. Shade the hundred-square to show her success rate as a percentage.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 10, ymin: 0, ymax: 10, grid: false, axes: false, equal: true, maxWidth: 300,
                params: { p: { min: 0, max: 100, step: 1, value: 50, label: 'percent shaded', color: 'violet', format: (v) => `${v}%` } },
                extra: ({ plot, p, s }) => {
                  const els = [];
                  for (let i = 0; i < 100; i++) {
                    const x = i % 10, y = 9 - Math.floor(i / 10);
                    els.push(s('rect', { x: plot.X(x) + 1, y: plot.Y(y + 1) + 1, width: plot.X(1) - plot.X(0) - 2, height: plot.Y(0) - plot.Y(1) - 2, rx: 2, class: i < p.p ? 'fl-violet' : 'fl-card', stroke: 'var(--line-2)', 'stroke-width': 1 }));
                  }
                  return els;
                },
                readout: (p) => r`$${p.p}\%$ $= \tfrac{${p.p}}{100}$`,
                goal: (p) => p.p === 75,
                hint: r`$\tfrac{18}{24}$ simplifies to a fraction you know well.`,
                solution: { p: 75 },
              },
              explain: r`$\tfrac{18}{24} = \tfrac34 = \tfrac{75}{100} = 75\%$. Converting to "out of 100" lets you compare rates with different totals: 75% beats, say, 13 out of 20 (65%).`,
            },
            {
              type: 'numeric',
              title: 'Test score',
              prompt: 'You scored 42 out of 60 on a test. What percentage is that?',
              unit: '%',
              answer: 70,
              wrong: [{ v: 42, why: r`$\frac{42}{60} \times 100$.` }],
              explain: r`$\frac{42}{60} = 0.7 = 70\%$.`,
            },
            {
              type: 'mcq',
              title: 'Fractions, decimals, percents',
              prompt: r`Which is largest: $\tfrac58$, $0.6$ or $62\%$?`,
              cols: 3,
              choices: [
                { t: r`$\tfrac58$`, ok: true },
                { t: r`$0.6$`, why: r`$0.6 = 60\%$, less than $\tfrac58 = 62.5\%$.` },
                { t: r`$62\%$`, why: r`Close, but $\tfrac58 = 62.5\%$.` },
              ],
              explain: r`Convert everything to percentages: $\tfrac58 = 62.5\%$, $0.6 = 60\%$, and $62\%$. So $\tfrac58$ wins by a hair.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'The swap trick',
              prompt: r`Percentages have a surprising symmetry: 4% of 75 is $\tfrac{4}{100} \times 75 = \dfrac{4 \times 75}{100}$. Swap the 4 and the 75, and nothing changes! Use that to work out 4% of 75 without a calculator.`,
              answer: 3,
              wrong: [{ v: 30, why: r`Use the swap: 4% of 75 = 75% of 4 = 3.` }],
              explain: r`4% of 75 = 75% of 4 = 3. Both are $4 \times 75$, shared by 100, so $x\%$ of $y$ always equals $y\%$ of $x$. Next time you need 8% of 25, take a quarter of 8.`,
            },
          ],
          recap: [
            r`$p\%$ means $\frac{p}{100}$. To find $p\%$ of $x$, multiply.`,
            r`$a$ as a percentage of $b$ is $\frac{a}{b} \times 100\%$.`,
            'Convert to percentages to compare fractions and decimals; x% of y equals y% of x.',
          ],
        },
        {
          id: 'percent-change',
          title: 'Percent Change',
          summary: 'Up, down, and back again',
          icon: 'bolt',
          steps: [
            {
              type: 'explain',
              title: 'Multipliers',
              body: r`A £50 jacket goes **up 20%**. You could work out 20% of 50, which is £10, and add it on. But look at it as one step: you still have the whole price, 100% of it, plus another 20%. Altogether that's **120%** of the old price:
$$50 \times 1.2 = 60$$

**Down 20%** works the same way. Take 20% away from 100% and 80% is left, so $50 \times 0.8 = 40$.

So a percentage change is really a **multiplier**: up $p\%$ is $\times\left(1 + \frac{p}{100}\right)$, down $p\%$ is $\times\left(1 - \frac{p}{100}\right)$. The $1$ is the price you started with. Two changes in a row are two multiplications in a row.

Going the other way, from two prices back to a percentage: £50 to £60 is a rise of £10. Compare that with the price it **started** from, $\frac{10}{50} = 20\%$:
$$\text{percent change} = \frac{\text{new} - \text{old}}{\text{old}} \times 100\%$$`,
            },
            {
              type: 'mcq',
              title: 'Up then down',
              prompt: 'A stock rises 50%, then falls 50%. Overall, compared with where it started, it is…',
              choices: [
                { t: '25% lower', ok: true },
                { t: 'Back where it started', why: r`The 50% fall applies to the bigger, risen value. $\$100 \to \$150 \to \$75$.` },
                { t: '25% higher', why: r`$100 \times 1.5 \times 0.5 = 75$, which is lower.` },
              ],
              explain: r`$\$100 \to \$150$ (up 50%) $\to \$75$ (down 50% **of 150**). Percentage changes multiply: $1.5 \times 0.5 = 0.75$, a 25% loss.`,
            },
            {
              type: 'numeric',
              title: 'Which base?',
              prompt: r`A price goes from £80 to £100. By what percentage did it increase?`,
              unit: '%',
              answer: 25,
              wrong: [{ v: 20, why: 'That divides by the new price. Percent change uses the old value: 20 ÷ 80.' }],
              explain: r`$\frac{100 - 80}{80} = \frac{20}{80} = 25\%$. But going back from £100 to £80 is a **20%** decrease, since now the base is 100. Same £20 gap, different percentages.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Undo a discount',
              prompt: r`A £100 item is reduced by 50%. What percentage increase brings it back to exactly £100?`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 6, ymin: 0, ymax: 140, grid: false, axes: false, height: 240,
                params: { p: { min: 0, max: 150, step: 5, value: 50, label: 'increase', color: 'teal', format: (v) => `${v}%` } },
                extra: ({ plot, p, s }) => {
                  const vals = [[1, 100, 'blue', 'start'], [3, 50, 'coral', '−50%'], [5, 50 * (1 + p.p / 100), 'teal', `+${p.p}%`]];
                  const els = [], labels = [];
                  for (const [x, v, c, lab] of vals) {
                    els.push(s('rect', { x: plot.X(x - 0.6), y: plot.Y(v), width: plot.X(x + 0.6) - plot.X(x - 0.6), height: plot.Y(0) - plot.Y(v), rx: 5, class: `fl-${c}` }));
                    labels.push(s('text', { x: plot.X(x), y: plot.Y(v) - 8, class: 'lbl halo-text', 'text-anchor': 'middle', text: `£${v.toFixed(2)}` }));
                    els.push(s('text', { x: plot.X(x), y: plot.Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: lab }));
                  }
                  els.push(s('line', { x1: plot.X(0), x2: plot.X(6), y1: plot.Y(100), y2: plot.Y(100), stroke: 'var(--ink-3)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }), ...labels);
                  return els;
                },
                readout: (p) => r`$100 \times 0.5 \times ${(1 + p.p / 100).toFixed(2)} = ${(50 * (1 + p.p / 100)).toFixed(2)}$`,
                goal: (p) => Math.abs(50 * (1 + p.p / 100) - 100) < 1e-9,
                hint: r`You need $50 \times m = 100$, so $m = \frac{100}{50}$.`,
                solution: { p: 100 },
              },
              explain: r`You need a multiplier of $\frac{100}{50} = 2$: an increase of **100%**, not 50%. The 50% cut was taken from £100; the rise is calculated on the smaller £50. The same happens with any discount: undoing a 25% cut takes a rise of $\frac{100}{75} \approx 1.333$, about 33.3%.`,
            },
            {
              type: 'numeric',
              title: 'Sale price',
              prompt: r`After a 20% discount, a jacket costs \$80. What was the original price?`,
              unit: 'dollars',
              answer: 100,
              wrong: [{ v: 96, why: r`Adding 20% of \$80 uses the wrong base. The discount was 20% of the **original** price: $0.8 \times P = 80$.` }],
              explain: r`$0.8 \times P = 80$, so $P = 80 / 0.8 = \$100$. A very common mistake is to add 20% back onto \$80 (giving \$96), but the 20% was taken from the original.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Price rises',
              prompt: 'Prices rise 10% one year and 10% the next. What is the total percentage increase over the two years?',
              unit: '%',
              answer: 21,
              wrong: [{ v: 20, why: r`The second 10% applies to the already-raised price: $1.1 \times 1.1 = 1.21$.` }],
              explain: r`$1.1 \times 1.1 = 1.21$: a 21% increase. The extra 1% is 10% of the first year's 10%. That's compounding in action.`,
            },
          ],
          recap: [
            'Up p% means × (1 + p/100). Down p% means × (1 − p/100). Successive changes multiply.',
            'Percent change is always measured from the old value.',
            'To undo a discount, divide by the multiplier: −50% needs +100% to recover, and −25% needs about +33.3%.',
          ],
        },
        {
          id: 'interest',
          title: 'Interest & Compounding',
          summary: 'Money that grows on itself',
          icon: 'up',
          steps: [
            {
              type: 'explain',
              title: 'Simple versus compound',
              body: r`Put £1000 in a savings account paying 5% a year.

- **Simple interest** pays 5% of the original £1000 each year: £50 a year, so after 10 years you'd have £1500.
- **Compound interest** pays 5% of whatever is in the account, including past interest. You keep the 100% you had and gain 5%, so each year multiplies the balance by 1.05. After $n$ years that has happened $n$ times:
$$\text{balance after } n \text{ years} = 1000 \times 1.05^n$$`,
            },
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Watching it grow',
              body: r`Compare simple and compound interest on £1000. Change the interest rate.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 30, ymin: 0, ymax: 10000, grid: 5, gridY: 2000, height: 280, padL: 56, axes: { xlabel: 'years', ylabel: 'balance (£)' },
                params: { rate: { min: 1, max: 10, step: 0.5, value: 5, label: 'interest rate', color: 'violet', format: (v) => `${fix(v, 1)}%` } },
                curves: [
                  { f: (n, p) => 1000 * (1 + (p.rate / 100) * n), color: 'blue', width: 2.5, dash: true },
                  { f: (n, p) => 1000 * (1 + p.rate / 100) ** n, color: 'violet', width: 3.5 },
                ],
                readout: (p) => r`after 30 years: simple £${Math.round(1000 * (1 + (p.rate / 100) * 30)).toLocaleString('en-GB')}, $\;$ compound **£${Math.round(1000 * (1 + p.rate / 100) ** 30).toLocaleString('en-GB')}**`,
              },
              after: r`At first the two barely differ, but compounding pulls away dramatically over decades: interest earns interest. At 8% for 30 years, compounding gives nearly three times as much as simple interest.`,
            },
            {
              type: 'numeric',
              title: 'Ten years at 5%',
              prompt: r`£1000 is invested at 5% compound interest. How much is it worth after 10 years? (Nearest pound.)`,
              unit: '£',
              answer: Math.round(1000 * 1.05 ** 10),
              tol: 1,
              wrong: [{ v: 1500, why: 'That’s simple interest. Compound interest multiplies by 1.05 ten times.' }],
              explain: r`$1000 \times 1.05^{10} \approx £1629$, about £129 more than simple interest would give.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Double your money',
              prompt: r`Find the interest rate (to the nearest 0.1%) that doubles your money in exactly **10 years**, to within 1%.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 12, ymin: 0, ymax: 3, grid: 1, gridY: 0.5, height: 260, axes: { xlabel: 'years', ylabel: 'growth factor' },
                params: { rate: { min: 3, max: 12, step: 0.1, value: 5, label: 'interest rate', color: 'teal', format: (v) => `${v.toFixed(1)}%` } },
                curves: [{ f: (n, p) => (1 + p.rate / 100) ** n, color: 'teal', width: 3 }, { f: () => 2, color: 'coral', dash: true, width: 2 }],
                extra: ({ plot, s }) => [s('line', { x1: plot.X(10), x2: plot.X(10), y1: plot.Y(0), y2: plot.Y(3), stroke: 'var(--ink-3)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' })],
                readout: (p) => r`$${(1 + p.rate / 100).toFixed(3)}^{10} = ${((1 + p.rate / 100) ** 10).toFixed(3)}$`,
                goal: (p) => Math.abs((1 + p.rate / 100) ** 10 - 2) < 0.01,
                hint: 'Try a rate a little above 7%.',
                solution: { rate: 7.2 },
              },
              explain: r`About **7.2%**: $1.072^{10} \approx 2.00$. Notice $7.2 \times 10 = 72$. That's the **rule of 72**: money doubles in roughly $\frac{72}{\text{rate}}$ years.`,
            },
            {
              type: 'numeric',
              title: 'Monthly compounding',
              prompt: r`A card charges 12% a year, compounded **monthly** (1% each month). What is the effective annual rate? (Percentage, 2 decimal places.)`,
              unit: '%',
              answer: (Math.pow(1.01, 12) - 1) * 100,
              tol: 0.01,
              explain: r`$1.01^{12} - 1 \approx 12.68\%$. The more often interest compounds, the more it adds up; this "effective annual rate" (often called the AER or APY) is the true yearly cost.`,
            },
            { /*anim:ratios*/
              type: 'explain',
              kicker: 'Explore',
              title: 'Bernoulli’s question',
              body: r`In 1683 Jacob Bernoulli asked a strange question. A bank pays **100%** interest a year. Is it better to get 100% once, 50% twice, or a tiny slice every day? Watch £1000 grow over one year as the interest is paid more and more often.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 1, ymin: 800, ymax: 2900, grid: 0.25, gridY: 250, height: 300, padL: 60,
                axes: { xlabel: 'year', ylabel: 'balance (£)', yAt: 800, yticks: 500, xticks: 0.25 },
                animate: { param: 't', speed: 0.6, max: 11, autoplay: true },
                curves: [
                  { f: (x) => 1000 * Math.exp(x), color: 'muted', dash: true, width: 1.5 },
                  { f: (x, p) => { const n = [1, 2, 3, 4, 6, 12, 24, 52, 365][Math.min(8, Math.floor(p.t))]; return 1000 * (1 + 1 / n) ** Math.floor(n * x + 1e-9); }, color: 'violet', width: 3, n: 1500 },
                ],
                extra: ({ plot, p, s }) => {
                  const n = [1, 2, 3, 4, 6, 12, 24, 52, 365][Math.min(8, Math.floor(p.t))], v = 1000 * (1 + 1 / n) ** n;
                  return [
                    s('circle', { cx: plot.X(1), cy: plot.Y(v), r: 6, class: 'fl-violet' }),
                    s('text', { x: plot.X(0.97), y: plot.Y(1000 * Math.E) - 12, 'text-anchor': 'end', class: 'halo-text', style: 'font-size:max(calc(13px * var(--fs, 1)), var(--fmin, 0px));fill:var(--ink-3)', text: 'limit: £2718.28' }),
                  ];
                },
                readout: (p) => { const k = Math.min(8, Math.floor(p.t)), n = [1, 2, 3, 4, 6, 12, 24, 52, 365][k]; return `paid ${['once a year', 'twice a year', '3 times a year', 'quarterly', 'every 2 months', 'monthly', 'twice a month', 'weekly', 'daily'][k]} (${n}×, each at ${fix(100 / n, 2)}%): **£${fix(1000 * (1 + 1 / n) ** n, 2)}** after a year`; },
              },
              after: r`Paying more often helps, but less and less: once a year gives £2000, monthly £2613.04, daily £2714.57. Even paying every instant can't beat **£2718.28**, the dashed curve. That ceiling is $1000 \times e$, where $e = 2.71828\ldots$ is the number Bernoulli found hiding inside compound interest:
            $$\left(1 + \tfrac1n\right)^n \to e \quad\text{as } n \to \infty.$$`,
            },
            {
              type: 'explain',
              kicker: 'Discover',
              title: 'How long to double?',
              body: r`Here is how many years compound interest takes to double your money at different rates. In the last column, multiply the rate by the years.

| Rate | Years to double | Rate × years |
|---|---|---|
| 2% | 35.0 | 70 |
| 4% | 17.7 | 71 |
| 6% | 11.9 | 71 |
| 8% | 9.0 | 72 |
| 12% | 6.1 | 73 |

The product hardly moves! That makes sense: money that grows twice as fast needs about half as long to double.`,
              after: r`Why about 70? Bernoulli's number again. When interest is added in tiny slices, the growth after $n$ years at $p\%$ depends only on the product $n \times p$, and it reaches a doubling when $n \times p \approx 69$. Adding interest just once a year is a little slower, which pushes the number up to about 72. And 72 is handy, because 2, 3, 4, 6, 8, 9 and 12 all divide into it. So here's the **rule of 72**:
$$\text{years to double} \approx \frac{72}{\text{rate in percent}}$$`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Rule of 72',
              prompt: r`Using the rule of 72, roughly how many years does it take for prices to double if inflation runs at 6% per year?`,
              unit: 'years',
              answer: 12,
              tol: 0.1,
              wrong: [{ v: 16.7, tol: 0.1, why: 'That’s 100 ÷ 6, simple growth. Compounding doubles faster: 72 ÷ 6.' }],
              explain: r`$\frac{72}{6} = 12$ years (the exact answer is 11.9). The same rule works for debts: a credit card charging 24% a year doubles an unpaid balance in about 3 years.`,
            },
          ],
          recap: [
            'Simple interest pays on the original amount; compound interest pays on the growing balance.',
            r`Compound growth: amount $= P(1 + r)^n$.`,
            'Rule of 72: doubling time ≈ 72 ÷ rate (in %).',
          ],
        },
        {
          id: 'percent-traps',
          title: 'Percentage Traps',
          summary: 'Read the numbers carefully',
          icon: 'eye',
          steps: [
            {
              type: 'explain',
              title: 'Two ways to describe a change',
              body: r`A club grows from 20 members to 30. You can describe that in two ways:

- **Absolute change:** how much was added. It went up by **10 members**.
- **Relative change:** the change compared with where it started. $\frac{10}{20} = 50\%$, so it grew by **50%**.

Both are true, but they can feel very different. A tiny thing that doubles has a relative change of +100%, even if the absolute change is tiny.

When the quantity is *already* a percentage, like an interest rate, the absolute gap has its own name: **percentage points**. A rate going from 4% to 6% rose by **2 percentage points**, but by $\frac{2}{4} = 50\%$ in relative terms.

Most percentage traps come from mixing these up, or from forgetting what the percentage is taken **of**.`,
            },
            {
              type: 'mcq',
              title: 'Doubled risk',
              body: r`A headline reads: "New study: drinking X **doubles** your risk of a rare disease!" The risk goes from 1 in 100,000 to 2 in 100,000.`,
              prompt: 'How much has the actual risk increased?',
              choices: [
                { t: 'By 0.001 percentage points: from 0.001% to 0.002%', ok: true },
                { t: 'By 100%, so it’s now very dangerous', why: 'It’s a 100% **relative** increase, but the **absolute** risk is still tiny.' },
              ],
              explain: r`**Relative** risk doubled (+100%), but the **absolute** risk rose by just 1 in 100,000. Headlines often quote relative changes because they sound dramatic. Always ask: what is the actual risk?`,
            },
            {
              type: 'mcq',
              title: 'Points vs percent',
              prompt: 'An interest rate rises from 2% to 3%. Which description is correct?',
              choices: [
                { t: 'It rose by 1 percentage point, which is a 50% increase', ok: true },
                { t: 'It rose by 1%', why: r`It rose by 1 **percentage point**. As a percentage of the original 2%, that's a 50% increase.` },
                { t: 'It rose by 3%', why: 'Compare 3 with 2: up 1 percentage point, or 50% relative to the starting rate.' },
              ],
              explain: r`The difference between two percentages is measured in **percentage points**: $3 - 2 = 1$ point. The relative change is $\frac{1}{2} = 50\%$. Mixing these up causes endless confusion in news reports.`,
            },
            {
              type: 'mcq',
              title: 'Averaging percentages',
              prompt: r`A shop's sales rose 10% in its small online store (£10,000 of sales) and fell 10% in its big high-street store (£90,000). Did total sales rise, fall or stay the same?`,
              choices: [
                { t: 'Fell, by 8%', ok: true },
                { t: 'Stayed the same: +10% and −10% cancel', why: 'Percentages of different bases can’t simply be averaged. The 10% fall is on a much bigger amount.' },
                { t: 'Rose', why: 'Online gained £1,000 but the high street lost £9,000.' },
              ],
              explain: r`Online: $+£1{,}000$. High street: $-£9{,}000$. Total: from £100,000 to £92,000, an 8% fall. Percentages only average fairly when their bases are the same size.`,
            },
            {
              type: 'numeric',
              title: 'Price including tax',
              prompt: r`A laptop costs £720 including 20% VAT. What is its price before VAT?`,
              unit: '£',
              answer: 600,
              wrong: [{ v: 576, why: 'Subtracting 20% of £720 uses the wrong base. The VAT was 20% of the pre-tax price: 1.2 × P = 720.' }],
              explain: r`$1.2 \times P = 720$, so $P = £600$ (VAT is £120). The same "reverse percentage" trap as with discounts.`,
            },
            {
              type: 'interactive',
              title: 'Up, then down',
              body: r`A price rises by $x\%$ and then falls by $x\%$. Choose $x$ so the final price is **91%** of the original.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 10, ymin: 0, ymax: 3, grid: false, axes: false, height: 200,
                params: { x: { min: 0, max: 60, step: 1, value: 10, label: 'percentage $x$', color: 'coral', format: (v) => `${v}%` } },
                extra: ({ plot, p, s }) => { const a = 100, b = 100 * (1 + p.x / 100), c = b * (1 - p.x / 100), W = (v) => (v / 170) * 8.5; return [[a, 2.4, 'fl-blue', 'start'], [b, 1.5, 'fl-coral', `+${p.x}%`], [c, 0.6, 'fl-teal', `−${p.x}%`]].flatMap(([v, y, cls, lab]) => [s('rect', { x: plot.X(1.2), y: plot.Y(y + 0.3), width: plot.X(W(v)) - plot.X(0), height: plot.Y(0) - plot.Y(0.6), rx: 4, class: cls }), s('text', { x: plot.X(1.1), y: plot.Y(y) + 5, 'text-anchor': 'end', class: 'tick', text: lab }), s('text', { x: plot.X(1.2 + W(v)) + 6, y: plot.Y(y) + 5, class: 'tick', text: v.toFixed(1) })]); },
                readout: (p) => `final price: **${(100 * (1 + p.x / 100) * (1 - p.x / 100)).toFixed(1)}%** of the original`,
                goal: (p) => Math.abs((1 + p.x / 100) * (1 - p.x / 100) - 0.91) < 1e-9,
                hint: r`The final price is $(1 + x)(1 - x) = 1 - x^2$ of the original.`,
                solution: { x: 30 },
              },
              explain: r`$(1.3)(0.7) = 0.91$: a 30% rise followed by a 30% fall leaves you 9% down, because the fall is taken from a bigger number. In general, with $x$ written as a decimal, $(1 + x)(1 - x) = 1 - x^2$, so the loss is $x^2$. That is why "up 50%, down 50%" leaves only 75%.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Survey of 10',
              body: r`An advert claims: "80% of dentists recommend Brite toothpaste!" The small print says 10 dentists were asked, and each could recommend several brands.`,
              prompt: 'How many dentists recommended Brite?',
              answer: 8,
              wrong: [{ v: 80, why: 'Only 10 dentists were surveyed. 80% of 10 is 8.' }],
              explain: r`80% of 10 is just 8 dentists, and since they could recommend several brands, other toothpastes may have scored just as high. A tiny sample plus a vague question makes an impressive-sounding but nearly meaningless percentage.`,
            },
          ],
          recap: [
            'Relative change (a percentage) differs from absolute change (the actual amount).',
            'Differences between percentages are measured in percentage points.',
            'Percentages of different bases can’t be averaged; always check the base and sample size.',
          ],
        },
      ],
    },
  ],
};
