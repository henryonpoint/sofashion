// Takes the small pictures of the clothes for the wardrobe and the shop. usage: npx vite --port 5211 & node tools/clothes-thumbs.cjs [port] [add | redo=id,id]. With `add` only the missing ones are drawn, behind those already there; `redo` draws the named ones again in their places.
const { chromium } = require('playwright'); const fs = require('fs');
const N = 96, COLS = 10, OUT = 'public/doll/clothes.webp';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 480 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://localhost:${process.argv[2] || 5211}/dev/doll.html`); await p.waitForFunction('window.ready', null, { timeout: 50000 });
  const ids = await p.evaluate('CLOTHES.map((c) => c.id)');
  const FILE = 'src/data/clothes-thumbs.json'; const redo = (process.argv[3] ?? '').startsWith('redo=') ? process.argv[3].slice(5).split(',') : []; const add = process.argv[3] === 'add' || redo.length > 0; const old = add ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}; const at = Object.fromEntries(Object.entries(old).filter(([id]) => ids.includes(id)));
  let n = Math.max(-1, ...Object.values(at)) + 1; const fresh = ids.filter((id) => !(id in at)); for (const id of fresh) at[id] = n++; fresh.push(...redo); const before = add ? 'data:image/webp;base64,' + fs.readFileSync(OUT).toString('base64') : '';
  const url = await p.evaluate(async ([ids, N, C, at, n, before]) => {
    const c = document.createElement('canvas'); c.width = C * N; c.height = Math.ceil(n / C) * N; const x = c.getContext('2d'); if (before) { const m = new Image(); m.src = before; await m.decode(); x.drawImage(m, 0, 0); }
    for (const id of ids) { const i = at[id]; const m = new Image(); m.src = await window.piece(id, 0, N); await m.decode(); x.clearRect((i % C) * N, Math.floor(i / C) * N, N, N); x.drawImage(m, (i % C) * N, Math.floor(i / C) * N); }
    return c.toDataURL('image/webp', 0.9);
  }, [fresh, N, COLS, at, n, before]);
  fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); fs.writeFileSync(FILE, JSON.stringify(at) + '\n');
  console.log(fresh.length, 'drawn of', ids.length, fs.statSync(OUT).size); await b.close();
})().catch((e) => { console.log(e); process.exit(1); });
