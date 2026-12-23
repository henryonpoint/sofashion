// Takes the small pictures on the choice buttons using the real character. usage: npx vite --port 5199 & node tools/thumbs.cjs
const { chromium } = require('playwright'); const fs = require('fs');
const N = 128, COLS = 10;
const E = [0.143, 0.143, 1.513, 0.066];
const F = { shape: [0.402, 0.402, 1.51], nose: [0.172, 0.172, 1.456, 0.075], freckles: [0.215, 0.215, 1.467], mark: [0.215, 0.215, 1.46], eye: [0.155, 0.155, 1.514, 0.07], spark: [0.093, 0.093, 1.51, 0.065], brow: [0.143, 0.143, 1.553, 0.068], mouth: [0.151, 0.151, 1.42], lipFin: [0.122, 0.122, 1.42], teeth: [0.122, 0.122, 1.42], hair: [0.82, 0.82, 1.45], tex: [0.82, 0.82, 1.45], fringe: [0.43, 0.43, 1.553], fade: [0.82, 0.82, 1.45], lash: [0.165, 0.165, 1.518, 0.074], liner: [0.165, 0.165, 1.518, 0.074], shadow: [0.158, 0.158, 1.52, 0.068], blush: [0.29, 0.29, 1.475], sticker: [0.29, 0.29, 1.475] };
const X = { nose: { mouth: 1 }, tex: { hair: 1 }, fade: { hair: 1, hairCol: 4 }, hair: { hairCol: 4 }, fringe: { hair: 1 }, teeth: { mouth: 0 }, lipFin: { mouth: 1, lipCol: 3 }, shadow: { lash: 1 }, liner: { lash: 0 }, shape: { fringe: 3, hair: 4 }, mark: { mouth: 1 }, blush: { mouth: 1 }, sticker: { mouth: 1, blush: 1 } };
const turn = { nose: 0.6, pony: 0.5 };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async () => { const p = await b.newPage({ viewport: { width: 480, height: 480 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://localhost:5199/dev/girl.html'); await p.waitForFunction('window.ready', null, { timeout: 50000 }); return p; };
  const pages = await Promise.all([open(), open(), open()]);
  const jobs = (await pages[0].evaluate('window.picks')).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => [k, i]));
  const out = Array(jobs.length);
  await Promise.all(pages.map(async (p, q) => { for (let i = q; i < jobs.length; i += pages.length) { const [k, v] = jobs[i]; if (!F[k]) throw new Error('no framing for ' + k); out[i] = await p.evaluate(([l, f, n, t]) => window.shot(l, f, n, t), [{ ...X[k], [k]: v }, F[k], N, k === 'hair' && [4, 8].includes(v) ? 0.7 : turn[k] ?? 0]); } }));
  const url = await pages[0].evaluate(async ([out, N, C]) => { const c = document.createElement('canvas'); c.width = C * N; c.height = Math.ceil(out.length / C) * N; const x = c.getContext('2d'); for (let i = 0; i < out.length; i++) { const m = new Image(); m.src = out[i]; await m.decode(); x.drawImage(m, (i % C) * N, Math.floor(i / C) * N); } return c.toDataURL('image/webp', 0.84); }, [out, N, COLS]);
  fs.writeFileSync('public/girl/thumbs.webp', Buffer.from(url.split(',')[1], 'base64'));
  fs.writeFileSync('src/data/thumbs.json', JSON.stringify(Object.fromEntries(jobs.map(([k, v], i) => [k + v, i]))) + '\n');
  console.log(jobs.length, fs.statSync('public/girl/thumbs.webp').size); await b.close();
})().catch((e) => { console.log(e); process.exit(1); });
