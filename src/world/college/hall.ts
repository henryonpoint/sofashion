import * as THREE from 'three';
import type { Part, Vec3 } from '../../game/types';
import { buildProp } from '../../view/build';
import type { Play } from '../play';
import { B, C, F, S, T } from '../rides/kit';

// Many small, simple people for a full lecture hall: seen from behind or from far away, all in a few draws.
const HAIR = ['#6b4632', '#2f2433', '#e0a95c', '#a8553a']; const SKIN = ['#f6c9a8', '#8d5a3c', '#e8ae86', '#c98a62']; const TOPS = ['#3f8f9a', '#f0e2c8', '#c9405f', '#e8b04a'];
/** Looks along +z. A gown reaches below the floor of a chair, so that the same person can also stand a little higher. */
const person = (k: number, gown: boolean): Part[] => {
  const h = HAIR[k % 4]!; const c = gown ? '#6d2340' : TOPS[k % 4]!; const s = SKIN[(k * 3 + (gown ? 1 : 0)) % 4]!;
  return [{ s: 'cyl', d: [0.24, 0.8, 0.13], p: [0, 0, 0], c, n: 9 }, S(0.17, 0.08, 0.13, 0, 0.74, 0, c, 7), T(0.05, [[0.15, 0.74, 0], [0.22, 0.55, 0.05], [0.12, 0.45, 0.17]], c, 2, { mir: 'x' }), S(0.215, 0.21, 0.205, 0, 0.8, 0.012, s, 8), { s: 'dome', d: [0.238, 0.235, 0.228, 108], p: [0, 1.01, -0.012], e: [-38, 0, 0], c: h, n: 9 }, S(0.026, 0.034, 0.012, 0.08, 0.95, 0.2, '#3b2350', 6, { mir: 'x' }),
    ...(k % 4 === 1 ? [S(0.1, 0.1, 0.1, 0, 0.9, -0.23, h, 8)] : k % 4 === 2 ? [S(0.2, 0.3, 0.1, 0, 0.62, -0.15, h, 9)] : k % 4 === 3 ? [T(0.05, [[0.19, 0.95, -0.06], [0.24, 0.75, -0.06], [0.2, 0.55, -0.03]], h, 3, { mir: 'x' })] : [])];
};
const CHAIR: Part[] = [B(0.44, 0.05, 0.42, 0, 0.4, 0, '#8a5a3c', { f: 'woody', r: 0 }), B(0.42, 0.3, 0.035, 0, 0.5, -0.22, '#8a5a3c', { f: 'woody', r: 0 }), B(0.035, 0.52, 0.035, 0.19, 0, -0.22, '#6a4129', { mir: 'x', r: 0 }), B(0.035, 0.4, 0.035, 0.19, 0, 0.18, '#6a4129', { mir: 'x', r: 0 })];
/** A cap whose parts are white, to be tinted; its tassel stays gold enough in every color. */
export const CAP: Part[] = [C(0.2, 0.1, 0, -0.09, 0, '#6d2340', 10), B(0.5, 0.022, 0.5, 0, 0, 0, '#ffffff', { e: [0, 45, 0], r: 0 }), C(0.018, 0.02, 0, 0.02, 0, '#fff3c4', 8), T(0.01, [[0, 0.03, 0], [0.2, 0.034, 0.06], [0.23, -0.1, 0.07]], '#fff3c4', 5)];
const STOLE: Part[] = [B(0.07, 0.42, 0.02, 0.07, 0.3, 0.15, '#ffffff', { mir: 'x', r: 0 }), T(0.035, [[-0.09, 0.72, 0.1], [-0.1, 0.77, -0.06], [0, 0.72, -0.13], [0.1, 0.77, -0.06], [0.09, 0.72, 0.1]], '#ffffff', 8)];

const ALL = new THREE.Sphere(new THREE.Vector3(-3.6, 2, 0), 12);
/** The same thing many times, each in its own color: what is white in the parts takes the color. One group of draws for each color. */
export class Tinted {
  private l: THREE.InstancedMesh[][]; readonly root: THREE.Group; private k: number;
  constructor(g: Play, parts: Part[], readonly n: number, cols: readonly string[] = ['#ffffff']) {
    this.root = g.add(new THREE.Group()); this.k = Math.min(n, cols.length); this.l = cols.slice(0, this.k).map((c, i) => buildProp({ parts: parts.map((q) => (q.c === '#ffffff' ? { ...q, c } : q)) }).children.map((o) => { const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; const q = new THREE.InstancedMesh(m.geometry, m.material, Math.ceil((n - i) / this.k)); q.boundingSphere = ALL; this.root.add(q); return q; }));
  }
  set(i: number, m: THREE.Matrix4): void { for (const q of this.l[i % this.k]!) q.setMatrixAt(Math.floor(i / this.k), m); }
  done(): void { for (const l of this.l) for (const q of l) q.instanceMatrix.needsUpdate = true; }
}
const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const P = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1); const X = new THREE.Vector3();
export const at = (x: number, y: number, z: number, ry: number, rx = 0, rz = 0, s = 1): THREE.Matrix4 => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), s === 1 ? ONE : X.setScalar(s));

/** Rows of people in front of the stage. With gowns they are graduates, each cap in the color of a major. */
export class Rows {
  jump = 0; private kinds: Tinted[]; private chairs: Tinted; private stoles: Tinted | null; readonly caps: Tinted | null; readonly spots: Vec3[]; private face = Math.PI; private t = 0; private calm = false; capped = true;
  constructor(private g: Play, seats: Vec3[], gown: readonly string[] | null) {
    this.spots = seats; const n = seats.length; this.kinds = [0, 1, 2, 3].map((k) => new Tinted(g, person(k, !!gown), Math.max(1, Math.ceil((n - k) / 4)))); this.chairs = new Tinted(g, CHAIR, n); this.stoles = gown ? new Tinted(g, STOLE, n, gown) : null; this.caps = gown ? new Tinted(g, CAP, n, gown) : null; this.lay();
  }
  /** Other places for everybody, for instance behind her for the photo. */
  move(spots: Vec3[], face: number, chairs: boolean): void { spots.forEach((s, i) => { this.spots[i] = s; }); this.face = face; this.chairs.root.visible = chairs; this.calm = false; this.capped = true; this.lay(); }
  private lay(): void {
    this.spots.forEach(([x, y, z], i) => { const up = Math.abs(Math.sin(this.t * 8 + i * 1.7)) * 0.11 * Math.min(1, this.jump * 1.5); const ry = this.face + Math.sin(i * 5.3) * 0.12; const m = at(x, y + up, z, ry); this.kinds[i % 4]!.set(Math.floor(i / 4), m); this.stoles?.set(i, m); this.chairs.set(i, at(x, y, z, this.face)); if (this.caps && this.capped) this.caps.set(i, at(x, y + up + 1.235, z, ry, -0.1)); });
    for (const q of [...this.kinds, this.chairs, this.stoles, this.caps]) q?.done();
  }
  step(dt: number): void { if (this.jump <= 0 && this.calm) return; this.t += dt; this.jump = Math.max(0, this.jump - dt); this.calm = this.jump <= 0; this.lay(); }
  drop(): void { for (const q of [...this.kinds, this.chairs, this.stoles, this.caps]) if (q) this.g.drop(q.root); }
}
/** Seats in rows on the open floor before the stage, every second row a little to the side. */
export const seats = (rows: number, per: number, z0: number): Vec3[] => Array.from({ length: rows * per }, (_, i): Vec3 => { const r = Math.floor(i / per); return [-3.85 + (i % per - (per - 1) / 2) * 0.72 + (r % 2 ? 0.2 : -0.16), 0, z0 + r * 0.74]; });

/** Leaves and paper that sail down for as long as `on` is set. */
export class Falling {
  on = false; /** For the photo: what is still in the air falls behind this line, never across a face. */ behind = Infinity; private q: Tinted; private l: { x: number; y: number; z: number; v: number; a: number }[]; private t = 0;
  constructor(g: Play, readonly n: number, cols: readonly string[]) { this.q = new Tinted(g, [F('maple', 0.17, 0.17, 0.006, 0, -0.085, 0, '#ffffff', 1)], n, cols); this.l = Array.from({ length: n }, (_, i) => ({ x: -6.6 + (i * 1.37) % 5.6, y: 4.2 + (i * 0.71) % 3.2, z: -3.6 + (i * 0.93) % 5, v: 0.55 + (i % 5) * 0.11, a: i * 1.9 })); this.q.root.visible = false; }
  step(dt: number): void { if (!this.on) return; this.q.root.visible = true; this.t += dt; this.l.forEach((k, i) => { if (k.y > 0.04) k.y -= k.v * dt; const w = k.y > 0.05 ? 1 : 0; if (w && k.z > this.behind) k.z = this.behind - 0.4 - (k.z - this.behind) * 0.3; this.q.set(i, at(k.x + Math.sin(this.t * 1.3 + k.a) * 0.22 * (w || 0.5), Math.max(0.03, k.y), k.z, k.a + this.t * 0.8 * w, w ? Math.sin(this.t * 2 + k.a) * 0.9 : -1.57, 0)); }); this.q.done(); }
  drop(g: Play): void { g.drop(this.q.root); }
}
