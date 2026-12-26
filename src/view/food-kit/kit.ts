import * as THREE from 'three';
import type { Part, Vec3 } from '../../game/types';

/**
 * Small tools for making food out of the usual shapes. Everything is plain painted parts without moving groups, so a dish is one mesh.
 * Heights: `ball`, `cap` and `puff` are placed by their middle; `disc`, `lathe` and `cyl` by their foot.
 */
export type Q = Partial<Part>;
export const TAU = Math.PI * 2;
const D = Math.PI / 180;
/** The same "random" number every time for the same index. */
export const rnd = (i: number): number => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
/** Between a and b. */
export const jig = (i: number, a: number, b: number): number => a + (b - a) * rnd(i);
/** Color `a` on its way to `b`. */
export function mix(a: string, b: string, k: number): string { const n = (s: string, i: number): number => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * Math.min(1, Math.max(0, k))).toString(16).padStart(2, '0')).join('')}`; }

export const ball = (x: number, y: number, z: number, r: number | Vec3, c: string, n = 10, q: Q = {}): Part => { const d: Vec3 = typeof r === 'number' ? [r, r, r] : r; return { s: 'ball', d, p: [x, y - d[1], z], c, n, ...q }; };
/** A closed body turned on a wheel: [radius, height] from the bottom outwards and up. */
export const lathe = (x: number, y: number, z: number, pts: number[][], c: string, n = 14, q: Q = {}): Part => ({ s: 'lathe', d: [n], pts, p: [x, y, z], c, ...q });
/** A flat round slice with a soft edge, without a lower side unless `both`. */
export const disc = (x: number, y: number, z: number, r: number, h: number, c: string, n = 14, q: Q = {}, both = false): Part => lathe(x, y, z, [...(both ? [[0, 0]] : []), [r * 0.97, 0], [r, h * 0.55], [r * 0.95, h], [0, h]], c, n, q);
/** Straight or tapering, with a crisp edge. */
export const cyl = (x: number, y: number, z: number, r: number, h: number, c: string, top = r, n = 14, q: Q = {}): Part => { const b = Math.min(r, top, h) * 0.14; return lathe(x, y, z, [[r - b, 0], [r, b], [top, h - b], [top - b, h], [0, h]], c, n, q); };
export const tube = (pts: number[][], r: number, c: string, n = 1, q: Q = {}): Part => ({ s: 'tube', d: [r], pts, c, n, ...q });
export const cap = (x: number, y: number, z: number, r: number, len: number, c: string, e: Vec3 = [0, 0, 0], q: Q = {}): Part => ({ s: 'cap', d: [r, len], p: [x, y - len / 2, z], c, e, ...q });
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, e: Vec3 = [0, 0, 0], q: Q = {}): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r: 0, e, ...q });
/** A soft block, by its middle: bread, tofu, butter. `n` 3 is light, 5 is round and smooth. */
export const puff = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, n = 3, q: Q = {}): Part => ({ s: 'puff', d: [w, h, d], p: [x, y - h / 2, z], c, n, r: 7, flare: 4.5, ...q });
export const ring = (x: number, y: number, z: number, r: number, t: number, c: string, n = 12, q: Q = {}): Part => ({ s: 'torus', d: [r, t], p: [x, y, z], e: [90, 0, 0], c, n, ...q });
/** One folded leaf from its stem at x,y,z, pointing to `yaw` (0 is towards us) and lifted by `up` degrees. */
export function leaf(x: number, y: number, z: number, len: number, wide: number, c: string, yaw = 0, up = 12): Part { const a = up * D; const R = len / 0.78 / (Math.cos(a) + Math.abs(Math.sin(a))); return { s: 'bloom', d: [R, R], n: 1, el: [up, up], flare: wide / (len * 0.55), p: [x, y - R * 0.12, z], e: [0, yaw, 0], c }; }
/** A flat shape lying down: half, tri, leaf, heart. */
export const lay = (x: number, y: number, z: number, shape: string, w: number, l: number, h: number, c: string, yaw = 0, n = 4, q: Q = {}): Part => ({ s: 'flat', shape, d: [w, l, h * 1.5], p: [x, y + h / 2, z], e: [-90, 0, yaw], c, n, ...q });
export const many = (n: number, f: (i: number, t: number) => Part | Part[]): Part[] => Array.from({ length: n }, (_, i) => f(i, i / n)).flat();
/** Around the middle: angle in radians, number, and the same angle in degrees as a yaw that points outwards. */
export const around = (n: number, r: number, f: (x: number, z: number, i: number, yaw: number, a: number) => Part | Part[], turn = 0): Part[] => many(n, (i) => { const a = i / n * TAU + turn; return f(Math.sin(a) * r, Math.cos(a) * r, i, a / D, a); });
/** Evenly spread over a round area without looking arranged. */
export const strew = (n: number, r: number, f: (x: number, z: number, i: number, yaw: number) => Part | Part[], seed = 0): Part[] => many(n, (i) => { const a = i * 2.39996 + seed; const d = r * Math.sqrt((i + 0.5) / n) * (0.92 + rnd(i + seed * 7) * 0.12); return f(Math.sin(a) * d, Math.cos(a) * d, i, rnd(i * 3 + seed + 1) * 360); });
const coil = (R: number, turns: number, y: (r: number) => number, x: number, z: number, wob = 0, seed = 0, inner = 0): number[][] => { const N = Math.max(6, Math.round(turns * 9)); return Array.from({ length: N + 1 }, (_, i) => { const t = i / N; const a = t * turns * TAU + seed; const r = (inner + (1 - inner) * t) * R * (1 + (rnd(i + seed * 13) - 0.5) * wob); return [x + Math.sin(a) * r, y(r), z + Math.cos(a) * r]; }); };
/** Small seeds, grains or crumbs lying about: `n` of them within R. `high` gives the height at a distance from the middle, `long` stretches them. Eight faces each. */
export function seeds(n: number, x: number, z: number, R: number, r: number, c: string, high: number | ((r: number) => number), seed = 0, long = 1, inner = 0): Part {
  const y = typeof high === 'number' ? (): number => high : high; const turns = Math.max(1.5, Math.sqrt(n) * 0.52); const pts = coil(R, turns, y, 0, 0, 0.1, seed, inner).map((p) => [p[0]! / long, p[1]!, p[2]!]);
  return { s: 'swag', shape: 'berry', d: [R * 0.7 / Math.sqrt(n), 0, 0], pts, n, r, c, tip: seed % 11, p: [x, 0, z], ...(long !== 1 && { sc: [long, 1, 1] as Vec3 }) };
}
/** Loose leaves or petals over a round area, eight faces each. */
export const leaves = (n: number, x: number, z: number, R: number, len: number, w: number, c: string, high: number | ((r: number) => number), seed = 0, fly = 0.004): Part => ({ s: 'swag', shape: 'leaf', d: [fly, len, w], pts: coil(R, Math.max(1.2, Math.sqrt(n) * 0.5), typeof high === 'number' ? () => high : high, 0, 0, 0.2, seed), n, c, tip: seed % 11, p: [x, 0, z] });
/** Noodles in a heap: arcs of random loops over a dome of height H. About 100 faces each. */
export const noodles = (n: number, R: number, y: number, H: number, r: number, c: string | string[], seed = 0, bits = 5): Part[] => many(n, (i) => {
  const s = i * 7.3 + seed * 31; const w = R * jig(s, 0.3, 0.72); const o = (R - w) * Math.sqrt(rnd(s + 1)); const a0 = rnd(s + 2) * TAU; const ox = Math.sin(a0) * o; const oz = Math.cos(a0) * o; const from = rnd(s + 3) * TAU; const len = jig(s + 4, 2.6, 4.6);
  const pts = Array.from({ length: bits + 1 }, (_, j) => { const a = from + j / bits * len; const x = ox + Math.sin(a) * w; const z = oz + Math.cos(a) * w * jig(s + 6, 0.75, 1); const q = Math.min(1, (x * x + z * z) / (R * R)); return [x, y + H * (1 - q) + (rnd(s + j + 9) * 0.9) * r * 2 + (j === 0 || j === bits ? -r * 1.5 : 0), z]; });
  return tube(pts, r, Array.isArray(c) ? c[i % c.length]! : c, 2);
});

/** Any thin sheet, seen from both sides: `f(u, v)` gives its points, both 0 to 1. Dough, leaves, shells. Four faces a step. */
export function sheet(rows: number, cols: number, f: (u: number, v: number) => number[], c: string, th = 0.002, q: Q = {}, shut = false): Part { const pts: number[][] = []; const w = shut ? cols : cols - 1; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pts.push(f(i / w, j / (rows - 1))); return { s: 'cloth', d: shut ? [th, 1] : [th], pts, n: cols, c, ...q }; }
/** A round body along a line of [x, y, z, radius]: sausages, chilies, bananas, shrimp. */
export function limb(pts: number[][], c: string, n = 7, q: Q = {}): Part {
  const V3 = (i: number): THREE.Vector3 => new THREE.Vector3(pts[i]![0], pts[i]![1], pts[i]![2]); const S = new THREE.Vector3(); const U = new THREE.Vector3(); const out: number[][] = [];
  pts.forEach((p, i) => { const T = V3(Math.min(pts.length - 1, i + 1)).sub(V3(Math.max(0, i - 1))).normalize(); S.crossVectors(T, Math.abs(T.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize(); U.crossVectors(S, T); for (let j = 0; j < n; j++) { const a = j / n * TAU; const r = Math.max(p[3]!, 0.0001); out.push([p[0]! + (S.x * Math.cos(a) + U.x * Math.sin(a)) * r, p[1]! + (S.y * Math.cos(a) + U.y * Math.sin(a)) * r, p[2]! + (S.z * Math.cos(a) + U.z * Math.sin(a)) * r]); } });
  return { s: 'cloth', d: [0.0002, 1], pts: out, n, c, ...q };
}
/** One soft rounded leaf from its stem, a little hollow, 24 faces (`rows` 4). `wavy` ruffles its rim. */
export function blade(x: number, y: number, z: number, len: number, wide: number, c: string, yaw = 0, up = 15, curl = 0.25, wavy = 0, rows = 4, cols = 3, blunt = 0.62): Part[] {
  const p = sheet(rows, cols, (u, v) => { const w = Math.sin(Math.PI * Math.min(1, v * (1 - blunt * 0.12) + 0.03) ** (0.62 + (1 - blunt) * 0.3)) ** 0.8 * wide / 2; const s = u * 2 - 1; const lift = Math.abs(s) * wide * 0.16 + (wavy ? Math.sin(v * 9 + s * 5 + yaw) * wavy * Math.abs(s) : 0); return [s * (v === 1 ? w * 0.7 : w), lift - curl * len * v * v, v * len]; }, c, 0.0006); return put(p, x, y, z, [-up, yaw, 0]);
}
/** A ribbed fruit standing on its foot. */
export const gourd = (x: number, y: number, z: number, r: number, h: number, deep: number, n: number, c: string, steps = 7, flare = 0.5, q: Q = {}): Part => ({ s: 'gourd', d: [r, h, deep], p: [x, y, z], n, r: steps, flare, c, ...q });
/** A tapering body along a line, from color c to c2 at its tip. 440 faces. */
export const horn = (pts: number[][], w: number, c: string, c2 = c, tip = 0.2, root = 0.8, q: Q = {}): Part => ({ s: 'lock', d: [w, w], pts, c, c2, tip, flare: root, ...q });

const MID: Partial<Record<Part['s'], (p: Part) => number>> = { box: (p) => (p.d[1] ?? p.d[0]!) / 2, cyl: (p) => p.d[1]! / 2, cone: (p) => p.d[1]! / 2, cap: (p) => p.d[1]! / 2, puff: (p) => p.d[1]! / 2, pillow: (p) => p.d[1]! / 2, ball: (p) => p.d[1] ?? p.d[0]! };
const SIZES: Partial<Record<Part['s'], number>> = { torus: 2, lathe: 0, dome: 3, tube: 1, ribbon: 2, swag: 3, gourd: 2, cloth: 1 };
const Q0 = new THREE.Quaternion(); const Q1 = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3();
/** The same parts somewhere else, turned [x, y, z] degrees and scaled. */
export function put(parts: Part | Part[], x: number, y: number, z: number, e: Vec3 | number = 0, k = 1): Part[] {
  const t: Vec3 = typeof e === 'number' ? [0, e, 0] : e; Q0.setFromEuler(E.set(t[0] * D, t[1] * D, t[2] * D, 'YXZ')); const still = !t[0] && !t[2];
  return (Array.isArray(parts) ? parts : [parts]).map((p) => {
    const mid = MID[p.s]?.(p) ?? 0; const at = p.p ?? [0, 0, 0]; V.set(at[0], at[1] + mid, at[2]).multiplyScalar(k).applyQuaternion(Q0); const own = p.e ?? [0, 0, 0]; let turn: Vec3;
    if (still) turn = [own[0], own[1] + t[1], own[2]]; else { Q1.setFromEuler(E.set(own[0] * D, own[1] * D, own[2] * D, 'YXZ')).premultiply(Q0); E.setFromQuaternion(Q1, 'YXZ'); turn = [E.x / D, E.y / D, E.z / D]; }
    const n = SIZES[p.s] ?? 9;
    return { ...p, d: k === 1 ? p.d : p.d.map((v, i) => (i < n ? v * k : v)), ...(p.pts && k !== 1 && { pts: p.pts.map((q) => q.map((v) => v * k)) }), ...(p.r && p.s !== 'puff' && p.s !== 'gourd' && { r: p.r * k }), p: [x + V.x, y + V.y - mid * k, z + V.z], e: turn };
  });
}
/** In another color. */
export const dyed = (parts: Part[], f: (c: string, i: number) => string): Part[] => parts.map((p, i) => ({ ...p, c: f(p.c, i) }));

/* ---------- Colors that come back everywhere ---------- */
export const LEAF = '#4f9a3c'; export const DARK = '#2f7434'; export const FRESH = '#86c64f'; export const RED = '#e23b2a'; export const RICE = '#fffaf0'; export const YOLK = '#ffb21f'; export const WHITE = '#fffdf8'; export const CRUST = '#d9964a';
