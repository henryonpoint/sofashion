// Measures the top of everything she can sit or lie on, so pillows and throws lie on the real cushions and lean on the real back.
// Run again after adding or changing seats and beds (a test says so): node tools/rests.cjs [port]. Writes src/data/rests.json.
// One letter for each 5 cm: a height above `y` in centimetres (base 36), "." for past the edge, "#" for something in the way: a back, an arm, a post.
const { chromium } = require('playwright'); const fs = require('fs'); const PORT = process.argv[2] ?? 5199;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://localhost:${PORT}/dev/items.html`);
  const out = await p.evaluate(async () => {
    const { ITEMS } = await import('/src/view/build.ts'); const { buildProp } = await import('/src/view/build.ts'); const { takesRest } = await import('/src/game/rest.ts'); const G = 0.05; const all = {};
    for (const d of Object.values(ITEMS)) {
      if (!takesRest(d)) continue; const o = buildProp(d); o.updateMatrixWorld(true); const [w, , l] = d.size; const nx = Math.round(w / G); const nz = Math.round(l / G); const hits = Array.from({ length: nx * nz }, () => []); const seat = d.seats[0].p[1];
      o.traverse((m) => {
        const g = m.geometry; if (!g?.attributes.position || !m.isMesh) return; const P = g.attributes.position; const I = g.index; const n = I ? I.count : P.count; const v = [0, 1, 2].map(() => m.position.clone());
        for (let i = 0; i < n; i += 3) {
          v.forEach((q, k) => q.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(m.matrixWorld)); const [A, B, C] = v; const D = (B.x - A.x) * (C.z - A.z) - (C.x - A.x) * (B.z - A.z); if (Math.abs(D) < 1e-9) continue;
          const at = (q, n0) => Math.round((q + n0 * G / 2) / G - 0.5); const i0 = Math.max(0, at(Math.min(A.x, B.x, C.x), nx)); const i1 = Math.min(nx - 1, at(Math.max(A.x, B.x, C.x), nx)); const j0 = Math.max(0, at(Math.min(A.z, B.z, C.z), nz)); const j1 = Math.min(nz - 1, at(Math.max(A.z, B.z, C.z), nz));
          for (let a = i0; a <= i1; a++) for (let c = j0; c <= j1; c++) { const x = (a + 0.5) * G - nx * G / 2; const z = (c + 0.5) * G - nz * G / 2; const s = ((x - A.x) * (C.z - A.z) - (C.x - A.x) * (z - A.z)) / D; const t = ((B.x - A.x) * (z - A.z) - (x - A.x) * (B.z - A.z)) / D; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue; hits[c * nx + a].push(A.y + s * (B.y - A.y) + t * (C.y - A.y)); }
        }
      });
      // The top is the highest place near the seat with nothing over it. Canopies and lamps far above do not count.
      const top = hits.map((h) => { const under = h.filter((y) => y < seat + 0.24); const t = under.length ? Math.max(...under) : -9; if (h.some((y) => y >= seat + 0.24 && y < seat + 0.62)) return 9; return t > seat - 0.12 ? t : -9; });
      const ok = top.filter((t) => t > -9 && t < 9); if (!ok.length) { console.log('nothing', d.id); continue; } const y = Math.floor(Math.min(...ok) * 100) / 100;
      all[d.id] = { n: nx, y, t: top.map((t) => (t === -9 ? '.' : t === 9 ? '#' : Math.min(35, Math.round((t - y) * 100)).toString(36))).join('') };
    }
    return all;
  });
  fs.writeFileSync('src/data/rests.json', `{\n${Object.entries(out).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n')}\n}\n`); console.log(Object.keys(out).length, 'things,', fs.statSync('src/data/rests.json').size, 'bytes'); await b.close();
})().catch((e) => { console.log('FAILED', e.message.slice(0, 600)); process.exit(1); });
