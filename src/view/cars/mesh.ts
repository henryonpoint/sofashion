import * as THREE from 'three';
import type { Part } from '../../game/types';
import { buildParts } from '../shapes';
import { M } from './shader';

/** Tools that make smooth car shapes: everything ends up in one pile of triangles with a color and a material number on each corner. */
export type P3 = [number, number, number];
export type P2 = [number, number];
const { abs, sign, sin, cos, hypot, min, max, PI } = Math;
const sp = (c: number, e: number): number => sign(c) * abs(c) ** e;
export const clamp = (x: number, a = 0, b = 1): number => min(b, max(a, x));
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const col = new THREE.Color();

/** A smooth line through points sorted by their first number, without overshooting. */
export function curve(pts: P2[]): (x: number) => number {
  const n = pts.length; if (n === 1) return () => pts[0]![1]; const d = pts.slice(1).map((p, i) => (p[1] - pts[i]![1]) / (p[0] - pts[i]![0]));
  const m = pts.map((_, i) => (i === 0 ? d[0]! : i === n - 1 ? d[n - 2]! : d[i - 1]! * d[i]! <= 0 ? 0 : 2 * d[i - 1]! * d[i]! / (d[i - 1]! + d[i]!)));
  return (x) => { if (x <= pts[0]![0]) return pts[0]![1]; if (x >= pts[n - 1]![0]) return pts[n - 1]![1]; let i = 0; while (x > pts[i + 1]![0]) i++; const h = pts[i + 1]![0] - pts[i]![0]; const t = (x - pts[i]![0]) / h; const t2 = t * t; const t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * pts[i]![1] + (t3 - 2 * t2 + t) * h * m[i]! + (3 * t2 - 2 * t3) * pts[i + 1]![1] + (t3 - t2) * h * m[i + 1]!; };
}

export class Mesher {
  private p: number[] = []; private n: number[] = []; private c: number[] = [];
  get tris(): number { return this.p.length / 9; }
  /** Adds triangles. Neighbours that meet at less than `crease` degrees look round. */
  tri(list: P3[], id: (tri: number) => number, hex: (tri: number, v: P3) => string | number, crease = 48): void {
    const keep: number[] = []; const fn: P3[] = [];
    for (let i = 0; i < list.length; i += 3) {
      const [a, b, c] = [list[i]!, list[i + 1]!, list[i + 2]!]; const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const q: P3 = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (hypot(...q) < 1e-7) continue; keep.push(i); fn.push(q);
    }
    const key = (v: P3): string => `${Math.round(v[0] * 5000)},${Math.round(v[1] * 5000)},${Math.round(v[2] * 5000)}`; const at = new Map<string, number[]>(); keep.forEach((i, t) => { for (let j = 0; j < 3; j++) { const k = key(list[i + j]!); const l = at.get(k); if (l) l.push(t); else at.set(k, [t]); } });
    const lim = cos(crease * PI / 180); const len = fn.map((q) => hypot(...q));
    keep.forEach((i, t) => { const f = fn[t]!; const w = id(i / 3); for (let j = 0; j < 3; j++) { const v = list[i + j]!; let [x, y, z] = [0, 0, 0]; for (const o of at.get(key(v))!) { const g = fn[o]!; if ((g[0] * f[0] + g[1] * f[1] + g[2] * f[2]) / (len[o]! * len[t]!) >= lim) { x += g[0]; y += g[1]; z += g[2]; } } const l = hypot(x, y, z) || 1; this.p.push(...v); this.n.push(x / l, y / l, z / l); this.paint(hex(i / 3, v), w); } });
  }
  private paint(h: string | number, id: number): void { if (typeof h === 'number') this.c.push(h * 255, h * 255, h * 255, id); else { col.set(h); this.c.push(col.r * 255, col.g * 255, col.b * 255, id); } }
  /** A sheet of points, rows by columns. It is turned so that it faces away from `from`. */
  grid(rows: P3[][], o: { id?: number | ((i: number, j: number) => number); c?: string | number | ((v: P3, i: number, j: number) => string | number); crease?: number; skip?: (i: number, j: number) => boolean; from?: P3 | 'axis'; flip?: boolean } = {}): void {
    const l: P3[] = []; const cell: P2[] = []; const m = rows[0]!.length;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m - 1; j++) { if (o.skip?.(i, j)) continue; const [a, b, c, d] = [rows[i]![j]!, rows[i]![j + 1]!, rows[i + 1]![j]!, rows[i + 1]![j + 1]!]; const e = hypot(a[0] - d[0], a[1] - d[1], a[2] - d[2]) <= hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]); l.push(...(e ? [a, b, d, a, d, c] : [a, b, c, b, d, c])); cell.push([i, j], [i, j]); }
    let s = 0; const mid: P3 = [0, 0, 0]; if (o.from && o.from !== 'axis') mid.splice(0, 3, ...o.from); else { for (const v of l) for (let k = 0; k < 3; k++) mid[k]! += v[k]! / l.length; }
    for (let i = 0; i < l.length; i += 3) { const [a, b, c] = [l[i]!, l[i + 1]!, l[i + 2]!]; const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; s += (uy * vz - uz * vy) * (a[0] - mid[0]) + (uz * vx - ux * vz) * (a[1] - mid[1]) + (ux * vy - uy * vx) * (a[2] - mid[2]); }
    if (s < 0 !== !!o.flip) for (let i = 0; i < l.length; i += 3) { const t = l[i + 1]!; l[i + 1] = l[i + 2]!; l[i + 2] = t; }
    const id = o.id ?? 0; const c = o.c ?? 1; this.tri(l, typeof id === 'number' ? () => id : (t) => id(...cell[t]!), typeof c === 'function' ? (t, v) => c(v, ...cell[t]!) : () => c, o.crease);
  }
  /** Both sides at once. */
  both(f: (s: 1 | -1) => void): void { f(1); f(-1); }
  /** A soft pillow of a box: `e` near 1 is a ball, near 0.2 a box with round edges. */
  blob(at: P3, size: P3, id: number, c: string | number, o: { e?: number; e2?: number; nu?: number; nv?: number; rot?: P3; m?: THREE.Matrix4 } = {}): void {
    const { e = 0.35, nu = 12, nv = 7 } = o; const e2 = o.e2 ?? e; const m = place(at, o.rot, o.m); const rows: P3[][] = [];
    for (let i = 0; i <= nv; i++) { const v = -PI / 2 + i / nv * PI; const r: P3[] = []; for (let j = 0; j <= nu; j++) { const u = (j + 0.5) / nu * 2 * PI; r.push(to(m, [size[0] / 2 * sp(cos(v), e2) * sp(cos(u), e), size[1] / 2 * sp(sin(v), e2), size[2] / 2 * sp(cos(v), e2) * sp(sin(u), e)])); } rows.push(r); }
    this.grid(rows, { id, c, crease: 70, from: at });
  }
  /** A bent bar with a round or oval cross-section (`ry` is its height). */
  rope(pts: P3[], rx: number, id: number, c: string | number, o: { ry?: number; n?: number; shut?: boolean; cap?: boolean; up?: P3; taper?: (t: number) => number } = {}): void {
    const n = o.n ?? 5; const L = pts.length; const rows: P3[][] = []; const up = new THREE.Vector3(...(o.up ?? [0, 1, 0])); const T = new THREE.Vector3(); const S = new THREE.Vector3(); const U = new THREE.Vector3();
    for (let i = 0; i < L; i++) { const a = pts[o.shut ? (i + L - 1) % L : max(0, i - 1)]!; const b = pts[o.shut ? (i + 1) % L : min(L - 1, i + 1)]!; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); S.crossVectors(T, up); if (S.lengthSq() < 1e-5) S.set(1, 0, 0).addScaledVector(T, -T.x); S.normalize(); U.crossVectors(S, T); const p = pts[i]!; const k = o.taper?.(i / (L - 1)) ?? 1; const r: P3[] = []; for (let j = 0; j <= n; j++) { const w = (j + 0.5) / n * 2 * PI; const x = cos(w) * rx * k; const y = sin(w) * (o.ry ?? rx) * k; r.push([p[0] + S.x * x + U.x * y, p[1] + S.y * x + U.y * y, p[2] + S.z * x + U.z * y]); } rows.push(r); }
    if (o.shut) rows.push(rows[0]!); const l: P3[] = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const [a, b, c2, d] = [rows[i]![j]!, rows[i]![j + 1]!, rows[i + 1]![j]!, rows[i + 1]![j + 1]!]; l.push(a, c2, b, b, c2, d); }
    if (!o.shut && o.cap !== false) for (const [e, r] of [[0, rows[0]!], [1, rows[L - 1]!]] as const) for (let j = 1; j < n - 1; j++) l.push(...(e ? [r[0]!, r[j + 1]!, r[j]!] : [r[0]!, r[j]!, r[j + 1]!]));
    this.tri(l, () => id, () => c, 75);
  }
  /** A turned shape round the z axis: [radius, z] pairs. */
  turn(prof: P2[], id: number | ((i: number) => number), c: string | number | ((i: number) => string | number), o: { n?: number; m?: THREE.Matrix4; crease?: number; arc?: [number, number] } = {}): void {
    const n = o.n ?? 16; const [a0, a1] = o.arc ?? [0, 2 * PI]; const m = o.m; const rows = prof.map(([r, z]) => Array.from({ length: n + 1 }, (_, j): P3 => { const a = a0 + j / n * (a1 - a0); const v: P3 = [cos(a) * r, sin(a) * r, z]; return m ? to(m, v) : v; }));
    const l: P3[] = []; const row: number[] = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const [a, b, c2, d] = [rows[i]![j]!, rows[i]![j + 1]!, rows[i + 1]![j]!, rows[i + 1]![j + 1]!]; l.push(a, b, c2, b, d, c2); row.push(i, i); }
    this.tri(l, typeof id === 'number' ? () => id : (t) => id(row[t]!), typeof c === 'function' ? (t) => c(row[t]!) : () => c, o.crease ?? 40);
  }
  /** Ordinary parts (see game/types.ts), painted plainly or as material `id`. */
  parts(l: Part[], id?: number, m?: THREE.Matrix4, shade?: number): void {
    const v = new THREE.Vector3(); const nm = m && new THREE.Matrix3().getNormalMatrix(m);
    for (const g of buildParts(l, ['#ffffff'], false, true).values()) { const p = g.attributes.position!; const n = g.attributes.normal!; const c = g.attributes.color!; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (nm) v.applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); if (shade !== undefined) this.c.push(shade * 255, shade * 255, shade * 255, id ?? 0); else this.c.push(c.getX(i) * 255, c.getY(i) * 255, c.getZ(i) * 255, id ?? Math.round(c.getW(i) * 255)); } g.dispose(); }
  }
  done(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); const n = new Int8Array(this.n.length); this.n.forEach((v, i) => { n[i] = Math.round(v * 127); }); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.c.map((v) => min(255, max(0, Math.round(v))))), 4, true)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
const D = PI / 180;
/** Where something goes: a point, a turn in degrees, and what it is all measured on. */
export function place(at: P3, rot?: P3, on?: THREE.Matrix4): THREE.Matrix4 { const m = new THREE.Matrix4(); if (rot) m.makeRotationFromEuler(new THREE.Euler(rot[0] * D, rot[1] * D, rot[2] * D, 'YXZ')); m.setPosition(...at); return on ? m.premultiply(on) : m; }
const tv = new THREE.Vector3();
export const to = (m: THREE.Matrix4, p: P3): P3 => { tv.set(...p).applyMatrix4(m); return [tv.x, tv.y, tv.z]; };

// ---------- the body ----------
type End = [bulge: number, round: number, sides: number, top: number, below: number];
export interface BodyShape {
  /** Rear and front end. */ z: P2;
  /** Half width along the length, the highest line (hood, belt, trunk), and the lowest line. */ w: P2[]; top: P2[]; bot: P2[];
  /** Height where it is widest, and how high its nose and tail end. */ mid: number; nose: number; tail: number;
  /** How the front and the back end: how far the middle bulges, how long the rounded corner is, and how much it draws in there at the sides, on top and below. */ front: End; rear: End;
  /** How square it is in cross-section (above, below): 2 is an oval, 5 nearly a box. */ up: number; low: number;
  /** Width of the bottom edge compared with the middle. */ tuck?: number;
  /** Wheels: front and rear axle, height, radius of the hole, how far the edge swells out, how deep the hole is. */ arch?: { zf: number; zr: number; y: number; r: number; flare: number; deep: number };
  /** Swellings of the top over the wheels: middle z, height, half length, middle x, half width. */ hips?: [z: number, h: number, len: number, x: number, w: number][];
  /** The hole people sit in: rear, front, half width, floor height. */ cabin?: { z: P2; x: number; floor: number }[];
}
export class Body {
  private w; private t; private b;
  constructor(readonly s: BodyShape) { this.w = curve(s.w); this.t = curve(s.top); this.b = curve(s.bot); }
  at(z: number): { w: number; top: number; bot: number; mid: number } {
    const { s } = this; const f = z > (s.z[0] + s.z[1]) / 2; const [bu, ro, sd, tp, lo] = f ? s.front : s.rear; const y = f ? s.nose : s.tail; const e = max(0, f ? s.z[1] - z : z - s.z[0]); const q = clamp((bu + ro - e) / ro); const c = 1 - Math.sqrt(1 - q * q); const k = e < bu ? Math.sqrt(e / bu) : 1;
    return { w: max(0.001, this.w(z) - sd * c) * k, top: y + (this.t(z) - tp * c - y) * k, bot: y + (this.b(z) + lo * c - y) * k, mid: y + (s.mid - y) * k };
  }
  private hip(x: number, z: number): number { let f = 0; for (const [q, h, l, c, w] of this.s.hips ?? []) f += h * Math.exp(-(((z - q) / l) ** 2) - ((abs(x) - c) / w) ** 2); return f; }
  private swell(y: number, z: number): number { const a = this.s.arch; if (!a?.flare) return 0; let f = 0; for (const q of [a.zf, a.zr]) { const d = hypot(z - q, y - a.y) - a.r; f = max(f, Math.exp(-((max(0, d) / 0.09) ** 2))); } return f * a.flare; }
  /** A point of the skin at `z`: `a` from -90 (underneath) over 0 (the widest) to 90 degrees (the middle of the top). */
  skin(z: number, a: number): P3 { const { s } = this; const q = this.at(z); const c = cos(a); const e = a > 0 ? s.up : s.low; const y = a > 0 ? q.mid + (q.top - q.mid) * abs(sin(a)) ** (2 / e) : q.mid - (q.mid - q.bot) * abs(sin(a)) ** (2 / e); const k = c ** (2 / e); const x = q.w * (a > 0 ? k : mix(s.tuck ?? 0.86, 1, k)); return [x + this.swell(y, z) * clamp(k * 1.6 - 0.5) * clamp(q.w * 3), a > 0 ? y + this.hip(x, z) * clamp((y - q.mid) / max(0.01, q.top - q.mid)) : y, z]; }
  /** Half width at a height. */
  x(z: number, y: number): number { const { s } = this; const q = this.at(z); if (s.hips && y > q.mid) { const h = this.hip(q.w * 0.86, z); y = q.mid + (y - q.mid) * (q.top - q.mid) / max(0.01, q.top - q.mid + h); } if (y >= q.top || y <= q.bot) return 0; const up = y > q.mid; const u = up ? (y - q.mid) / (q.top - q.mid) : (q.mid - y) / (q.mid - q.bot); const e = up ? s.up : s.low; const k = (1 - u ** e) ** (1 / e); return q.w * (up ? k : mix(s.tuck ?? 0.86, 1, k)) + this.swell(y, z) * clamp(k * 1.6 - 0.5); }
  /** Height of the top at a point. */
  y(x: number, z: number): number { const q = this.at(z); return q.mid + (q.top - q.mid) * max(0, 1 - min(1, abs(x) / max(0.001, q.w)) ** this.s.up) ** (1 / this.s.up) + this.hip(x, z); }
  private inside(x: number, y: number, z: number): boolean { return z > this.s.z[0] && z < this.s.z[1] && abs(x) < this.x(z, y); }
  /** Where a line from inside leaves the skin. */
  ray(o: P3, d: P3): P3 { let a = 0; let b = 3; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (this.inside(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m)) a = m; else b = m; } return [o[0] + d[0] * a, o[1] + d[1] * a, o[2] + d[2] * a]; }
  /** The front (1) or the back (-1) at a point across and up. */
  end(x: number, y: number, s: 1 | -1): P3 { const c = (this.s.z[0] + this.s.z[1]) / 2; return this.ray([x, y, c + s * (this.s.z[1] - this.s.z[0]) * 0.25], [0, 0, s]); }
  /** A place on the front, back, side or top, facing outwards (its z axis points away from the car). `lean` 0 to 1: how much it follows the skin instead of the direction. */
  on(p: P3, dir: P3, lean = 1, off = 0): THREE.Matrix4 {
    const at = (a: number, b: number): THREE.Vector3 => { const [x, y, z] = p; const q: P3 = dir[2] ? this.end(x + a, y + b, sign(dir[2]) as 1) : dir[0] ? [sign(dir[0]) * this.x(z - a * sign(dir[0]), y + b), y + b, z - a * sign(dir[0])] : [x + a, this.y(x + a, z - b), z - b]; return new THREE.Vector3(...q); };
    const o = at(0, 0); const e = 0.02; const u = at(e, 0).sub(at(-e, 0)).multiplyScalar(dir[2] < 0 ? -1 : 1); const v = at(0, e).sub(at(0, -e)); const n = u.cross(v).normalize(); const f = new THREE.Vector3(...dir); n.lerp(f, 1 - lean).normalize(); const up = Math.abs(n.y) > 0.9 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0); const X = new THREE.Vector3().crossVectors(up, n).normalize(); const Y = new THREE.Vector3().crossVectors(n, X); return new THREE.Matrix4().makeBasis(X, Y, n).setPosition(o.addScaledVector(n, off));
  }
  /** A line round the front or back at one height, from side to side. */
  round(y: number, s: 1 | -1, reach: number, n = 10, off = 0): P3[] { const z = (s > 0 ? this.s.z[1] : this.s.z[0]) - s * reach; return Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n * 2 - 1) * PI / 2; const q = this.ray([0, y, z], [sin(a), 0, cos(a) * s]); return [q[0] + sin(a) * off, y, q[2] + cos(a) * s * off]; }); }
  /** The whole skin, open where people sit. `fine` 1 is for up close, 0 for traffic. */
  build(m: Mesher, fine: number, o: { floor?: string; card?: number; shut?: boolean } = {}): void {
    const { s } = this; const c = (s.z[0] + s.z[1]) / 2; const zs: { z: number; in: number }[] = []; const cab = o.shut ? [] : s.cabin ?? []; const step = fine ? 0.2 : 0.46;
    const push = (z: number): void => { zs.push({ z, in: cab.findIndex((q) => z > q.z[0] + 0.0001 && z < q.z[1] - 0.0001) }); };
    const ends = ([bu, ro]: End): number[] => [...(fine ? [0, 0.06, 0.25, 0.6, 1] : [0, 0.2, 1]).map((k) => k * bu), ...(fine ? [0.06, 0.22, 0.5, 1] : [0.3, 1]).map((k) => bu + k * ro)]; const [ef, er] = [ends(s.front), ends(s.rear)]; for (const e of ef) push(s.z[1] - e); for (const e of er) push(s.z[0] + e);
    const zb = s.z[1] - ef[ef.length - 1]!; const za = s.z[0] + er[er.length - 1]!; const n = Math.ceil((zb - za) / step); for (let i = 1; i < n; i++) { const z = za + i / n * (zb - za); if (!cab.some((q) => abs(q.z[0] - z) < 0.06 || abs(q.z[1] - z) < 0.06)) push(z); }
    cab.forEach((q, i) => { zs.push({ z: q.z[0], in: -1 }, { z: q.z[0], in: i }, { z: q.z[1], in: i }, { z: q.z[1], in: -1 }); }); if (s.arch?.flare && fine) for (const a of [s.arch.zf, s.arch.zr]) for (const k of [-1, -0.72, 0.72, 1]) { const z = a + k * (s.arch.r + 0.03); if (!zs.some((q) => abs(q.z - z) < 0.05) && z > za && z < zb) push(z); }
    zs.sort((a, b) => a.z - b.z || (cab.some((q) => q.z[0] === a.z) ? a.in - b.in : b.in - a.in)); const nl = fine ? 4 : 2; const nu = fine ? 6 : 3; const X = cab[0]?.x ?? 0; const share = X ? Math.acos(min(0.94, X / this.w(cab[0]!.z[1])) ** (s.up / 2)) : PI / 2 * 0.72;
    const rows = zs.map(({ z, in: k }) => { const q = this.at(z); const half: P3[] = [[0, q.bot, z]]; for (let i = 0; i <= nl; i++) half.push(this.skin(z, -PI / 2 * (1 - i / nl) * 0.96)); for (let i = 1; i <= nu; i++) half.push(this.skin(z, share * i / nu)); const [x, y] = half[half.length - 1]!; if (k >= 0) { const f = cab[k]!.floor; const a = s.arch; const box = a && [a.zf, a.zr].some((v) => abs(z - v) < a.r + 0.13) ? a : null; if (box) half.push([x - 0.035, y - 0.012, z], [min(x - 0.05, box.deep - 0.03), max(mix(y, f, 0.5), min(y - 0.03, box.y + box.r + 0.10)), z], [min(x - 0.06, box.deep - 0.03), f, z], [0, f, z]); else half.push([x - 0.035, y - 0.012, z], [x - 0.05, mix(y, f, 0.5), z], [x - 0.06, f, z], [0, f, z]); } else for (let i = 1; i <= 4; i++) half.push(this.skin(z, share + (PI / 2 - share) * i / 4)); return half; });
    const H = rows[0]!.length; const full = rows.map((r) => [...[...r].reverse(), ...r.slice(1).map((v): P3 => [-v[0], v[1], v[2]])]); const at = (j: number): number => (j < H - 1 ? H - 2 - j : j - H + 1); const inn = H - 5;
    const kind = (i: number, j: number): number => { const k = at(j); const cabin = zs[i]!.in >= 0 && zs[i + 1]!.in >= 0; const wall = zs[i]!.z === zs[i + 1]!.z; if (k === 0) return zs[i]!.z < s.z[0] + s.rear[0] - 0.001 || zs[i + 1]!.z > s.z[1] - s.front[0] + 0.001 ? M.paint : M.dark; if (k >= inn && (cabin || wall)) return k === H - 2 ? M.floor : k > inn || wall ? M.card : M.paint; return M.paint; };
    m.grid(full, { id: kind, from: [0, (s.mid + this.b(c)) / 2, c], crease: 50, c: (v, i, j) => { const k = kind(i, j); return k === M.dark ? '#2b2733' : k === M.floor ? o.floor ?? '#5a4c58' : k === M.card ? clamp(0.72 + (v[1] - 0.2) * 0.5, 0.6, 1) : clamp(0.8 + (v[1] - 0.12) * 0.55, 0.78, 1); } });
    // The dark hollow round each wheel.
    const a = s.arch; if (a && a.deep > 0 && fine) for (const q of [a.zf, a.zr]) if (q > s.z[0] && q < s.z[1]) m.both((sd) => { const K = fine ? 10 : 5; const r = a.r + 0.012; const l = [a.deep, 9].map((x) => Array.from({ length: K + 1 }, (_, i): P3 => { const w = PI * 1.3 * i / K - 0.15 * PI; const z = q + cos(w) * r; const y = max(this.at(z).bot + 0.004, a.y + sin(w) * r); return [sd * (x > 5 ? max(a.deep, this.x(z, max(this.at(z).bot + 0.01, y)) - 0.004) : x), y, z]; })); m.grid([l[0]!.map((v): P3 => [v[0], a.y, q]), l[0]!, l[1]!], { id: M.dark, c: '#2b2733', crease: 20 }); });
  }
}

// ---------- windows and roof ----------
export interface House {
  /** Rear and front of the base and of the roof, half widths there, height of the roof's edge, how much it domes. */ base: P2; roof: P2; wb: number; wt: number; y: number; dome: number;
  /** Roundness of the corners (base, roof), how far the front and back glass bow out. */ r: P2; bow?: P2;
  /** Pillars along each side: 0 front to 1 back, and half as wide as this. */ posts?: P2[]; /** Thickness of the front and back corner posts, 0 to 1 of the corner. */ belt?: number; bulge?: number; /** 1 has a rain edge round the roof, 0 is smooth. */ lip?: number;
  /** Sides that are solid instead of glass, from post to post (0 is the first), and the back too. */ solid?: number[]; back?: 'solid' | 'none'; front?: 'none'; only?: 'front' | 'rear';
  roofId?: number; postId?: number; gasket?: number; /** Solid back corners, as on a soft top. */ thick?: boolean;
  /** Windows start this much above and end this much below, 0 to 1. */ sill?: number; head?: number; rows?: number; /** Only the windows, or only the roof. */ just?: 'walls' | 'roof'; /** A sunroof: middle z, half length, half width. */ hole?: P3;
}
type Tag = { part: 'front' | 'fc' | 'side' | 'rc' | 'back'; s: 1 | -1; k: number; solid: boolean };
/** A row of windows with a roof on top. Glass goes to `glass`. `y0` gives the height of what it stands on. */
export function house(h: House, y0: (x: number, z: number) => number, m: Mesher, glass: Mesher | null, fine = 1): void {
  const [fb, bb] = h.bow ?? [0.06, 0.05]; const posts = h.posts ?? []; const cn = fine ? 4 : 2; const en = fine ? 6 : 3;
  // One half of the outline, from the middle of the front to the middle of the back.
  const loop = (z0: number, z1: number, w: number, r: number, fk: number, bk: number): { p: P2; t: Tag }[] => {
    const l: { p: P2; t: Tag }[] = []; const R = min(r, w * 0.9, (z1 - z0) / 2.1); const add = (x: number, z: number, part: Tag['part'], k: number, solid: boolean): void => { l.push({ p: [x, z], t: { part, s: 1, k, solid } }); };
    for (let i = 0; i < en / 2; i++) { const x = (w - R) * i / (en / 2); add(x, z1 + fk * (1 - (x / w) ** 2), 'front', 0, false); }
    const f0 = z1 + fk * (1 - ((w - R) / w) ** 2); for (let i = 0; i < cn; i++) { const a = PI / 2 * (1 - i / cn); add(w - R + cos(a) * R, mix(f0, z1, i / cn) - R + sin(a) * R, 'fc', i / cn, true); }
    const [a, b] = [z1 - R, z0 + R]; const marks: [number, number, boolean][] = []; let at = 0; posts.forEach(([c, t], i) => { marks.push([at, i, h.solid?.includes(i) ?? false], [c - t, i, true]); at = c + t; }); marks.push([at, posts.length, h.solid?.includes(posts.length) ?? false]); for (const [u, k, solid] of marks) add(w, mix(a, b, u), 'side', k, solid);
    for (let i = 0; i < cn; i++) { const g = PI / 2 * i / cn; add(w - R + cos(g) * R, mix(z0, z0 - bk * (1 - ((w - R) / w) ** 2), i / cn) + R - sin(g) * R, 'rc', i / cn, true); }
    for (let i = en / 2; i >= 0; i--) { const x = (w - R) * i / (en / 2); add(x, z0 - bk * (1 - (x / w) ** 2), 'back', 0, h.back === 'solid'); } return l;
  };
  const lo = loop(h.base[0], h.base[1], h.wb, h.r[0], fb, bb); const hi = loop(h.roof[0], h.roof[1], h.wt, h.r[1], fb * 0.7, bb * 0.7); const n = lo.length; const sill = h.sill ?? 0.07; const head = h.head ?? 0.93; const bulge = h.bulge ?? 0.03; const vs = fine ? (h.rows ? [0, sill, 0.35, 0.65, head, 1] : [0, sill, 0.5, head, 1]) : [0, sill, head, 1];
  const P = (i: number, v: number, s: number): P3 => { const a = lo[i]!.p; const b = hi[i]!.p; const u = 4 * v * (1 - v) * bulge; const cx = 0; const cz = (h.base[0] + h.base[1]) / 2; let x = mix(a[0], b[0], v); let z = mix(a[1], b[1], v); const L = hypot(x - cx, (z - cz) * 0.8) || 1; x += (x - cx) / L * u; z += (z - cz) / L * u; return [x * s, mix(y0(a[0], a[1]) - 0.02, h.y, v), z]; };
  const wanted = (t: Tag, u: Tag): boolean => { const f = t.part === 'front' || t.part === 'fc'; if (h.only === 'front') return f && !(t.part === 'fc' && u.part === 'side' && false); if (h.only === 'rear') return !f; return !(h.back === 'none' && (t.part === 'back')) && !(h.front === 'none' && t.part === 'front'); };
  const clear = (i: number, v: number): boolean => { const t = lo[i]!.t; const mid = vs[v]! >= sill - 0.001 && vs[v + 1]! <= head + 0.001; if (!mid) return false; if (t.part === 'fc') return t.k < 0.7; if (t.part === 'rc') return t.k > 0.2 && h.back !== 'solid' && !h.thick; return !t.solid; };
  const rows = [1, -1].map((s) => vs.map((v) => lo.map((_, i) => P(i, v, s)))); const post = h.postId ?? M.paint;
  if (h.just !== 'roof') for (const r of rows) { const from: P3 = [0, h.y - 0.3, (h.base[0] + h.base[1]) / 2]; const cell = (a: number, i: number): boolean => wanted(lo[i]!.t, lo[i + 1]!.t) && clear(i, a); m.grid(r, { id: post, c: 1, from, skip: (a, i) => !wanted(lo[i]!.t, lo[i + 1]!.t) || clear(i, a) }); (glass ?? m).grid(r, { id: glass ? M.glass : M.pane, c: '#ffffff', from, skip: (a, i) => !cell(a, i) }); }
  // Bright frames round every window.
  const w = h.gasket ?? 0; if (w && fine && h.just !== 'roof') { const one = (s: 1 | -1 | 0, from: number, end: number): void => { const line = (v: number, a: number, b: number): P3[] => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => P(a + Math.sign(b - a) * i, v, s || 1)); let l: P3[]; if (s) l = [...line(sill, from, end), P(end, 0.5, s), ...line(head, end, from), P(from, 0.5, s)]; else { const a = line(sill, from, end); const b = line(head, from, end); const f = (q: P3[]): P3[] => q.map((v): P3 => [-v[0], v[1], v[2]]); const e = from === 0 ? end : from; const o = from === 0 ? a : [...a].reverse(); const t = from === 0 ? b : [...b].reverse(); l = [...f(o).reverse(), ...o.slice(1), P(e, 0.5, 1), ...t.reverse(), ...f(t).reverse().slice(1), ...[P(e, 0.5, -1)]]; } m.rope(l, w, M.chrome, '#eceaf4', { shut: true, n: 4 }); };
    const runs: [number, number][] = []; let st = -1; for (let i = 0; i < n - 1; i++) { const ok = wanted(lo[i]!.t, lo[i + 1]!.t) && clear(i, 1); if (ok && st < 0) st = i; if (st >= 0 && (!ok || i === n - 2)) { runs.push([st, ok ? i + 1 : i]); st = -1; } } for (const [a, b] of runs) if (a === 0) one(0, a, b); else if (b === n - 1) one(0, a, b); else { one(1, a, b); one(-1, a, b); } }
  if (h.only === 'front') { const top = [...lo.map((_, i) => i).filter((i) => lo[i]!.t.part === 'front' || lo[i]!.t.part === 'fc')]; const l = [...[...top].reverse().map((i) => P(i, 1, -1)), ...top.slice(1).map((i) => P(i, 1, 1))]; m.rope(l, 0.022, post, 1, { n: 5 }); return; }
  if (h.just === 'walls') { m.rope([...lo.map((_, i) => P(i, 1, 1)), ...lo.map((_, i) => P(n - 1 - i, 1, -1)).slice(1, -1)], 0.02, post, 0.96, { shut: true, n: 5 }); return; }
  // The roof: a small lip, then a dome.
  const ring = (k: number, up: number): P3[] => { const cz = (h.roof[0] + h.roof[1]) / 2; const f = (i: number, s: number): P3 => { const q = P(i, 1, s); return [q[0] * k, h.y + up, cz + (q[2] - cz) * k]; }; return [...lo.map((_, i) => f(i, 1)), ...lo.map((_, i) => f(n - 1 - i, -1)).slice(1)]; };
  if (h.hole) { const [hz, hl, hw] = h.hole; const inner = ring(1, 0).map(([x, , z]): P3 => { const a = Math.atan2(x / h.wt, (z - hz) / ((h.roof[1] - h.roof[0]) / 2)); return [sp(sin(a), 0.4) * hw, h.y + h.dome * 0.97, hz + sp(cos(a), 0.4) * hl]; }); m.grid([ring(1, 0), ring(0.985, h.dome * 0.3), ring(0.94, h.dome * 0.62), ring(0.84, h.dome * 0.86), inner, inner.map((v): P3 => [v[0], v[1] - 0.06, v[2]])], { id: h.roofId ?? M.second, c: 1, from: [0, h.y - 0.5, hz], crease: 50 }); return; }
  const lip = h.lip ?? 1; m.grid((fine && !lip ? [[1, 0], [0.975, 0.22], [0.90, 0.48], [0.74, 0.76], [0.42, 0.95], [0, 1]].map(([k, u]) => ring(k!, u! * h.dome)) : fine ? [ring(1, 0), ring(0.995 + 0.021 * lip, h.dome * 0.10), ring(0.98 + 0.015 * lip, h.dome * 0.30), ring(0.93, h.dome * 0.54), ring(0.76, h.dome * 0.80), ring(0.42, h.dome * 0.96), ring(0, h.dome)] : [ring(1, 0), ring(0.97, h.dome * 0.45), ring(0.6, h.dome * 0.88), ring(0, h.dome)]), { id: h.roofId ?? M.second, c: 1, from: [0, h.y - 0.5, (h.roof[0] + h.roof[1]) / 2], crease: 60 });
}

/** A round mudguard over a wheel: from `a0` to `a1` degrees (0 is straight ahead, 90 above, 180 behind), then on along `tail`. */
export function fender(m: Mesher, s: 1 | -1, o: { z: number; y: number; r: number; x: number; w: number; h: number; a: P2; tail?: P2[]; id?: number; n?: number; k?: number; skirt?: number }): void {
  const n = o.n ?? 11; const k = o.k ?? 7; const path: { z: number; y: number; nz: number; ny: number; f: number }[] = []; for (let i = 0; i <= n; i++) { const a = mix(o.a[0], o.a[1], i / n) * D; path.push({ z: o.z + cos(a) * o.r, y: o.y + sin(a) * o.r, nz: cos(a), ny: sin(a), f: i === 0 ? 0.55 : i === 1 ? 0.88 : 1 }); }
  (o.tail ?? []).forEach(([z, y], i, l) => { path.push({ z, y, nz: 0, ny: 1, f: mix(1, 0.6, (i + 1) / l.length) }); }); const sk = o.skirt ?? 0.05;
  const rows = path.map((p) => { const r: P3[] = [[s * (o.x + o.w), p.y - p.ny * sk, p.z - p.nz * sk]]; for (let j = 0; j <= k; j++) { const a = PI * j / k; const c = sp(cos(a), 0.8); const u = sp(sin(a), 0.8) * o.h * p.f; r.push([s * (o.x + o.w * c), p.y + p.ny * u, p.z + p.nz * u]); } return r; }); m.grid(rows, { id: o.id ?? M.paint, c: 1, from: [s * o.x, o.y - 0.2, o.z], crease: 60 });
}
