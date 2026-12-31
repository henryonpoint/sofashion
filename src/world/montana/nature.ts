import * as THREE from 'three';
import type { Season } from '../../game/types';
import { store } from '../../store';
import { toyTown, world as light } from '../../view/material';
import { resolveColor } from '../../view/shapes';
import { blend, dice, mold, Mold, rgb } from '../drive/mesh';
import type { Play } from '../play';

/**
 * The nature of Montana, for every place there. All of it in code, all of it follows the season and the hour by itself.
 *
 *   const m = new Mold(); m.fade = 0;                      // one pile of triangles, one draw
 *   pines(m, [[x, z], [x, z, 1.3]], { size: 5 });          // stands them on y 0, or on `ground`
 *   rocks(m, …); sage(m, …); flowers(m, …); grass(m, …); aspens(m, …); drifts(m, …)
 *   plant(g, m);                                           // draws the pile (toyTown), thrown away with the Play
 *   peaks(g, { list: [LONE], z: -300 });                     // mountains in the distance, one draw
 *   stars(g);                                              // a thick sky of stars, only at night, one draw
 *   const G = new Glow(); string(m, G, a, b); G.done(g);   // small warm lights, one draw for all of them
 *
 * Triangles each: pine 300 near, 150 mid, 38 far (snow adds a third); aspen 1000 near, 500 mid, 110 far; rock 40; sage 36; flower 14; peaks 2 x nx x nz.
 */
export type P3 = [number, number, number]; type V = readonly number[];
/** Where something stands: x, z, how big (1 is usual). */
export type Spot = readonly [number, number, number?];
export type Ground = (x: number, z: number) => number;
const { sin, cos, PI, max, min, hypot } = Math; const flat: Ground = () => 0;
export const c = (n: string): string => resolveColor(n, []);
export const mix = (a: V, b: V, k: number): number[] => a.map((v, i) => v + (b[i]! - v) * k);
export const soft = (a: number, b: number, v: number): number => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const season = (): Season => store.get().season;
/** Grass on the hills, by season: light, and in the hollows. Under snow both are nearly white. */
export const turf = (s: Season = season()): [string, string] => ({ spring: ['#a9cf7e', '#8fbd6c'], summer: ['#b5c86c', '#93b45c'], autumn: ['#d8bd72', '#bfa25c'], winter: ['#f7faff', '#dfe9fa'] } as const)[s] as [string, string];

/** A soft skin over a net of points: `i` runs to the right as seen from outside (or from above, looking to -z), `j` runs down (or towards the camera). No single face shows. */
export function skin(m: Mold, nu: number, nv: number, at: (i: number, j: number) => P3, col: (i: number, j: number) => V, kind = 0): void {
  const w = nu + 1; const P: P3[] = []; const C: V[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(at(i, j)); C.push(col(i, j)); }
  const N = P.map((_, q): P3 => { const j = Math.floor(q / w); const i = q % w; const g = (a: number, b: number): P3 => P[min(nv, max(0, b)) * w + min(nu, max(0, a))]!; const [a, b, u, d] = [g(i - 1, j), g(i + 1, j), g(i, j - 1), g(i, j + 1)]; const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [s, t, r] = [u[0] - d[0], u[1] - d[1], u[2] - d[2]]; const n: P3 = [y * r - z * t, z * s - x * r, x * t - y * s]; const l = hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; });
  m.room(nu * nv * 6); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * w + i; for (const q of [o + w, o + w + 1, o + 1, o + w, o + 1, o]) m.v(...P[q]!, ...N[q]!, C[q]!, kind); }
}
/** Draws a pile, and throws it away with everything else of `g`. */
export const plant = (g: Play, m: Mold, to?: THREE.Object3D): THREE.Mesh => g.add(new THREE.Mesh(m.geometry(), toyTown), to);

// ---------- trees ----------
export type Detail = 'near' | 'mid' | 'far';
/** One pine, 1 m high (stamp it with its height). `slim` for the narrow ones high on the mountain. In winter snow lies on every bough and the green looks out below it. */
export const pine = (seed = 1, how: Detail = 'near', slim = 1): Mold => mold((m) => {
  m.fade = 0; const d = dice(seed + 3); const [tiers, pts] = { near: [9, 8], mid: [6, 6], far: [4, 4] }[how] as [number, number]; const cold = season() === 'winter'; const deep = rgb(['#23503f', '#2a5a48', '#275445'][seed % 3]!); const tip = rgb(['#4a8a61', '#558f66', '#437f60'][seed % 3]!); const white: V = [247, 250, 255]; const shade: V = [205, 220, 246];
  m.cyl(0.022, 0.012, 0.3, 0, 0, 0, '#7a5a48', how === 'far' ? 3 : 5, { cap: false }); const lean = (d() - 0.5) * 0.02;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1); const y = 0.1 + 0.74 * t ** 0.92; const R = (0.215 * (1 - t) ** 0.82 + 0.032) * slim * (how === 'far' ? 0.86 : 1) * (0.92 + d() * 0.16); const h = (0.24 - 0.09 * t) * (how === 'far' ? 1.4 : how === 'mid' ? 1.15 : 1); const turn = d() * 6; const n = pts * 2; const cx = lean * t; const top: P3 = [cx, min(1, y + h), 0]; const low = 0.018 + 0.03 * (1 - t);
    const rim = Array.from({ length: n }, (_, q): { p: P3; m: P3; n: P3; tip: boolean; a: number } => { const a = turn + q / n * 2 * PI; const out = q % 2 === 0; const r = R * (out ? 0.94 + d() * 0.2 : 0.66); return { a, tip: out, p: [cx + sin(a) * r, y - (out ? low : -0.012), cos(a) * r], m: [cx + sin(a) * r * 0.7, y - (out ? low : -0.012) + h * (out ? 0.34 : 0.36), cos(a) * r * 0.7], n: [sin(a) * 0.88, 0.3 + 0.12 * d(), cos(a) * 0.88] }; });
    // Light comes from the upper left: that side of the snow is white, the other one blue.
    const snow = (a: number): V => mix(shade, white, 0.5 + 0.5 * sin(a - 0.7 + PI / 2 - 0.9)); const green = (e: { tip: boolean }): V => mix(deep, tip, e.tip ? 0.95 : 0.3);
    m.room(n * 15); for (let q = 0; q < n; q++) { const [A, B] = [rim[q]!, rim[(q + 1) % n]!]; const mid: P3 = [(A.n[0] + B.n[0]) / 2, 0.36, (A.n[2] + B.n[2]) / 2]; const up = mix(deep, tip, 0.22 + 0.3 * t);
      if (cold && how !== 'far') { const [a, b] = [snow(A.a), snow(B.a)]; const g1 = mix(green(A), white, 0.18); const g2 = mix(green(B), white, 0.18); m.v(...A.p, ...A.n, g1, 4); m.v(...B.p, ...B.n, g2, 4); m.v(...B.m, ...B.n, b, 4); m.v(...A.p, ...A.n, g1, 4); m.v(...B.m, ...B.n, b, 4); m.v(...A.m, ...A.n, a, 4); m.v(...A.m, ...A.n, a, 4); m.v(...B.m, ...B.n, b, 4); m.v(...top, ...mid, a, 4); }
      else { m.v(...A.p, ...A.n, green(A), 4); m.v(...B.p, ...B.n, green(B), 4); m.v(...top, ...mid, cold ? snow(A.a) : up, 4); }
      if (how !== 'far') { const u: P3 = [cx, y + h * 0.3, 0]; const dark = mix(deep, [20, 40, 48], 0.35); m.v(...B.p, B.n[0], -0.5, B.n[2], dark, 4); m.v(...A.p, A.n[0], -0.5, A.n[2], dark, 4); m.v(...u, 0, -1, 0, dark, 4); } }
  }
});
/** Soft shadows on the ground, under trees and huts. `col` must be the color of the ground there. `size` metres across. */
export function shades(m: Mold, l: readonly Spot[], o: { size?: number; ground?: Ground; col?: string | ((x: number, z: number) => V); dark?: number } = {}): void {
  const { size = 3, ground = flat, col = turf()[0], dark = 0.3 } = o; const deep = rgb(season() === 'winter' ? '#8fa9dd' : '#3f6b4a'); const at = typeof col === 'string' ? (): V => rgb(col) : col; const n = 10; for (const [x, z, k = 1] of l) { const r = size * k / 2; const p = (q: number, e: number): P3 => { const a = q / n * 2 * PI; const [u, v] = [x + r * 0.18 + sin(a) * r * e, z + cos(a) * r * e * 0.72]; return [u, ground(u, v) + 0.03, v]; }; const c0 = mix(at(x, z), deep, dark * 1.5); const N: P3 = [0, 1, 0]; for (let q = 0; q < n; q++) { const [a, b, e, f] = [p(q, 0.5), p(q + 1, 0.5), p(q, 1), p(q + 1, 1)]; const [A, B, E, F] = [mix(at(a[0], a[2]), deep, dark), mix(at(b[0], b[2]), deep, dark), at(e[0], e[2]), at(f[0], f[2])]; m.room(9); const put = (v: P3, w: V): void => m.v(...v, ...N, w, 6); put([x + r * 0.18, ground(x + r * 0.18, z) + 0.03, z], c0); put(a, A); put(b, B); put(a, A); put(e, E); put(f, F); put(a, A); put(f, F); put(b, B); } }
}
/** Pines on the ground. `size` metres high on average. Different ones side by side by themselves. */
export function pines(m: Mold, l: readonly Spot[], o: { size?: number; how?: Detail; ground?: Ground; slim?: number; seed?: number } = {}): void {
  const { size = 5, how = 'near', ground = flat, slim = 1, seed = 0 } = o; const kinds = [1, 2, 3, 4].map((i) => pine(i + seed, how, slim * (0.9 + i * 0.05))); l.forEach(([x, z, k = 1], i) => { const s = size * k; m.stamp(kinds[(i * 7 + seed) % 4]!, x, ground(x, z) - 0.02 * s, z, i * 2.4 + x, s, s, s); });
}
const ASPEN: Record<Season, [string, string, string]> = { spring: ['#b8d978', '#9cc862', '#7fae58'], summer: ['#9ac462', '#7fb255', '#5f9a50'], autumn: ['#ffd24f', '#f7b733', '#e2923a'], winter: ['#f4f7ff', '#e2eaf8', '#d2def2'] };
/** One aspen, 1 m high: white bark with dark marks, round trembling leaves; gold in autumn, bare and frosted in winter. */
export const aspen = (seed = 1, how: Detail = 'near'): Mold => mold((m) => {
  m.fade = 0; const d = dice(seed + 40); const s = season(); const near = how === 'near'; const bark = '#f1ece2'; const [a, b, low] = ASPEN[s]; const bend = (d() - 0.5) * 0.08;
  m.cyl(0.015, 0.011, 0.5, 0, 0, 0, bark, near ? 6 : 4, { cap: false }); m.cyl(0.011, 0.003, 0.46, bend * 0.4, 0.49, 0, bark, near ? 5 : 3, { cap: false }); if (near) for (let i = 0; i < 6; i++) { const y = 0.05 + i * 0.075; const f = d() * 1.6 - 0.8; m.quad([sin(f) * 0.016 - 0.006, y, 0.0162], [sin(f) * 0.015 + 0.005, y + 0.003, 0.0162], [sin(f) * 0.015 + 0.005, y + 0.011, 0.016], [sin(f) * 0.016 - 0.006, y + 0.009, 0.016], '#4d4650'); }
  const boughs = how === 'far' ? 4 : near ? 11 : s === 'winter' ? 8 : 7; for (let i = 0; i < boughs; i++) {
    const t = i / (boughs - 1); const f = i * 2.4 + seed; const y = 0.36 + 0.5 * t; const r = (i % 2 ? 0.16 : 0.09) * (1 - t * 0.75); const p: P3 = [bend * t + sin(f) * r, y + 0.07, cos(f) * r]; if (near || s === 'winter') { const q: P3 = [bend * t * 0.6, y - 0.05, 0]; for (const w of [0.005, -0.005]) m.tri([q[0] - w, q[1], q[2] + 0.004], [q[0] + w, q[1], q[2] + 0.004], p, s === 'winter' ? '#b7a99c' : bark); }
    if (s === 'winter') { for (let k = 0; k < (near ? 5 : 2); k++) { const g = f + k * 1.3; const e: P3 = [p[0] + sin(g) * 0.07, p[1] + 0.03 + k * 0.012, p[2] + cos(g) * 0.05]; m.tri([p[0] - 0.003, p[1] - 0.02, p[2]], [p[0] + 0.004, p[1] - 0.02, p[2]], e, k % 2 ? '#a08e84' : '#8d7c78', 'sway'); m.tri([p[0] + 0.004, p[1] - 0.02, p[2]], [p[0] - 0.003, p[1] - 0.02, p[2]], e, b, 'sway'); } continue; }
    const k = (0.12 - t * 0.05) * (near ? 0.86 : how === 'far' ? 1.5 : 1.04); m.ball(k * 1.05, k * 0.86, k, ...p, i % 2 ? a : b, how === 'far' ? 5 : 7, { kind: 'sway', bump: near ? 0.14 : 0.24, low });
    const leaves = near ? 17 : how === 'far' ? 0 : 7; for (let q = 0; q < leaves; q++) { const u = q * 2.4 + i; const h = 1 - 2 * (q + 0.5) / leaves; const w = Math.sqrt(1 - h * h); const n: P3 = [sin(u) * w, h, cos(u) * w]; const r = k * (1.0 + 0.16 * ((q * 7) % 5) / 4); const e: P3 = [p[0] + n[0] * r * 1.05, p[1] + n[1] * r * 0.9, p[2] + n[2] * r]; const z = near ? 0.021 : 0.03; const col = [a, blend(a, '#fff3b0', 0.2), b, blend(a, low, 0.3)][q % 4]!; const s1: P3 = [cos(u) * z, 0, -sin(u) * z]; const L: P3 = [n[0] * 0.5, 0.6 + n[1] * 0.4, n[2] * 0.5]; const [A, B, C, D]: [P3, P3, P3, P3] = [[e[0] - s1[0], e[1], e[2] - s1[2]], [e[0] + n[0] * 0.006, e[1] - z, e[2] + n[2] * 0.006], [e[0] + s1[0], e[1], e[2] + s1[2]], [e[0] + n[0] * 0.006, e[1] + z, e[2] + n[2] * 0.006]]; m.tri(A, B, C, col, 'sway', L, L, L).tri(A, C, D, col, 'sway', L, L, L); }
  }
});
export function aspens(m: Mold, l: readonly Spot[], o: { size?: number; how?: Detail; ground?: Ground; seed?: number } = {}): void { const { size = 5, how = 'near', ground = flat, seed = 0 } = o; const kinds = [1, 2, 3].map((i) => aspen(i + seed, how)); l.forEach(([x, z, k = 1], i) => { const s = size * k; m.stamp(kinds[i % 3]!, x, ground(x, z), z, i * 1.9 + x, s); }); }

// ---------- on the ground ----------
/** Grey-gold mountain stones, half sunk in. `size` metres across. Winter puts snow on them. */
export function rocks(m: Mold, l: readonly Spot[], o: { size?: number; ground?: Ground; cols?: string[] } = {}): void {
  const { size = 0.7, ground = flat, cols = ['#a89c94', '#bdb0a2', '#94909a', '#c7b7a0'] } = o; l.forEach(([x, z, k = 1], i) => { const d = dice(i * 17 + Math.round(x * 31 + z * 7) + 90); const s = size * k / 2; const n = 7; const y = ground(x, z); const rings = [[1, -0.2], [1.02, 0.5], [0.74, 0.98], [0.24, 1.14]].map(([r, h]) => Array.from({ length: n }, (_, q): P3 => { const a = q / n * 2 * PI + (h! > 0.5 ? 0.3 : 0); const e = r! * (0.8 + d() * 0.36); return [x + sin(a) * e * s * 1.15, y + (h! + (d() - 0.5) * 0.12) * s * 1.15, z + cos(a) * e * s * 0.86]; })); const base = cols[i % cols.length]!; for (let j = 0; j < 3; j++) for (let q = 0; q < n; q++) { const e = (q + 1) % n; m.quad(rings[j]![q]!, rings[j]![e]!, rings[j + 1]![e]!, rings[j + 1]![q]!, blend(base, d() > 0.5 ? '#efe4d2' : '#6f6a7a', d() * 0.22)); } for (let q = 1; q < n - 1; q++) m.tri(rings[3]![0]!, rings[3]![q]!, rings[3]![q + 1]!, blend(base, '#efe4d2', 0.2)); });
}
const blade = (m: Mold, x: number, y: number, z: number, a: number, lean: number, h: number, w: number, col: string): void => { const [s, q] = [sin(a), cos(a)]; const e: P3 = [x + s * lean, y + h, z + q * lean]; const N: P3 = [s * 0.4, 0.6, q * 0.4 + 0.4]; m.tri([x - w, y, z], [x + w, y, z], e, col, 'sway', N, N, N).tri([x + w, y, z], [x - w, y, z], e, col, 'sway', N, N, N); };
/** Silver-green sagebrush, about half a metre. In winter only the tips look out of the snow. */
export function sage(m: Mold, l: readonly Spot[], o: { size?: number; ground?: Ground } = {}): void { const { size = 0.6, ground = flat } = o; const cold = season() === 'winter'; const cols = ['#9fb39a', '#b4c3a8', '#8aa38f', '#c3cdb4']; l.forEach(([x, z, k = 1], i) => { const s = size * k * (cold ? 0.72 : 1); const y = ground(x, z); m.ball(0.42 * s, 0.4 * s, 0.36 * s, x, y + 0.12 * s, z, cols[i % 4]!, 6, { bump: 0.18, low: '#6f8878', kind: 'sway' }); for (let q = 0; q < 14; q++) { const a = q * 2.4 + i; const r = 0.12 + (q % 5) * 0.07; blade(m, x + sin(a) * r * s, y + 0.2 * s, z + cos(a) * r * s * 0.8, a, 0.2 * s, (0.42 + (q % 3) * 0.1) * s, 0.035 * s, cold && q % 2 ? '#eef3ff' : cols[(q + i) % 4]!); } }); }
/** Tufts of long grass: green, gold in autumn, straw sticking out of the snow in winter. */
export function grass(m: Mold, l: readonly Spot[], o: { size?: number; ground?: Ground } = {}): void { const { size = 0.4, ground = flat } = o; const cols = { spring: ['#8fc465', '#a8d378', '#79b058'], summer: ['#a9c25e', '#c6cd74', '#8db154'], autumn: ['#e0bd62', '#cfa24e', '#eed086'], winter: ['#d9c298', '#e8d9b8', '#c9ad80'] }[season()]!; const n = season() === 'winter' ? 5 : 9; l.forEach(([x, z, k = 1], i) => { const s = size * k; const y = ground(x, z); for (let q = 0; q < n; q++) { const a = q * 2.4 + i * 1.7; blade(m, x + sin(a) * 0.1 * s, y - 0.02, z + cos(a) * 0.08 * s, a, 0.34 * s * (0.5 + (q % 3) * 0.3), s * (0.7 + (q % 4) * 0.14), 0.045 * s, cols[(q + i) % 3]!); } }); }
/** Wildflowers of the high meadows: lupine, paintbrush, balsamroot, asters. Spring and summer; a few asters in autumn, none in winter. */
export function flowers(m: Mold, l: readonly Spot[], o: { size?: number; ground?: Ground; only?: number } = {}): void {
  const s0 = season(); if (s0 === 'winter') return; const { size = 0.5, ground = flat, only } = o; l.forEach(([x, z, k = 1], i) => { if (s0 === 'autumn' && i % 3) return; const what = only ?? (s0 === 'autumn' ? 3 : (i * 5 + Math.floor(Math.abs(x))) % 4); const s = size * k; const y = ground(x, z); const f = i * 2.1; const h = s * (0.8 + (i % 3) * 0.14); blade(m, x, y, z, f, 0.03, h, 0.012, '#6f9f52'); blade(m, x, y, z, f + 2, 0.12 * s, h * 0.5, 0.035 * s, '#7fae5a'); const top: P3 = [x + sin(f) * 0.03, y + h, z + cos(f) * 0.03];
    if (what === 0) for (let q = 0; q < 5; q++) { const r = 0.085 * s * (1 - q * 0.15) * 1.5; m.cyl(r, r * 0.55, 0.1 * s, top[0], top[1] - 0.3 * s + q * 0.1 * s, top[2], ['#6f62c9', '#8172d8', '#9a8ce6', '#b3a6f0', '#cbbdf6'][q]!, 4, { cap: false, kind: 'sway' }); }
    else if (what === 1) for (let q = 0; q < 6; q++) blade(m, top[0], top[1] - 0.14 * s, top[2], q * 1.05, 0.12 * s, 0.26 * s, 0.045 * s, q % 2 ? '#f2653f' : '#e2453f');
    else { const [p, e, r, n] = what === 2 ? ['#ffd23f', '#c98a2c', 0.17, 8] as const : ['#b79af0', '#ffd65a', 0.12, 7] as const; const T: P3 = [0, 0.75, 0.66]; for (let q = 0; q < n; q++) { const a = q / n * 2 * PI; const P = (b: number, w: number): P3 => [top[0] + sin(b) * w * s, top[1] + cos(b) * w * s * 0.72, top[2] + 0.02 - cos(b) * w * s * 0.6]; m.tri(top, P(a - 0.3, r), P(a + 0.3, r), p, 'sway', T, T, T).tri(top, P(a + 0.3, r), P(a - 0.3, r), p, 'sway', T, T, T); } m.ball(0.04 * s, 0.035 * s, 0.04 * s, top[0], top[1] + 0.01, top[2] + 0.02, e, 5, { kind: 'sway' }); } });
}
/** Low heaps of snow with soft edges: beside paths in winter, the last patches in spring. `size` metres across. */
export function drifts(m: Mold, l: readonly Spot[], o: { size?: number; high?: number; ground?: Ground } = {}): void {
  const { size = 2, high = 0.16, ground = flat } = o; l.forEach(([x, z, k = 1], i) => { const n = 14; const R = size * k / 2; const at = (q: number, j: number): P3 => { const a = q / n * 2 * PI; const r = R * j / 4 * (1 + 0.16 * sin(a * 2 + i) + 0.1 * sin(a * 3 + i * 2)); const [px, pz] = [x + sin(a) * r, z + cos(a) * r * 0.62]; return [px, ground(px, pz) + high * k * cos(j / 4 * PI / 2) ** 0.8 - (j === 4 ? 0.03 : 0), pz]; }; for (let j = 0; j < 4; j++) for (let q = 0; q < n; q++) { const A: P3 = [0, 1, 0]; const N = (e: number): P3 => { const a = e / n * 2 * PI; return [sin(a) * 0.5, 0.8, cos(a) * 0.5]; }; const [a, b] = ['#fbfdff', '#e3ecfb']; if (j) m.tri(at(q, j), at(q, j + 1), at(q + 1, j + 1), j > 2 ? b : a, 'plain', N(q), N(q), N(q + 1)); m.tri(at(q, j), at(q + 1, j + 1), at(q + 1, j), a, 'plain', j ? N(q) : A, N(q + 1), j ? N(q + 1) : A); if (!j) m.tri(at(q, 0), at(q, 1), at(q + 1, 1), a, 'plain', A, N(q), N(q + 1)); } });
}
/** Spots strewn over a rectangle, never two too close, never where `not` says so. The same ones every time. */
export function strew(n: number, box: [number, number, number, number], o: { seed?: number; gap?: number; not?: (x: number, z: number) => boolean; big?: [number, number] } = {}): [number, number, number][] { const d = dice(o.seed ?? 1); const gap = o.gap ?? 0; const [a, b] = o.big ?? [0.75, 1.3]; const l: [number, number, number][] = []; for (let i = 0; i < n * 8 && l.length < n; i++) { const x = box[0] + d() * (box[2] - box[0]); const z = box[1] + d() * (box[3] - box[1]); const k = a + d() * (b - a); if (o.not?.(x, z) || gap && l.some((q) => hypot(q[0] - x, q[1] - z) < gap)) continue; l.push([x, z, k]); } return l.sort((p, q) => p[1] - q[1]); }

// ---------- mountains far away ----------
/** x, z, height, half its width at the foot. */
export type Peak = readonly [number, number, number, number];
/** The lonely pyramid that everybody knows the valley by. */
export const LONE: Peak = [0, 0, 100, 130];
export interface PeaksOpts { list: Peak[]; x?: number; y?: number; z?: number; /** Net: how many steps across and deep. */ nx?: number; nz?: number; seed?: number; /** Where snow begins, 0 foot to 1 highest head; by itself it follows the season and never leaves the head bare. */ snow?: number; /** Up to where the woods climb, 0 to 1. */ woods?: number; /** How much air lies before them: 0 near, 1 nearly gone in the haze. */ air?: number }
const h2 = (x: number, y: number): number => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; const vn = (x: number, y: number): number => { const [i, j] = [Math.floor(x), Math.floor(y)]; const [f, g] = [x - i, y - j]; const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)]; return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
const PV = 'attribute float k; uniform float top; varying vec3 vN,vW; varying float vK,vH,vD; void main(){ vN=normal; vK=k; vH=position.y/top; vec4 w=modelMatrix*vec4(position,1.); vW=position; vec4 p=viewMatrix*w; vD=-p.z; gl_Position=projectionMatrix*p; }';
const PF = `uniform vec3 uAmbient,uHazeCol,woodA,woodB,turfC; uniform float uNight,top,snow,woods,air,cold; varying vec3 vN,vW; varying float vK,vH,vD;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*4375.85); }
float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return no(p)*.5+no(p*2.1+7.)*.27+no(p*4.3+3.)*.15+no(p*8.7)*.08; }
void main(){ float S=9./top; vec2 q=vec2(vW.x+vW.z*.5,vW.y*1.25-vW.z*.35)*S; float f=fb(q*1.6),g=fb(q*1.6+vec2(.11,0.)),e=fb(q*1.6+vec2(0.,.11));
 vec3 n=normalize(normalize(vN)+vec3((f-g)*2.6,(f-e)*1.1,0.)); float sunny=dot(n,normalize(vec3(-.62,.42,.55))); float l=smoothstep(-.05,.78,sunny+(f-.5)*.35);
 float dusk=step(.3,uNight)*step(uNight,.8), dark=step(.8,uNight);
 vec3 rock=mix(vec3(.60,.53,.52),vec3(.78,.70,.64),smoothstep(.3,.7,fb(vec2(q.x*.7+f,q.y*3.4)))); rock=mix(rock*vec3(.62,.62,.80),rock*1.06,l);
 vec3 sn=mix(vec3(.70,.785,.955),vec3(.995,.995,1.),l);
 sn=mix(sn,mix(vec3(.70,.62,.90),vec3(1.,.79,.83),l),dusk); rock=mix(rock,rock*vec3(1.12,.84,.88),dusk);
 float s=smoothstep(-.10,.10,vH-snow+(f-.5)*.42)*smoothstep(.30,.50,n.y+(f-.5)*.55+cold*.16+max(0.,vH-snow)*.22); vec3 c=mix(rock,sn,s);
 // Woods: rows of small pointed trees a few pixels wide, standing closer or thinner in soft clumps and one by one fewer at the snow line. Where they would get finer than the screen they melt into their middle color.
 vec2 tq=vec2(vW.x,vW.y*1.15)*S*vec2(4.4,3.3); float aa=max(fwidth(tq.x),fwidth(tq.y)), fine=smoothstep(.75,.3,aa); aa=clamp(aa,.06,.5); float cl=no(q*1.7+5.)*.6+no(q*4.1)*.4; float edge=vH-woods-(f-.5)*.34; float dens=smoothstep(.09,-.13,edge)*smoothstep(-.1,.25,n.y+.2); float glade=smoothstep(.57,.70,fb(q*.9+vec2(4.,q.y*-.3))); dens*=1.-glade*.94;
 vec3 deep=mix(woodA*.80,woodA,l), tip=mix(woodA,woodB,.35+.65*l); vec3 white=vec3(.86,.91,1.)*mix(.86,1.,l); vec3 fl=mix(turfC*.86,turfC,l); float v=tq.y+no(q*.9)*1.5, in1=0.; vec3 wd=fl;
 for(int i=2;i>=0;i--){ float j=floor(v)-float(i); float x=tq.x+h(vec2(j,3.))*7.; float id=floor(x); float r=h(vec2(id,j)), r2=h(vec2(id+9.,j)); float up=smoothstep(0.,.3,dens*1.3*(.7+.6*cl)-r2); if(up<.12) continue; float t=(v-j)/((1.3+1.6*r)*(.35+.65*up)); float hw=(.42+.22*r2)*(.45+.55*up)*(1.-t); float d=x-id-.5-(r-.5)*.3; float m=(1.-smoothstep(hw-aa*.5,hw+aa*.5,abs(d)))*step(t,1.)*(1.-in1); vec3 tc=mix(deep,tip,smoothstep(.0,.9,t)*.8+(r2-.5)*.25-d*.35); tc=mix(tc,white,cold*smoothstep(.15,.95,t+(.1-d)*.45)*.55); wd=mix(wd,tc,m); in1=max(in1,m); }
 vec3 mean=mix(fl,mix(mix(deep,tip,.42),white,cold*.24),smoothstep(.05,.8,dens)); wd=mix(mean,wd,fine); float w=mix(smoothstep(.02,.35,dens),max(in1,smoothstep(.35,.85,dens)),fine); w=max(w,glade*smoothstep(.04,-.08,edge)); c=mix(c,wd,w*smoothstep(.13,.02,edge));
 // At the flat foot the rows would be squeezed to dashes: there the woods sink softly into the meadow and its mist.
 float foot=smoothstep(.03,.17,vH+(cl-.5)*.05)*smoothstep(.992,.955,normalize(vN).y); c=mix(mix(fl,uHazeCol,.18),c,foot);
 c*=mix(vec3(1.),uAmbient,dusk>.5?.55:1.); c=mix(c,c*1.12+vec3(.02,.02,.05),dark);
 float low=smoothstep(.34,-.02,vH); c=mix(c,uHazeCol,clamp(air*(.72+.5*low)+low*.22,0.,.95)); gl_FragColor=vec4(c,1.); }`;
/** Snowy mountains in the distance: ridges, rock, woods at their feet, pink on the snow at sunset. Put it behind everything, foot at `y`. */
export function peaks(g0: Play, o: PeaksOpts, to?: THREE.Object3D): THREE.Mesh {
  const { list, nx = 110, nz = 30, seed = 1, air = 0.25 } = o; const s = season(); const top = max(...list.map((p) => p[2])); const x0 = min(...list.map((p) => p[0] - p[3])); const x1 = max(...list.map((p) => p[0] + p[3])); const z0 = min(...list.map((p) => p[1] - p[3] * 0.35)); const z1 = max(...list.map((p) => p[1] + p[3])); const [sx, sz] = [(x1 - x0) / nx, (z1 - z0) / nz];
  // Each head sits on a knot of the net, so it stays sharp.
  const l = list.map(([x, z, h, r], i) => ({ x: x0 + Math.round((x - x0) / sx) * sx, z: z0 + Math.round((z - z0) / sz) * sz, h, r, a: i * 1.7 + seed, n: 5 + i % 2 }));
  const H = (x: number, z: number): number => { let y = 0; for (const p of l) { const [dx, dz] = [x - p.x, z - p.z]; const d = hypot(dx, dz) / p.r; if (d >= 1.3) continue; const a = Math.atan2(dx, dz); const e = d * (1 + 0.2 * cos(a * p.n + p.a + 0.9 * sin(d * 5 + p.a)) + 0.09 * cos(a * (p.n * 2 + 1) - p.a * 2 + d * 6)); y = max(y, p.h * max(0, 1 - e) ** 1.28); } const u = top / 9; const ridge = 1 - Math.abs(2 * vn(x / u / 1.7 + seed, z / u / 1.7) - 1); const fine = 1 - Math.abs(2 * vn(x / u * 1.3 + 9, z / u * 1.3 + seed) - 1); return y * (0.86 + 0.14 * ridge + 0.055 * fine) + top * 0.03 * ridge; };
  const w = nx + 1; const pos = new Float32Array(w * (nz + 1) * 3); const nor = new Float32Array(pos.length); const k = new Float32Array(w * (nz + 1)); const idx: number[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const q = j * w + i; const [x, z] = [x0 + i * sx, z0 + j * sz]; const e = sx * 0.6; const y = H(x, z); const n = new THREE.Vector3(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); pos.set([x, y, z], q * 3); nor.set([n.x, n.y, n.z], q * 3); k[q] = y / top; if (i < nx && j < nz) idx.push(q, q + w, q + w + 1, q, q + w + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1)); g.setIndex(idx); const { uAmbient, uHazeCol, uNight } = light; const col = (q: string): { value: THREE.Color } => ({ value: new THREE.Color(q) });
  const mesh = g0.add(new THREE.Mesh(g, g0.keep(new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, uniforms: { uAmbient, uHazeCol, uNight, top: { value: top }, air: { value: air }, cold: { value: s === 'winter' ? 1 : 0 }, snow: { value: o.snow ?? { spring: 0.42, summer: 0.62, autumn: 0.55, winter: 0.12 }[s] }, woods: { value: o.woods ?? 0.4 }, woodA: col(s === 'autumn' ? '#2f5548' : '#2c5a4c'), woodB: col({ spring: '#4f8a60', summer: '#4d8558', autumn: '#5a8152', winter: '#4a7a68' }[s]), turfC: col({ spring: '#a3c67c', summer: '#b0c070', autumn: '#eabb4e', winter: '#eef4ff' }[s]) } }))), to); mesh.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); return mesh;
}

// ---------- the sky at night ----------
/** Thousands of stars and the Milky Way, behind everything, only at night. They stay where they are when the camera turns. One draw. */
export function stars(g: Play, strong = 1): THREE.Mesh {
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const inv = { value: new THREE.Matrix4() }; const { uTime, uNight } = light;
  const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime, uNight, inv, strong: { value: strong } }, vertexShader: 'uniform mat4 inv; varying vec3 r; void main(){ vec4 p=inv*vec4(position.xy,1.,1.); r=p.xyz/p.w; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `uniform float uTime,strong; varying vec3 r;
float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float no(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 st(vec3 d,float s,float few,float big){ vec3 p=d*s; vec3 i=floor(p); float a=h(i+3.); if(a<few) return vec3(0.); vec3 o=vec3(h(i+11.),h(i+23.),h(i+37.))*.6+.2; float b=(a-few)/(1.-few); float l=length(cross(p-i-o,d)); float t=.72+.28*sin(uTime*(1.+b*2.5)+b*40.); return mix(vec3(.75,.84,1.),vec3(1.,.9,.76),h(i+5.))*smoothstep(big*(.5+b*.7),0.,l)*(.35+.65*b*b)*t; }
void main(){ vec3 d=normalize(r); vec3 ax=normalize(vec3(.80,.38,.46)); float b=dot(d,ax); float n=no(d*5.)*.6+no(d*13.)*.4; float w=exp(-b*b*38.)*(.45+.8*n); float lane=smoothstep(.10,.0,abs(b+.03+(n-.5)*.13))*.6; w*=1.-lane;
 vec3 c=st(d,46.,.90-.10*w,.10)+st(d,90.,.88-.2*w,.13)*.75+st(d,170.,.86-.3*w,.17)*.5; c+=w*mix(vec3(.22,.20,.42),vec3(.48,.34,.46),n)*.62; c*=smoothstep(.0,.1,d.y)*strong*1.7; gl_FragColor=vec4(c,1.); }` }));
  const o = g.add(new THREE.Mesh(q, m)); o.frustumCulled = false; o.renderOrder = -99; o.onBeforeRender = (_r, _s, cam) => { const e = cam as THREE.PerspectiveCamera; inv.value.copy(e.matrixWorld).setPosition(0, 0, 0).multiply(e.projectionMatrixInverse); }; g.p.each(() => { o.visible = light.uNight.value > 0.8; }); return o;
}

// ---------- small lights ----------
/** Soft dots of light, all in one draw. They come on at sunset (`always` for flames that also burn by day). Call `done` once when all are there, `step()` every frame. */
export class Glow {
  private l: number[] = []; private o: THREE.Points | null = null; private off = false; constructor(private always = false) {}
  add(x: number, y: number, z: number, size = 1, col = '#ffc777'): void { const q = new THREE.Color(col); this.l.push(x, y, z, q.r, q.g, q.b, size); }
  done(g: Play, to?: THREE.Object3D): this {
    const n = this.l.length / 7; if (!n) return this; const p: number[] = []; const a: number[] = []; for (let i = 0; i < n; i++) { p.push(...this.l.slice(i * 7, i * 7 + 3)); a.push(...this.l.slice(i * 7 + 3, i * 7 + 7)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('c', new THREE.Float32BufferAttribute(a, 4));
    const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: light.uNight, uTime: light.uTime, px: { value: 800 }, on: { value: this.always ? 1 : 0 } }, vertexShader: 'attribute vec4 c; uniform float px,uNight,uTime,on; varying vec4 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float d=-p.z; v=vec4(c.rgb,max(on*.7,smoothstep(.3,.9,uNight))*(1.-smoothstep(150.,260.,d))*(.88+.12*sin(uTime*1.5+position.x*3.+position.z))); gl_Position=projectionMatrix*p; gl_Position.z-=.0006*gl_Position.w; gl_PointSize=v.a<.01?0.:clamp(c.w*px*2./d,2.,px*.16); }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.4)*.55+smoothstep(.2,.05,d)*.5; gl_FragColor=vec4(v.rgb*a*v.a,1.); }' }));
    const o = g.add(new THREE.Points(q, m), to); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; this.o = o; return this;
  }
  /** Moves one of them, in the order they were added. */
  move(i: number, x: number, y: number, z: number): void { const q = this.o?.geometry.attributes.position; if (q) { q.setXYZ(i, x, y, z); q.needsUpdate = true; } }
  /** Out of the picture for a while. */
  hide(off: boolean): void { this.off = off; }
  step(): void { if (this.o) this.o.visible = !this.off && (this.always || light.uNight.value > 0.3); }
}
/** A line of small warm bulbs that hangs between two points. */
export function string(m: Mold, G: Glow | null, a: V, b: V, o: { sag?: number; gap?: number; bulb?: number; col?: string; cable?: string } = {}): void {
  const { sag = 0.4, gap = 0.55, bulb = 0.045, col = '#ffd48a', cable = '#4a4152' } = o; const L = hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!); const n = max(3, Math.round(L / gap)); const at = (t: number): P3 => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t - sag * 4 * t * (1 - t), a[2]! + (b[2]! - a[2]!) * t]; const w = 0.012;
  for (let i = 0; i < n; i++) { const [p, q] = [at(i / n), at((i + 1) / n)]; for (const s of [1, -1]) m.tri([p[0], p[1] - w * s, p[2]], [q[0], q[1] - w * s, q[2]], [q[0], q[1] + w * s, q[2]], cable).tri([p[0], p[1] - w * s, p[2]], [q[0], q[1] + w * s, q[2]], [p[0], p[1] + w * s, p[2]], cable); if (i) { m.ball(bulb, bulb * 1.3, bulb, p[0], p[1] - bulb * 1.4, p[2], col, 5, { kind: 'glow' }); G?.add(p[0], p[1] - bulb * 1.4, p[2] + 0.04, bulb * 12, '#ffb765'); } }
}
