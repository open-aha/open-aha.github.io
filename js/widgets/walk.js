// A worked example, one step at a time: a drawing plus the lines of working, revealed with Next.
// spec: { steps: [markdown lines], draw: ({ s, arrow, k, n, w, h }) => elements, w, h, maxWidth, label }
// k is the step on show (0-based). draw() runs again for every step, so the drawing can light up
// whatever that line talks about and keep the results found so far. One line shows at a time; all of
// them share one grid cell, so the caption keeps its tallest height and the Next button never moves.
import { h } from '../lib/dom.js';
import { md } from '../lib/md.js';
import { s, svgRoot, arrow, keepInside } from '../lib/svg.js';
import { button } from './controls.js';
import { icons } from '../lib/icons.js';

export function walk(box, spec, api) {
  const n = spec.steps.length, w = spec.w || 600, ht = spec.h || 300;
  let k = spec.start || 0, seen = k;
  let svg = null;
  if (spec.draw) {
    svg = svgRoot(w, ht);
    svg.setAttribute('aria-label', spec.label || 'Worked example');
    if (spec.maxWidth) {
      svg.style.maxWidth = spec.maxWidth + 'px';
      svg.style.margin = '0 auto';
    }
    box.append(svg);
  }
  const lines = spec.steps.map((t) => h('div.wk-line', { html: md(t) }));
  const list = h('div.wk-lines', { 'aria-live': 'polite' }, ...lines);
  const count = h('span.wk-count');
  // an icon-only Back, so it isn't confused with the lesson's own Back button and the row fits a phone
  const back = button('', () => go(k - 1), { icon: icons.left });
  back.classList.add('wk-back');
  back.setAttribute('aria-label', 'Previous step');
  const next = button('Next step', () => (k < n - 1 ? go(k + 1) : go(0)), { icon: icons.right, primary: true });
  box.append(list, h('div.w-controls.center.wk-controls', back, count, next));

  function go(to) {
    k = Math.max(0, Math.min(n - 1, to));
    seen = Math.max(seen, k);
    lines.forEach((li, i) => {
      li.classList.toggle('now', i === k);
      li.setAttribute('aria-hidden', i === k ? 'false' : 'true');
    });
    back.disabled = k === 0;
    const last = k === n - 1;
    next.classList.toggle('primary', !last);
    next.innerHTML = (last ? icons.reset : icons.right) + `<span>${last ? 'Start again' : 'Next step'}</span>`;
    count.textContent = `Step ${k + 1} of ${n}`;
    if (svg) {
      svg.replaceChildren(...[spec.draw({ s, arrow, k, n, w, h: ht, svg })].flat(Infinity).filter(Boolean));
      keepInside(svg);
    }
    if (seen === n - 1) api.onChange?.();
  }
  go(k);

  return {
    ready: () => seen === n - 1,
    check: () => ({ ok: true }),
    reveal: () => go(n - 1),
  };
}
