import type { Part, Vec3 } from '../../game/types';
import { around, box, cyl, disc, jig, lathe, leaves, many, mix, put, rnd, seeds, sheet, strew, TAU, tube, type Q } from './kit';
import { pieceOf } from './piece';

/** Plates, bowls, boards and pots, and how food is heaped on them. */
export const G: Q = { f: 'gloss' }; export const M: Q = { f: 'metal' };
export const PLATE = 0.007;
/** A plate; food stands on it at PLATE. `band` paints a line round the rim. */
export const plate = (r = 0.135, c = '#f7efe6', band = '', n = 32, q: Q = {}): Part[] => [lathe(0, 0, 0, [[r * 0.55, 0], [r * 0.62, 0.003], [r, 0.0175], [r * 0.985, 0.0205], [r * 0.73, 0.0095], [r * 0.67, PLATE], [0, PLATE]], c, n, { ...G, ...q }), ...(band ? [lathe(0, 0, 0, [[r * 0.972, 0.0207], [r * 0.935, 0.0192]], band, n, q), lathe(0, 0, 0, [[r * 0.735, 0.0101], [r * 0.722, 0.0098]], band, n, q)] : [])];
/** A little pattern round the rim of a plate. */
export const dots = (r: number, n: number, c: string[], size = 0.0042): Part[] => around(n, r * 0.855, (x, z, i, yaw) => lathe(x, 0.0155, z, [[size, 0], [0, 0.0012]], c[i % c.length]!, i % 2 ? 5 : 6, { e: [-20, yaw + 180, 0], sc: i % 2 ? [0.8, 1, 1] : [1.3, 1, 1.3] }));
/** An open bowl of radius r and height h. */
export const bowl = (r: number, h: number, c: string, inside = '#fffaf2', band = '', n = 26, foot = 0.5): Part[] => [lathe(0, 0, 0, [[r * foot, 0], [r * (foot + 0.02), h * 0.08], [r * 0.82, h * 0.42], [r * 0.96, h * 0.76], [r, h]], c, n, G), lathe(0, 0, 0, [[r, h], [r * 0.97, h * 1.015], [r * 0.93, h * 0.8], [r * 0.7, h * 0.35], [0, h * 0.2]], inside, n, G), ...(band ? [lathe(0, 0, 0, [[r * 0.968, h * 0.76], [r * 1.004, h * 0.95]], band, n)] : [])];
/** Radius of what fills that bowl up to a part of its height. */
export const full = (r: number, k = 0.78): number => r * (0.7 + (k - 0.35) * 0.52);
/** A round of boards or a long one, with a grip. */
export const board = (w: number, d: number, c = '#c98f56', grip = 0.05, h = 0.014): Part[] => { const e = Math.min(w, d) * 0.09; const o: number[][] = [[-w / 2 + e, -d / 2], [w / 2 - e, -d / 2], [w / 2, -d / 2 + e], [w / 2, d / 2 - e], [w / 2 - e, d / 2], [-w / 2 + e, d / 2], [-w / 2, d / 2 - e], [-w / 2, -d / 2 + e]]; return [sheet(4, 8, (u, v) => { const p = o[Math.round(u * 8) % 8]!; const k = v < 0.2 ? 1 : v < 0.6 ? 1 : v < 0.9 ? 0.975 : 0; return [p[0]! * k, v < 0.2 ? 0 : v < 0.6 ? h * 0.75 : h, p[1]! * k]; }, c, 0.0004, { f: 'woodx' }, true), ...(grip ? [lathe(w / 2 + grip * 0.32, 0.001, 0, [[grip * 0.5, 0], [grip * 0.5, h * 0.7], [grip * 0.44, h * 0.9], [grip * 0.17, h * 0.9], [grip * 0.16, 0]], c, 12, { f: 'woodx', sc: [1.35, 1, 0.8] })] : [])]; };
/** Baking paper with a casual edge. */
export const paper = (w: number, d: number, y: number, c = '#fff6e6', yaw = 0): Part => sheet(5, 6, (u, v) => { const x = u * 2 - 1; const z = v * 2 - 1; const e = Math.max(Math.abs(x), Math.abs(z)) > 0.9 ? 1 : 0; return [x * w / 2 * (1 + e * 0.04 * rnd(u * 9 + v * 5)), y + e * 0.003 * rnd(u * 7 + v * 3), z * d / 2 * (1 + e * 0.05 * rnd(u * 5 + v * 11))]; }, c, 0.0006, { e: [0, yaw, 0] });
/** An iron pan with its handle to the right and a little spout. */
export const skillet = (r: number, h = 0.032, c = '#35323a'): Part[] => [lathe(0, 0, 0, [[r * 0.86, 0], [r, h], [r * 0.955, h * 1.04], [r * 0.84, h * 0.22], [0, h * 0.2]], c, 28, { f: 'leather' }), ...put([box(r * 0.45, 0, 0, r * 0.8, h * 0.26, r * 0.2, c), cyl(r * 0.84, -h * 0.02, 0, r * 0.15, h * 0.32, c, r * 0.13, 10), lathe(r * 0.86, h * 0.31, 0, [[r * 0.06, 0], [0, 0.0004]], '#17151a', 8)], r * 0.86, h * 0.68, 0, [0, 28, 3])];
export const sticks = (x: number, y: number, z: number, yaw: number, c = '#8a4a34', len = 0.21, tip = '#f0d8b0'): Part[] => [-1, 1].flatMap((s) => put([box(0, 0, 0, len * 0.72, 0.0052, 0.0052, c), box(-len * 0.5, 0.0006, 0, len * 0.28, 0.004, 0.004, tip)], x + s * 0.001, y, z + s * 0.0052, yaw + s * 1.6));
/** A small dish of something to dip in. */
export const dip = (x: number, z: number, r: number, c: string, sauce: string, y = 0, inside = '#fffaf2'): Part[] => put([...bowl(r, r * 0.62, c, inside, '', 16), disc(0, r * 0.62 * 0.72, 0, r * 0.9, r * 0.05, sauce, 14, G)], x, y, z);

/* ---------- Heaping ---------- */
export const dome = (R: number, y: number, H: number) => (r: number): number => y + H * Math.max(0, 1 - (r / R) ** 2);
/** A natural heap: the outline of `dome` with lumps. */
export const heap = (R: number, y: number, H: number, c: string, lump = 0.08, seed = 0, q: Q = {}, n = 15, rows = 5): Part => sheet(rows, n, (u, v) => { const i = Math.round(u * n) % n; const r = R * (1 - v) * (1 + (rnd(i * 3 + Math.round(v * 9) * 17 + seed) - 0.5) * lump * 2); const a = i / n * TAU; return [Math.sin(a) * r, dome(R * 1.02, y, H)(R * (1 - v)) + (v && v < 1 ? (rnd(i + v * 31 + seed) - 0.5) * lump * H : 0), Math.cos(a) * r]; }, c, 0.0008, q, true);
/** Cooked rice: a heap with loose grains on it. */
export const rice = (R: number, y: number, H: number, n = 70, c = '#fffdf6', c2 = '#dcc298', seed = 0): Part[] => { const h = dome(R * 1.02, y + 0.0014 + H * 0.045, H); const low = mix(c, mix(c2, '#a8835a', 0.3), c === '#fffdf6' || c === '#fffef8' ? 0.36 : 0.55); const s = Math.max(0.0021, R * 0.026); const up = H * 0.4; return [heap(R, y, H, low, 0.09, seed), heap(R * 0.62, y + H * 0.6, up + 0.0012, mix(low, c, 0.5), 0.16, seed + 7, {}, 12, 4), seeds(Math.round(n * 0.5), 0, 0, R * 0.96, s, c, h, seed + 1, 1.9), seeds(Math.round(n * 0.42), 0, 0, R * 0.93, s, mix(c, c2, 0.3), h, seed + 5, 0.5), seeds(Math.round(n * 0.3), 0, 0, R * 0.95, s * 0.95, mix(c2, '#9a744a', 0.25), h, seed + 9, 1.3)]; };
/** The surface of a soup or sauce. */
export const broth = (r: number, y: number, c: string, n = 26, q: Q = G): Part[] => [lathe(0, y, 0, [[r, 0], [r * 0.93, 0.0012], [r * 0.6, 0.0009], [0, 0.0012]], c, n, q)];
/** One cut piece somewhere: `t` is a yaw or a full turn. */
export const pc = (id: string, cut: string, k: number, x: number, y: number, z: number, t: Vec3 | number = 0, s = 1): Part[] => put(pieceOf(id, cut, k) ?? [], x, y, z, t, s);
/** Pieces lying about on a heap, each turned its own way and tilted a little. */
export const toss = (n: number, R: number, high: number | ((r: number) => number), f: (i: number) => Part[], seed = 0, s = 1, tilt = 18): Part[] => strew(n, R, (x, z, i, yaw) => put(f(i), x, typeof high === 'number' ? high : high(Math.hypot(x, z)), z, [jig(i + seed, -tilt, tilt), yaw, jig(i + seed + 40, -tilt, tilt)], s * jig(i + seed + 9, 0.9, 1.1)), seed);
/** Chopped green on top. */
export const herbs = (n: number, R: number, high: number | ((r: number) => number), c = '#4a9a3c', seed = 0, x = 0, z = 0, s = 1): Part[] => [leaves(Math.ceil(n / 2), x, z, R, 0.009 * s, 0.0065 * s, c, high, seed), leaves(Math.floor(n / 2), x, z, R * 0.92, 0.0075 * s, 0.0055 * s, mix(c, '#d4f08a', 0.35), high, seed + 4)];
/** A piece of something round, from angle a0 to a1 (0 is towards us): a cut cake or omelet. `rim` lists [radius, height] from the bottom outwards and up to the middle. */
export function sector(rim: number[][], a0: number, a1: number, c: string, inside: string, n = 18, q: Q = {}): Part[] {
  const w = Math.max(3, Math.ceil(Math.abs(a1 - a0) / TAU * n) + 1); const top = rim[rim.length - 1]![1]!; const face = (a: number): Part => sheet(2, rim.length, (u, v) => { const [r, y] = rim[Math.round(u * (rim.length - 1))]!; return v ? [0, u ? Math.min(top, y!) : 0, 0] : [Math.sin(a) * r!, y!, Math.cos(a) * r!]; }, inside, 0.0008);
  return [sheet(rim.length, w, (u, v) => { const [r, y] = rim[Math.round(v * (rim.length - 1))]!; const a = a0 + (a1 - a0) * u; return [Math.sin(a) * r!, y!, Math.cos(a) * r!]; }, c, 0.0008, q), face(a0), face(a1)];
}
/** A thin line of sauce, honey or cream back and forth. */
export const drizzle = (w: number, d: number, turns: number, y: number | ((x: number, z: number) => number), c: string, r = 0.0021, x = 0, z = 0): Part => tube(many(turns * 2 + 1, (i) => { const X = (i / (turns * 2) - 0.5) * w; const Z = (i % 2 ? 0.5 : -0.5) * d * jig(i, 0.8, 1.1); return box(x + X, typeof y === 'number' ? y : y(x + X, z + Z), z + Z, 0, 0, 0, ''); }).map((p) => p.p as number[]), r, c, 3, G);
/** A soft pointed swirl of cream. */
export const cream = (x: number, y: number, z: number, r: number, c = '#fffdf6'): Part => lathe(x, y, z, [[r * 0.85, 0], [r, r * 0.25], [r * 0.8, r * 0.5], [r * 0.7, r * 0.52], [r * 0.62, r * 0.8], [r * 0.4, r * 0.95], [r * 0.12, r * 1.3], [0, r * 1.32]], c, 12);
