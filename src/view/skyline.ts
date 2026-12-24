import type { TimeOfDay } from '../game/types';
import { mixHex } from './patterns';

/** The big city as seen from a high window: hazy towers far away, stone and glass nearer by, brick roofs with water towers in front, and thousands of warm lights at night. */
const rnd = (i: number, k = 1): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const AIR = {
  day: { sky: ['#7fb6dc', '#c3ddea', '#f3ead9'], haze: '#d9e4e8', dim: 0, tint: '#ffffff', lit: '#eaf3f7', on: 0.8 },
  sunset: { sky: ['#6f79b8', '#ee9c86', '#ffd48e'], haze: '#f2ad84', dim: 0.38, tint: '#85506e', lit: '#ffd98c', on: 0.4 },
  night: { sky: ['#0a1238', '#1d2c66', '#5a5796'], haze: '#2b3a72', dim: 0.76, tint: '#141d48', lit: '#ffd17c', on: 0.44 },
} as const;
const STONE = ['#c9b8a2', '#b4a99b', '#d6c8b4', '#a8b3bb', '#bfa28c', '#9eabb3', '#cdb59b']; const BRICK = ['#a4604b', '#b7785c', '#8d5546', '#c3a68b', '#99705c'];

function tower(x: CanvasRenderingContext2D, u: number, y: number, w: number, foot: number, c: string, t: TimeOfDay, k: number, seed: number): void {
  const A = AIR[t]; const base = mixHex(mixHex(c, A.tint, A.dim), A.haze, k); const side = mixHex(base, t === 'day' ? '#5f7285' : '#141a33', 0.16); const kind = Math.floor(rnd(seed, 4) * 6); const body: [number, number, number][] = [];
  if (kind < 3) { const s = foot - y; body.push([u + w * 0.3, y, w * 0.4], [u + w * 0.16, y + s * 0.13, w * 0.68], [u, y + s * 0.32, w]); } else body.push([u, y, w]);
  x.fillStyle = base; for (const [a, b, q] of body) x.fillRect(a, b, q, foot - b); x.fillStyle = side; for (const [a, b, q] of body) x.fillRect(a + q * 0.7, b, q * 0.3, foot - b);
  if (kind === 0) { x.fillStyle = base; x.beginPath(); x.moveTo(u + w * 0.38, y); x.lineTo(u + w / 2, y - w * 0.95); x.lineTo(u + w * 0.62, y); x.fill(); x.fillRect(u + w * 0.485, y - w * 1.5, w * 0.03, w * 0.7); } if (kind === 1) { x.fillStyle = base; x.beginPath(); x.ellipse(u + w / 2, y, w * 0.2, w * 0.26, 0, Math.PI, 0); x.fill(); x.fillRect(u + w * 0.49, y - w * 0.6, w * 0.02, w * 0.4); } if (kind === 4) { x.fillStyle = base; x.beginPath(); x.moveTo(u, y + 1); x.lineTo(u + w, y - w * 0.36); x.lineTo(u + w, y + 1); x.fill(); }
  // Windows in upright rows, some lit.
  const s = Math.max(3.2, w / (7 + Math.floor(rnd(seed, 5) * 5))); const glass = t === 'day' ? mixHex(base, '#6f8ba0', 0.42) : mixHex(base, '#0d1226', 0.45);
  for (const [i, [a, b, q]] of body.entries()) { const to = body[i + 1]?.[1] ?? foot; const n = Math.floor(q / s); const m = (q - n * s) / 2; for (let v = b + s * 0.8; v < to - s * 0.4; v += s * 1.45) for (let j = 0; j < n; j++) { const on = rnd(j * 7 + Math.round(v) * 13, seed) > A.on; x.fillStyle = on ? (t === 'day' ? mixHex(base, '#ffffff', 0.42) : rnd(j + v, seed + 3) > 0.82 ? '#fff2cc' : A.lit) : glass; x.globalAlpha = on && t !== 'day' ? 0.95 - k * 0.3 : 0.75 - k * 0.5; x.fillRect(a + m + j * s + s * 0.22, v, s * 0.56, s * 0.86); } }
  x.globalAlpha = 1; x.fillStyle = mixHex(base, '#ffffff', t === 'day' ? 0.3 : 0.1); for (const [a, b, q] of body) x.fillRect(a - 1, b, q + 2, Math.max(1.4, w * 0.02));
}
const SPAN = 3.1; const BAY = 1.02;
/** The river between the far side and this one opens now and then, with a long hanging bridge over it. */
const bay = (u: number, U: number): boolean => Math.abs((((u / U) % SPAN) + SPAN) % SPAN - BAY) < 0.23;
function river(x: CanvasRenderingContext2D, W: number, y0: number, U: number, t: TimeOfDay): void {
  const A = AIR[t]; const top = y0 + U * 0.1; const g = x.createLinearGradient(0, top, 0, y0 + U * 0.4); const c = { day: ['#c9dde4', '#8fb3c4'], sunset: ['#ffd3a0', '#a9789a'], night: ['#4a5484', '#1c2650'] }[t]; g.addColorStop(0, c[0]!); g.addColorStop(1, c[1]!); x.fillStyle = g; x.fillRect(0, top, W, U * 0.34);
  x.fillStyle = t === 'day' ? '#ffffff' : A.lit; for (let i = 0; i < W / U * 260; i++) { x.globalAlpha = 0.2 + rnd(i, 24) * 0.35; const v = rnd(i, 22); x.fillRect(rnd(i, 21) * W, top + v * U * 0.28, U * (0.006 + v * 0.02), Math.max(1, U * 0.002)); } x.globalAlpha = 1;
  const steel = mixHex(mixHex('#6f6a66', A.tint, A.dim), A.haze, 0.3); const by = y0 + U * 0.17; x.strokeStyle = steel; x.fillStyle = steel; x.lineCap = 'round';
  for (let k = -1; k * SPAN * U < W + U * 2; k++) { const m = (k * SPAN + BAY) * U; const a = U * 0.21; x.fillRect(m - U * 0.55, by, U * 1.5, U * 0.012); x.fillRect(m - U * 0.55, by + U * 0.018, U * 1.5, U * 0.004);
    const line = (f: () => void, w: number): void => { x.lineWidth = Math.max(1, U * w); x.beginPath(); f(); x.stroke(); }; const rope = (q: number): number => by - U * 0.012 - U * 0.15 * q * q;
    for (const s of [-1, 1]) { for (const e of [-1, 1]) x.fillRect(m + s * a + e * U * 0.013 - U * 0.005, by - U * 0.175, U * 0.01, U * 0.24); for (const v of [0.17, 0.11, 0.05]) x.fillRect(m + s * a - U * 0.016, by - U * v, U * 0.032, U * 0.008); line(() => { x.moveTo(m + s * a, by - U * 0.165); x.quadraticCurveTo(m + s * a * 1.8, by - U * 0.02, m + s * U * 0.55, by); }, 0.004); }
    line(() => { for (let i = -12; i <= 12; i++) { const q = i / 12; if (i === -12) x.moveTo(m - a, rope(q)); else x.lineTo(m + q * a, rope(q)); } }, 0.004); line(() => { for (let i = -11; i <= 11; i++) { x.moveTo(m + i / 12 * a, rope(i / 12)); x.lineTo(m + i / 12 * a, by); } }, 0.0014);
    if (t !== 'day') { x.fillStyle = A.lit; for (let i = -12; i <= 12; i++) { x.beginPath(); x.arc(m + i / 12 * a, rope(i / 12), Math.max(1, U * 0.0032), 0, 7); x.fill(); } x.fillStyle = steel; } }
}
/** Buildings from `y0`, where the city begins, down to the foot of the picture. `U` is the size of things. */
export function city(x: CanvasRenderingContext2D, W: number, H: number, y0: number, U: number, t: TimeOfDay): void {
  const A = AIR[t];
  const row = (seed: number, unit: number, tall: number, foot: number, cols: string[], k: number, open = false): void => { let u = -unit * rnd(seed); for (let i = 0; u < W; i++) { const w = unit * (0.62 + rnd(i, seed) * 0.62); const h = tall * (0.42 + rnd(i, seed + 1) ** 1.6 * 0.9); if (!open || !(bay(u, U) || bay(u + w, U) || bay(u + w / 2, U))) tower(x, u, foot - h, w, H, cols[Math.floor(rnd(i, seed + 2) * cols.length)]!, t, k, seed * 100 + i); u += w * (1 + rnd(i, seed + 6) * 0.16); } };
  row(11, U * 0.05, U * 0.3, y0 + U * 0.12, STONE, 0.8); river(x, W, y0, U, t); row(23, U * 0.075, U * 0.42, y0 + U * 0.2, STONE, 0.44, true); mist(x, W, y0 - U * 0.05, U * 0.36, A.haze, 0.5); row(37, U * 0.115, U * 0.47, y0 + U * 0.34, STONE, 0.16, true); mist(x, W, y0 + U * 0.12, U * 0.34, A.haze, 0.24);
  // Lower brick houses in front, with cornices and water towers.
  let u = -U * 0.05; for (let i = 0; u < W; i++) { const w = U * (0.16 + rnd(i, 71) * 0.12); const y = y0 + U * (bay(u + w / 2, U) ? 0.36 : 0.24 + rnd(i, 72) * 0.13); const c = mixHex(mixHex(BRICK[Math.floor(rnd(i, 73) * 5)]!, A.tint, A.dim), A.haze, 0.08); const s = U * 0.034; x.fillStyle = c; x.fillRect(u, y, w, H - y); x.fillStyle = mixHex(c, '#ffffff', 0.22); x.fillRect(u - 2, y, w + 4, U * 0.012);
    const n = Math.max(2, Math.floor(w / s)); const m = (w - n * s) / 2; for (let v = y + s * 0.9; v < H; v += s * 1.6) for (let j = 0; j < n; j++) { const on = rnd(j * 5 + Math.round(v), i + 80) > (t === 'day' ? 0.7 : 0.45); x.fillStyle = on ? (t === 'day' ? '#dfe9ee' : A.lit) : mixHex(c, '#1a2138', 0.5); x.fillRect(u + m + j * s + s * 0.24, v, s * 0.52, s * 0.9); x.fillStyle = mixHex(c, '#ffffff', 0.35); x.fillRect(u + m + j * s + s * 0.18, v + s * 0.9, s * 0.64, s * 0.09); }
    if (i % 2 === 0) { const q = U * 0.022; const X = u + w * (0.3 + rnd(i, 75) * 0.4); const wood = mixHex(mixHex('#8a6348', A.tint, A.dim), A.haze, 0.05); x.strokeStyle = mixHex(wood, '#1a1a24', 0.4); x.lineWidth = Math.max(1, U * 0.003); for (const e of [-0.8, 0, 0.8]) { x.beginPath(); x.moveTo(X + e * q, y); x.lineTo(X + e * q * 0.8, y - q * 1.5); x.stroke(); } x.fillStyle = wood; x.fillRect(X - q, y - q * 3.4, q * 2, q * 2); x.fillStyle = mixHex(wood, '#1a1a24', 0.3); x.beginPath(); x.moveTo(X - q * 1.15, y - q * 3.4); x.lineTo(X, y - q * 4.4); x.lineTo(X + q * 1.15, y - q * 3.4); x.fill(); x.fillRect(X + q * 0.35, y - q * 3.4, q * 0.65, q * 2); }
    u += w * 1.01; }
}
function mist(x: CanvasRenderingContext2D, W: number, y: number, h: number, c: string, a: number): void { const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `${c}00`); g.addColorStop(1, c); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, y, W, h); x.globalAlpha = 1; }
/** The sky above it. */
export function air(x: CanvasRenderingContext2D, W: number, y0: number, U: number, t: TimeOfDay): void {
  const S = AIR[t].sky; const g = x.createLinearGradient(0, 0, 0, y0 + U * 0.1); g.addColorStop(0, S[0]); g.addColorStop(0.62, S[1]); g.addColorStop(1, S[2]); x.fillStyle = g; x.fillRect(0, 0, W, y0 + U);
  const disc = (u: number, v: number, r: number, c: string, a: number): void => { const q = x.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, c); q.addColorStop(1, `${c}00`); x.globalAlpha = a; x.fillStyle = q; x.fillRect(u - r, v - r, r * 2, r * 2); x.globalAlpha = 1; };
  if (t === 'night') { for (let i = 0; i < W / 9; i++) { x.globalAlpha = 0.25 + rnd(i, 3) * 0.55; x.fillStyle = '#fff4dc'; const r = i % 7 ? 1 : 1.8; x.fillRect(rnd(i) * W, rnd(i, 2) * y0 * 0.8, r, r); } x.globalAlpha = 1; disc(W * 0.7, y0 * 0.3, U * 0.2, '#c9d2f2', 0.35); x.fillStyle = '#fbf3dc'; x.beginPath(); x.arc(W * 0.7, y0 * 0.3, U * 0.036, 0, 7); x.fill(); disc(W * 0.4, y0 + U * 0.1, U * 0.9, '#e0a878', 0.22); return; }
  if (t === 'sunset') { disc(W * 0.66, y0 - U * 0.06, U * 0.6, '#fff0b8', 0.85); x.fillStyle = '#fff6d6'; x.beginPath(); x.arc(W * 0.66, y0 - U * 0.09, U * 0.042, 0, 7); x.fill(); } else disc(W * 0.74, y0 * 0.24, U * 0.46, '#ffffff', 0.6);
  // Long thin clouds.
  x.fillStyle = t === 'day' ? '#ffffff' : '#ffd0b4'; for (let i = 0; i < 16; i++) { const u = rnd(i, 41) * W; const v = y0 * (0.12 + rnd(i, 42) * 0.7); const l = U * (0.12 + rnd(i, 43) * 0.26); for (let j = 0; j < 6; j++) { x.globalAlpha = 0.13; x.beginPath(); x.ellipse(u + (rnd(i * 9 + j, 44) - 0.5) * l, v + (rnd(i * 9 + j, 45) - 0.5) * U * 0.026, l * (0.3 + rnd(j + i, 46) * 0.5), U * (0.006 + rnd(i + j, 47) * 0.011), 0, 0, 7); x.fill(); } } x.globalAlpha = 1;
}
