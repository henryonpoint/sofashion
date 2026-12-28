// Pictures of cars for checking. Needs a dev server: npx vite --port 5211 --strictPort (or set PORT).
// node tools/cars-shot.cjs out.png '[{m:"mini",turn:35}]' [cell width] [cell height] [columns]        The choices are in dev/cars.ts (Shot).
const { chromium } = require('playwright'); const fs = require('fs'); const [out, shots, W = 420, H = 300, C = 3] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => { const t = m.text(); if (['error', 'warning'].includes(m.type()) && !/GPU stall|React/.test(t)) console.log(t.slice(0, 2500)); });
  await p.goto(`http://localhost:${process.env.PORT ?? 5211}/dev/cars.html`); await p.waitForFunction('window.ready', null, { timeout: 50000 });
  if (out === 'leak') console.log(JSON.stringify(await p.evaluate(() => window.leak()))); else { console.log(JSON.stringify(await p.evaluate(([s, w, h, c]) => window.draw((0, eval)(s), w, h, c), [shots, +W, +H, +C]))); const u = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); } await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 900)); process.exit(1); });
