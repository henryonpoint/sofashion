// Takes the small pictures of furniture, windows, curtains, doors and starter looks for the decorating tray.
// Needs a dev server: npx vite --port 5199 --strictPort (or set PORT). Then: node tools/item-thumbs.cjs
// Looks: node tools/item-thumbs.cjs looks=1 photographs every look in every kind of room (kind=bed,bath for some; big=path/name writes large pictures to look at, style=boho for some)
// Contact sheet for checking by eye: node tools/item-thumbs.cjs sheet=out.png [ids=sofa,lamp] [style=boho] [cols=6] [n=200] [col=2] [all=item-id] [own=a c=#aabbcc c2=#ffffff k=1]
const { chromium } = require('playwright'); const fs = require('fs');
const o = Object.fromEntries(process.argv.slice(2).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const PORT = process.env.PORT ?? 5199;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 300, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORT}/dev/items.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const shots = async (jobs, N, C, label, type, q, rows) => p.evaluate(([j, N, C, l, t, q, R]) => window.atlas(j, N, C, l, t, q, R), [jobs, N, C, label, type, q, rows]);
  const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  const all = await p.evaluate('window.jobs');
  if (o.pat) { save(o.sheet, await p.evaluate(([k]) => window.patterns(k, 110, 14), [o.pat])); await b.close(); return; }
  if (o.sheet) {
    let j = all; if (o.ids) j = j.filter((x) => o.ids.split(',').some((i) => x.key.startsWith(i))); if (o.style) j = j.filter((x) => x.styles.includes(o.style)); if (o.file) j = j.filter((x) => x.file === o.file);
    if (o.col) j = j.map((x) => ({ ...x, col: +o.col })); if (o.all) j = Array.from({ length: 7 }, (_, col) => ({ key: o.all, styles: [], col }));
    // own=slot: the same thing in every material. own={...}: her own choices, as they are saved.
    if (o.own) { const l = await p.evaluate('window.FINISHES'); j = o.own.startsWith('{') ? j.map((x) => ({ ...x, own: JSON.parse(o.own) })) : l.map((f) => ({ key: j[0].key, styles: [], own: { [o.own]: { f, c: o.c, c2: o.c2, k: +(o.k ?? 2) } } })); }
    save(o.sheet, await shots(j, +(o.n ?? 200), +(o.cols ?? 6), true, 'image/png')); console.log(j.length, 'things'); await b.close(); return;
  }
  if ('looks' in o) {
    // Every look in every kind of room it has furniture for, one sheet for each kind. All sheets together stay under the budget.
    const kinds = ['studio', 'living', 'dining', 'kitchen', 'bed', 'bath', 'powder', 'kids', 'open'].filter((k) => !o.kind || o.kind.split(',').includes(k)); const only = o.style?.split(',');
    if (o.big) { for (const k of kinds) { const g = await p.evaluate(([k, l]) => window.looks(k, 0, l), [k, only]); if (g) { save(`${o.big}-${k}.png`, g.url); console.log(k, Object.keys(g.at).join(' ')); } } await b.close(); return; }
    const old = JSON.parse(fs.readFileSync('src/data/look-thumbs.json', 'utf8')).kinds; const size = (f) => (fs.existsSync(f) ? fs.statSync(f).size : 0); const per = 690 * 1024 / 9;
    for (const k of kinds) { let g = null; for (const q of [0.74, 0.62, 0.5, 0.4, 0.3]) { g = await p.evaluate(([k, q]) => window.looks(k, q), [k, q]); if (!g || g.url.length * 0.75 < per) break; } const file = `looks-${k}.webp`; if (!g) { delete old[k]; if (fs.existsSync(`public/${file}`)) fs.unlinkSync(`public/${file}`); continue; } save(`public/${file}`, g.url); old[k] = { file, cols: g.cols, rows: g.rows, at: g.at }; console.log(k, Object.keys(g.at).length, 'looks', size(`public/${file}`), 'bytes'); }
    fs.writeFileSync('src/data/look-thumbs.json', JSON.stringify({ kinds: old }) + '\n'); console.log('together', Object.values(old).reduce((n, v) => n + size(`public/${v.file}`), 0), 'bytes'); await b.close(); return;
  }
  // Furniture: several sheets, each at most 2048 x 1792, so a phone only loads the ones it shows. Things on one shelf of the panel are on one sheet.
  const N = 128, C = 16, R = 14, per = C * R; const sheets = []; let bytes = 0;
  for (let i = 0; i * per < all.length; i++) { const f = `items${i ? `-${i + 1}` : ''}.webp`; const l = all.slice(i * per, (i + 1) * per); save(`public/${f}`, await shots(l, N, C, false, 'image/webp', 0.82, R)); sheets.push(f); bytes += fs.statSync(`public/${f}`).size; }
  for (let i = sheets.length; fs.existsSync(`public/items-${i + 1}.webp`); i++) fs.unlinkSync(`public/items-${i + 1}.webp`);
  fs.writeFileSync('src/data/item-thumbs.json', JSON.stringify({ cols: C, rows: R, per, sheets, at: Object.fromEntries(all.map((x, i) => [x.key, i])) }) + '\n');
  console.log(all.length, 'pictures on', sheets.length, 'sheets,', bytes, 'bytes'); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 500)); process.exit(1); });
