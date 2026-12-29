import { fix } from '../lib/svg.js';
const r = String.raw;
const sinc2 = (u) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);
const f2 = (v) => (Math.round(v * 100) / 100).toString();

const ARCSEC = 206265;
const diffLimit = (D) => ((1.22 * 550e-9) / D) * ARCSEC; // arcseconds, D in metres
const MOON_DEG = (3474 / 384400) * 57.2958;

export default {
  id: 'telescopes',
  subject: 'physics',
  title: 'Telescopes & Microscopes',
  level: 'Intermediate',
  cover: 'telescopes',
  tagline: 'Magnification, light gathering and the ultimate limit of sharpness.',
  description: r`How do telescopes reveal galaxies and microscopes reveal cells? Learn why angles matter more than sizes, why bigger mirrors see fainter and sharper, why no lens can see infinitely small details, how astronomers linked dishes across the globe to photograph a black hole, why the atmosphere blurs and how adaptive optics fixes it, and what a camera's f-number really means.`,
  prereq: 'Light & Optics',
  chapters: [
    {
      title: 'Seeing More',
      summary: 'Angles, magnification and light.',
      lessons: [
        {
          id: 'angular',
          title: 'Angular Size',
          summary: 'How big things look',
          icon: 'eye',
          steps: [
            {
              type: 'explain',
              title: 'Size divided by distance',
              body: r`How big something **looks** depends on the angle it covers in your field of view, its **angular size**. For small angles, in radians:
$$\theta \approx \frac{\text{size}}{\text{distance}}$$
A coin held at arm's length can cover the Moon, even though the Moon is 3,474 km across. What matters is size divided by distance.`,
            },
            {
              type: 'numeric',
              title: 'The Moon',
              prompt: r`The Moon is 3,474 km across and 384,400 km away. What is its angular size, in degrees? (2 decimal places; 1 radian ≈ 57.3°.)`,
              unit: '°',
              answer: (3474 / 384400) * 57.2958,
              tol: 0.01,
              wrong: [{ v: 0.009, tol: 0.001, why: 'That’s in radians. Multiply by 57.3 to get degrees.' }, { v: 110.6, tol: 1, why: r`Divide size by distance (not distance by size), then convert to degrees.` }],
              explain: r`$\theta \approx \dfrac{3474}{384{,}400} \approx 0.0090$ rad $\approx 0.52°$: about the width of your little fingernail at arm's length. By a lovely coincidence, the Sun is about 400 times bigger and 400 times farther away, so it looks almost exactly the same size. That's why total solar eclipses are possible.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Cover the Moon',
              prompt: r`A coin 2 cm across is held in front of your eye. Find the distance at which it **exactly** covers the Moon (0.52°).`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 4, ymin: 0, ymax: 3, grid: 0.5, gridY: 0.5, height: 260, axes: { xlabel: 'coin distance (m)', ylabel: 'angular size (°)' },
                params: { L: { min: 0.3, max: 4, step: 0.01, value: 0.6, slider: false } },
                curves: [{ f: (x) => (x > 0.2 ? (0.02 / x) * 57.2958 : NaN), color: 'violet', width: 3 }, { f: () => MOON_DEG, color: 'amber', dash: true, width: 2 }],
                points: [{ x: (p) => p.L, y: (p) => Math.min(3, (0.02 / p.L) * 57.2958), drag: { x: 'L' }, color: 'coral' }],
                readout: (p) => r`coin at $${p.L.toFixed(2)}$ m: $${((0.02 / p.L) * 57.2958).toFixed(2)}°$ (Moon: $${MOON_DEG.toFixed(2)}°$)`,
                goal: (p) => Math.abs((0.02 / p.L) * 57.2958 - MOON_DEG) < 0.005,
                hint: r`You need $\frac{0.02}{L} = \frac{3474}{384{,}400}$.`,
                solution: { L: 2.21 },
              },
              explain: r`$L = 0.02 \times \frac{384{,}400}{3474} \approx 2.2$ m. A 2 cm coin at 2.2 m and the 3,474 km Moon at 384,400 km share the same size-to-distance ratio, about 1 : 110.`,
            },
            {
              type: 'mcq',
              title: 'What magnifiers do',
              prompt: r`A magnifying glass makes a stamp look bigger. What does it actually change?`,
              choices: [
                { t: 'It lets you hold the stamp closer than your eye could normally focus, so it covers a larger angle', ok: true },
                { t: 'It makes the stamp physically bigger', why: 'The stamp doesn’t change. Only the angle its image covers in your eye changes.' },
                { t: 'It makes the stamp brighter', why: 'Brightness isn’t the point. It increases the angular size of what you see.' },
              ],
              explain: r`Your eye can't focus on things closer than about 25 cm. A magnifier lets you bring the object much closer while still seeing it sharply, so it fills a bigger angle. **Magnification** means the ratio of angular sizes: with the glass versus without.`,
            },
            {
              type: 'numeric',
              title: 'The space station overhead',
              prompt: r`The International Space Station is about 109 m across and passes about 420 km overhead. What is its angular size, in arcseconds? (1 radian = 206,265″; nearest arcsecond.)`,
              unit: '″',
              answer: (109 / 420000) * 206265,
              tol: 1,
              wrong: [{ v: 109 / 420000, tol: 0.0001, why: 'That’s the angle in radians. Multiply by 206,265 to get arcseconds.' }],
              explain: r`$\frac{109}{420{,}000} \approx 2.6 \times 10^{-4}$ rad $\approx 54''$: about the size of Jupiter at its closest. To the eye it's just a bright moving dot, but backyard telescopes can photograph its solar panels.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Jupiter’s disc',
              prompt: r`Jupiter is about 140,000 km across and, at its closest, about 630 million km away. What is its angular size in arcseconds? (1 radian = 206,265″; nearest arcsecond.)`,
              unit: '″',
              answer: 140000 / 6.3e8 * 206265,
              tol: 1,
              wrong: [{ v: 2.2e-4, relTol: 0.05, why: r`That’s in radians. Multiply by 206,265 to get arcseconds.` }],
              explain: r`$\frac{1.4 \times 10^5}{6.3 \times 10^8} \times 206{,}265 \approx 46''$: about a fortieth of the Moon’s width. A telescope magnifying 40 times makes Jupiter look as big as the full Moon does to the naked eye.`,
            },
          ],
          recap: [
            r`Angular size $\theta \approx \text{size}/\text{distance}$ (radians).`,
            'The Moon and the Sun both appear about 0.5° across.',
            'Magnification is a ratio of angular sizes.',
          ],
        },
        {
          id: 'telescope',
          title: 'Telescopes',
          summary: 'Magnification and light gathering',
          icon: 'star',
          steps: [
            {
              type: 'explain',
              title: 'Two lenses',
              body: r`A simple refracting telescope has a large **objective** lens with a long focal length $f_o$, which forms an image of a distant object, and a small **eyepiece** with a short focal length $f_e$, which acts as a magnifier for that image.

How much bigger does it look? Light from a star at a small angle $\theta$ is focused at a distance $f_o$ behind the objective, so its image sits $f_o \times \theta$ away from the axis. A long focal length spreads the picture out. Now you look at that picture through the eyepiece from only $f_e$ away, so the same distance covers the much bigger angle $\frac{f_o\,\theta}{f_e}$. The angle has grown by
$$M = \frac{f_o}{f_e}$$
That's the **angular magnification**.
Big research telescopes use curved **mirrors** instead of a large objective lens, but the principle is the same.`,
            },
            { /*anim:telescopes*/
              type: 'explain',
              kicker: 'Explore',
              title: 'Turning a small angle into a big one',
              body: r`Light from a distant star arrives as parallel rays. The {blue:objective} (focal length 4) brings them to a focus; the {teal:eyepiece} (focal length 1) turns them parallel again. Watch what happens to the **angle** as the star drifts across the sky (angles are exaggerated).`,
              widget: {
                kind: 'graph', equal: true, xmin: -2.4, xmax: 8.2, ymin: -1.9, ymax: 1.9, grid: false, axes: false, clipExtra: true,
                animate: { param: 't', speed: 0.6, max: 2 * Math.PI, autoplay: true },
                extra: ({ plot, p, s }) => {
                  const fo = 4, fe = 1, th = ((3.2 * Math.PI) / 180) * Math.sin(p.t), F = [fo, fo * Math.tan(th)], slopeOut = -F[1] / fe, els = [];
                  const lens = (x, h, col) => s('ellipse', { cx: plot.X(x), cy: plot.Y(0), rx: plot.X(0.12) - plot.X(0), ry: plot.Y(0) - plot.Y(h), class: `fl-${col}`, opacity: 0.35, stroke: `var(--${col})`, 'stroke-width': 2 });
                  els.push(s('line', { x1: plot.X(-2.4), x2: plot.X(8.2), y1: plot.Y(0), y2: plot.Y(0), stroke: 'var(--line-2)', 'stroke-width': 1.2, 'stroke-dasharray': '4 6' }));
                  els.push(lens(0, 1.3, 'blue'), lens(fo + fe, 0.6, 'teal'));
                  for (const h of [-0.9, -0.3, 0.3, 0.9]) {
                    const ye = h + (F[1] - h) * ((fo + fe) / fo), x0 = -2.4, y0 = h + Math.tan(th) * x0;
                    els.push(s('path', { d: `M${plot.X(x0)} ${plot.Y(y0)}L${plot.X(0)} ${plot.Y(h)}L${plot.X(fo + fe)} ${plot.Y(ye)}L${plot.X(8.2)} ${plot.Y(ye + slopeOut * (8.2 - fo - fe))}`, fill: 'none', stroke: 'var(--amber)', 'stroke-width': 2, opacity: 0.9 }));
                  }
                  els.push(s('circle', { cx: plot.X(F[0]), cy: plot.Y(F[1]), r: 4, class: 'fl-coral' }));
                  return els;
                },
                readout: (p) => { const th = 3.2 * Math.sin(p.t), out = (Math.atan(4 * Math.tan((th * Math.PI) / 180)) * 180) / Math.PI; return `starlight arrives at ${fix(th, 2)}° · leaves the eyepiece at ${fix(-out, 2)}° · about 4 times the angle (and flipped)`; },
              },
              after: r`The rays from one star all meet at a single point in the focal plane, and how far that point sits from the axis depends on the star's angle. The short-focus eyepiece sends the light on at a much steeper angle: $\frac{f_o}{f_e} = 4$ times steeper here. Everything the telescope shows is spread out by that same factor, which is its **magnification**. (The image is also upside down, which astronomers don't mind.)`,
            },
            {
              type: 'numeric',
              title: 'Swap eyepieces',
              prompt: r`A telescope has an objective with focal length 1,000 mm. With a 25 mm eyepiece, what's its magnification?`,
              unit: '×',
              answer: 40,
              wrong: [{ v: 0.025, why: r`It's $f_o / f_e$, not $f_e / f_o$.` }, { v: 25000, why: 'Divide the focal lengths, rather than multiplying.' }],
              explain: r`$M = 1000 / 25 = 40\times$. Swapping to a 10 mm eyepiece gives $100\times$. But magnification isn't everything: past a certain point, the image just gets bigger and blurrier.`,
            },
            {
              type: 'mcq',
              title: 'Why mirrors?',
              prompt: r`All the largest research telescopes use mirrors rather than lenses. Why?`,
              choices: [
                { t: 'Big lenses sag under their own weight, absorb light and split colours; a mirror can be supported from behind and reflects all colours equally', ok: true },
                { t: 'Mirrors magnify more', why: 'Magnification depends on focal lengths, not on lens versus mirror.' },
                { t: 'Lenses can’t be made bigger than a few centimetres', why: 'The largest telescope lens is about 1 m across (Yerkes, 1897); beyond that, sagging and absorption make lenses impractical.' },
              ],
              explain: r`Lenses must be held by their edges and light must pass through the glass, which bends different colours by different amounts (chromatic aberration). Mirrors avoid both problems, which is why Newton built a reflecting telescope in 1668.`,
            },
            {
              type: 'numeric',
              title: 'Too much magnification',
              prompt: r`A common rule says a telescope's highest useful magnification is about 2× per millimetre of aperture. For a 100 mm telescope, what's the most useful magnification?`,
              unit: '×',
              answer: 200,
              wrong: [{ v: 50, why: 'Multiply by 2, don’t divide.' }],
              explain: r`About 200×. Beyond that, the diffraction blur gets magnified too, and the image just looks bigger and mushier ("empty magnification"). Beware toy telescopes advertised at 600×.`,
            },
            {
              type: 'interactive',
              title: 'Matching your pupil',
              body: r`A telescope with a 100 mm objective of focal length 1,000 mm squeezes the incoming beam down by the magnification $M = f_o/f_e$. The narrow beam leaving the eyepiece is the **exit pupil**. Choose the eyepiece that makes it **7 mm**, the width of a dark-adapted pupil.`,
              widget: {
                kind: 'graph', xmin: -120, xmax: 1200, ymin: -70, ymax: 70, grid: false, axes: false, maxWidth: 640, height: 240,
                params: { fe: { min: 4, max: 80, step: 1, value: 25, label: 'eyepiece focal length', color: 'violet', format: (v) => `${v} mm` } },
                extra: ({ plot, p, s }) => { const xe = 1000 + p.fe, h = (50 * p.fe) / 1000, out = []; const lens = (x, hh, c) => s('ellipse', { cx: plot.X(x), cy: plot.Y(0), rx: 5, ry: plot.Y(0) - plot.Y(hh), class: `fl-${c}-soft`, stroke: `var(--${c})`, 'stroke-width': 2 }); for (const y0 of [50, 25, -25, -50]) { const ye = (-y0 * p.fe) / 1000; out.push(s('path', { d: `M${plot.X(-120)} ${plot.Y(y0)} L${plot.X(0)} ${plot.Y(y0)} L${plot.X(xe)} ${plot.Y(ye)} L${plot.X(1200)} ${plot.Y(ye)}`, fill: 'none', stroke: 'var(--amber)', 'stroke-width': 1.6 })); } out.push(lens(0, 55, 'blue'), lens(xe, Math.max(8, h + 6), 'violet'), s('line', { x1: plot.X(-120), x2: plot.X(1200), y1: plot.Y(0), y2: plot.Y(0), stroke: 'var(--ink-3)', 'stroke-dasharray': '4 6' })); return out; },
                readout: (p) => `magnification **×${(1000 / p.fe).toFixed(1)}** · exit pupil **${(p.fe / 10).toFixed(1)} mm**`,
                goal: (p) => p.fe === 70,
                hint: 'The exit pupil is the aperture divided by the magnification: 100 / M = 7.',
                solution: { fe: 70 },
              },
              explain: r`A 70 mm eyepiece gives $M \approx 14$ and a 7 mm exit pupil: every bit of light collected by the objective fits into your eye, the brightest possible view of faint nebulae. Higher magnification shrinks the exit pupil, so extended objects look dimmer.`,
            },
            {
              type: 'numeric',
              title: 'Light buckets',
              prompt: r`A telescope's light-gathering power grows with the area of its main mirror, so as diameter squared. How many times more light does an 8 m mirror collect than a dark-adapted human pupil 7 mm across? (Nearest hundred thousand.)`,
              unit: '×',
              answer: (8000 / 7) ** 2,
              relTol: 0.05,
              wrong: [{ v: 1143, tol: 10, why: 'That’s the ratio of diameters. Light gathering goes as the area: square it.' }, { v: 1.3, tol: 0.1, why: 'Convert 8 m to 8,000 mm first.' }],
              explain: r`$\left(\dfrac{8000}{7}\right)^2 \approx 1.3$ million. That's the main job of a big telescope: it's a giant light bucket, letting us see objects millions of times fainter than the naked eye can.`,
            },
          ],
          recap: [
            r`Telescope magnification $M = f_o / f_e$.`,
            r`Light gathering $\propto D^2$.`,
            'Big telescopes matter most for collecting light, not for magnification.',
          ],
        },
      ],
    },
    {
      title: 'The Limits of Sharpness',
      summary: 'Diffraction, microscopes and interferometers.',
      lessons: [
        {
          id: 'resolution',
          title: 'The Diffraction Limit',
          summary: 'Why bigger is sharper',
          icon: 'target',
          steps: [
            {
              type: 'explain',
              title: 'Every lens blurs',
              body: r`Light passing through an opening spreads out by **diffraction**. Even a perfect lens turns a point of light (like a distant star) into a small blurred spot.
How big is the spot? Straight ahead, the light from every part of the opening arrives in step. Go off to the side by an angle $\theta$, and light from one edge of an opening $D$ wide has about $D\,\theta$ farther to travel than light from the other edge. Once that difference reaches a whole wavelength, the light from one half cancels the light from the other half, and it's dark. That happens at $\theta = \frac{\lambda}{D}$. For a round opening, whose edges count for less, the number comes out a little bigger. So two stars can be told apart only if their angular separation is at least about
$$\theta_{\min} \approx 1.22\,\frac{\lambda}{D}$$
the **Rayleigh criterion**, where $\lambda$ is the wavelength and $D$ the aperture's diameter. Bigger apertures and shorter wavelengths give sharper images.`,
            },
            {
              type: 'explain',
              kicker: 'Explore',
              title: 'Two stars',
              body: r`Each star makes a blurred spot (blue curves). The telescope sees their sum (dark curve). Change the stars' separation, measured in units of the diffraction limit. (This simplified picture uses a slit-shaped opening, where the limit is $\lambda/D$. For a round mirror, it's $1.22\lambda/D$.)`,
              widget: {
                kind: 'graph', xmin: -3, xmax: 3, ymin: 0, ymax: 1.6, grid: false, axes: false, height: 260,
                params: { d: { min: 0.2, max: 2, step: 0.05, value: 1.5, label: 'separation', color: 'violet', format: (v) => `${v.toFixed(2)} × limit` } },
                curves: [
                  { f: (x, p) => sinc2(x + p.d / 2), color: 'blue', dash: true },
                  { f: (x, p) => sinc2(x - p.d / 2), color: 'blue', dash: true },
                  { f: (x, p) => sinc2(x + p.d / 2) + sinc2(x - p.d / 2), color: 'ink', width: 4 },
                ],
                readout: (p) => (p.d >= 1 ? r`**Resolved**: there's a dip between the two peaks, so you can see two stars.` : p.d >= 0.9 ? 'Barely: only a very slight dip remains.' : r`**Unresolved**: the two blobs merge into one.`),
              },
              after: r`When the stars are closer than the limit, their blurred spots merge into a single blob, and no amount of magnification can separate them. Magnifying a blur just gives a bigger blur.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Mirror size for 0.1″',
              prompt: r`Find the **smallest** mirror diameter (to 1 cm) that resolves 0.1 arcseconds in green light (550 nm).`,
              widget: {
                kind: 'graph', xmin: 0.2, xmax: 4, ymin: 0, ymax: 0.6, grid: 0.5, gridY: 0.1, height: 260, axes: { xlabel: 'mirror diameter (m)', ylabel: 'diffraction limit (″)', xAt: 0.2 },
                params: { D: { min: 0.3, max: 4, step: 0.01, value: 0.8, slider: false } },
                curves: [{ f: (x) => diffLimit(x), color: 'violet', width: 3 }, { f: () => 0.1, color: 'coral', dash: true, width: 1.5 }],
                points: [{ x: (p) => p.D, y: (p) => Math.min(0.6, diffLimit(p.D)), drag: { x: 'D' }, color: 'teal' }],
                readout: (p) => r`$D = ${p.D.toFixed(2)}$ m: limit $${diffLimit(p.D).toFixed(4)}''$`,
                goal: (p) => diffLimit(p.D) <= 0.1 && diffLimit(p.D - 0.01) > 0.1,
                hint: r`$D = \frac{1.22\lambda}{\theta}$ with $\theta$ in radians.`,
                solution: { D: 1.39 },
              },
              explain: r`$D = \frac{1.22 \times 550 \times 10^{-9}}{0.1 / 206{,}265} \approx 1.39$ m. Doubling the mirror halves the smallest resolvable angle.`,
            },
            {
              type: 'numeric',
              title: 'Your own eye',
              prompt: r`Your pupil is about 5 mm wide in daylight. Using $\theta = 1.22\,\lambda/D$ with $\lambda = 550$ nm, what is the finest detail your eye could resolve, in arcseconds? (Nearest arcsecond.)`,
              unit: '″',
              answer: 1.22 * 550e-9 / 5e-3 * 206265,
              tol: 1,
              wrong: [{ v: 1.34e-4, relTol: 0.05, why: r`That’s in radians. Convert to arcseconds.` }],
              explain: r`$1.22 \times \frac{550 \times 10^{-9}}{5 \times 10^{-3}} \approx 1.3 \times 10^{-4}$ rad $\approx 28''$. In practice the spacing of cells in the retina limits sharp-eyed people to about 60″ (one arcminute), which is why the standard eye chart is designed around it.`,
            },
            {
              type: 'numeric',
              title: 'An 8-metre giant',
              prompt: r`What is the diffraction limit $1.22\frac{\lambda}{D}$ of an 8 m telescope at 500 nm, in arcseconds? (3 decimal places.)`,
              unit: '″',
              answer: 1.22 * 5e-7 / 8 * 206265,
              tol: 0.001,
              explain: r`About 0.016″, sharp enough to see a car’s headlights (1.5 m apart) as two lights from about 20,000 km. In practice the atmosphere blurs this to about 0.5″ unless adaptive optics correct it.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Hubble’s sharpness',
              prompt: r`The Hubble Space Telescope has a 2.4 m mirror. What is its diffraction limit for green light ($\lambda = 550$ nm), in arcseconds? (2 decimal places.)`,
              unit: '″',
              answer: diffLimit(2.4),
              tol: 0.004,
              wrong: [{ v: 2.8e-7, tol: 1e-8, why: 'That’s in radians. Convert to arcseconds (× 206,265).' }, { v: 0.05, tol: 0.003, why: r`Don't forget the factor of 1.22.` }],
              explain: r`$\theta = 1.22 \times \dfrac{550 \times 10^{-9}}{2.4} \approx 2.8 \times 10^{-7}$ rad $\approx 0.058''$. That's sharp enough to tell apart two car headlights (1.5 m apart) from about 5,000 km away. The human eye manages only about 1 arcminute (60″).`,
            },
          ],
          recap: [
            r`Diffraction limit $\theta_{\min} \approx 1.22\lambda/D$.`,
            'Below this separation, extra magnification can’t reveal more detail.',
            'Bigger apertures and shorter wavelengths give sharper images.',
          ],
        },
        {
          id: 'microscopes',
          title: 'Microscopes',
          summary: 'Seeing the very small',
          icon: 'atom',
          steps: [
            {
              type: 'explain',
              title: 'The Abbe limit',
              body: r`A microscope faces the same diffraction limit. In 1873, Ernst Abbe showed that an ordinary light microscope can't resolve details much smaller than about **half the wavelength** of the light it uses: around **200 nm** for visible light. Here's one way to see it. The finest pattern that light can draw at all is made by two beams from **opposite** directions. They add up to stripes, and the stripes are exactly half a wavelength apart. No arrangement of lenses can paint, or pass on, anything finer than that.

Bacteria (about 1,000 nm) are easy to see. Viruses (about 20–300 nm) are mostly too small to resolve, and atoms (about 0.1 nm) are thousands of times beyond reach.`,
            },
            {
              type: 'mcq',
              title: 'Electron microscopes',
              prompt: r`Electron microscopes can image individual atoms. Why can they beat the light microscope's limit?`,
              choices: [
                { t: 'Fast electrons behave as waves with wavelengths far shorter than visible light', ok: true },
                { t: 'Electrons are smaller than photons', why: 'What matters for resolution is wavelength, not particle size.' },
                { t: 'They use more magnification', why: 'Magnification alone can’t beat diffraction. A shorter wavelength can.' },
              ],
              explain: r`By quantum mechanics, particles have a **wavelength**: $\lambda = h/p$. Electrons accelerated through tens of thousands of volts have wavelengths of only a few **picometres**, about 100,000 times shorter than visible light. That's why electron microscopes can resolve individual atoms.`,
            },
            {
              type: 'numeric',
              title: 'Oil immersion',
              body: r`Two beams from exactly opposite sides would make stripes $\frac\lambda2$ apart. A real lens can't collect light from that far round. If its steepest beams come in at an angle $\theta$, only their sideways part counts, and the finest stripes are $\frac{\lambda}{2\sin\theta}$ apart. Fill the gap with oil of refractive index $n$, and the waves themselves get $n$ times shorter. So the best resolution is
$$d = \frac{\lambda}{2\,n\sin\theta} = \frac{\lambda}{2\,\text{NA}}$$
where $n\sin\theta$ is called the **numerical aperture**, NA.`,
              prompt: r`The best oil-immersion lenses reach NA ≈ 1.4. For 550 nm light, what's $d$? (Nearest nm.)`,
              unit: 'nm',
              answer: Math.round(550 / 2.8),
              tol: 1,
              wrong: [{ v: 275, why: 'Divide by 2 × NA = 2.8, not just 2.' }],
              explain: r`$\frac{550}{2.8} \approx 196$ nm. The oil between lens and slide has a higher refractive index than air, letting the lens collect wider-angle light. That's the practical limit of conventional light microscopy.`,
            },
            {
              type: 'mcq',
              title: 'Breaking the limit',
              prompt: r`The 2014 Nobel Prize in Chemistry went to Eric Betzig, Stefan Hell and William Moerner for "super-resolution" light microscopy, which resolves details well below 200 nm. How is that possible?`,
              choices: [
                { t: 'They switch fluorescent molecules on and off so nearby molecules never glow at the same time, then locate each one precisely', ok: true },
                { t: 'They found a flaw in the theory of diffraction', why: 'Diffraction still applies. The trick is to stop neighbouring molecules from blurring together.' },
                { t: 'They use much brighter light', why: 'Brightness doesn’t change the diffraction blur. Controlling which molecules shine does.' },
              ],
              explain: r`A single glowing molecule makes a blurry spot, but the **centre** of that spot can be found very precisely. If only a few, well-separated molecules glow at any moment, each can be pinpointed. Repeat thousands of times and combine the positions into a sharp image, revealing structures inside living cells at about 20 nm resolution.`,
            },
            {
              type: 'interactive',
              title: 'Two points or one?',
              body: r`Two tiny objects 250 nm apart each blur into a spot about $d = \frac{\lambda}{2\,\mathrm{NA}}$ wide. Adjust the light’s wavelength and the objective’s numerical aperture until the two show as **separate** peaks ($d \le 250$ nm).`,
              widget: {
                kind: 'graph', xmin: -600, xmax: 600, ymin: 0, ymax: 2.2, grid: false, height: 260, axes: { xlabel: 'position (nm)', ylabel: 'brightness', xticks: 200, yticks: 0.5, xAt: -600 },
                params: { lam: { min: 400, max: 700, step: 10, value: 600, label: 'wavelength', color: 'teal', format: (v) => `${v} nm` }, na: { min: 0.1, max: 1.4, step: 0.05, value: 0.8, label: 'numerical aperture', color: 'violet', format: (v) => v.toFixed(2) } },
                curves: [{ f: (x, p) => { const d = p.lam / (2 * p.na), g = (u) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2); return g((x - 125) / d) + g((x + 125) / d); }, color: 'violet', width: 3, n: 400 }],
                extra: ({ plot, s }) => [-125, 125].map((x) => s('line', { x1: plot.X(x), x2: plot.X(x), y1: plot.Y(0), y2: plot.Y(2.1), stroke: 'var(--coral)', 'stroke-dasharray': '4 4' })),
                readout: (p) => { const d = p.lam / (2 * p.na); return `spot size d = **${d.toFixed(0)} nm** · ${d <= 250 ? 'two separate peaks ✓' : 'merged into one blur'}${p.na > 1 ? ' · NA above 1 needs oil immersion' : ''}`; },
                goal: (p) => p.lam / (2 * p.na) <= 250.001,
                hint: 'Short (blue) light helps, but you will also need a numerical aperture above 1.',
                solution: { lam: 450, na: 1.2 },
              },
              explain: r`Even with violet light at 400 nm you need $\mathrm{NA} \ge 0.8$, and with green light ($550$ nm) you need $\mathrm{NA} \ge 1.1$: only an oil-immersion lens can do that. That is the Abbe limit: ordinary light microscopes cannot separate details much finer than about 200 nm.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Abbe’s number',
              prompt: r`Ernst Abbe showed a microscope can’t resolve details smaller than about $\frac{\lambda}{2\,\text{NA}}$, where NA is the lens’s numerical aperture. For green light (500 nm) and the best oil-immersion lens (NA = 1.4), what is the limit in nm?`,
              unit: 'nm',
              answer: 500 / (2 * 1.4),
              tol: 2,
              wrong: [{ v: 357, tol: 2, why: r`Divide by $2 \times 1.4 = 2.8$, not 1.4.` }],
              explain: r`$\frac{500}{2.8} \approx 180$ nm: enough to see bacteria (about 1,000 nm) but not viruses (about 100 nm) or proteins. That’s why biologists turned to electron microscopes, and why super-resolution light microscopy won the 2014 Nobel Prize in Chemistry.`,
            },
          ],
          recap: [
            'Light microscopes can’t resolve details smaller than about 200 nm (Abbe).',
            'Electron microscopes use tiny electron wavelengths to see atoms.',
            'Super-resolution microscopy sidesteps the limit with switchable fluorescence.',
          ],
        },
        {
          id: 'interferometry',
          title: 'A Telescope the Size of Earth',
          summary: 'Interferometry',
          icon: 'sparkle',
          steps: [
            {
              type: 'explain',
              title: 'Linking dishes',
              body: r`A single telescope can't be thousands of kilometres wide. But several telescopes far apart, recording the same signal with extremely precise clocks, can be combined into one "virtual" telescope. This is **interferometry**: its sharpness depends on the **distance between** the dishes (the baseline), not their individual size.`,
            },
            {
              type: 'numeric',
              title: 'The Event Horizon Telescope',
              prompt: r`The Event Horizon Telescope linked radio dishes across Earth, with baselines up to about 10,000 km, observing at a wavelength of 1.3 mm. Using $\theta \approx \lambda / D$, what resolution does that give, in microarcseconds (µas)? (1 radian ≈ $2.06 \times 10^{11}$ µas.)`,
              unit: 'µas',
              answer: (1.3e-3 / 1e7) * 2.06e11,
              tol: 1,
              wrong: [{ v: 1.3e-10, tol: 1e-11, why: 'That’s in radians. Convert to microarcseconds.' }, { v: 26800, tol: 300, why: 'Check the units: 10,000 km is 10⁷ m and 1.3 mm is 1.3 × 10⁻³ m.' }],
              explain: r`$\theta \approx \dfrac{1.3 \times 10^{-3}}{10^{7}} = 1.3 \times 10^{-10}$ rad $\approx 27$ µas. That's sharp enough to read a newspaper in New York from a café in Paris, and enough to see the shadow of the black hole M87*, about 40 µas across, imaged in 2019.`,
            },
            {
              type: 'mcq',
              title: 'Filling in the dish',
              prompt: r`An interferometer with a few dishes samples only a few "pieces" of a giant virtual dish. How do astronomers fill in more of it?`,
              choices: [
                { t: 'They let Earth’s rotation carry the dishes round over hours, so each pair traces out many different baselines', ok: true },
                { t: 'They move the dishes on rails all night', why: 'Some arrays can be rearranged between observations, but Earth’s rotation does the heavy lifting.' },
                { t: 'They don’t: a few baselines give a full image', why: 'More baselines give more information and a more reliable image.' },
              ],
              explain: r`This technique, **aperture synthesis**, earned Martin Ryle and Antony Hewish the 1974 Nobel Prize. Arrays like ALMA in Chile have 66 dishes, giving over 2,000 pairs of baselines at once.`,
            },
            {
              type: 'numeric',
              title: 'A 10 km baseline',
              prompt: r`Two radio dishes 10 km apart, observing at a wavelength of 1 cm, act like a single dish 10 km across. Using $\theta \approx \lambda/B$, what resolution do they achieve, in arcseconds? (2 decimal places.)`,
              unit: '″',
              answer: 1e-2 / 1e4 * 206265,
              tol: 0.01,
              wrong: [{ v: 1e-6, tol: 1e-7, why: r`That’s in radians.` }],
              explain: r`$\frac{0.01}{10{,}000} = 10^{-6}$ rad $\approx 0.21''$, as sharp as the Hubble Space Telescope, from radio waves a hundred thousand times longer than visible light. Combining dishes across continents does better still.`,
            },
            {
              type: 'interactive',
              title: 'An Earth-sized dish',
              body: r`The shadow of the black hole in M87 is about **42 microarcseconds** across. Observing at $\lambda = 1.3$ mm, an array of dishes resolves $\theta \approx \lambda / B$, where $B$ is the longest baseline. Spread the dishes until the shadow is resolved.`,
              widget: {
                kind: 'graph', equal: true, xmin: -7500, xmax: 7500, ymin: -7500, ymax: 7500, grid: false, axes: false, maxWidth: 340,
                params: { B: { min: 100, max: 12700, step: 50, value: 2000, label: 'baseline', color: 'blue', format: (v) => `${v.toLocaleString('en-US')} km` } },
                extra: ({ plot, p, s }) => { const R = 6371, a = Math.asin(Math.min(1, p.B / (2 * R))), out = [s('circle', { cx: plot.X(0), cy: plot.Y(0), r: plot.X(R) - plot.X(0), class: 'fl-teal-soft', stroke: 'var(--teal)', 'stroke-width': 2 })]; const P = [[-R * Math.sin(a), R * Math.cos(a)], [R * Math.sin(a), R * Math.cos(a)]]; out.push(s('line', { x1: plot.X(P[0][0]), y1: plot.Y(P[0][1]), x2: plot.X(P[1][0]), y2: plot.Y(P[1][1]), stroke: 'var(--coral)', 'stroke-width': 3, 'stroke-dasharray': '6 5' })); for (const [x, y] of P) out.push(s('circle', { cx: plot.X(x), cy: plot.Y(y), r: 8, class: 'fl-coral' })); return out; },
                readout: (p) => { const th = (1.3e-3 / (p.B * 1000)) * 206265 * 1e6; return `resolution **${th.toFixed(0)} µas** · shadow 42 µas · ${th <= 42 ? 'resolved ✓' : 'too blurry'}`; },
                goal: (p) => (1.3e-3 / (p.B * 1000)) * 206265e6 <= 42,
                hint: 'B = λ/θ, with θ = 42 µas = 42 × 10⁻⁶ / 206,265 radians.',
                solution: { B: 6400 },
              },
              explain: r`You need $B \ge \frac{1.3 \times 10^{-3}}{2.04 \times 10^{-10}} \approx 6{,}400$ km, half of Earth’s diameter. That is why the Event Horizon Telescope had to link dishes on several continents, and why its first image (2019) took Earth-spanning baselines and years of data processing.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Beyond Earth',
              prompt: r`To resolve 10 µas at 1.3 mm wavelength, what baseline is needed, in thousands of km? ($D = \lambda/\theta$; $10\ \mu\text{as} \approx 4.85 \times 10^{-11}$ rad; nearest thousand.)`,
              unit: 'thousand km',
              answer: Math.round(1.3e-3 / 4.85e-11 / 1e6),
              tol: 0.6,
              wrong: [{ v: 12.7, tol: 0.1, why: 'That’s Earth’s diameter; compute λ/θ.' }],
              explain: r`$\frac{1.3 \times 10^{-3}}{4.85 \times 10^{-11}} \approx 27{,}000$ km, more than twice Earth's diameter. Sharper black-hole images will need radio dishes in space.`,
            },
          ],
          recap: [
            'Interferometry combines separate telescopes into one virtual aperture.',
            'Resolution depends on the baseline between dishes.',
            'The Earth-sized Event Horizon Telescope imaged a black hole’s shadow.',
          ],
        },
      ],
    },
    {
      title: 'Real-World Optics',
      summary: 'The atmosphere and cameras.',
      lessons: [
        {
          id: 'seeing',
          title: 'Through the Atmosphere',
          summary: 'Twinkling stars and adaptive optics',
          icon: 'sun',
          steps: [
            {
              type: 'explain',
              title: 'Why stars twinkle',
              body: r`Starlight crosses tens of kilometres of turbulent air with patches of slightly different temperature and refractive index. These patches bend the light randomly, many times a second, making stars **twinkle** and smearing telescope images. Astronomers call this blurring **seeing**; at good sites it's about 0.5–1 arcsecond.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Where bigger stops helping',
              prompt: r`Without correction, a telescope's sharpness is the **worse** of its diffraction limit and the 1″ seeing. Find the mirror diameter beyond which the image gets **no sharper**.`,
              widget: {
                kind: 'graph', xmin: 0, xmax: 0.5, ymin: 0, ymax: 3, grid: 0.05, gridY: 0.5, height: 260, axes: { xlabel: 'mirror diameter (m)', ylabel: 'image blur (″)' },
                params: { D: { min: 0.03, max: 0.5, step: 0.01, value: 0.06, slider: false } },
                curves: [{ f: (x) => (x > 0.02 ? diffLimit(x) : NaN), color: 'violet', width: 2, dash: true }, { f: () => 1, color: 'coral', dash: true, width: 2 }, { f: (x) => (x > 0.02 ? Math.max(diffLimit(x), 1) : NaN), color: 'ink', width: 3.5 }],
                points: [{ x: (p) => p.D, y: (p) => Math.min(3, Math.max(diffLimit(p.D), 1)), drag: { x: 'D' }, color: 'teal' }],
                readout: (p) => r`$D = ${p.D.toFixed(2)}$ m: diffraction $${diffLimit(p.D).toFixed(2)}''$, seeing $1''$; image blur $${Math.max(diffLimit(p.D), 1).toFixed(2)}''$`,
                goal: (p) => diffLimit(p.D) <= 1 && diffLimit(p.D - 0.01) > 1,
                hint: 'Find where the violet diffraction curve drops below the 1″ seeing line.',
                solution: { D: 0.14 },
              },
              explain: r`About **14 cm**. Beyond that, the atmosphere, not the mirror, limits sharpness: a 10 m telescope without correction sees no finer detail than a backyard 14 cm one (though it still gathers 5,000 times more light).`,
            },
            {
              type: 'mcq',
              title: 'Adaptive optics',
              prompt: r`How do modern large telescopes get past the seeing limit from the ground?`,
              choices: [
                { t: 'A deformable mirror reshapes itself hundreds of times a second to cancel the distortion measured on a guide star', ok: true },
                { t: 'They take longer exposures', why: 'Longer exposures average the blur but don’t remove it.' },
                { t: 'They use stronger eyepieces', why: 'Magnifying a blurred image only magnifies the blur.' },
              ],
              explain: r`**Adaptive optics** measures the wavefront distortion using a bright star (or an artificial "laser guide star" made by exciting sodium atoms 90 km up) and corrects it with a mirror driven by hundreds of actuators. The best systems approach the diffraction limit.`,
            },
            {
              type: 'mcq',
              title: 'Telescopes in space',
              prompt: r`Why must X-ray and most infrared telescopes be in space?`,
              choices: [
                { t: 'Earth’s atmosphere absorbs X-rays and much infrared light, so it never reaches the ground', ok: true },
                { t: 'Space is closer to the stars', why: 'A few hundred kilometres makes no difference to distances of light-years.' },
                { t: 'They’re too big to build on Earth', why: 'Size isn’t the issue; atmospheric absorption is.' },
              ],
              explain: r`The atmosphere is transparent only in a few "windows": visible light and radio, plus narrow bands of infrared. That's lucky for life (X-rays are harmful) but bad for astronomers, who launched telescopes like Chandra (X-ray) and Webb (infrared).`,
            },
            {
              type: 'mcq',
              title: 'Why mountaintops?',
              prompt: r`Major observatories sit on high, dry mountains such as Mauna Kea and the Atacama desert. Why?`,
              choices: [
                { t: r`They are above much of the turbulent, moist air, giving steadier images and better infrared views`, ok: true },
                { t: r`To be closer to the stars`, why: r`A few kilometres makes no difference to the distance to the stars.` },
                { t: r`Because of cheaper land`, why: r`They are expensive and remote; the steadiness and dryness of the air are worth it.` },
              ],
              explain: r`Most turbulence and water vapour are in the lowest few kilometres of the atmosphere. Above them the seeing is often below 0.5″, and infrared light that water vapour would absorb gets through.`,
            },
            {
              type: 'numeric',
              kicker: 'Challenge',
              title: 'Planets don’t twinkle',
              prompt: r`Planets twinkle much less than stars because they appear as tiny discs rather than points. Jupiter can appear 45″ across, while a typical seeing patch distorts about 1″. Roughly how many seeing-sized patches fit across Jupiter's disc?`,
              answer: 45,
              wrong: [{ v: 1, why: 'Divide Jupiter’s width by the patch size.' }],
              explain: r`About 45 across (over 1,500 in area), each twinkling independently, so their flickers average out and the planet shines steadily. A handy way to tell planets from stars by eye.`,
            },
          ],
          recap: [
            'Turbulent air blurs images by about 1″ (seeing) and makes stars twinkle.',
            'Without correction, mirrors beyond about 14 cm are seeing-limited.',
            'Adaptive optics and space telescopes beat the atmosphere.',
          ],
        },
        {
          id: 'cameras',
          title: 'Cameras & f-Numbers',
          summary: 'Aperture, exposure and pinholes',
          icon: 'eye',
          steps: [
            {
              type: 'explain',
              title: 'The f-number',
              body: r`A camera lens's **f-number** is its focal length divided by its aperture diameter: $N = \frac{f}{D}$. A 50 mm lens at f/2 has a 25 mm opening.

Why is that ratio so useful? A wider opening collects more light, in proportion to its area, $D^2$. A longer focal length makes a bigger picture, so the same light is spread over more of the sensor, in proportion to $f^2$. Together the brightness of the image goes as $\frac{D^2}{f^2} = \frac{1}{N^2}$, so lenses with the same f-number give equally bright images, whatever their size. Each "stop" (f/2 → f/2.8 → f/4 …) multiplies $N$ by $\sqrt2$ and halves the light.`,
            },
            {
              type: 'interactive',
              kicker: 'Try it',
              title: 'Quarter the light',
              prompt: r`Starting from f/2, choose the f-number that lets in exactly **a quarter** as much light.`,
              widget: {
                kind: 'graph', xmin: 1, xmax: 16, ymin: 0, ymax: 1.1, grid: 1, gridY: 0.25, height: 250, axes: { xlabel: 'f-number N', ylabel: 'light (relative to f/2)', xAt: 1 },
                params: { N: { min: 1, max: 16, step: 0.1, value: 2.8, slider: false } },
                curves: [{ f: (x) => Math.min(1.1, 4 / (x * x)), color: 'amber', width: 3 }, { f: () => 0.25, color: 'coral', dash: true, width: 1.5 }],
                points: [{ x: (p) => p.N, y: (p) => Math.min(1.1, 4 / (p.N * p.N)), drag: { x: 'N' }, color: 'violet' }],
                readout: (p) => r`f/${p.N.toFixed(1)}: light $\left(\frac{2}{${p.N.toFixed(1)}}\right)^2 = ${(4 / (p.N * p.N)).toFixed(3)}$`,
                goal: (p) => Math.abs(4 / (p.N * p.N) - 0.25) < 0.003,
                hint: 'Light goes as 1/N²: to quarter it, double N.',
                solution: { N: 4 },
              },
              explain: r`f/4: doubling the f-number halves the aperture's diameter and quarters its area. That's two stops (f/2 → f/2.8 → f/4), so you'd need a shutter time four times longer for the same exposure.`,
            },
            {
              type: 'mcq',
              title: 'Depth of field',
              prompt: r`A photographer wants a portrait with a sharp face and a blurry background. Should they use f/1.8 or f/16?`,
              choices: [
                { t: 'f/1.8: a wide aperture gives a shallow depth of field', ok: true },
                { t: 'f/16: a small aperture blurs the background', why: 'Small apertures increase depth of field, keeping more in focus.' },
                { t: 'It makes no difference', why: 'Aperture strongly controls how much of the scene is sharp.' },
              ],
              explain: r`With a wide aperture, light from out-of-focus points arrives from a wide cone of angles, spreading into big blur circles. Landscape photographers stop down to f/11 or f/16 to keep everything from foreground to mountains sharp.`,
            },
            {
              type: 'numeric',
              title: 'The best pinhole',
              body: r`A pinhole camera has no lens. A hole of width $D$ blurs every point of the image in two ways: the light patch is at least as wide as the hole, $D$, and diffraction spreads it by about $\frac{\lambda}{D}$, which over the depth $f$ of the box makes $\frac{f\lambda}{D}$.

A bigger hole makes the first worse, a smaller hole the second. The best is in between, where the two are about equal: $D \approx \frac{f\lambda}{D}$, so $D \approx \sqrt{f\lambda}$. A careful calculation puts a number in front: $1.9\sqrt{f\lambda}$.`,
              prompt: r`For a box 10 cm deep and 550 nm light, what's that, in mm? (2 decimal places.)`,
              unit: 'mm',
              answer: 1.9 * Math.sqrt(0.1 * 550e-9) * 1000,
              tol: 0.01,
              wrong: [{ v: 1.9 * Math.sqrt(0.1 * 550e-9), tol: 0.0001, why: 'That’s in metres; convert to millimetres.' }],
              explain: r`$1.9\sqrt{0.1 \times 550 \times 10^{-9}} \approx 0.45$ mm: about the size of a needle hole. Its f-number is $\frac{100}{0.45} \approx f/220$, so exposures take seconds or minutes.`,
            },
            {
              type: 'numeric',
              title: 'Reading an f-number',
              prompt: r`A 50 mm lens has an aperture 25 mm across. What is its f-number?`,
              answer: 2,
              explain: r`$\frac{50}{25} = 2$: an f/2 lens. Each "stop" up the scale (f/2.8, f/4, …) halves the light, because the aperture area halves.`,
            },
            {
              type: 'mcq',
              kicker: 'Challenge',
              title: 'Phone cameras',
              prompt: r`A phone camera lens has a focal length of about 6 mm and an aperture of f/1.8. Why can't it blur backgrounds as much as a big camera at f/1.8?`,
              choices: [
                { t: 'Its actual aperture is only about 3 mm across, so blur circles are tiny; the f-number sets brightness, not blur', ok: true },
                { t: 'Phone lenses are made of plastic', why: 'Material isn’t the issue; physical aperture size is.' },
                { t: 'Phones can’t focus', why: 'They focus fine; their small apertures keep almost everything in focus.' },
              ],
              explain: r`Same f-number means same brightness, but background blur depends on the physical aperture diameter: 6 mm ÷ 1.8 ≈ 3.3 mm, versus 28 mm for a 50 mm lens at f/1.8. That's why phones fake "portrait mode" blur with software.`,
            },
          ],
          recap: [
            r`f-number $N = f/D$; brightness $\propto 1/N^2$; each stop halves the light.`,
            'Wide apertures give shallow depth of field; small apertures keep more sharp.',
            r`The best pinhole is about $1.9\sqrt{f\lambda}$ across.`,
          ],
        },
      ],
    },
  ],
};
