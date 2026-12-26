// Contact sheets of the furniture she can design. Needs a dev server (PORT).
// node tools/piece-sheet.cjs out.png sofa from=0 n=24 cols=6 size=220 [g=arm|*] [o='{"back":"tuft"}'] [turn=-1]   or: node tools/piece-sheet.cjs - audit [n=150] [kinds=sofa,bed]
const { chromium } = require('playwright'); const fs = require('fs'); const [out, what, ...rest] = process.argv.slice(2); const o = Object.fromEntries(rest.map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)); });
  await p.goto(`http://localhost:${process.env.PORT ?? 5199}/dev/pieces.html`); await p.waitForFunction(() => window.ready, null, { timeout: 80000 });
  if (what === 'audit') for (const k of (o.kinds ?? 'sofa,armchair,chair,table,coffee,bed,cabinet,shelf,lamp,stool,rug,mirror').split(',')) console.log(JSON.stringify(await p.evaluate(([k, n]) => window.audit(k, n), [k, +(o.n ?? 150)]), null, 1));
  else { const q = await p.evaluate((a) => window.sheet(...a), [what, +(o.from ?? 0), +(o.n ?? 24), +(o.cols ?? 6), +(o.size ?? 220), { g: o.g, o: o.o && JSON.parse(o.o), turn: +(o.turn ?? 1) }]); fs.writeFileSync(out, Buffer.from(q.url.split(',')[1], 'base64')); console.log(out, 'most', Math.max(...q.tris)); }
  await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 600)); process.exit(1); });
