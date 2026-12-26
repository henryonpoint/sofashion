// Contact sheets of the food, for checking by eye. Needs a dev server (PORT, 5199 by default).
// node tools/food-sheet.cjs out.png kind=whole|piece|dish|i|r [n=130] [cols=9] [k=0] [ids=tomato,onion] [up=24] [turn=0] [back=#2a2030]
const { chromium } = require('playwright'); const fs = require('fs'); const [out, ...rest] = process.argv.slice(2); const o = Object.fromEntries(rest.map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)])); const PORT = process.env.PORT ?? 5199;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: +(o.width ?? 1100), height: 600 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/dev/food.html`); await p.waitForFunction('window.ready', null, { timeout: 90000 }); const ids = o.ids?.split(',');
  if (o.kind === 'i' || o.kind === 'r') { console.log(await p.evaluate(([k, n, i]) => window.pics(k, n, i), [o.kind, +(o.n ?? 64), ids])); await p.screenshot({ path: out, fullPage: true }); await b.close(); return; }
  const g = await p.evaluate(([a, n, c, k, i, back, up, turn]) => window.sheet(a, n, c, k, i, back, up, turn), [o.kind, +(o.n ?? 130), +(o.cols ?? 9), +(o.k ?? 0), ids, o.back, o.up ? +o.up : undefined, o.turn ? +o.turn : undefined]); fs.writeFileSync(out, Buffer.from(g.url.split(',')[1], 'base64')); console.log('too heavy:', g.heavy.join(', ') || 'none'); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 500)); process.exit(1); });
