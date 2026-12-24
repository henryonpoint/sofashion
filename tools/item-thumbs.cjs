// Takes the small pictures of furniture, windows, curtains, doors and starter looks for the decorating tray.
// Needs a dev server: npx vite --port 5199 --strictPort (or set PORT). Then: node tools/item-thumbs.cjs
// Contact sheet for checking by eye: node tools/item-thumbs.cjs sheet=out.png [ids=sofa,lamp] [style=boho] [cols=6] [n=200] [col=2] [all=item-id]
const { chromium } = require('playwright'); const fs = require('fs');
const o = Object.fromEntries(process.argv.slice(2).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const PORT = process.env.PORT ?? 5199;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 300, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/dev/items.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const shots = async (jobs, N, C, label, type, q) => p.evaluate(([j, N, C, l, t, q]) => window.atlas(j, N, C, l, t, q), [jobs, N, C, label, type, q]);
  const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  const all = await p.evaluate('window.jobs');
  if (o.sheet) {
    let j = all; if (o.ids) j = j.filter((x) => o.ids.split(',').some((i) => x.key.startsWith(i))); if (o.style) j = j.filter((x) => x.styles.includes(o.style)); if (o.file) j = j.filter((x) => x.file === o.file);
    if (o.col) j = j.map((x) => ({ ...x, col: +o.col })); if (o.all) j = Array.from({ length: 7 }, (_, col) => ({ key: o.all, styles: [], col }));
    save(o.sheet, await shots(j, +(o.n ?? 200), +(o.cols ?? 6), true, 'image/png')); console.log(j.length, 'things'); await b.close(); return;
  }
  const N = 128, C = 14; save('public/items.webp', await shots(all, N, C, false, 'image/webp', 0.82));
  fs.writeFileSync('src/data/item-thumbs.json', JSON.stringify({ cols: C, rows: Math.ceil(all.length / C), at: Object.fromEntries(all.map((x, i) => [x.key, i])) }) + '\n');
  console.log(all.length, 'pictures', fs.statSync('public/items.webp').size, 'bytes'); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 500)); process.exit(1); });
