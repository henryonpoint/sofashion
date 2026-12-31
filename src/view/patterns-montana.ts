import { N, fill, line, mixHex, rnd, type Pattern } from './pen';

/** Walls and floors from Montana: river stones, round logs, wide old boards, flagstones, wool plaid and little pines. */
type X = CanvasRenderingContext2D; type P = [number, number];
const M = (v: number): number => ((v % N) + N) % N;
/** Stones that fill the whole square without a seam: every spot of ground belongs to the nearest one. `wide` makes them lie flat. */
function stones(cols: number, rows: number, wide: number, gap: number, seed: number, each: (path: (grow: number) => void, u: number, v: number, r: number, i: number) => void, x: X): void {
  const at: P[] = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = i + j * cols + seed; at.push([M((i + (j % 2) * 0.5 + (rnd(k) - 0.5) * 0.62) * N / cols), M((j + 0.5 + (rnd(k + 77) - 0.5) * 0.6) * N / rows)]); }
  at.forEach(([u, v], i) => {
    let cell: P[] = [[-90, -90], [90, -90], [90, 90], [-90, 90]];
    at.forEach(([p, q], j) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { if (i === j && !a && !b) continue; const dx = (p + a - u) / wide; const dy = q + b - v; const L = Math.hypot(dx, dy); if (L > 180) continue; const h = L / 2; const side = (c: P): number => (c[0] / wide * dx + c[1] * dy) / L - h; const out: P[] = []; cell.forEach((c, n) => { const d = cell[(n + 1) % cell.length]!; const s = side(c); const t = side(d); if (s <= 0) out.push(c); if (s < 0 !== t < 0) { const k = s / (s - t); out.push([c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k]); } }); cell = out; } });
    if (cell.length < 3) return; const cx = cell.reduce((s, c) => s + c[0], 0) / cell.length; const cy = cell.reduce((s, c) => s + c[1], 0) / cell.length; const r = cell.reduce((s, c) => s + Math.hypot(c[0] - cx, c[1] - cy), 0) / cell.length;
    for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { if (u + a < -90 || u + a > N + 90 || v + b < -90 || v + b > N + 90) continue; const path = (grow: number): void => { const k = 1 - (gap - grow) / r; const c = cell.map(([p, q]): P => [u + a + cx + (p - cx) * k, v + b + cy + (q - cy) * k]); x.beginPath(); c.forEach((p, n) => { const e = c[(n + 1) % c.length]!; const m: P = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2]; const o = c[(n + c.length - 1) % c.length]!; if (!n) x.moveTo((o[0] + p[0]) / 2, (o[1] + p[1]) / 2); x.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); x.closePath(); }; each(path, u + a + cx, v + b + cy, r, i); }
  });
}
const STONE = ['#8d8379', '#b9a78e', '#7c858b', '#a08a74', '#cbbfad', '#93897f', '#6f7276', '#b08d6c'];
const pine = (x: X, u: number, v: number, s: number): void => { for (const [y, w, h] of [[0, 0.34, 0.42], [-0.26, 0.27, 0.38], [-0.5, 0.19, 0.36]] as const) { x.beginPath(); x.moveTo(u, v + (y - h) * s); x.quadraticCurveTo(u + w * 0.4 * s, v + (y - 0.12) * s, u + w * s, v + y * s); x.quadraticCurveTo(u, v + (y + 0.07) * s, u - w * s, v + y * s); x.quadraticCurveTo(u - w * 0.4 * s, v + (y - 0.12) * s, u, v + (y - h) * s); x.fill(); } x.fillRect(u - s * 0.03, v, s * 0.06, s * 0.14); };
const MONTANA: Record<string, Pattern> = {
  riverstone: { size: 1.45, fine: true, draw: (x, a, b) => {
    fill(x, b); x.globalAlpha = 0.3; for (let i = 0; i < 500; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#4a423a'; x.fillRect(rnd(i) * N, rnd(i + 600) * N, 1.3, 1.3); } x.globalAlpha = 1;
    stones(5, 7, 1.45, 3.2, 3, (path, u, v, r, i) => {
      const c = mixHex(a, STONE[Math.floor(rnd(i + 5) * STONE.length)]!, 0.5); x.fillStyle = mixHex(b, '#2f2822', 0.42); x.save(); x.translate(0, 1.6); path(0.6); x.fill(); x.restore(); const g = x.createLinearGradient(0, v - r, 0, v + r); g.addColorStop(0, mixHex(c, '#ffffff', 0.24)); g.addColorStop(0.5, c); g.addColorStop(1, mixHex(c, '#2f2822', 0.26)); x.fillStyle = g; path(0); x.fill(); x.save(); path(0); x.clip();
      for (let k = 0; k < 14; k++) { x.globalAlpha = 0.24; x.fillStyle = k % 2 ? '#ffffff' : '#3a322b'; x.beginPath(); x.arc(u + (rnd(i * 31 + k) - 0.5) * r * 2, v + (rnd(i * 17 + k + 40) - 0.5) * r * 1.5, 0.6 + rnd(k + i) * 0.9, 0, 7); x.fill(); }
      if (i % 3 === 0) { x.globalAlpha = 0.3; x.strokeStyle = '#ffffff'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(u - r * 1.3, v + (rnd(i) - 0.5) * r); x.quadraticCurveTo(u, v + (rnd(i + 3) - 0.5) * r * 1.4, u + r * 1.3, v + (rnd(i + 9) - 0.5) * r); x.stroke(); } x.globalAlpha = 0.28; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(u - r * 0.15, v - r * 0.42, r * 0.62, r * 0.17, -0.06, 0, 7); x.fill(); x.restore(); x.globalAlpha = 1;
    }, x);
  } },
  flagstone: { size: 1.9, fine: true, draw: (x, a, b) => {
    fill(x, b); stones(3, 4, 1.35, 3, 41, (path, u, v, r, i) => { const c = mixHex(a, STONE[Math.floor(rnd(i + 2) * STONE.length)]!, 0.28); x.fillStyle = mixHex(b, '#2f2822', 0.35); path(1.2); x.fill(); x.fillStyle = c; path(0); x.fill(); x.save(); path(0); x.clip(); for (let k = 0; k < 7; k++) { x.globalAlpha = 0.13; x.fillStyle = k % 2 ? '#ffffff' : '#3a322b'; x.beginPath(); x.ellipse(u + (rnd(i * 7 + k) - 0.5) * r * 1.8, v + (rnd(i * 5 + k + 9) - 0.5) * r * 1.6, r * (0.2 + rnd(k) * 0.35), r * 0.12, rnd(k + i) * 3, 0, 7); x.fill(); } x.restore(); x.globalAlpha = 1; }, x);
  } },
  logwall: { size: 1.5, fine: true, draw: (x, a, b) => {
    const n = 6; const h = N / n; const chink = 6.5; for (let i = 0; i < n; i++) {
      const y = i * h; const c = mixHex(a, i % 2 ? '#ffe2b8' : '#7a4a2a', rnd(i + 3) * 0.16); const g = x.createLinearGradient(0, y, 0, y + h - chink); for (const [k, q] of [[0, mixHex(c, '#2f1a0e', 0.42)], [0.16, mixHex(c, '#2f1a0e', 0.06)], [0.36, mixHex(c, '#fff2da', 0.3)], [0.62, c], [0.86, mixHex(c, '#2f1a0e', 0.3)], [1, mixHex(c, '#2f1a0e', 0.55)]] as const) g.addColorStop(k, q); x.fillStyle = g; x.fillRect(0, y, N, h - chink);
      x.lineWidth = 0.9; for (let k = 0; k < 7; k++) { x.globalAlpha = 0.16 + rnd(k + i * 9) * 0.16; x.strokeStyle = k % 3 ? '#4a2a16' : '#fff0d6'; const v = y + (k + 0.8) / 8 * (h - chink); x.beginPath(); for (let u = 0; u <= N; u += 6) x.lineTo(u, v + Math.sin(u / N * Math.PI * 2 * (1 + k % 2) + i * 2 + k) * 1.5); x.stroke(); }
      for (let k = 0; k < 2; k++) if (rnd(i * 4 + k) > 0.4) { const u = 20 + rnd(i * 7 + k * 3) * (N - 40); const v = y + h * (0.32 + rnd(i + k * 5) * 0.24); x.globalAlpha = 0.5; x.fillStyle = mixHex(c, '#3a1f10', 0.6); x.beginPath(); x.ellipse(u, v, 4.4, 2.7, 0, 0, 7); x.fill(); x.globalAlpha = 0.35; x.strokeStyle = '#4a2a16'; for (const r of [1.6, 2.4]) { x.beginPath(); x.ellipse(u, v, 4.4 * r, 2.7 * r, 0, 0, 7); x.stroke(); } }
      x.globalAlpha = 1; x.fillStyle = mixHex(b, '#3a2a1c', 0.34); x.fillRect(0, y + h - chink, N, chink); x.fillStyle = b; x.fillRect(0, y + h - chink + 1.7, N, chink - 2.7);
    }
  } },
  wideplank: { size: 1.7, fine: true, draw: (x, a, b) => {
    const n = 6; const w = N / n; for (let i = 0; i < n; i++) {
      const c = mixHex(a, i % 2 ? '#fff0d8' : b, 0.04 + rnd(i + 4) * 0.2); x.fillStyle = c; x.fillRect(0, i * w, N, w); const cut = M(i * 101 + 30); x.lineWidth = 0.9;
      for (let k = 0; k < 9; k++) { x.strokeStyle = mixHex(c, b, 0.35 + rnd(k + i) * 0.3); x.globalAlpha = 0.5; const v = i * w + (k + 0.6) * w / 9.2; x.beginPath(); for (let u = 0; u <= N; u += 5) x.lineTo(u, v + Math.sin(u / N * Math.PI * 2 * (1 + i % 2) + i + k * 0.35) * (2.2 - Math.abs(k - 4) * 0.35)); x.stroke(); }
      if (i % 2) { const u = M(cut + 90); const v = i * w + w * 0.5; x.globalAlpha = 0.65; x.fillStyle = mixHex(c, '#3a2010', 0.55); x.beginPath(); x.ellipse(u, v, 5, 3.4, 0, 0, 7); x.fill(); x.strokeStyle = mixHex(c, '#3a2010', 0.4); for (const r of [1.7, 2.6]) { x.beginPath(); x.ellipse(u, v, 5 * r, 3.4 * r, 0, 0, 7); x.stroke(); } } x.globalAlpha = 1;
      x.fillStyle = mixHex(b, '#24150c', 0.45); x.fillRect(0, i * w, N, 1.6); x.fillRect(cut, i * w, 1.6, w); x.fillStyle = mixHex(c, '#ffffff', 0.3); x.fillRect(0, i * w + 1.6, N, 1); for (const u of [cut - 7, cut + 8]) for (const v of [0.22, 0.78]) { x.fillStyle = mixHex(b, '#24150c', 0.5); x.beginPath(); x.arc(M(u), (i + v) * w, 1.5, 0, 7); x.fill(); }
    }
  } },
  woolplaid: { size: 0.85, fine: true, draw: (x, a, b) => {
    fill(x, a); const band = (o: number, w: number, k: number, c: string): void => { x.globalAlpha = k; x.fillStyle = c; x.fillRect(o, 0, w, N); x.fillRect(0, o, N, w); }; band(20, 88, 0.34, b); band(148, 88, 0.34, b); band(60, 8, 0.4, '#ffffff'); band(188, 8, 0.4, '#ffffff'); band(124, 5, 0.75, b); band(252, 4, 0.75, b); band(0, 1, 0.75, b);
    x.globalAlpha = 0.09; x.strokeStyle = '#ffffff'; x.lineWidth = 1; for (let i = -N; i < N; i += 4) line(x, [i, 0, i + N, N]); x.globalAlpha = 0.06; x.strokeStyle = '#2a1a10'; for (let i = -N + 2; i < N; i += 4) line(x, [i, 0, i + N, N]); x.globalAlpha = 1;
  } },
  pinewood: { size: 1.25, fine: true, draw: (x, a, b) => {
    fill(x, a); const at = [[34, 78, 58], [98, 66, 44], [160, 84, 62], [222, 62, 42], [66, 196, 46], [128, 214, 60], [194, 194, 48], [250, 214, 58], [2, 150, 34], [100, 132, 30], [212, 134, 32]] as const;
    at.forEach(([u, v, s], i) => { x.fillStyle = mixHex(a, b, i > 7 ? 0.38 : i % 3 ? 0.8 : 1); for (const p of [-N, 0, N]) for (const q of [-N, 0, N]) if (u + p > -40 && u + p < N + 40 && v + q > -20 && v + q < N + 70) pine(x, u + p, v + q, s); });
    x.fillStyle = mixHex(a, b, 0.42); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(8 + rnd(i + 60) * 240, 8 + rnd(i + 90) * 240, 1.3 + rnd(i) * 0.8, 0, 7); x.fill(); }
  } },
};
export default MONTANA;
