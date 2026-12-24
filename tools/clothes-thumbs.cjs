// Takes the small pictures of the clothes for the wardrobe and the shop. usage: npx vite --port 5211 & node tools/clothes-thumbs.cjs [port]
const { chromium } = require('playwright'); const fs = require('fs');
const N = 96, COLS = 10, OUT = 'public/doll/clothes.webp';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 480 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://localhost:${process.argv[2] || 5211}/dev/doll.html`); await p.waitForFunction('window.ready', null, { timeout: 50000 });
  const ids = await p.evaluate('CLOTHES.map((c) => c.id)');
  const url = await p.evaluate(async ([ids, N, C]) => {
    const c = document.createElement('canvas'); c.width = C * N; c.height = Math.ceil(ids.length / C) * N; const x = c.getContext('2d');
    for (const [i, id] of ids.entries()) { const m = new Image(); m.src = await window.piece(id, 0, N); await m.decode(); x.drawImage(m, (i % C) * N, Math.floor(i / C) * N); }
    return c.toDataURL('image/webp', 0.9);
  }, [ids, N, COLS]);
  fs.writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); fs.writeFileSync('src/data/clothes-thumbs.json', JSON.stringify(Object.fromEntries(ids.map((id, i) => [id, i]))) + '\n');
  console.log(ids.length, fs.statSync(OUT).size); await b.close();
})().catch((e) => { console.log(e); process.exit(1); });
