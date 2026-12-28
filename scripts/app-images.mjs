// Makes the images for the installable app (manifest.webmanifest) in img/app/: icons drawn from
// favicon.svg, and the screenshots Chrome shows in its install window. Run it again after changing
// the logo or the look of the pages, and commit the images. Uses Google Chrome, and for the
// screenshots a running dev server (npm start).
// Usage: node scripts/app-images.mjs [icons|screenshots]     (default: both)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SITE = process.env.SITE || 'http://localhost:5173';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'img/app');
const what = process.argv[2];
mkdirSync(OUT, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'openaha-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const port = await new Promise((ok, fail) => {
    let log = '';
    chrome.stderr.on('data', (d) => { const m = (log += d).match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); });
    chrome.on('error', fail);
    chrome.on('exit', () => fail(new Error('Chrome quit: ' + log)));
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data), p = pending.get(m.id); if (!p) return; pending.delete(m.id); m.error ? p.fail(new Error(m.error.message)) : p.ok(m.result); };
  const cdp = (method, params = {}) => new Promise((ok, fail) => { pending.set(++id, { ok, fail }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (code) => {
    const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const size = (width, height, scale, mobile = false) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  const save = async (name) => {
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, name), Buffer.from(data, 'base64'));
    console.log(`img/app/${name}`);
  };
  await cdp('Page.enable');

  if (what !== 'screenshots') {
    const svg = readFileSync(join(ROOT, 'favicon.svg'), 'utf8');
    // the logo's dark tile fills the whole square, for systems that cut icons into their own shape
    const full = svg.replace(/<rect [^>]*\/>/, '<rect width="32" height="32" fill="#111"/>');
    if (full === svg) throw new Error('favicon.svg: no background <rect> found');
    await cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const { frameTree } = await cdp('Page.getFrameTree');
    for (const [name, art, px] of [['icon-192.png', svg, 192], ['icon-512.png', svg, 512], ['maskable-512.png', full, 512], ['apple-touch-icon.png', full, 180]]) {
      await size(px, px, 1);
      await cdp('Page.setDocumentContent', { frameId: frameTree.frame.id, html: `<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${art}` });
      await wait(150);
      await save(name);
    }
    await cdp('Emulation.setDefaultBackgroundColorOverride', {});
  }

  if (what !== 'icons') {
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    // opens a page and waits until it is drawn, its fonts are in and its entrance animation is over
    const open = async (path, ready) => {
      await cdp('Page.navigate', { url: SITE + path });
      for (let i = 0; ; i++) {
        if (await run(`return location.pathname + location.search === ${JSON.stringify(path)} && !!document.querySelector(${JSON.stringify(ready)})`).catch(() => false)) break;
        if (i > 100) throw new Error(`${path} did not load: is the dev server running? (npm start)`);
        await wait(100);
      }
      await run('await document.fonts.ready;');
      await wait(900);
    };
    // the "Resting on a ramp" step with its finished diagram
    const solve = `
      const chip = (sym) => [...document.querySelectorAll('.fbd-chip')].find((c) => c.querySelector('b').textContent === sym);
      const [ccw, cw] = document.querySelectorAll('.fbd-tools button');
      for (const [sym, btn, n] of [['N', ccw, 5], ['W', ccw, 9], ['f', cw, 5]]) { chip(sym).click(); for (let i = 0; i < n; i++) btn.click(); }
      document.querySelector('.btn-main').click();
      await new Promise((r) => setTimeout(r, 3000));
      window.scrollTo(0, 0);
      if (!document.querySelector('.btn-success')) throw new Error('the ramp step was not solved');`;
    const shapes = [['wide', 1280, 800, 1, false], ['narrow', 412, 860, 2, true]];
    // home pages first: once a lesson has been opened, the button says "Continue learning"
    for (const [shape, ...dims] of shapes) {
      await size(...dims);
      await open('/', '.hero-sub');
      await wait(2000); // the hero drawing finishes drawing itself
      await save(`${shape}-home.png`);
    }
    for (const [shape, ...dims] of shapes) {
      await size(...dims);
      await open('/courses/forces/free-body/?step=7', '.fbd-tools');
      await run(solve);
      await save(`${shape}-lesson.png`);
    }
  }
  ws.close();
} finally {
  chrome.removeAllListeners('exit');
  chrome.kill();
  await wait(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
