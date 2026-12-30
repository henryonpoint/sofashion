import * as THREE from 'three';
import type { Part, Vec3 } from '../../game/types';
import type { Play } from '../play';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildProp } from '../../view/build';
import { toyFolk } from '../../view/material';
import { B, D, O, S, T } from '../rides/kit';

/** Where the seats are; the same numbers are in tools/field.py. */
export const SEATS = { x: 1, z: -9.1, y: 0.53, up: 0.42, back: 0.75, rows: 5, cols: 18, w: 15 };
/** The seats kept free for her and her friends, in the first row. */
export const HERS: Vec3[] = [[1.0, SEATS.y, SEATS.z + 0.02], [0.2, SEATS.y, SEATS.z + 0.02], [1.8, SEATS.y, SEATS.z + 0.02]];
/** Hair, each with the skins it is seen with. */
const HAIR = ['#6b4632', '#2f2433', '#e6b568', '#a8553a', '#4a3024', '#c97a3f', '#8d6748', '#3b2a4a', '#f0cf94', '#75382c']; const SKIN = ['#f6c9a8', '#8d5a3c', '#f3c4a4', '#f7d2b8', '#c98a62', '#fbd8c0', '#a8714d', '#b57a52', '#f9d5bb', '#e3a883'];
const HOME = ['#8e2f4f', '#f7ecd8', '#e8b04a', '#a8415f', '#6d2540', '#f4d9a0']; const AWAY = ['#2f8f8a', '#7fd6c2', '#ffffff', '#256f7c', '#a8e3d4', '#35a29a']; const WARM = ['#e8b04a', '#8e2f4f', '#f7ecd8', '#c9485f']; const COOL = ['#ffffff', '#256f7c', '#f2c25c', '#7fd6c2'];

// ---------- people made of five colors: each part says which one it takes (see FOLK in view/material.ts) ----------
const OWN = 0; const TOP = 1; const FACE = 2; const LOCKS = 3; const SCARF = 4; type Bit = [number, Part[]]; const W = '#ffffff';
/** All in one shape. */
function shape(bits: Bit[]): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = []; for (const [tag, parts] of bits) for (const o of buildProp({ parts }).children) {
    const s = (o as THREE.Mesh<THREE.BufferGeometry>).geometry; const q = s.index ? s.toNonIndexed() : s; const c = q.getAttribute('color'); const n = c.count; const col = new Float32Array(n * 4); for (let i = 0; i < n; i++) { col[i * 4] = c.getX(i); col[i * 4 + 1] = c.getY(i); col[i * 4 + 2] = c.getZ(i); col[i * 4 + 3] = tag / 255; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => q.getAttribute('position').getComponent(Math.floor(i / 3), i % 3)), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => q.getAttribute('normal').getComponent(Math.floor(i / 3), i % 3)), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); l.push(g); if (q !== s) q.dispose(); s.dispose();
  } const g = mergeVertices(mergeGeometries(l)); for (const q of l) q.dispose(); return g;
}
const body = (fine: boolean): Bit[] => { const n = fine ? 9 : 5; return [
  [TOP, [{ s: 'cyl', d: [0.125, 0.3, 0.145], p: [0, 0, 0], c: W, n }, D(0.146, 0.075, 0.12, 0, 0.3, 0, W, n)]], [SCARF, [O(0.082, 0.036, 0, 0.385, 0.008, W, fine ? 8 : 5, { e: [90, 0, 0] }), ...(fine ? [B(0.055, 0.17, 0.03, 0.05, 0.2, 0.125, W, { e: [-6, 0, 7], r: 0 })] : [])]],
  [FACE, [S(0.205, 0.21, 0.195, 0, 0.415, 0.012, W, fine ? 11 : 6), ...(fine ? [S(0.036, 0.045, 0.026, 0.203, 0.575, -0.005, W, 5, { mir: 'x' }), S(0.021, 0.018, 0.018, 0, 0.578, 0.2, '#ffe6df', 5)] : [])]],
  [OWN, [S(0.023, 0.033, 0.012, 0.078, 0.598, 0.185, '#3b2350', fine ? 6 : 4, { mir: 'x', e: [0, 20, 0] }), ...(fine ? [T(0.0085, [[-0.05, 0.545, 0.192], [0, 0.522, 0.2], [0.05, 0.545, 0.192]], '#a8425c', 2)] : [B(0.03, 0.014, 0.01, 0, 0.523, 0.2, '#a8425c', { r: 0 }), B(0.034, 0.014, 0.01, 0.028, 0.53, 0.196, '#a8425c', { r: 0, mir: 'x', e: [0, 0, 28] })]), ...(fine ? [S(0.008, 0.009, 0.005, 0.085, 0.633, 0.2, '#ffffff', 4), S(0.008, 0.009, 0.005, -0.071, 0.633, 0.2, '#ffffff', 4), S(0.032, 0.019, 0.008, 0.123, 0.553, 0.166, '#f79a9a', 6, { mir: 'x', e: [0, 34, 0] })] : [])]],
  [OWN, JEAN.slice(0, fine ? 3 : 2)]]; };
const JEAN: Part[] = [B(0.1, 0.1, 0.3, 0.075, -0.03, 0.13, '#5f70a8', { mir: 'x', r: 0 }), B(0.082, 0.24, 0.085, 0.075, -0.25, 0.25, '#5f70a8', { mir: 'x', r: 0 }), B(0.09, 0.06, 0.15, 0.075, -0.3, 0.275, '#fffaf2', { mir: 'x', r: 0 })];
/** The hair on top of the head, and two waves over the forehead. */
const crown = (n: number, side = 1): Part[] => [D(0.226, 0.232, 0.222, 0, 0.632, -0.018, W, n, { d: [0.226, 0.232, 0.222, 100], e: [-35, 0, 0] }), S(0.125, 0.052, 0.05, 0.075 * side, 0.713, 0.148, W, n > 8 ? 6 : 5, { e: [-24, 22 * side, -26 * side] }), S(0.085, 0.046, 0.045, -0.118 * side, 0.7, 0.132, W, n > 8 ? 6 : 4, { e: [-22, -38 * side, 34 * side] })];
const CURLS: readonly (readonly [number, number, number])[] = [[0, 0.86, 0.02], [0.12, 0.83, 0.06], [-0.12, 0.83, 0.06], [0.05, 0.79, 0.15], [-0.08, 0.785, 0.15], [0.19, 0.74, 0.05], [-0.19, 0.74, 0.05], [0.21, 0.62, -0.03], [-0.21, 0.62, -0.03], [0.1, 0.82, -0.1], [-0.1, 0.82, -0.1], [0.2, 0.7, -0.12], [-0.2, 0.7, -0.12], [0, 0.72, -0.19], [0.13, 0.6, -0.17], [-0.13, 0.6, -0.17]];
const HAIRS: ((n: number) => Bit[])[] = [
  (n) => [[LOCKS, [...crown(n), S(0.215, 0.27, 0.105, 0, 0.2, -0.115, W, n - 1), S(0.05, 0.19, 0.055, 0.196, 0.26, 0.035, W, 5, { mir: 'x', e: [0, 0, 6] })]]], // long
  (n) => [[LOCKS, [...crown(n, -1), S(0.236, 0.17, 0.165, 0, 0.4, -0.075, W, n), S(0.06, 0.12, 0.085, 0.185, 0.43, 0.05, W, 5, { mir: 'x' })]]], // bob
  (n) => [[LOCKS, [...crown(n), S(0.1, 0.09, 0.1, 0, 0.82, -0.05, W, n - 1)]], [SCARF, [O(0.062, 0.02, 0, 0.838, -0.046, W, n, { e: [90, 0, 0] })]]], // a bun with a ribbon
  (n) => [[LOCKS, [D(0.215, 0.22, 0.21, 0, 0.632, -0.02, W, 7, { d: [0.215, 0.22, 0.21, 98], e: [-34, 0, 0] }), ...CURLS.slice(0, n > 8 ? 14 : 8).map(([x, y, z]) => S(0.082, 0.078, 0.082, x, y - 0.078, z, W, 5))]]], // curls
  (n) => [[LOCKS, [D(0.22, 0.225, 0.215, 0, 0.65, -0.018, W, n, { d: [0.22, 0.225, 0.215, 96], e: [-32, 0, 0] }), S(0.15, 0.06, 0.075, 0.02, 0.765, 0.105, W, n - 1, { e: [-14, 12, -12] }), S(0.07, 0.05, 0.06, -0.12, 0.76, 0.1, W, 6, { e: [0, -20, 30] })]]], // short, swept to one side
  (n) => [[LOCKS, [D(0.222, 0.225, 0.218, 0, 0.635, -0.02, W, n, { d: [0.222, 0.225, 0.218, 92], e: [-26, 0, 0] }), S(0.07, 0.17, 0.07, 0, 0.4, -0.225, W, 6)]], [SCARF, [D(0.234, 0.2, 0.232, 0, 0.682, -0.01, W, n, { e: [-10, 0, 0] }), B(0.26, 0.022, 0.16, 0, 0.705, 0.255, W, { r: 0.01, e: [10, 0, 0] })]]], // a cap, and a pony tail
];
/** Both arms up; the origin is between the shoulders. */
const arms = (paw: boolean): Bit[] => [[TOP, [T(0.04, [[0.1, -0.015, 0], [0.24, 0.1, 0.02]], W, 0, { mir: 'x' }), T(0.036, [[0.23, 0.08, 0.02], [0.272, 0.27, 0.03]], W, 0, { mir: 'x' })]], [FACE, [S(0.05, 0.055, 0.045, 0.275, 0.25, 0.03, W, 5, { mir: 'x' })]], ...(paw ? [[SCARF, [B(0.17, 0.2, 0.07, 0.28, 0.26, 0.03, W, { r: 0 }), B(0.055, 0.18, 0.06, 0.25, 0.42, 0.03, W, { r: 0 }), S(0.038, 0.036, 0.01, 0.28, 0.325, 0.066, '#fff3c4', 5)]] as Bit] : [])];
/** The kinds that also exist in a simpler shape: for the rows further up, and for everybody when the camera is far away. */
const FAR = [0, 3, 5]; const AWAY_FROM = 11;
/** On a wide screen the whole field is in the picture and a head is a few dots: then these stand in for the kinds without a simple shape. */
const STAND_IN = [0, 0, 0, 1, 1, 2];
/** One shape many times, everybody with colors of their own. */
class Lot {
  readonly o: THREE.InstancedMesh; private at: THREE.InstancedBufferAttribute[];
  constructor(g: Play, bits: Bit[], n: number, mid: Vec3, r: number) { const s = g.keep(shape(bits)); this.at = ['cTop', 'cSkin', 'cHair', 'cLegs', 'gait'].map((k) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3), 3); s.setAttribute(k, q); return q; }); this.o = new THREE.InstancedMesh(s, toyFolk, Math.max(1, n)); this.o.boundingSphere = new THREE.Sphere(new THREE.Vector3(...mid), r); this.o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(this.o); }
  /** The colors of one person, ready to be copied. */
  static mix(l: readonly string[]): number[] { return l.flatMap((h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }); }
  begin(): void { this.o.count = 0; }
  put(m: THREE.Matrix4, l: readonly number[]): void { const i = this.o.count++; this.o.setMatrixAt(i, m); for (let k = 0; k < 4; k++) this.at[k]!.setXYZ(i, l[k * 3]!, l[k * 3 + 1]!, l[k * 3 + 2]!); }
  end(): void { this.o.visible = this.o.count > 0; this.o.instanceMatrix.needsUpdate = true; for (let k = 0; k < 4; k++) this.at[k]!.needsUpdate = true; }
}

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1);
interface Fan { x: number; y: number; z: number; kind: number; arm: number; col: number[]; ph: number; up: number; away: boolean; own: number }
/** The full bleachers. Everybody bobs a little; they cheer when something happens and pass a wave along. */
export class Fans {
  private l: Fan[] = []; private bodies: Lot[]; private arms: Lot[]; private home = 0; private away = 0; private front = -99; private t = 0; /** How many times the wave has gone round. */ waves = 0;
  constructor(private g: Play, rnd: () => number = Math.random) {
    // The two rows close to her are made better: six kinds of hair there, three further up. Colors are different for everybody.
    const near = HAIRS.length; const far = FAR; const n = Array<number>(near + far.length).fill(0); const m = [0, 0]; const { cols, rows, w } = SEATS; const of = <A,>(l: readonly A[]): A => l[Math.floor(rnd() * l.length)]!; let last = -1;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const x = SEATS.x - w / 2 + (i + 0.5 + (r % 2 ? 0.22 : -0.22)) * w / cols; if (r === 0 && Math.abs(x - 1) < 1.5) continue; if (rnd() < 0.05) continue; const away = x > 4.4 + (r % 2) * 0.3; const fine = r < 2; let k = Math.floor(rnd() * (fine ? near : far.length)); if (k === last) k = (k + 1) % (fine ? near : far.length); last = k; const kind = fine ? k : near + k; const paw = !away && rnd() < 0.24; const arm = paw ? 1 : 0;
      const h = Math.floor(rnd() * HAIR.length); const top = of(away ? AWAY : HOME); const extra = rnd() < 0.55 || k === 5 || (!fine && k === 2) || paw ? of((away ? COOL : WARM).filter((c) => c !== top)) : top; const f: Fan = { x, y: SEATS.y + r * SEATS.up, z: SEATS.z - r * SEATS.back, kind, arm, col: Lot.mix([top, SKIN[h]!, HAIR[h]!, extra]), ph: rnd() * 6.28, up: 0, away, own: rnd() * 9 }; n[kind]!++; m[arm]!++; this.l.push(f);
    }
    const mid: Vec3 = [SEATS.x, 2, SEATS.z - 1.5]; this.bodies = n.map((c, i) => new Lot(g, [...body(i < near), ...HAIRS[i < near ? i : far[i - near]!]!(i < near ? 11 : 6)], i < near ? c : this.l.length, mid, 9)); this.arms = m.map((c, i) => new Lot(g, arms(!!i), i ? c : this.l.length, mid, 9)); g.p.each((dt) => this.step(dt));
  }
  /** They jump up and clap: both sides, or only one of them. */
  cheer(secs = 2.4, who: 'all' | 'home' | 'away' = 'all'): void { if (who !== 'away') this.home = Math.max(this.home, secs); if (who !== 'home') this.away = Math.max(this.away, secs); }
  /** Starts at the left end and runs to the other. */
  wave(): void { if (this.front > SEATS.x + 9) this.front = SEATS.x - 9; else if (this.front < -90) this.front = SEATS.x - 9; }
  /** Where the wave is now, or null. */
  get at(): number | null { return this.front > -90 && this.front < SEATS.x + 9 ? this.front : null; }
  private step(dt: number): void {
    this.t += dt; const { t } = this; this.home -= dt; this.away -= dt; if (this.at !== null) { this.front += dt * 5.2; if (this.front >= SEATS.x + 9) { this.waves++; this.front = -99; } }
    const c = this.g.w.cam; const slope = Math.tan(c.fov * Math.PI / 360); for (const q of [...this.bodies, ...this.arms]) q.begin();
    for (const f of this.l) {
      const loud = Math.min(1, Math.max(0, f.away ? this.away : this.home) * 1.6); const w = Math.max(0, 1 - Math.abs(f.x - this.front) / 1.5); f.own -= dt; if (f.own < -1.4) f.own = 4 + (f.ph * 97 % 9); const alone = f.own < 0 ? 0.9 : 0; const want = Math.max(loud, w * 1.1, alone); f.up += (want - f.up) * Math.min(1, dt * 9);
      // Only whoever can be seen is drawn.
      V.set(f.x, f.y + 0.3, f.z).applyMatrix4(c.matrixWorldInverse); if (V.z > -0.3 || Math.abs(V.x) > -V.z * slope * c.aspect + 0.75 || Math.abs(V.y) > -V.z * slope + 0.95) continue;
      const wide = -V.z > AWAY_FROM; const tiny = c.aspect > 1 && -V.z > 17;
      const hop = Math.abs(Math.sin(t * 6.5 + f.ph)) * 0.09 * loud + w * w * 0.3 + Math.sin(t * 2.1 + f.ph) * 0.012; const lean = Math.sin(t * 1.3 + f.ph) * 0.05 + Math.sin(t * 6.5 + f.ph) * 0.07 * loud; Q.setFromEuler(E.set(0, Math.sin(f.ph) * 0.2, lean)); M.compose(V.set(f.x, f.y + hop, f.z), Q, ONE); const s = f.kind >= HAIRS.length ? -1 : tiny ? STAND_IN[f.kind]! : wide ? FAR.indexOf(f.kind) : -1; this.bodies[s < 0 ? f.kind : HAIRS.length + s]!.put(M, f.col);
      const a = (1 - Math.min(1, f.up)) * 2.25 + Math.sin(t * 9 + f.ph) * 0.12 * f.up; Q.setFromEuler(E.set(a, Math.sin(f.ph) * 0.2, lean)); M.compose(V.set(f.x - Math.sin(lean) * 0.3, f.y + hop + 0.31, f.z + 0.02), Q, ONE); this.arms[tiny ? 0 : f.arm]!.put(M, f.col);
    }
    for (const q of [...this.bodies, ...this.arms]) q.end();
  }
}
