// Takes the small pictures of furniture, windows, curtains, doors and starter looks for the decorating tray.
// Needs a dev server: npx vite --port 5199 --strictPort (or set PORT). Then: node tools/item-thumbs.cjs
// Starter looks: node tools/item-thumbs.cjs looks=1 (add big=path/name to look at them large)
// Contact sheet for checking by eye: node tools/item-thumbs.cjs sheet=out.png [ids=sofa,lamp] [style=boho] [cols=6] [n=200] [col=2] [all=item-id] [own=a c=#aabbcc c2=#ffffff k=1]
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
  if (o.pat) { save(o.sheet, await p.evaluate(([k]) => window.patterns(k, 110, 14), [o.pat])); await b.close(); return; }
  if (o.sheet) {
    let j = all; if (o.ids) j = j.filter((x) => o.ids.split(',').some((i) => x.key.startsWith(i))); if (o.style) j = j.filter((x) => x.styles.includes(o.style)); if (o.file) j = j.filter((x) => x.file === o.file);
    if (o.col) j = j.map((x) => ({ ...x, col: +o.col })); if (o.all) j = Array.from({ length: 7 }, (_, col) => ({ key: o.all, styles: [], col }));
    // own=slot: the same thing in every material. own={...}: her own choices, as they are saved.
    if (o.own) { const l = await p.evaluate('window.FINISHES'); j = o.own.startsWith('{') ? j.map((x) => ({ ...x, own: JSON.parse(o.own) })) : l.map((f) => ({ key: j[0].key, styles: [], own: { [o.own]: { f, c: o.c, c2: o.c2, k: +(o.k ?? 2) } } })); }
    save(o.sheet, await shots(j, +(o.n ?? 200), +(o.cols ?? 6), true, 'image/png')); console.log(j.length, 'things'); await b.close(); return;
  }
  if ('looks' in o) {
    // Each starter look, photographed in the real room.
    const q = await b.newPage({ viewport: { width: 520, height: 520 } }); q.on('pageerror', (e) => console.log('ERR', e.message)); await q.goto(`http://localhost:${PORT}/?place=home`); await q.waitForFunction(() => window.w && document.querySelector('#splash.gone'), null, { timeout: 60000 }); await q.waitForTimeout(500);
    await q.addStyleTag({ content: '.hud,.pins,.panel,.deco-bar,.decorate-go{display:none!important}#game{grid-template:1fr 0/1fr 0!important}' }); const pics = []; const n = await q.evaluate(() => { window.w.setTime('day'); return window.looks.LOOKS.length; });
    for (let i = -1; i < n; i++) { await q.evaluate((i) => { const { d, LOOKS } = window.looks; d.begin(); d.look(LOOKS[Math.max(0, i)]); d.finish(); d.w.me.put([90, 90]); d.w.focus = { at: d.w.focus.at.clone().set(0, 1.25, 0), tall: 5.3, pitch: 24, yaw: 0, ease: 60 }; }, i); await q.waitForTimeout(i < 0 ? 2500 : 1500); if (i < 0) continue; const f = `data:image/png;base64,${(await q.screenshot()).toString('base64')}`; pics.push(f); if (o.big) save(`${o.big}-${i}.png`, f); }
    if (!o.big) save('public/looks.webp', await p.evaluate(async (l) => { const c = document.createElement('canvas'); c.width = 240 * l.length; c.height = 240; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; for (const [i, u] of l.entries()) { const m = new Image(); m.src = u; await m.decode(); x.drawImage(m, i * 240, 0, 240, 240); } return c.toDataURL('image/webp', 0.86); }, pics));
    await b.close(); return;
  }
  const N = 128, C = 14; save('public/items.webp', await shots(all, N, C, false, 'image/webp', 0.82));
  fs.writeFileSync('src/data/item-thumbs.json', JSON.stringify({ cols: C, rows: Math.ceil(all.length / C), at: Object.fromEntries(all.map((x, i) => [x.key, i])) }) + '\n');
  console.log(all.length, 'pictures', fs.statSync('public/items.webp').size, 'bytes'); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 500)); process.exit(1); });
