import { N, fill, line, mixHex, petals, rnd, wrap, type Draw, type Pattern } from './pen';

/** Tiles and stone for kitchens and bathrooms. First color is the tile, second the joint, vein or second tile. */
type X = CanvasRenderingContext2D;
const shade = (a: string, k: number): string => k < 0 ? mixHex(a, '#3a2f2a', -k) : mixHex(a, '#ffffff', k);
/** Rows of glazed tiles, each a little lighter or darker than the next. `push` moves every second row along. */
const tiles = (nx: number, ny: number, push: number, vary: number, gap: number, wobble = 0): Draw => (x, a, b) => {
  fill(x, b); const w = N / nx; const h = N / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = i + j * 31; const u = i * w + (j % 2 ? push * w : 0); const v = j * h; const k = (rnd(n) - 0.5) * vary; const q = (c: number): number => wobble * (rnd(n * 4 + c) - 0.5);
    const g = x.createLinearGradient(0, v, 0, v + h); g.addColorStop(0, shade(a, k + vary * 0.35)); g.addColorStop(0.45, shade(a, k)); g.addColorStop(1, shade(a, k - vary * 0.3));
    for (const o of u + w > N ? [0, -N] : [0]) { x.fillStyle = g; x.beginPath(); x.moveTo(u + o + gap + q(0), v + gap + q(1)); x.lineTo(u + o + w - gap + q(2), v + gap + q(3)); x.lineTo(u + o + w - gap + q(4), v + h - gap + q(5)); x.lineTo(u + o + gap + q(6), v + h - gap + q(7)); x.fill(); }
  }
};
/** One long soft vein across the sheet, meeting itself at the edges. */
const vein = (x: X, b: string, y: number, h: number, w: number, o: number, s: number): void => {
  const f = (i: number): number => { const t = i / N * Math.PI * 2; return y + i * s + Math.sin(t + y) * h + Math.sin(t * 3 + y * 2) * h * 0.32 + Math.sin(t * 7 + y) * h * 0.1; };
  const wide = (i: number): number => w * (0.12 + 0.75 * Math.sin(i / N * Math.PI * 2 + h) ** 2 + 0.25 * Math.sin(i / N * Math.PI * 6 + y) ** 2) / 2;
  x.fillStyle = b; x.globalAlpha = o; for (const d of [-2 * N, -N, 0, N, 2 * N]) { x.beginPath(); for (let i = 0; i <= N; i += 4) x.lineTo(i, f(i) + d - wide(i)); for (let i = N; i >= 0; i -= 4) x.lineTo(i, f(i) + d + wide(i)); x.fill(); }
  x.globalAlpha = 1;
};
const hexes = (n: number, m: number, gap: number, color: (i: number, j: number) => string, joint: string): ((x: X) => void) => (x) => {
  fill(x, joint); const w = N / n; const h = N / m; const r = w * 0.5774 - gap;
  for (let j = 0; j <= m; j++) for (let i = -1; i <= n; i++) { const u = i * w + (j % 2 ? w / 2 : 0); x.fillStyle = color((i + n) % n, j % m); x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(u + Math.sin(k * Math.PI / 3) * r, j * h + Math.cos(k * Math.PI / 3) * r * (h / (w * 0.866))); x.fill(); }
};
export default {
  zellige: { size: 0.8, fine: true, draw: tiles(8, 8, 0, 0.24, 0.7, 1.4) },
  subway: { size: 0.9, fine: true, draw: tiles(4, 10, 0.5, 0.09, 1) },
  stacked: { size: 0.9, fine: true, draw: tiles(12, 4, 0, 0.16, 0.8) },
  penny: { size: 0.32, fine: true, draw: (x, a, b) => { fill(x, b); for (let j = 0; j <= 14; j++) for (let i = 0; i <= 12; i++) { const n = (i % 12) + (j % 14) * 17; x.fillStyle = shade(a, (rnd(n) - 0.5) * 0.16); x.beginPath(); x.arc(i * N / 12 + (j % 2 ? N / 24 : 0), j * N / 14, 9, 0, 7); x.fill(); if (j % 2 && i === 0) { x.beginPath(); x.arc(-N / 24, j * N / 14, 9, 0, 7); x.fill(); } } } },
  /** Paint above, tiles with a ledge below. One repeat is taller than any wall, so there is one band of tiles. */
  halftile: { size: 5.4, fine: true, draw: (x, a, b) => {
    fill(x, a); const top = N - 57; const w = N / 27; const h = 57 / 12; x.fillStyle = mixHex(b, '#a89a8c', 0.35); x.fillRect(0, top, N, 57);
    for (let j = 0; j < 12; j++) for (let i = 0; i <= 27; i++) { x.fillStyle = shade(b, (rnd(i % 27 + j * 31) - 0.5) * 0.12); x.fillRect(i * w - (j % 2 ? w / 2 : 0) + 0.35, top + j * h + 0.35, w - 0.7, h - 0.7); }
    x.fillStyle = shade(b, -0.12); x.fillRect(0, top - 1, N, 1.4); x.fillStyle = shade(b, 0.35); x.fillRect(0, top - 2.6, N, 1.8);
  } },
  stoneslab: { size: 3.2, fine: true, draw: (x, a, b) => { fill(x, a); vein(x, b, 40, 26, 22, 0.08, 1); vein(x, b, 42, 26, 13, 0.1, 1); vein(x, b, 46, 26, 3.4, 0.6, 1); vein(x, b, 140, 20, 1.6, 0.45, 1); vein(x, b, 178, 34, 14, 0.09, -1); vein(x, b, 180, 34, 1.4, 0.42, -1); } },
  littlehex: { size: 0.6, fine: true, draw: (x, a, b) => hexes(12, 14, 0.7, (i, j) => { const c = (u: number, v: number): boolean => i === u && j === v; return c(3, 4) || c(9, 11) ? b : shade(a, (rnd(i + j * 13) - 0.5) * 0.1); }, mixHex(a, '#8d8176', 0.4))(x) },
  hexflower: { size: 0.7, fine: true, draw: (x, a, b) => hexes(12, 14, 0.7, (i, j) => { const ring = (u: number, v: number): boolean => { if (j === v) return i === u - 1 || i === u + 1; if (Math.abs(j - v) === 1) { const o = v % 2 ? 0 : -1; return i === u + o || i === u + o + 1; } return false; }; return ring(3, 4) || ring(9, 11) ? b : shade(a, (rnd(i + j * 13) - 0.5) * 0.08); }, mixHex(a, '#8d8176', 0.4))(x) },
  marblecheck: { size: 1.2, fine: true, draw: (x, a, b) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const dark = (i + j) % 2; x.save(); x.beginPath(); x.rect(i * 64, j * 64, 64, 64); x.clip(); x.fillStyle = shade(dark ? b : a, (rnd(i + j * 4) - 0.5) * 0.08); x.fillRect(i * 64, j * 64, 64, 64); x.translate(i * 64 + 32, j * 64 + 32); x.rotate(rnd(i * 4 + j) * 6); x.strokeStyle = dark ? shade(b, 0.4) : shade(a, -0.35); for (const [y, w, o] of [[-14, 5, 0.12], [-12, 1, 0.5], [12, 0.8, 0.4]] as const) { x.globalAlpha = o; x.lineWidth = w; x.beginPath(); for (let k = -48; k <= 48; k += 4) x.lineTo(k, y + Math.sin(k * 0.07 + i) * 7 + Math.sin(k * 0.21 + j) * 3); x.stroke(); } x.restore(); }
    x.globalAlpha = 0.35; x.strokeStyle = shade(b, -0.2); x.lineWidth = 1; for (let k = 0; k <= 4; k++) { line(x, [k * 64, 0, k * 64, N]); line(x, [0, k * 64, N, k * 64]); } x.globalAlpha = 1;
  } },
  /** Our own cement tile: a round flower in the middle and quarter rings that join up with the next tiles. */
  cement: { size: 0.8, fine: true, draw: (x, a, b) => {
    const m = mixHex(a, b, 0.42); const s = N / 2;
    for (const [u, v] of [[0, 0], [s, 0], [0, s], [s, s]] as const) { x.save(); x.beginPath(); x.rect(u, v, s, s); x.clip(); x.translate(u + s / 2, v + s / 2); x.fillStyle = shade(a, (rnd(u + v * 3) - 0.5) * 0.06); x.fillRect(-s / 2, -s / 2, s, s);
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { for (const [r, c] of [[46, b], [36, a], [30, m], [17, a], [11, b]] as const) { x.fillStyle = c; x.beginPath(); x.arc(p * s / 2, q * s / 2, r, 0, 7); x.fill(); } }
      x.fillStyle = b; petals(x, 4, 21, 15, 7); x.rotate(Math.PI / 4); x.fillStyle = m; petals(x, 4, 15, 9, 5); x.fillStyle = a; x.beginPath(); x.arc(0, 0, 8, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(0, 0, 4.5, 0, 7); x.fill(); x.restore(); }
    x.globalAlpha = 0.4; x.strokeStyle = mixHex(a, '#6a5d52', 0.5); x.lineWidth = 1; for (const k of [0, s, N]) { line(x, [k, 0, k, N]); line(x, [0, k, N, k]); } x.globalAlpha = 1;
  } },
  chips: { size: 1.2, fine: true, draw: (x, a, b) => {
    fill(x, a); const cs = [b, mixHex(b, a, 0.5), mixHex(b, '#7a6a5e', 0.5), mixHex(a, '#ffffff', 0.7), mixHex(b, '#c79a6b', 0.55)];
    for (let i = 0; i < 210; i++) { const r = 1.4 + rnd(i + 55) ** 2 * 8; x.fillStyle = cs[i % 5]!; wrap(x, [[rnd(i) * N, rnd(i + 999) * N, 1, i * 1.7]], () => { x.beginPath(); const n = 4 + i % 3; for (let k = 0; k < n; k++) { const q = r * (0.7 + 0.5 * rnd(i * 9 + k)); x.lineTo(Math.cos(k / n * 6.283) * q, Math.sin(k / n * 6.283) * q * 0.75); } x.fill(); }); }
  } },
  slate: { size: 2.4, fine: true, draw: (x, a, b) => {
    fill(x, b); const g = 1.1; const put = (n: number, u: number, v: number, w: number, h: number): void => { for (const d of u + w > N ? [0, -N] : [0]) { x.save(); x.beginPath(); x.rect(u + d + g, v + g, w - 2 * g, h - 2 * g); x.clip(); x.fillStyle = shade(a, (rnd(n * 7) - 0.5) * 0.24); x.fillRect(u + d, v, w, h); for (let i = 0; i < 16; i++) { x.globalAlpha = 0.045; x.fillStyle = i % 2 ? '#ffffff' : '#241f22'; x.beginPath(); x.ellipse(u + d + rnd(n * 13 + i) * w, v + rnd(n * 17 + i) * h, 16 + rnd(i + n) * 40, 4 + rnd(i * 3 + n) * 12, rnd(n + i) * 0.8 - 0.4, 0, 7); x.fill(); } x.globalAlpha = 0.35; x.strokeStyle = shade(a, 0.3); x.lineWidth = 0.6; for (let i = 0; i < 2; i++) { const y = v + (0.25 + rnd(n + i * 5) * 0.5) * h; x.beginPath(); for (let k = 0; k <= w; k += 6) x.lineTo(u + d + k, y + Math.sin(k * 0.09 + n + i) * 3 + Math.sin(k * 0.3 + n) * 1.2); x.stroke(); } x.restore(); } };
    let n = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) put(n++, i * 128 + (j % 2 ? 64 : 21), j * 64, 128, 64);
  } },
} satisfies Record<string, Pattern>;
