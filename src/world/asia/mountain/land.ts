import * as THREE from 'three';
import { resolveColor } from '../../../view/shapes';
import { blend, dice, mold, Mold } from '../../drive/mesh';

/** The lie of the land, and what stands on it again and again: stone pillars, pines, bamboo, curved roofs. */
export type P3 = [number, number, number]; const PI = Math.PI;
export const c = (n: string): string => resolveColor(n, []);
export const soft = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The edge of the terrace, the gap under the glass bridge, the steps up to the pavilion. */
export const EDGE = -4.6; export const GAP: [number, number] = [-27, -14.6]; export const STEPS: [number, number] = [-34.6, -28.8]; export const TOP = 4.2; export const PAV: [number, number] = [-38, -1.3];
/** Where she walks: flat, but for the steps. */
export const ground = (x: number, z = 0): number => { if (z < -3.3 && Math.abs(x - 0.6) < 4.9) return 0.24; if (z < -4.6 && x > 6.7 && x < 20.6) return dell(x, z); const t = (STEPS[1] - x) / (STEPS[1] - STEPS[0]); return TOP * Math.min(1, Math.max(0, t)); };
/** The dell of the pandas: it rises towards the bamboo. */
export const dell = (x: number, z: number): number => soft(-4.4, -9.5, z) * 0.9 + Math.sin(x * 0.7 + 1) * 0.12 * soft(-4.6, -7, z);

/** The way of the cable car: out between the peaks, up through the clouds, round, and home. */
export const DOCK: P3 = [-10.6, 0.08, -7.4];
export const ROUTE = new THREE.CatmullRomCurve3(([DOCK, [-10.2, 1.6, -13], [-8.6, 4, -24], [-5, 7, -40], [1, 10.4, -58], [7, 15, -76], [8, 20, -94], [1, 22, -106], [-8, 21.5, -100], [-13, 17, -84], [-16, 11, -64], [-15.4, 6.8, -44], [-13.4, 3.6, -26], [-11.6, 1.4, -14]] as P3[]).map((p) => new THREE.Vector3(...p)), true, 'centripetal');
const TRACK = ROUTE.getSpacedPoints(90);

/** A pine that has grown in the wind: flat clouds of needles on a bent trunk. */
export const pine = (n = 5, rough = false, col = '#3f7d5c'): Mold => mold((m) => {
  m.fade = 0; const g = blend(col, c('tree2'), 0.08); let [x, y] = [0, 0]; for (let i = 0; i < 3; i++) { m.cyl(0.17 - i * 0.035, 0.135 - i * 0.035, 0.85, x, y, 0, i % 2 ? '#8a6250' : '#7a5446', 5, { cap: false }); x += 0.14 * (i % 2 ? -0.4 : 1); y += 0.8; }
  const l: [number, number, number, number][] = [[0.1, 2.75, 0, 0.85], [0.95, 2.15, 0.25, 0.8], [-0.8, 1.85, 0.1, 0.78], [0.5, 1.55, -0.45, 0.6], [-0.35, 2.4, -0.4, 0.62], [1.3, 1.6, -0.1, 0.5]]; for (const [i, [a, b, d, r]] of l.slice(0, n).entries()) { m.ball(r, r * 0.3, r * 0.8, a, b, d, i % 2 ? g : blend(g, '#8fc88a', 0.18), rough ? 7 : 9, { kind: 'sway', bump: 0.12, low: '#28594c' }); if (i) m.box(0.07, 0.07, Math.hypot(a, d) + 0.1, a / 2, b - 0.18, d / 2, '#7a5446', { ry: Math.atan2(a, d) * 180 / PI }); }
});
/** The same from far away. */
const tuft = (n: number): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < n; i++) m.ball(0.75 - i * 0.12, 0.26, 0.6, Math.sin(i * 2.6) * 0.34, 0.75 + i * 0.4, Math.cos(i * 2) * 0.18, i % 2 ? '#4a8a62' : '#3b7656', 5, { low: '#28594c' }); m.cyl(0.07, 0.05, 1.2, 0, -0.2, 0, '#7a5446', 3, { cap: false }); });
const ROCK = ['#cdb7ae', '#b99f9c', '#dccabb', '#a68d92'];
/** One stone pillar, top at 0, `h` metres down: straight sides in flat slabs, ledges with green on them, and trees on its head. */
export const pillar = (seed: number, h: number, r: number, near = false): Mold => mold((m) => {
  m.fade = 0; const d = dice(seed * 13 + 5); const n = near ? 14 : 10; const side = Array.from({ length: n }, (_, i) => (i % 2 ? 0.78 : 1) + d() * 0.26); const turn = d() * 6; const rows: { y: number; k: number }[] = []; let y = 0; let k = 0.7 + d() * 0.12; rows.push({ y, k }); while (y > -h) { const s = (0.7 + d() * 1.9) * (h / 22 + 0.4); y -= s; rows.push({ y, k }); k = Math.min(1.35, k + (d() < 0.62 ? 0.06 + d() * 0.09 : -0.05)); rows.push({ y, k }); }
  const at = (i: number, q: { y: number; k: number }): P3 => { const a = turn + i % n / n * 2 * PI; const s = side[i % n]! * r * q.k; return [Math.sin(a) * s, q.y, Math.cos(a) * s]; };
  for (let j = 0; j < rows.length - 1; j++) { const [u, v] = [rows[j]!, rows[j + 1]!]; const flat = u.y === v.y; for (let i = 0; i < n; i++) { const col = flat ? (v.k > u.k ? blend('#86ad74', '#d8c0a2', d() * 0.6) : '#8f7078') : blend(ROCK[(i % 2) * 2 + (Math.floor(d() * 2) + seed) % 2]!, d() < 0.16 ? '#7fa57e' : '#ecdccb', 0.1 + d() * 0.3); m.quad(at(i, v), at(i + 1, v), at(i + 1, u), at(i, u), col); } if (flat && v.k > u.k && d() < (near ? 0.85 : 0.5)) { const i = Math.floor(d() * n); const p = at(i, v); m.ball(r * 0.26, r * 0.13, r * 0.22, p[0] * 0.97, p[1] + 0.05, p[2] * 0.97, blend('#5f9a68', '#8fbf78', d()), near ? 7 : 5, { bump: 0.15, low: '#38685a' }); } }
  for (let i = 0; i < n; i++) m.tri([0, 0.12 * r, 0], at(i, rows[0]!), at(i + 1, rows[0]!), '#8fbb74'); const t = near ? pine(5, true) : tuft(3); const count = near ? 4 : 3; for (let i = 0; i < count; i++) { const a = i * 2.3 + seed; m.stamp(t, Math.sin(a) * r * 0.42, 0, Math.cos(a) * r * 0.42, a, (near ? 0.5 : 0.62) * Math.sqrt(r) * (0.8 + d() * 0.4)); } m.ball(r * 0.6, r * 0.2, r * 0.55, 0, 0.02, 0, '#6fa56c', near ? 8 : 6, { bump: 0.14, half: true });
});
/** Every peak: x, z, radius, height of its head. Those in the way of the cable car stay below it. */
type Peak = [number, number, number, number];
const near: Peak[] = [[-31, -18, 1.5, 3.4], [-25.4, -24, 1.9, 6.4], [-21.6, -13, 1.1, -1.8], [-18.4, -21, 1.5, 3], [-4.2, -24, 1.6, 4.6], [3.6, -29, 1.8, 7.2], [-14.4, -31, 1.3, 1.6], [-47, -22, 2, 6.4], [-53, -33, 2.6, 9], [10.6, -30, 1.6, 7.8], [-7, -15.5, 1, -2.4]];
const mid: Peak[] = [[-61, -50, 3.2, 12], [-49, -50, 2.5, 10.6], [-36.4, -44, 1.9, 4.6], [-29, -51, 2.5, 11.6], [-22.4, -43, 1.8, 7.4], [-9.4, -49, 1.6, 6], [-23, -66, 2.3, 13.8], [-5, -63, 2.1, 10.8], [6.8, -47, 2, 9.2], [15.5, -58, 2.7, 14], [26, -52, 2.2, 10], [36, -61, 3, 15], [52, -64, 3.4, 14.6]];
const far: Peak[] = [[-1.4, -90, 2.3, 14], [18, -88, 2.7, 17.4], [-31, -92, 2.9, 15.6], [-51, -98, 3.6, 19.4], [32, -98, 3.2, 19], [5, -126, 3.1, 22], [-11, -134, 2.8, 19], [-22, -124, 3, 23], [19, -132, 3.5, 25], [-44, -138, 4.2, 22], [46, -134, 4.4, 25], [-3.4, -164, 3.8, 27], [27, -168, 4.4, 29], [-30, -170, 4.6, 24], [-66, -160, 6, 30], [66, -150, 5, 26]];
const low = ([x, z, r, t]: Peak): number => { let y = t; for (const p of TRACK) if (Math.hypot(p.x - x, p.z - z) < r * 1.3 + 2.6) y = Math.min(y, p.y - 3.4); return y; };
export const peaks = (): Mold[] => {
  const kinds = [0, 1, 2, 3].map((i) => pillar(i + 21, 26, 3)); const more = [0, 1, 2, 3].map((i) => pillar(i + 31, 40, 5)); const put = (l: Peak[], f: (i: number, q: Peak) => [Mold, number]): Mold => mold((m) => { l.forEach((q, i) => { const [o, k] = f(i, q); m.stamp(o, q[0], low(q), q[1], i * 1.7, k); }); });
  return [put(near, (i, q) => [pillar(i + 2, 20, q[2], true), 1]), put(mid, (i, q) => [kinds[i % 4]!, q[2] / 3]), put(far, (i, q) => [more[i % 4]!, q[2] / 5])];
};

/** A roof whose eaves swing up at the corners. `b`: its corners on the ground plan, `t`: where they meet above. */
export function eaves(m: Mold, b: [number, number][], t: [number, number][], x: number, y: number, z: number, h: number, lift: number, col: string, under: string, rib = 9): void {
  const n = b.length; const nv = 5; for (let i = 0; i < n; i++) { const j = (i + 1) % n; const at = (u: number, v: number, e = 0): P3 => { const f = (a: 0 | 1): number => (t[i]![a] * (1 - u) + t[j]![a] * u) * (1 - v) + (b[i]![a] * (1 - u) + b[j]![a] * u) * v; return [x + f(0), y + h * (1 - v) ** 1.55 + lift * v ** 2.4 * Math.abs(2 * u - 1) ** 3.4 - e, z + f(1)]; };
    const nu = Math.max(4, Math.round(Math.hypot(b[j]![0] - b[i]![0], b[j]![1] - b[i]![1]) * rib / 4)) * 2; for (let q = 0; q < nu; q++) for (let k = 0; k < nv; k++) { const [u0, u1, v0, v1] = [q / nu, (q + 1) / nu, k / nv, (k + 1) / nv]; m.up(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), q % 2 ? col : blend(col, '#22304a', 0.2)); }
    for (let q = 0; q < nu; q++) { const [u0, u1] = [q / nu, (q + 1) / nu]; const [A, B, C2, D] = [at(u0, 1, 0.15), at(u1, 1, 0.15), at(u1, 1), at(u0, 1)]; const [ox, oz] = [(A[0] + B[0]) / 2 - x, (A[2] + B[2]) / 2 - z]; const out = (B[0] - A[0]) * oz - (B[2] - A[2]) * ox > 0; const E = at(u0, 0.55, 0.16); const F = at(u1, 0.55, 0.16); const dk = blend(under, '#5a3040', 0.35); if (out) m.quad(A, B, C2, D, under).quad(B, A, E, F, dk); else m.quad(B, A, D, C2, under).quad(A, B, F, E, dk); }
    // The rib down each corner, with a little curl at its end.
    for (let k = 0; k < nv; k++) { const [p, q] = [at(0, k / nv, -0.05), at(0, (k + 1) / nv, -0.05)]; const s = 0.055; for (const [dx, dz] of [[s, 0], [0, s]] as const) { m.quad([p[0] - dx, p[1] - 0.05, p[2] - dz], [p[0] + dx, p[1] - 0.05, p[2] + dz], [q[0] + dx, q[1] + 0.05, q[2] + dz], [q[0] - dx, q[1] + 0.05, q[2] - dz], '#e8dccb'); m.quad([p[0] + dx, p[1] - 0.05, p[2] + dz], [p[0] - dx, p[1] - 0.05, p[2] - dz], [q[0] - dx, q[1] + 0.05, q[2] - dz], [q[0] + dx, q[1] + 0.05, q[2] + dz], '#d9cbb8'); } if (k === nv - 1) m.ball(0.09, 0.13, 0.09, q[0], q[1] + 0.05, q[2], '#e8dccb', 5); } }
}
export const box4 = (w: number, d: number): [number, number][] => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
export const ring = (n: number, r: number, turn = PI / n): [number, number][] => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI + turn; return [Math.sin(a) * r, Math.cos(a) * r]; });

/** A tall clump of bamboo. */
export const bamboo = (seed: number, n = 7): Mold => mold((m) => {
  m.fade = 0; const d = dice(seed + 3); for (let i = 0; i < n; i++) { const [x, z] = [(d() - 0.5) * 1.5, (d() - 0.5) * 1.1]; const h = 3.6 + d() * 2.2; const lean = (d() - 0.5) * 0.7; const g = ['#7fb35a', '#93bf62', '#6aa35a'][i % 3]!; const k = 4; for (let j = 0; j < k; j++) { m.cyl(0.05, 0.046, h / k - 0.03, x + lean * (j / k) ** 2, j * h / k, z, j % 2 ? g : blend(g, '#d9e28a', 0.25), 5, { cap: false }); m.cyl(0.062, 0.062, 0.035, x + lean * (j / k) ** 2, j * h / k - 0.03, z, '#d9e2a8', 5, { cap: false }); }
    for (let j = 0; j < 9; j++) { const t = 0.42 + j * 0.066; const a = j * 2.4 + i; const y = h * t; const X = x + lean * t * t; const l = 0.55 + d() * 0.3; const [s, q] = [Math.sin(a) * l, Math.cos(a) * l * 0.7]; const p: P3 = [X, y, z]; const e: P3 = [X + s, y - 0.12 - d() * 0.2, z + q]; const w = 0.12; const col = ['#7fbf62', '#a3cf6e', '#62a35c'][j % 3]!; const A: P3 = [X + s * 0.45 - q * w * 2, y + 0.08, z + q * 0.45 + s * w * 2]; const B: P3 = [X + s * 0.45 + q * w * 2, y + 0.02, z + q * 0.45 - s * w * 2]; m.quad(p, B, e, A, col, 'sway').quad(p, A, e, B, col, 'sway'); } }
});
/** A round tree in the color of the season. */
export const tree = (h = 3.4): Mold => mold((m) => { m.fade = 0; m.cyl(0.16, 0.1, h * 0.55, 0, 0, 0, '#8a6250', 6, { cap: false }); const g = c('tree'); const g2 = c('tree2'); for (const [i, [x, y, z, r]] of ([[0, 0.8, 0, 1], [0.75, 0.66, 0.3, 0.72], [-0.7, 0.64, 0.15, 0.7], [0.2, 0.62, -0.6, 0.7], [-0.1, 1.02, 0.1, 0.62]] as [number, number, number, number][]).entries()) m.ball(r, r * 0.8, r, x, y * h, z, i % 2 ? g2 : g, 8, { kind: 'sway', bump: 0.12, low: blend(g2, '#6a4a6a', 0.3) }); });
