import type { Season } from '../../../game/types';
import { LIT, rnd, toner, type View, type X } from '../../../view/vista-kit';
import { FAR } from '../../../view/vista-more';
import { season } from '../nature';

/** What the mountain house looks out on: Lone Peak with snow on it all year, blue ranges beside it, dark pine woods with ski runs, a wide meadow with a creek, and big pines close by. It follows the season. */
type Tone = (c: string, k?: number) => string;
const GROUND: Record<Season, [string, string, string]> = { winter: ['#f5f9ff', '#dce8f8', '#c3d5ee'], spring: ['#a9cf7e', '#8fbd6c', '#c9dc9a'], summer: ['#bccb74', '#97b65f', '#d3d48c'], autumn: ['#dcc07a', '#c2a35e', '#e8d29a'] };
/** How far down the snow comes, 0 to 1 of the mountain. */
const SNOW: Record<Season, number> = { winter: 0.98, spring: 0.72, summer: 0.4, autumn: 0.55 };

/** A line of peaks: a rough saw of big and small teeth. */
function range(x: X, W: number, U: number, foot: number, tall: number, unit: number, rock: string, snow: string, seed: number): void {
  const top = (u: number): number => { let h = 0; const i0 = Math.floor(u / (U * unit)); for (let i = i0 - 2; i <= i0 + 3; i++) { const m = (i + rnd(i, seed) * 0.7) * U * unit; const w = U * unit * (0.8 + rnd(i, seed + 1) * 0.7); h = Math.max(h, tall * U * (0.5 + rnd(i, seed + 2) * 0.5) * (1 - Math.abs(u - m) / w)); } return foot - h - (rnd(Math.round(u / U * 60), seed) - 0.5) * U * 0.008; };
  const step = U * 0.0125; const line: [number, number][] = []; for (let u = -step; u <= W + step * 2; u += step) line.push([u, top(u)]);
  x.fillStyle = rock; x.beginPath(); x.moveTo(-step, foot + 2); for (const p of line) x.lineTo(...p); x.lineTo(W + step * 2, foot + 2); x.fill();
  x.fillStyle = snow; x.beginPath(); for (const p of line) x.lineTo(...p); for (let i = line.length - 1; i >= 0; i--) { const [u, v] = line[i]!; const h = foot - v; x.lineTo(u, v + Math.max(0, h - tall * U * 0.28) * (0.5 + (i % 3) * 0.22)); } x.fill();
}
/** The one mountain everybody knows here: a steep three-sided point with long shoulders, sun on the right side and blue shade on the left. */
function lone(x: X, u: number, foot: number, s: number, tone: Tone, t: string, se: Season): void {
  const P = (a: number, b: number): [number, number] => [u + a * s, foot - b * s]; const poly = (c: string, l: [number, number][]): void => { x.fillStyle = c; x.beginPath(); for (const [a, b] of l) x.lineTo(...P(a, b)); x.fill(); };
  const L: [number, number][] = [[-1.5, 0], [-1.28, 0.1], [-1.05, 0.17], [-0.86, 0.3], [-0.7, 0.34], [-0.5, 0.5], [-0.38, 0.56], [-0.24, 0.74], [-0.15, 0.83], [-0.07, 0.95], [0, 1]]; const R: [number, number][] = [[0, 1], [0.05, 0.94], [0.13, 0.86], [0.2, 0.76], [0.33, 0.64], [0.41, 0.55], [0.6, 0.42], [0.75, 0.36], [0.95, 0.22], [1.2, 0.14], [1.55, 0]];
  const rock = tone(se === 'summer' ? '#9d9aa6' : '#a3a4b4', 0.16); const dark = tone('#74799a', 0.16); const snow = t === 'sunset' ? '#ffd9c2' : tone('#ffffff', 0.02); const blue = t === 'sunset' ? '#c79bbd' : tone('#b9cdee', 0.06);
  const mid: [number, number][] = [[0, 1], [0.02, 0.84], [-0.05, 0.7], [0.03, 0.52], [-0.06, 0.34], [0.04, 0.16], [-0.04, 0]];
  poly(dark, [...L, ...mid]); poly(rock, [...R, ...[...mid].reverse()]);
  // Snow in long tongues down the gullies; deeper in the cold months.
  const low = 1 - SNOW[se]; for (const [side, c, c2] of [[L, blue, dark], [R, snow, rock]] as const) {
    const edge = side === L ? [...L] : [...R]; const at = (b: number): number => { const l = side === L ? edge : [...edge].reverse(); for (let i = 1; i < l.length; i++) if (l[i]![1] >= b) { const [a0, b0] = l[i - 1]!; const [a1, b1] = l[i]!; return a0 + (a1 - a0) * (b - b0) / (b1 - b0 || 1); } return 0; }; const core = (b: number): number => { for (let i = 1; i < mid.length; i++) if (mid[i]![1] <= b) { const [a0, b0] = mid[i - 1]!; const [a1, b1] = mid[i]!; return a0 + (a1 - a0) * (b - b0) / (b1 - b0 || 1); } return 0; };
    const pts: [number, number][] = []; for (let b = low; b <= 1.001; b += 0.05) pts.push([at(Math.min(1, b)), b]); const n = 11; const tips: [number, number][] = []; for (let i = 0; i <= n; i++) { const k = i / n; const b = Math.max(0.02, low + (i % 2 ? -0.13 : 0.08) * (0.7 + rnd(i, side === L ? 5 : 9))); const a0 = at(b); tips.push([a0 + (core(b) - a0) * k, b]); }
    poly(c, [...pts, ...mid.filter((q) => q[1] >= low), ...tips.reverse()]);
    // Bare ribs of rock look out of the snow.
    for (let i = 0; i < 9; i++) { const b = low + 0.06 + (0.92 - low) * rnd(i, side === L ? 21 : 31); const a0 = at(b); const a = a0 + (core(b) - a0) * (0.15 + rnd(i, 41) * 0.7); const k = side === L ? -1 : 1; const h = 0.05 + rnd(i, 51) * 0.09; poly(c2, [[a, b + h * 0.6], [a + k * 0.022, b], [a + k * 0.05, b - h], [a + k * 0.012, b - h * 0.5]]); }
  }
}
/** One pine, narrow and dark, with snow on its boughs in winter. */
function pine(x: X, u: number, v: number, s: number, c: string, d: string, snow: string | null, seed: number): void {
  const n = s > 60 ? 9 : s > 22 ? 6 : 4; const w = s * (0.2 + rnd(seed, 3) * 0.05); if (s > 22) { x.fillStyle = d; x.fillRect(u - s * 0.018, v - s * 0.1, s * 0.036, s * 0.1); }
  for (let i = 0; i < n; i++) { const k = i / n; const y = v - s * (0.06 + k * 0.8); const q = w * (1 - k * 0.88) * (0.9 + rnd(i, seed) * 0.25); const h = s * 0.2; x.fillStyle = i % 2 ? c : d; x.beginPath(); x.moveTo(u, y - h); x.lineTo(u + q, y + s * 0.02); x.lineTo(u + q * 0.5, y - s * 0.008); x.lineTo(u, y + s * 0.02); x.lineTo(u - q * 0.5, y - s * 0.008); x.lineTo(u - q, y + s * 0.02); x.fill(); if (snow) { x.fillStyle = snow; x.beginPath(); x.moveTo(u, y - h * 0.98); x.lineTo(u + q * 0.86, y - s * 0.004); x.lineTo(u + q * 0.34, y - s * 0.045); x.lineTo(u - q * 0.12, y - s * 0.028); x.lineTo(u - q * 0.7, y - s * 0.012); x.fill(); } }
}
/** One aspen: a white stem and a round crown of small leaves; bare in winter. */
function aspen(x: X, u: number, v: number, s: number, tone: Tone, se: Season, k: number, seed: number): void {
  x.strokeStyle = tone('#f1ece0', k); x.lineWidth = Math.max(1, s * 0.05); x.beginPath(); x.moveTo(u, v); x.lineTo(u + s * 0.03, v - s * 0.8); x.stroke(); if (se === 'winter') { x.lineWidth = Math.max(0.7, s * 0.02); for (let i = 0; i < 7; i++) { const y = v - s * (0.35 + i * 0.08); const d = i % 2 ? 1 : -1; x.beginPath(); x.moveTo(u + s * 0.02, y); x.lineTo(u + d * s * 0.2, y - s * 0.17); x.stroke(); } return; }
  const cols = { spring: ['#a8cf6a', '#c4e08a'], summer: ['#7fae52', '#a5c96b'], autumn: ['#e9a92e', '#ffd257'] }[se]; for (let i = 0; i < 16; i++) { const a = rnd(i, seed) * 6.28; const d = Math.sqrt(rnd(i, seed + 1)) * s * 0.24; x.fillStyle = tone(cols[i % 2]!, k); x.beginPath(); x.ellipse(u + s * 0.03 + Math.cos(a) * d, v - s * 0.66 + Math.sin(a) * d * 1.35, s * 0.09, s * 0.08, 0, 0, 7); x.fill(); }
}
const view: View = (x, W, H, y0, U, t) => {
  const tone = toner(t); const se = season(); const cold = se === 'winter'; const [g0, g1, g2] = GROUND[se]; const wide = W > U * 3; const foot = y0 + U * 0.05; const white = tone('#ffffff', 0.05);
  range(x, W, U, foot, 0.2, 0.3, tone('#8fa3c8', 0.45), tone('#f3f7ff', 0.3), 4); range(x, W, U, foot, 0.15, 0.22, tone('#8494b8', 0.32), tone('#f3f7ff', 0.2), 13);
  // The big sheet behind the deck has the mountain once, over the deck; a window has it in the middle.
  lone(x, wide ? W * PEAK.at : W * 0.37, foot + U * 0.02, wide ? U * 0.28 : Math.min(U * 0.33, W * 0.36), tone, t, se);
  // Pine woods on the lower slopes, with pale ski runs winding down through them.
  const slope = (u: number): number => foot + U * (0.0 + 0.026 * Math.sin(u / U * 3.1 + 1) + 0.018 * Math.sin(u / U * 7.3)); const wood = cold ? '#48687a' : se === 'autumn' ? '#4f7268' : '#4d7a66';
  x.fillStyle = tone(wood, 0.3); x.beginPath(); x.moveTo(0, foot + U * 0.2); for (let u = 0; u <= W + 8; u += U * 0.01) x.lineTo(u, slope(u) - (Math.round(u / (U * 0.01)) % 2 ? U * 0.02 : 0) - rnd(Math.round(u / U * 100), 6) * U * 0.012); x.lineTo(W + 8, foot + U * 0.2); x.fill();
  for (let i = 0; i < W / U * 5; i++) { const u = (i + rnd(i, 61) * 0.7) * U * 0.2; const v = slope(u) - U * 0.004; const d = rnd(i, 62) > 0.5 ? 1 : -1; x.fillStyle = tone(cold ? '#ffffff' : g2, 0.16); x.beginPath(); x.moveTo(u - U * 0.006, v); x.quadraticCurveTo(u + d * U * 0.03, v + U * 0.045, u + d * U * 0.01, v + U * 0.13); x.lineTo(u + d * U * 0.045, v + U * 0.13); x.quadraticCurveTo(u + d * U * 0.055, v + U * 0.045, u + U * 0.007, v); x.fill(); }
  const row = (y: number, size: number, k: number, gap: number, seed: number, gold: number): void => { for (let i = 0; i * U * gap < W + U * gap; i++) { const u = (i + (rnd(i, seed) - 0.5) * 0.8) * U * gap; const v = y + (rnd(i, seed + 1) - 0.5) * U * size * 0.35; const s = U * size * (0.75 + rnd(i, seed + 2) * 0.5); if (rnd(i, seed + 3) < gold) aspen(x, u, v, s * 0.86, tone, se, k, i + seed); else pine(x, u, v, s, tone(cold ? '#4f7f78' : '#4d8262', k), tone(cold ? '#39635f' : '#386a50', k), cold ? tone('#f7fbff', k * 0.5) : null, i + seed); } };
  row(foot + U * 0.075, 0.055, 0.24, 0.022, 70, 0.14); row(foot + U * 0.105, 0.07, 0.16, 0.03, 80, 0.24);
  // The meadow: soft waves of grass or snow, a creek that shines, a log cabin or two with a light on.
  x.fillStyle = tone(g1, 0.1); x.fillRect(0, foot + U * 0.1, W, H); for (let i = 0; i < 6; i++) { const y = foot + U * (0.115 + i * 0.07); x.fillStyle = tone([g0, g2, g1][i % 3]!, 0.1 - i * 0.015); x.beginPath(); x.moveTo(0, H); for (let u = 0; u <= W + 9; u += U * 0.03) x.lineTo(u, y + Math.sin(u / U * (2.2 - i * 0.2) + i * 2.1) * U * 0.018); x.lineTo(W + 9, H); x.fill(); }
  const creek = (u: number): void => { x.fillStyle = t === 'night' ? '#7f8ad0' : t === 'sunset' ? '#ffc8b0' : cold ? '#a9cdea' : '#7cc0de'; x.beginPath(); const side = (k: number): [number, number][] => Array.from({ length: 21 }, (_, i) => { const q = i / 20; const v = foot + U * (0.13 + q ** 1.5 * 0.42); return [u + U * (0.16 * Math.sin(q * 7) * (0.3 + q) + k * (0.004 + q * 0.028)), v]; }); for (const p of [...side(-1), ...side(1).reverse()]) x.lineTo(...p); x.fill(); };
  const hut = (u: number, v: number, s: number): void => { x.fillStyle = tone('#a4714a', 0.08); x.fillRect(u - s, v - s * 0.7, s * 2, s * 0.7); x.fillStyle = tone('#7f5438', 0.08); for (let i = 1; i < 4; i++) x.fillRect(u - s, v - s * 0.7 + i * s * 0.17, s * 2, s * 0.03); x.fillStyle = cold ? white : tone('#6a5a52', 0.08); x.beginPath(); x.moveTo(u - s * 1.25, v - s * 0.62); x.lineTo(u - s * 0.5, v - s * 1.35); x.lineTo(u + s * 0.5, v - s * 1.35); x.lineTo(u + s * 1.25, v - s * 0.62); x.fill(); x.fillStyle = t === 'day' ? tone('#ffe6b0', 0.05) : LIT; x.fillRect(u - s * 0.7, v - s * 0.52, s * 0.4, s * 0.3); x.fillRect(u + s * 0.3, v - s * 0.52, s * 0.4, s * 0.3); };
  if (wide) for (let i = 0; i < W / U / 1.7; i++) { creek(U * (0.8 + i * 1.7)); hut(U * (0.35 + i * 1.7), foot + U * 0.16, U * 0.034); } else { creek(W * 0.66); hut(W * 0.3, foot + U * 0.15, U * 0.026); }
  // Flowers in spring and summer, gold grass in autumn, soft blue shadows on snow.
  const bloom = se === 'spring' ? ['#f4c64e', '#8f7fd0', '#ffffff', '#e98fae'] : se === 'summer' ? ['#e4d47a', '#b9a4dc', '#fff3c4'] : se === 'autumn' ? ['#efd28c', '#b98f4c', '#e5b356'] : ['#cfdef4', '#ffffff', '#c6d8f2'];
  for (let i = 0; i < W / U * (cold ? 60 : 420); i++) { const q = rnd(i, 91) ** 1.4; const v = foot + U * (0.13 + q * 0.5); if (v > H) continue; const u = rnd(i, 92) * W; x.fillStyle = tone(bloom[i % bloom.length]!, 0.04); x.globalAlpha = cold ? 0.55 : 0.9; const r = U * (0.0018 + q * 0.006); x.beginPath(); x.ellipse(u, v, cold ? r * 9 : r, cold ? r * 1.1 : r * 0.9, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  // Close by: tall pines at both sides of a window, or a loose row of them in front of the deck.
  if (wide) row(foot + U * 0.34, 0.12, 0.05, 0.3, 120, 0.3); else { row(foot + U * 0.26, 0.1, 0.06, 0.24, 130, 0.35); for (const [a, s, b, q] of [[0.05, 0.42, 0.44, 1], [0.93, 0.5, 0.5, 2], [0.17, 0.3, 0.47, 3], [0.82, 0.27, 0.44, 4]] as const) pine(x, W * a, y0 + U * b, U * s, tone(cold ? '#4f7f78' : '#4a7d5c'), tone(cold ? '#36605c' : '#33644a'), cold ? tone('#fbfdff') : null, q); }
};
/** Where on the big sheet the mountain stands, 0 to 1 from the left. The house sets it so that it is over the deck. */
export const PEAK = { at: 0.5 };
FAR.lonepeak = view;
