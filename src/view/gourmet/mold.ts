import * as THREE from 'three';
import { FIN, type Fin } from './mat';

export type C3 = [number, number, number]; export type Col = string | C3 | ((u: number, v: number) => C3); export type P3 = [number, number, number];
const hexes = new Map<string, C3>(); export const rgb = (h: string): C3 => { let c = hexes.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; hexes.set(h, c); } return c; };
export const mix = (a: C3 | string, b: C3 | string, k: number): C3 => { const p = typeof a === 'string' ? rgb(a) : a; const q = typeof b === 'string' ? rgb(b) : b; const t = Math.max(0, Math.min(1, k)); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
export const step = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2; const D = Math.PI / 180;

/** Shapes for food, in millimetres, collected into one mesh. Everything is a sheet of points: rows along u, columns along v. */
export class Mold {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private idx: number[] = []; private m = new THREE.Matrix4(); private n3 = new THREE.Matrix3(); private stack: THREE.Matrix4[] = [];
  /** 1 as drawn close up; less for dishes far away on a guest's table. */
  constructor(readonly fine = 1) {}
  get size(): number { return this.idx.length; } get empty(): boolean { return !this.idx.length; }
  /** Put what `f` makes somewhere: turned by ry, then tipped, in degrees. */
  at(x: number, y: number, z: number, ry: number, f: () => void, rx = 0, rz = 0, s: number | P3 = 1): void {
    this.stack.push(this.m.clone()); const k = typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx * D, ry * D, rz * D, 'YXZ')), k)); this.n3.getNormalMatrix(this.m); f(); this.m = this.stack.pop()!; this.n3.getNormalMatrix(this.m);
  }
  /** A sheet of rows × cols. `round` joins the last column to the first one. */
  surf(rows: number, cols: number, f: (u: number, v: number) => P3, c: Col, fin: Fin, round = false, flip = false): void {
    if (this.fine < 1) { rows = Math.max(2, Math.round(rows * this.fine)); cols = Math.max(round ? 6 : 1, Math.round(cols * this.fine)); }
    const W = round ? cols : cols + 1; const P: THREE.Vector3[] = []; for (let i = 0; i <= rows; i++) for (let j = 0; j < W; j++) P.push(new THREE.Vector3(...f(i / rows, j / cols)));
    const N = P.map(() => new THREE.Vector3()); const a = new THREE.Vector3(); const b = new THREE.Vector3(); const start = this.pos.length / 3;
    const tri = (i: number, j: number, k: number): void => { if (P[i]!.distanceToSquared(P[j]!) < 1e-7 || P[j]!.distanceToSquared(P[k]!) < 1e-7 || P[i]!.distanceToSquared(P[k]!) < 1e-7) return; a.subVectors(P[j]!, P[i]!); b.subVectors(P[k]!, P[i]!).cross(a).negate(); N[i]!.add(b); N[j]!.add(b); N[k]!.add(b); this.idx.push(start + i, start + j, start + k); };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const p = i * W + j; const q = i * W + (j + 1) % W; const r = p + W; const s = q + W; if (flip) { tri(p, r, q); tri(q, r, s); } else { tri(p, q, r); tri(q, s, r); } }
    for (const row of [0, rows]) { const l = row * W; let same = true; for (let j = 1; j < W; j++) if (P[l + j]!.distanceToSquared(P[l]!) > 1e-6) same = false; if (same) { a.set(0, 0, 0); for (let j = 0; j < W; j++) a.add(N[l + j]!); for (let j = 0; j < W; j++) N[l + j]!.copy(a); } }
    const solid = typeof c === 'function' ? null : typeof c === 'string' ? rgb(c) : c; const al = FIN[fin] / 255; for (let i = 0; i < P.length; i++) { const p = P[i]!.applyMatrix4(this.m); const n = N[i]!.applyMatrix3(this.n3).normalize(); this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); const q = solid ?? (c as (u: number, v: number) => C3)(Math.floor(i / W) / rows, i % W / cols); this.col.push(q[0], q[1], q[2], al); }
  }
  ball(rx: number, ry: number, rz: number, c: Col, fin: Fin, n = 12, bend?: (p: P3, u: number, v: number) => P3): void { this.surf(Math.max(4, Math.round(n * 0.6)), n, (u, v) => { const a = u * Math.PI; const b = v * TAU; const p: P3 = [Math.sin(a) * Math.sin(b) * rx, Math.cos(a) * ry, Math.sin(a) * Math.cos(b) * rz]; return bend ? bend(p, u, v) : p; }, c, fin, true); }
  /** Turned on a wheel: radius and height from the top (or inside) to the bottom. `warp` changes the radius around. */
  turned(pts: readonly (readonly [number, number])[], c: Col, fin: Fin, n = 24, warp?: (v: number, r: number, y: number) => P3): void { const R = pts.length - 1; const keep = this.fine; const self = this as { fine: number }; if (keep < 1) self.fine = 1; this.surf(R, keep < 1 ? Math.max(8, Math.round(n * keep)) : n, (u, v) => { const [r, y] = pts[Math.round(u * R)]!; const a = v * TAU; return warp ? warp(v, r, y) : [Math.sin(a) * r, y, Math.cos(a) * r]; }, c, fin, true); self.fine = keep; }
  /** A tube along points, r millimetres thick. */
  tube(pts: readonly P3[], r: number | ((t: number) => number), c: Col, fin: Fin, sides = 6, flat = 1): void {
    const V = pts.map((p) => new THREE.Vector3(...p)); const T = V.map((_, i) => V[Math.min(V.length - 1, i + 1)]!.clone().sub(V[Math.max(0, i - 1)]!).normalize()); const S: THREE.Vector3[] = []; let o = new THREE.Vector3(0, 1, 0); if (Math.abs(T[0]!.y) > 0.9) o.set(1, 0, 0); for (const t of T) { const s = new THREE.Vector3().crossVectors(t, o).normalize(); o = new THREE.Vector3().crossVectors(s, t).normalize(); S.push(s); }
    const n = V.length - 1; const keep = this.fine; const self = this as { fine: number }; self.fine = 1; const O = S.map((s, i) => new THREE.Vector3().crossVectors(s, T[i]!)); this.surf(n, keep < 1 ? Math.max(3, Math.round(sides * keep)) : sides, (u, v) => { const i = Math.round(u * n); const q = typeof r === 'number' ? r : r(u); const a = v * TAU; const x = Math.cos(a) * q; const y = Math.sin(a) * q * flat; const p = V[i]!; const s = S[i]!; const w = O[i]!; return [p.x + s.x * x + w.x * y, p.y + s.y * x + w.y * y, p.z + s.z * x + w.z * y]; }, c, fin, true, true); self.fine = keep;
  }
  /** Millimetres become metres here. */
  build(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos.map((v) => v / 1000), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.col.map((v) => Math.max(0, Math.min(255, Math.round(v * 255))))), 4, true)); g.setIndex(this.idx); g.computeBoundingSphere(); return g; }
}
/** A smooth way through points. */
export function smooth(p: readonly P3[], n: number): P3[] { if (p.length < 2) return [...p]; const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, 'centripetal'); return c.getSpacedPoints(n).map((q) => [q.x, q.y, q.z]); }
