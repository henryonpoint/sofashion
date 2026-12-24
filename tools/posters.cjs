// Draws the wall posters (art in tools/posters/*.cjs) into public/posters.webp and src/data/posters.json.
// Needs fonts and opentype.js from npm in a folder outside the project (see ASSETS.md): FONTS=/tmp/fonts NODE_PATH=$(npm root -g) node tools/posters.cjs
// To look at some: node tools/posters.cjs look=out.png [ids=paris,roma] [cols=3] [k=1]
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright'); const { list, used } = require('./posters/kit.cjs');
for (const f of fs.readdirSync(path.join(__dirname, 'posters')).sort()) if (f !== 'kit.cjs') require(`./posters/${f}`);
const o = Object.fromEntries(process.argv.slice(2).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
/** Runs in the page: draws one poster and ages it: mottled paper, tiny misses in the ink, warmer edges, soft folds. */
async function print({ svg, w, h, age, paper, fold, seed }) {
  const m = new Image(); m.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await m.decode(); const big = new OffscreenCanvas(w * 2, h * 2); const b = big.getContext('2d'); b.drawImage(m, 0, 0, w * 2, h * 2);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h); const d = im.data; const p = [1, 3, 5].map((i) => parseInt(paper.slice(i, i + 2), 16));
  const hs = (i, j) => { let t = (i * 374761393 + j * 668265263 + seed * 97) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const no = (u, v) => { const i = Math.floor(u), j = Math.floor(v); let a = u - i, e = v - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - e) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * e; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4; const edge = Math.min(i, j, w - 1 - i, h - 1 - j); const cloud = no(i / 70, j / 70) * 0.6 + no(i / 19, j / 19) * 0.4;
    let miss = no(i / 2.3, j / 2.3) * 0.7 + no(i / 24, j / 24) * 0.3 > 0.945 - age * 0.07 ? 0.22 + age * 0.25 : 0;
    if (fold) { const q = Math.min(Math.abs(j - h / 2), Math.abs(i - w / 2) + 0.4); if (q < 1.2 && no(i / 5, j / 5) > 0.42) miss = Math.max(miss, 0.32); }
    if (edge < 5 && no(i / 6, j / 6) > 1.05 - age * 0.5 + edge * 0.08) miss = Math.max(miss, 0.6 * age + 0.1);
    const dim = 1 - age * (0.10 * (cloud - 0.45) + 0.10 * Math.exp(-edge / 26));
    for (let n = 0; n < 3; n++) { let v = d[k + n]; v += (p[n] - v) * (miss + age * 0.05); d[k + n] = v * dim * (n === 2 ? 1 - age * 0.05 * (1 + Math.exp(-edge / 40)) : 1); }
  }
  x.putImageData(im, 0, 0); return c;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto('about:blank'); await p.addScriptTag({ content: `window.print1=${print}` }); p.on('pageerror', (e) => console.log('ERR', e.message));
  const ids = o.ids?.split(','); const l = list.filter((q) => !ids || ids.includes(q.id)); const K = 0.56 * (o.k ?? 1); const G = 8;
  const jobs = l.map((q) => ({ id: q.id, svg: q.make(), w: Math.round(q.w * K), h: Math.round(q.h * K), age: q.age, paper: q.paper, fold: q.fold, seed: list.indexOf(q) + 1 })); let W, H; const spot = {};
  if (o.look) { const C = +(o.cols ?? 4); const cw = Math.max(...jobs.map((j) => j.w)) + 12, ch = Math.max(...jobs.map((j) => j.h)) + 12; W = C * cw; H = Math.ceil(jobs.length / C) * ch; jobs.forEach((j, i) => { j.x = i % C * cw + 6; j.y = Math.floor(i / C) * ch + 6; }); }
  else {
    // Upright ones in columns of one width, wide ones in rows at the end. A few pixels are repeated round each, so nothing bleeds in from the next.
    const up = jobs.filter((j) => j.h > j.w), wide = jobs.filter((j) => j.h <= j.w); const C = 7; let y = 0; up.forEach((j, i) => { j.x = i % C * (j.w + G * 2) + G; j.y = Math.floor(i / C) * (j.h + G * 2) + G; y = j.y + j.h + G; }); W = C * (up[0].w + G * 2); let x = G; let high = 0; for (const j of wide) { if (x + j.w + G > W) { x = G; y += high; } j.x = x; j.y = y + G; high = j.h + G * 2; x += j.w + G * 2; } H = y + high;
  }
  const url = await p.evaluate(async ([jobs, W, H, look, G, q]) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = look ? '#d9d2c8' : '#f3e7cf'; x.fillRect(0, 0, W, H);
    for (const j of jobs) { const t = await window.print1(j); if (!look) { x.drawImage(t, 0, 0, 1, j.h, j.x - G, j.y, G, j.h); x.drawImage(t, j.w - 1, 0, 1, j.h, j.x + j.w, j.y, G, j.h); x.drawImage(t, 0, 0, j.w, 1, j.x, j.y - G, j.w, G); x.drawImage(t, 0, j.h - 1, j.w, 1, j.x, j.y + j.h, j.w, G); } x.drawImage(t, j.x, j.y); }
    return c.toDataURL(look ? 'image/png' : 'image/webp', q);
  }, [jobs, W, H, !!o.look, G, +(o.q ?? 0.72)]);
  const out = o.look ?? 'public/posters.webp'; const data = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(out, data); if (!o.look) { for (const j of jobs) spot[`poster-${j.id}`] = [j.x, j.y, j.w, j.h]; fs.writeFileSync('src/data/posters.json', `${JSON.stringify({ w: W, h: H, at: spot })}\n`); }
  console.log(jobs.length, 'posters', W, 'x', H, data.length, 'bytes; fonts:', [...used].join(' ')); await b.close();
})().catch((e) => { console.log('FAILED', e.stack.slice(0, 700)); process.exit(1); });
