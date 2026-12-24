// Takes the small pictures on the choice buttons using the real character. usage: npx vite --port 5199 & node tools/thumbs.cjs (another port: PORT=5215)
const { chromium } = require('playwright'); const fs = require('fs');
const N = 128, COLS = 10;
const E = [0.2, 0.2, 1.24, 0.092];
const F = { shape: [0.56, 0.56, 1.235], nose: [0.24, 0.24, 1.16, 0.105], freckles: [0.38, 0.38, 1.2], mark: [0.38, 0.38, 1.19], eye: E, spark: [0.13, 0.13, 1.235, 0.09], brow: [0.2, 0.2, 1.295, 0.095], mouth: [0.21, 0.21, 1.145], lipFin: [0.19, 0.19, 1.145], teeth: [0.19, 0.19, 1.145], hair: [0.92, 0.92, 1.185], tex: [0.92, 0.92, 1.185], fringe: [0.6, 0.6, 1.295], fade: [0.92, 0.92, 1.185], lash: E, liner: E, shadow: [0.22, 0.22, 1.25, 0.095], blush: [0.44, 0.44, 1.2], sticker: [0.42, 0.42, 1.2], nailArt: [0.155, 0.155, 1.318, -0.108, 1], nailShape: [0.155, 0.155, 1.318, -0.108, 1], set: [0.44, 0.44, 1.215] };
const X = { nose: { mouth: 1 }, tex: { hair: 1 }, fade: { hair: 1, hairCol: 4 }, hair: { hairCol: 4 }, fringe: { hair: 1 }, teeth: { mouth: 0 }, lipFin: { mouth: 1, lipCol: 3 }, shadow: { lash: 1 }, liner: { lash: 0 }, shape: { fringe: 3, hair: 4 }, mark: { mouth: 1 }, blush: { mouth: 1 }, sticker: { mouth: 1, blush: 1 }, nailArt: { nails: 1, nailShape: 2, nailCol2: 0 }, nailShape: { nails: 0 }, set: { fringe: 3, hair: 13 } };
// Some designs show off better in other colors.
const V = { nailArt0: { nails: 0 }, nailArt1: { nails: 10, nailCol2: 8 }, nailArt2: { nails: 0, nailCol2: 8 }, nailArt3: { nails: 14, nailCol2: 4 }, nailArt5: { nails: 14, nailCol2: 8 }, nailArt7: { nails: 7, nailCol2: 4 }, nailArt8: { nails: 15 }, nailArt9: { nails: 8, nailCol2: 9 }, nailArt10: { nails: 8, nailCol2: 9 }, nailArt11: { nails: 14 }, nailArt12: { nails: 10, nailCol2: 8 }, liner5: { shadowCol: 6 }, liner6: { shadowCol: 5 }, lash9: { shadowCol: 3 }, shadow5: { shadowCol: 10 }, shadow7: { shadowCol: 12 }, brow8: {}, lipFin7: { lipCol: 6 } };
const turn = { nose: 0.6 };
const TALL = [1.08, 1.08, 1.235]; const FR = { hair5: TALL, hair7: TALL, hair8: TALL, hair14: TALL, hair15: TALL, hair17: TALL, hair18: TALL, hair21: TALL };
const HAIR = { hair4: 0.7, hair8: 0.7, hair13: 1.1, hair15: 0.75, hair16: -0.35, hair17: 1.1, hair19: 0.5, hair20: 0.6, hair21: 0.6 };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async () => { const p = await b.newPage({ viewport: { width: 480, height: 480 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://localhost:${process.env.PORT ?? 5199}/dev/girl.html`); await p.waitForFunction('window.ready', null, { timeout: 50000 }); return p; };
  const pages = await Promise.all([open(), open(), open()]);
  const jobs = (await pages[0].evaluate('window.picks')).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => [k, i]));
  const sets = await pages[0].evaluate('window.sets'); for (const [id, l] of sets) jobs.push([id, '', l]);
  const out = Array(jobs.length);
  await Promise.all(pages.map(async (p, q) => { for (let i = q; i < jobs.length; i += pages.length) { const [k, v, l] = jobs[i]; const kind = l ? 'set' : k; if (!F[kind]) throw new Error('no framing for ' + k); out[i] = await p.evaluate(([l, f, n, t]) => window.shot(l, f, n, t), [{ ...X[kind], ...V[k + v], ...(l ?? { [k]: v }) }, FR[k + v] ?? F[kind], N, HAIR[k + v] ?? turn[k] ?? 0]); } }));
  const url = await pages[0].evaluate(async ([out, N, C]) => { const c = document.createElement('canvas'); c.width = C * N; c.height = Math.ceil(out.length / C) * N; const x = c.getContext('2d'); for (let i = 0; i < out.length; i++) { const m = new Image(); m.src = out[i]; await m.decode(); x.drawImage(m, (i % C) * N, Math.floor(i / C) * N); } return c.toDataURL('image/webp', 0.84); }, [out, N, COLS]);
  fs.writeFileSync('public/girl/thumbs.webp', Buffer.from(url.split(',')[1], 'base64'));
  fs.writeFileSync('src/data/thumbs.json', JSON.stringify(Object.fromEntries(jobs.map(([k, v], i) => [k + v, i]))) + '\n');
  console.log(jobs.length, fs.statSync('public/girl/thumbs.webp').size); await b.close();
})().catch((e) => { console.log(e); process.exit(1); });
