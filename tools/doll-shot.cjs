// Pictures of the walking girl for checking. Needs a dev server: npx vite --port 5211 --strictPort (or set PORT).
// node tools/doll-shot.cjs out.png '[{"pose":"walk","turn":0.6}]' [cell width] [cell height] [columns]        The choices are in dev/doll.ts (Shot).
const { chromium } = require('playwright'); const fs = require('fs'); const [out, shots, W = 300, H = 420, C = 5] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 1500)); });
  await p.goto(`http://localhost:${process.env.PORT ?? 5211}/dev/doll.html`); await p.waitForFunction('window.ready', null, { timeout: 50000 });
  if (process.env.MAKE) await p.evaluate((m) => window.make((0, eval)(m)), process.env.MAKE); // her own designs, worn as own:1, own:2 …
  console.log(JSON.stringify(await p.evaluate(([s, w, h, c]) => window.draw((0, eval)(s), w, h, c), [shots, +W, +H, +C])));
  const u = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 600)); process.exit(1); });
