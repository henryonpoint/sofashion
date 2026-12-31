import * as THREE from 'three';
import type { Season } from '../../../game/types';
import { resolveColor } from '../../../view/shapes';
import { blend, dice, mold, Mold, rgb } from '../../drive/mesh';

/** The lie of the land at the river ranch: meadow, river, hills, and the big peaks behind them. */
export type P3 = [number, number, number]; const { sin, cos, min, max, abs, floor, hypot, PI } = Math;
export const c = (n: string): string => resolveColor(n, []);
export const soft = (a: number, b: number, v: number): number => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i: number, j: number): number => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
export const noise = (x: number, z: number): number => { const [i, j] = [floor(x), floor(z)]; const [u, v] = [x - i, z - j]; const [a, b] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)]; return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
export const mix = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((v, i) => v + (b[i]! - v) * k);

/** Water level, and where the banks are for every x: the near one comes close at the landing and in the bay where one fishes. */
export const LEVEL = -0.3;
export const bankNear = (x: number): number => { const far = -13.2 + 0.7 * sin(x * 0.31); const a = far + (-4.7 - far) * soft(9.5, 14, x); const spit = a - 2.0 * soft(21.2, 22.6, x); return spit + (-1.15 - spit) * soft(25.2, 27.4, x); };
export const bankFar = (x: number): number => -26.5 + 1.3 * sin(x * 0.17 + 1) + 0.6 * sin(x * 0.41);
/** Metres into the river, below 0 on dry land. */
const into = (x: number, z: number): number => min(bankNear(x) - z, z - bankFar(x)) * (x > 20 && x < 28 ? 0.8 : 1);
/** The ground under everything. */
export function ground(x: number, z: number): number {
  const d = into(x, z); if (z > bankFar(x) - 1) { const wet = soft(-0.9, 1.6, d); return -1.05 * wet; }
  const back = bankFar(x) - z; return 0.1 + 0.35 * soft(0, 5, back) + soft(3, 80, back) * 5.4 * (0.65 + 0.7 * noise(x / 38 + 3, z / 30)) + 0.5 * noise(x / 9, z / 9) * soft(0, 8, back);
}

/** A soft skin over a net of points: `i` runs to the right as seen from outside, `j` runs down. `edge` mixes in the hard direction of each face, for rock. */
export function skin(m: Mold, nu: number, nv: number, at: (i: number, j: number) => P3, col: (i: number, j: number) => readonly number[], kind = 0, edge = 0): void {
  const w = nu + 1; const P: P3[] = []; const C: (readonly number[])[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(at(i, j)); C.push(col(i, j)); }
  const N = P.map((_, q): P3 => { const j = floor(q / w); const i = q % w; const g = (a: number, b: number): P3 => P[min(nv, max(0, b)) * w + min(nu, max(0, a))]!; const [a, b, u, d] = [g(i - 1, j), g(i + 1, j), g(i, j - 1), g(i, j + 1)]; const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [s, t, r] = [u[0] - d[0], u[1] - d[1], u[2] - d[2]]; const n: P3 = [y * r - z * t, z * s - x * r, x * t - y * s]; const l = hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; });
  m.room(nu * nv * 6); const tri = (l: number[]): void => { let f: P3 = [0, 0, 0]; if (edge) { const [a, b, d] = l.map((q) => P[q]!) as [P3, P3, P3]; const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [vx, vy, vz] = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; const n: P3 = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const k = hypot(...n) || 1; f = [n[0] / k, n[1] / k, n[2] / k]; } for (const q of l) { const n = N[q]!; m.v(...P[q]!, n[0] * (1 - edge) + f[0] * edge, n[1] * (1 - edge) + f[1] * edge, n[2] * (1 - edge) + f[2] * edge, C[q]!, kind); } };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * w + i; if ((i + j) % 2) { tri([o + w, o + w + 1, o + 1]); tri([o + w, o + 1, o]); } else { tri([o + w, o + w + 1, o]); tri([o + w + 1, o + 1, o]); } }
}

/** Colors of the meadow: green and gold in summer, wet green with last snow in spring. */
export const LOOK: Record<Season, { grass: string; grass2: string; gold: string; earth: string; line: number }> = {
  spring: { grass: '#9ccb74', grass2: '#7fb868', gold: '#c9cf86', earth: '#c7a684', line: 0.34 }, summer: { grass: '#a5c56c', grass2: '#86b160', gold: '#e2cd7c', earth: '#d3b58c', line: 0.56 },
  autumn: { grass: '#cdb869', grass2: '#b3a45c', gold: '#e6bf6c', earth: '#c9a47c', line: 0.46 }, winter: { grass: '#f2f6ff', grass2: '#e3ebfa', gold: '#eef3ff', earth: '#dfe3f0', line: 0.05 }
};
/** Meadow, banks and the far side, in one piece. `path(x, z)` is 0 to 1 where feet have worn the grass away. */
export function meadow(m: Mold, s: Season, path: (x: number, z: number) => number): void {
  m.fade = 0; const L = LOOK[s]; const [g1, g2, gold, earth, peb, wet, snow, moss] = [L.grass, L.grass2, L.gold, L.earth, '#cfc6bd', '#7f9a94', '#fbfdff', '#6fa05c'].map(rgb) as number[][];
  const col = (x: number, z: number): number[] => {
    let q = mix(g1!, g2!, noise(x / 5 + 9, z / 4)); q = mix(q, gold!, 0.75 * soft(0.45, 0.8, noise(x / 11 + 3, z / 7 + 5))); if (z < bankFar(x)) q = mix(q, moss!, s === 'winter' ? 0 : 0.5 * soft(6, 40, bankFar(x) - z));
    if (s === 'spring') q = mix(q, snow!, soft(0.62, 0.7, noise(x / 3.4 + 20, z / 2.6 + 4)) * 0.95); q = mix(q, earth!, path(x, z) * (s === 'winter' ? 0.75 : 0.9)); const d = into(x, z); q = mix(q, peb!, soft(-1.1, -0.45, d) * (s === 'winter' ? 0.45 : 0.95)); return mix(q, wet!, soft(-0.1, 1.2, d));
  };
  // Finer where she is, wider towards the hills.
  const X = (a: number, b: number, n: number) => (i: number): number => a + (b - a) * i / n; const Z = [34, 20, 10, 6, 4.4, 3.2, 2.2, 1.2, 0.3, -0.5, -1.2, -1.9, -2.7, -3.5, -4.3, -5.1, -5.9, -6.8, -7.8, -9, -10.4, -11.8, -12.8, -13.6, -14.4, -15.4, -17.5, -20.5, -23.5, -25, -26, -27, -28.4, -30.5, -34, -40, -49, -62, -80, -104, -130];
  for (const [a, b, n] of [[-120, -48, 14], [-48, 8, 56], [8, 44, 48], [44, 120, 14]] as const) { const f = X(a, b, n); skin(m, n, Z.length - 1, (i, j) => { const [x, z] = [f(i), Z[Z.length - 1 - j]!]; return [x, ground(x, z), z]; }, (i, j) => col(f(i), Z[Z.length - 1 - j]!), 6); }
}

/** One horn that stands alone, and the long chains on both sides of it. x, z, height, width, how sharp. */
const PEAKS: [number, number, number, number, number][] = [[26, -300, 50, 66, 1.12], [-14, -292, 25, 46, 1], [62, -296, 27, 50, 1], [-62, -316, 38, 62, 1.05], [-104, -300, 32, 60, 1], [-150, -310, 42, 70, 1.1], [-206, -300, 34, 66, 1], [112, -312, 37, 64, 1.05], [156, -300, 33, 58, 1], [206, -310, 41, 72, 1.1], [258, -300, 32, 66, 1], [-262, -306, 40, 70, 1]];
const rough = (x: number, z: number): number => { const r = (a: number, b: number): number => 1 - abs(2 * noise(a, b) - 1); return r(x / 34 + 7, z / 34) * 0.55 + r(x / 15, z / 15 + 3) * 0.3 + r(x / 7 + 5, z / 7) * 0.15; };
export const height = (x: number, z: number): number => { let y = 0; for (const [a, b, h, w, k] of PEAKS) { const lean = a === 26 ? 0.12 * (z - b) : 0; const d = hypot(x - a - lean, (z - b) * 0.85) / w; if (d < 1) y = max(y, h * (1 - d) ** k); } return y + (rough(x, z) - 0.55) * (4 + y * 0.42); };
/** Rock and snow. The peak in the middle keeps its snow all year. */
export function peaks(m: Mold, s: Season): void {
  m.fade = 0; const [rock, dark, warm, snow, blue, wood, alp] = ['#8f93b4', '#6d7199', '#b3a5b4', '#ffffff', '#d5e1f7', s === 'winter' ? '#a9bfd0' : s === 'autumn' ? '#7f8f66' : '#5f8f78', s === 'winter' ? '#e9f1fb' : s === 'autumn' ? '#cbb377' : '#9dbb80'].map(rgb) as number[][]; const line = LOOK[s].line;
  const nu = 168; const nv = 24; const at = (i: number, j: number): P3 => { const t = j / nv; const z = -322 + 150 * t ** 1.25; const x = (-300 + 600 * i / nu) * (1 - 0.25 * t) + (j % 2 ? 1.6 : 0); return [x, max(-6, height(x, z)), z]; };
  skin(m, nu, nv, at, (i, j) => { const [x, y, z] = at(i, j); const steep = hypot(height(x + 2.5, z) - height(x - 2.5, z), height(x, z + 2.5) - height(x, z - 2.5)) / 5; const n = noise(x / 6, z / 6); let q = mix(mix(rock!, dark!, soft(0.6, 1.4, steep + n * 0.4)), warm!, soft(0.5, 0.9, noise(x / 19 + 4, y / 5)) * 0.6); q = mix(q, mix(alp!, wood!, soft(0.35, 0.6, n)), 1 - soft(5, 13, y + n * 6)); const keep = abs(x - 26) < 40 ? min(line, 0.42) : line; const S = soft(-3, 3, y - keep * 48 - (n - 0.5) * 16 - (steep - 0.7) * 9 + (height(x - 3, z) < y ? 0 : 2)); return mix(q, mix(snow!, blue!, soft(0.5, 1.3, steep) * 0.7), S); }, 0, 0.62);
}
/** Dark hills in front of the peaks, with the forest already on them. */
export function foothills(m: Mold, s: Season): void {
  m.fade = 0; const [a, b, g] = (s === 'winter' ? ['#b4c9d6', '#93afbf', '#eef4fd'] : s === 'autumn' ? ['#6f8a62', '#56775c', '#d9b75e'] : s === 'spring' ? ['#76a874', '#5a916c', '#a9cf84'] : ['#699a6c', '#4f8467', '#b5c47a']).map(rgb) as number[][];
  const top = (x: number, z: number): number => soft(-104, -170, z) * (7.5 + 9 * noise(x / 46 + 11, z / 60)) + noise(x / 9, z / 9) * 1.4 + 3.4; const nu = 90; const nv = 9; const at = (i: number, j: number): P3 => { const z = -176 + 78 * j / nv; const x = (-190 + 380 * i / nu) * (1 - 0.3 * j / nv); return [x, j === nv ? 2 : top(x, z), z]; };
  skin(m, nu, nv, at, (i, j) => { const [x, , z] = at(i, j); return mix(mix(a!, b!, noise(x / 5, z / 5)), g!, soft(0.62, 0.72, noise(x / 17 + 2, z / 11)) * 0.9); }, 0, 0.2);
}

const PINE: Record<Season, [string, string]> = { spring: ['#4f8f6c', '#3b7560'], summer: ['#4a8564', '#36695a'], autumn: ['#4d8262', '#396857'], winter: ['#7fa8a6', '#5f8b90'] };
/** A lodgepole pine: ragged rings of needles. `n` corners each, `k` rings. */
export const pine = (s: Season, n: number, k: number, seed = 0): Mold => mold((m) => {
  m.fade = 0; const [a, b] = PINE[s]; const d = dice(seed + 7); m.cyl(0.17, 0.1, 1.5, 0, -0.2, 0, '#8a6552', n > 7 ? 7 : 4, { cap: false }); const tall = 6.4;
  for (let i = 0; i < k; i++) { const t = i / k; const y = 0.85 + t * (tall - 1.3); const r = (1.5 - 1.26 * t) * (0.92 + d() * 0.16); const h = tall / k * 1.55; const tip: P3 = [0, y + h, 0]; const turn = d() * 6; const P = Array.from({ length: n * 2 }, (_, q): P3 => { const e = (q % 2 ? 0.64 : 1) * r * (0.9 + d() * 0.2); const w = turn + q / n * PI; return [sin(w) * e, y - (q % 2 ? -0.13 : 0.12), cos(w) * e]; });
    for (let q = 0; q < P.length; q++) { const [u, v] = [P[q]!, P[(q + 1) % P.length]!]; const N = (p: P3): P3 => { const l = hypot(p[0], 0.8, p[2]); return [p[0] / l, 0.8 / l, p[2] / l]; }; const base = m.count; m.tri(u, v, tip, a, 'sway', N(u), N(v), [0, 1, 0]); const [lo, hi] = [rgb(b), rgb(blend(a, '#d9efb0', s === 'winter' ? 0 : 0.16))]; for (let e = 0; e < 3; e++) { m.c[base * 4 + e] = lo[e]!; m.c[(base + 1) * 4 + e] = lo[e]!; m.c[(base + 2) * 4 + e] = hi[e]!; } } }
});
const LEAF: Record<Season, [string, string]> = { spring: ['#b3d977', '#93c566'], summer: ['#8fbd62', '#6fa558'], autumn: ['#ffcf52', '#f2b13c'], winter: ['#ffffff', '#ffffff'] };
/** A cottonwood: a leaning, forked trunk with broad clouds of leaves; bare in winter. Aspen: slim and white. */
export const leafy = (s: Season, kind: 'cotton' | 'aspen', n: number, seed = 0): Mold => mold((m) => {
  m.fade = 0; const cot = kind === 'cotton'; const bark = cot ? '#a08a78' : '#f1ebe2'; const d = dice(seed + 3); const h = cot ? 6.4 : 5.6; const [a, b] = LEAF[s]; const limbs: P3[][] = cot ? [[[0, -0.3, 0], [0.12, 1.5, 0], [-0.1, 3, 0.05]], [[-0.1, 2.6, 0], [-1, 4, 0.2], [-1.5, 5.2, 0.2]], [[0.05, 2.4, 0], [1, 3.8, -0.2], [1.5, 5, -0.2]], [[-0.05, 2.9, 0], [0.15, 4.4, 0.3], [0, 5.9, 0.2]]] : [[[0, -0.3, 0], [0.08, 2.4, 0], [0, 5.2, 0]]]; const r0 = cot ? 0.3 : 0.12;
  const seg = n > 7 ? 7 : 4; limbs.forEach((l, q) => tube(m, l, q ? r0 * 0.5 : r0, q ? r0 * 0.18 : r0 * (cot ? 0.62 : 0.4), bark, seg)); if (!cot && n > 7) for (let i = 0; i < 9; i++) m.box(0.1, 0.05, 0.03, (d() - 0.5) * 0.12, 0.5 + i * 0.42, 0.1, '#5d5560');
  if (s === 'winter') { for (let i = 0; i < (cot ? 16 : 10); i++) { const w = i * 2.4; const y = h * (0.5 + 0.42 * (i / 14)); const e = cot ? 1.5 : 0.7; const f = cot ? (i % 3 - 1) * 1.1 : 0; tube(m, [[f, y - 0.4, 0], [f + sin(w) * e * 0.55, y + 0.25, cos(w) * e * 0.55], [f + sin(w) * e, y + 0.85, cos(w) * e]], r0 * 0.24, 0.012, bark, 3); } return; }
  const L: [number, number, number, number, number][] = cot ? [[0, 6.1, 0, 1.75, 1.25], [-1.6, 5.2, 0.35, 1.45, 1.0], [1.65, 5.05, 0, 1.5, 1.05], [0.2, 4.7, 0.95, 1.4, 0.9], [-0.6, 4.9, -0.95, 1.4, 0.95], [2.3, 4.2, 0.3, 0.85, 0.6], [-2.3, 4.35, 0, 0.8, 0.6]] : [[0, 5.5, 0, 0.72, 0.95], [0.35, 4.5, 0.2, 0.78, 0.8], [-0.35, 4.3, -0.1, 0.78, 0.8], [0.05, 3.5, 0.2, 0.7, 0.65]];
  L.slice(0, n > 7 ? 9 : cot ? 5 : 3).forEach(([x, y, z, r, q], i) => { m.ball(r, q, r, x, y, z, i % 2 ? b : a, n, { kind: 'sway', bump: 0.13, low: blend(b, s === 'autumn' ? '#c9703a' : '#3f7a5c', 0.5) }); if (n > 7) for (let e = 0; e < 26; e++) { const w = e * 2.4 + i; const t = 0.35 + e / 26 * 1.7; const p: P3 = [x + sin(t) * sin(w) * r * 1.04, y + cos(t) * q * 1.04, z + sin(t) * cos(w) * r * 1.04]; const g = 0.13 + d() * 0.07; const N: P3 = [sin(t) * sin(w), cos(t), sin(t) * cos(w)]; m.tri([p[0] - cos(w) * g, p[1], p[2] + sin(w) * g], [p[0] + cos(w) * g, p[1] - 0.03, p[2] - sin(w) * g], [p[0] + N[0] * g, p[1] + g * 1.3, p[2] + N[2] * g], e % 3 ? blend(a, '#ffffc8', 0.22) : b, 'sway', N, N, N); } });
});
/** A round bar along a line, thinner towards its end. */
export function tube(m: Mold, l: P3[], r0: number, r1: number, col: string, n = 6): void {
  const R = l.map((p, i) => { const a = new THREE.Vector3(...l[max(0, i - 1)]!); const d = new THREE.Vector3(...l[min(l.length - 1, i + 1)]!).sub(a).normalize(); const u = new THREE.Vector3(abs(d.y) > 0.9 ? 1 : 0, abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(); const v = d.clone().cross(u); const r = r0 + (r1 - r0) * i / (l.length - 1); return Array.from({ length: n + 1 }, (_, k): [P3, P3] => { const t = k / n * 2 * PI; const q = u.clone().multiplyScalar(cos(t)).addScaledVector(v, sin(t)); return [[p[0] + q.x * r, p[1] + q.y * r, p[2] + q.z * r], [q.x, q.y, q.z]]; }); });
  for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < n; k++) { const [a, b, e, f] = [R[i]![k]!, R[i]![k + 1]!, R[i + 1]![k + 1]!, R[i + 1]![k]!]; m.tri(a[0], b[0], e[0], col, 'plain', a[1], b[1], e[1]).tri(a[0], e[0], f[0], col, 'plain', a[1], e[1], f[1]); }
}
/** A log with pale cut ends. */
export function log(m: Mold, a: P3, b: P3, r: number, col = '#a9764e', n = 8): void { tube(m, [a, b], r, r * 0.94, col, n); for (const [p, q] of [[a, b], [b, a]] as const) { const d = new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize(); const u = new THREE.Vector3(abs(d.y) > 0.9 ? 1 : 0, abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(); const v = d.clone().cross(u); const N: P3 = [d.x, d.y, d.z]; const P = (k: number, e: number): P3 => { const t = k / n * 2 * PI; const o = u.clone().multiplyScalar(cos(t) * e).addScaledVector(v, sin(t) * e); return [p[0] + o.x + d.x * 0.002 * (e < r ? 2 : 1), p[1] + o.y + d.y * 0.002, p[2] + o.z + d.z * 0.002 * (e < r ? 2 : 1)]; }; for (let k = 0; k < n; k++) { m.tri(p, P(k, r * 0.96), P(k + 1, r * 0.96), '#e6c190', 'plain', N, N, N); m.tri([p[0] + d.x * 0.006, p[1] + d.y * 0.006, p[2] + d.z * 0.006], P(k, r * 0.4).map((e, i) => e + N[i]! * 0.005) as P3, P(k + 1, r * 0.4).map((e, i) => e + N[i]! * 0.005) as P3, '#c99a66', 'plain', N, N, N); } } }
/** A fence of peeled logs between two spots: crossed posts, three rails. */
export function logFence(m: Mold, a: [number, number], b: [number, number], y = 0, rails = 3): void {
  const l = hypot(b[0] - a[0], b[1] - a[1]); const n = max(1, Math.round(l / 2.1)); const at = (t: number, h: number, o = 0): P3 => [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o, y + h, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o]; const W = ['#b98a60', '#a87a54', '#c59868'];
  for (let i = 0; i <= n; i++) { log(m, at(i / n, -0.1), at(i / n, 1.28 + (i % 2) * 0.06), 0.085, W[i % 3]!, 7); if (i < n) for (let r = 0; r < rails; r++) log(m, at((i - 0.05) / n, 0.36 + r * 0.37 + (r + i) % 2 * 0.03, 0.09), at((i + 1.05) / n, 0.38 + r * 0.37 - (r + i) % 2 * 0.03, 0.09), 0.058, W[(i + r) % 3]!, 6); }
}
/** Copies of one shape, all standing still, in one draw. x, y, z, turn, size. */
export function copies(g: { add<T extends THREE.Object3D>(o: T): T }, m: Mold, mat: THREE.Material, l: [number, number, number, number, number][]): THREE.InstancedMesh {
  const o = new THREE.InstancedMesh(m.geometry(), mat, l.length); const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const U = new THREE.Vector3(0, 1, 0); l.forEach(([x, y, z, a, k], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(U, a), new THREE.Vector3(k, k, k)))); o.computeBoundingSphere(); return g.add(o);
}
