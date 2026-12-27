import * as THREE from 'three';
import type { Part, Vec3 } from '../../game/types';
import { paint, toyMade } from '../../view/material';
import { mixHex } from '../../view/patterns';

/* A crêpe that is really a round of batter: it runs where she spreads it, browns on the side that lies on the iron, turns over and folds. */
export const BIG = 0.244; const N = 44; const RINGS = 13; const TWO = Math.PI * 2;
/** Freckles from the hot iron, different on each side. */
const spot = (x: number, z: number, side: number): number => { let m = 0; for (let i = 0; i < 13; i++) { const a = i * 2.4 + side * 1.3; const r = Math.sqrt((i + 0.6) / 13) * 0.92; const d = Math.hypot(x - Math.cos(a) * r, z - Math.sin(a) * r) / (0.1 + (i * 7 % 5) * 0.028); m = Math.max(m, 1 - d); } return Math.max(0, m); };
export class Crepe {
  readonly root = new THREE.Group(); readonly rim = new Float32Array(N).fill(0); /** How brown each side is, 0 to 1: underneath and on top. */ under = 0; top = 0; private fold: [number, number] = [0, 0];
  private geo = new THREE.BufferGeometry(); private pos: Float32Array; private raw: Float32Array; private c = new THREE.Color(); private mesh: THREE.Mesh; private grips = new Map<THREE.BufferGeometry, Float32Array>();
  constructor() {
    const n = N * RINGS + 1; this.pos = new Float32Array(n * 2 * 3); this.raw = new Float32Array(n * 2 * 3); const ix: number[] = []; const at = (r: number, a: number): number => (r ? 1 + (r - 1) * N + ((a % N) + N) % N : 0);
    for (let a = 0; a < N; a++) for (let r = 0; r < RINGS; r++) { const q = [at(r, a), at(r + 1, a), at(r + 1, a + 1), at(r, a + 1)]; const t = r ? [q[0]!, q[1]!, q[2]!, q[0]!, q[2]!, q[3]!] : [q[0]!, q[1]!, q[2]!]; ix.push(...t.map((v) => v + n)); for (let i = 0; i < t.length; i += 3) ix.push(t[i]!, t[i + 2]!, t[i + 1]!); }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); paint(this.geo, '#ffffff'); this.geo.setIndex(ix); this.mesh = new THREE.Mesh(this.geo, toyMade); this.mesh.frustumCulled = false; this.root.add(this.mesh);
  }
  get mean(): number { let s = 0; for (const r of this.rim) s += r; return s / N; }
  get least(): number { return Math.min(...this.rim); }
  /** Batter runs out evenly. */
  grow(r: number): void { for (let i = 0; i < N; i++) this.rim[i] = Math.max(this.rim[i]!, r * (1 + Math.sin(i * 0.9) * 0.05 + Math.sin(i * 0.43 + 1) * 0.05)); }
  /** The rake at angle `a` and distance `r` takes batter with it. True if something moved. */
  push(a: number, r: number): boolean { let any = false; const to = Math.min(BIG, r + 0.022); for (let i = 0; i < N; i++) { const d = Math.abs(((i / N * TWO - a + Math.PI * 3) % TWO) - Math.PI); const k = Math.exp(-((d / 0.42) ** 2)); const goal = to * k; if (goal > this.rim[i]!) { this.rim[i]! += (goal - this.rim[i]!) * 0.55; any = true; } } for (let n = 0; n < 2; n++) for (let i = 0; i < N; i++) this.rim[i]! += ((this.rim[(i + 1) % N]! + this.rim[(i + N - 1) % N]!) / 2 - this.rim[i]!) * 0.12; return any; }
  /** Rounds off what is left over. */
  even(k: number): void { for (let i = 0; i < N; i++) this.rim[i]! += (BIG * (0.965 + Math.sin(i * 0.85) * 0.022 + Math.sin(i * 2.1 + 1) * 0.012) - this.rim[i]!) * k; }
  /** Folds it: first the far half over, then one side. Each from 0 to 1. */
  bend(a: number, b: number): void { this.fold = [a, b]; this.shape(); for (const [g, from] of this.grips) { const P = g.attributes.position!; for (let i = 0; i < P.count; i++) { const v = this.over(from[i * 3]!, from[i * 3 + 1]!, from[i * 3 + 2]!); P.setXYZ(i, ...v); } P.needsUpdate = true; } }
  /** Things lying on it fold with it. */
  hold(o: THREE.Object3D): void { o.updateMatrix(); o.traverse((m) => { if (m instanceof THREE.Mesh) { const g = m.geometry as THREE.BufferGeometry; this.grips.set(g, Float32Array.from(g.attributes.position!.array)); } }); }
  private over(x: number, y: number, z: number): Vec3 {
    // Everything on the far side of a crease turns about a line a little above the iron, so that the layers lie on top of each other.
    const [a, b] = this.fold; const turn = (u: number, v: number, k: number, m: number): [number, number] => { if (u >= 0 || !k) return [u, v]; const s = Math.sin(k * Math.PI); const c = Math.cos(k * Math.PI); return [u * c + (v - m) * s, m - u * s + (v - m) * c]; };
    [z, y] = turn(z, y, a, 0.008); [x, y] = turn(x, y, b, 0.017); return [x, Math.max(y, 0.0005), z];
  }
  shape(): void {
    const n = N * RINGS + 1; const { raw, pos } = this; const low = '#f9e2ac'; const C = this.geo.attributes.color!; const wet = 1 - Math.min(1, Math.max(this.top, this.under) * 3);
    for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const r = i ? Math.floor((i - 1) / N) + 1 : 0; const a = i ? (i - 1) % N : 0; const k = r / RINGS; const R = this.rim[a]! * k; const A = a / N * TWO; const j = (s * n + i) * 3; const y = (s ? 0.0006 : 0.0042 + wet * 0.003 * (1 - k ** 6)) + (1 - wet) * (k ** 4) * (0.003 + Math.sin(A * 9) * 0.0022 + Math.sin(A * 4 + 1) * 0.0018); raw[j] = Math.cos(A) * R; raw[j + 1] = r === RINGS ? (0.002 + (1 - wet) * (0.003 + Math.sin(A * 9) * 0.0022 + Math.sin(A * 4 + 1) * 0.0018)) : y; raw[j + 2] = Math.sin(A) * R; const v = this.over(raw[j]!, raw[j + 1]!, raw[j + 2]!); pos.set(v, j); const b = s ? this.under : this.top; const dark = b * (0.16 + 0.95 * Math.min(1, spot(Math.cos(A) * k, Math.sin(A) * k, s) * 1.6) + 0.3 * k ** 6); this.c.set(mixHex(mixHex(low, '#edb866', Math.min(1, b * 0.9)), '#b36a2c', Math.min(0.85, dark * 0.8))); C.setXYZ(s * n + i, this.c.r, this.c.g, this.c.b); }
    this.geo.attributes.position!.needsUpdate = true; C.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
  }
  free(): void { this.geo.dispose(); this.grips.clear(); this.root.removeFromParent(); }
}

const tint = (a: string, b: string, i: number): string => (i % 2 ? a : b);
export interface Topping { id: string; name: string; pic: string; /** Lies in a line under her finger, or one piece at a time. */ line?: string; r: number; parts: (i: number) => Part[] }
const slice = (r: number, edge: string, mid: string, h = 0.007): Part[] => [{ s: 'cyl', d: [r, h], c: edge, n: 13 }, { s: 'cyl', d: [r * 0.84, h * 1.15], c: mid, n: 12 }];
export const TOPPINGS: Topping[] = [
  { id: 'strawberry', name: 'Strawberries', pic: 'i-strawberry', r: 0.024, parts: (i) => [{ s: 'flat', d: [0.046, 0.05, 0.008], shape: 'heart', p: [0, 0.004, 0], e: [-90, i * 70, 0], c: tint('#e8364c', '#d92a44', i), n: 5 }, { s: 'flat', d: [0.026, 0.03, 0.0095], shape: 'heart', p: [0, 0.0045, 0], e: [-90, i * 70, 0], c: '#ff8f98', n: 4 }, { s: 'ball', d: [0.0045, 0.002, 0.007], p: [0, 0.008, 0], e: [0, i * 70, 0], c: '#ffe3dc', n: 5 }] },
  { id: 'banana', name: 'Banana', pic: 'i-banana', r: 0.022, parts: (i) => [...slice(0.021, '#f7dc8c', '#fff3c4', 0.009), ...[0, 1, 2].map((k): Part => ({ s: 'box', d: [0.0028, 0.001, 0.005], p: [Math.sin(k * 2.1 + i) * 0.005, 0.0103, Math.cos(k * 2.1 + i) * 0.005], e: [0, k * 120 + i * 57, 0], c: '#a5763a', r: 0 }))] },
  { id: 'choco', name: 'Chocolate', pic: 'fi-sauce', line: '#4f2a1e', r: 0.0075, parts: () => [] },
  { id: 'honey', name: 'Honey', pic: 'i-honey', line: '#f0a020', r: 0.0065, parts: () => [] },
  { id: 'sugar', name: 'Sugar', pic: 'fi-sugar', line: '#ffffff', r: 0.0028, parts: () => [] },
  { id: 'lemon', name: 'Lemon', pic: 'i-lemon', r: 0.027, parts: (i) => [...slice(0.026, '#ffd22e', '#fff6c4', 0.007), ...[0, 1, 2, 3].map((k): Part => ({ s: 'box', d: [0.04, 0.001, 0.0022], p: [0, 0.0082, 0], e: [0, k * 45 + i * 20, 0], c: '#ffdf5e', r: 0 }))] },
  { id: 'cheese', name: 'Cheese', pic: 'i-cheddar', r: 0.022, parts: (i) => [0, 1, 2, 3, 4].map((k): Part => ({ s: 'box', d: [0.034, 0.005, 0.0055], p: [Math.sin(k * 2.4 + i) * 0.013, 0.001 + k * 0.0018, Math.cos(k * 2.4 + i) * 0.013], e: [0, k * 77 + i * 41, 0], c: tint('#ffc94a', '#ffdc7a', k), r: 0.002 })) },
  { id: 'mushroom', name: 'Mushrooms', pic: 'i-mushroom', r: 0.024, parts: (i) => [{ s: 'flat', d: [0.046, 0.046, 0.006], shape: 'half', p: [0, 0.004, 0], e: [-90, i * 80, 0], c: '#c9a07a', n: 8 }, { s: 'flat', d: [0.038, 0.036, 0.0075], shape: 'half', p: [0, 0.0045, 0], e: [-90, i * 80, 0], c: '#fff3e2', n: 8 }, { s: 'box', d: [0.012, 0.007, 0.024], p: [Math.sin(i * 1.396) * 0.01, 0, Math.cos(i * 1.396) * 0.01], e: [0, i * 80, 0], c: '#f3e2cc', r: 0.003 }] },
  { id: 'egg', name: 'Egg', pic: 'i-egg', r: 0.058, parts: (i) => [{ s: 'cyl', d: [0.052, 0.005], sc: [1.05, 1, 0.92], c: '#fffdf6', n: 18, r: 0.002 }, { s: 'cyl', d: [0.026, 0.005], p: [Math.sin(i) * 0.036, 0, Math.cos(i) * 0.034], c: '#fffdf6', n: 12, r: 0.002 }, { s: 'ball', d: [0.02, 0.013, 0.02], p: [0.004, 0.003, 0], c: '#ffb21f', n: 12 }] },
  { id: 'spinach', name: 'Spinach', pic: 'i-spinach', r: 0.024, parts: (i) => [{ s: 'flat', d: [0.032, 0.052, 0.004], shape: 'leaf', p: [0, 0.005, 0], e: [-84, i * 95, 0], c: tint('#4f9a3c', '#6bb54c', i), n: 4 }, { s: 'box', d: [0.0022, 0.002, 0.04], p: [0, 0.0085, 0], e: [0, i * 95, 0], c: '#a8d88a', r: 0 }] },
];
export const LADLE: Part[] = [{ s: 'lathe', d: [], pts: [[0, 0], [0.026, 0.004], [0.036, 0.022], [0.037, 0.034], [0.033, 0.034], [0.03, 0.016], [0, 0.008]], c: '#cfd6de', n: 16, f: 'metal' }, { s: 'cyl', d: [0.032, 0.004], p: [0, 0.024, 0], c: '#fbe9bd', n: 14 }, { s: 'tube', d: [0.006], pts: [[0.034, 0.032, 0], [0.075, 0.1, -0.01], [0.13, 0.22, -0.03]], c: '#b97a4a', n: 5 }];
export const RAKE: Part[] = [{ s: 'cyl', d: [0.009, 0.15], p: [0, -0.066, 0], e: [90, 0, 0], c: '#e0a870', n: 9 }, { s: 'tube', d: [0.0065], pts: [[0, 0.012, 0], [0.03, 0.1, 0], [0.065, 0.22, 0]], c: '#b97a4a', n: 4 }];
export const SPATULA: Part[] = [{ s: 'box', d: [0.24, 0.004, 0.04], p: [0, 0, 0], c: '#d9b07a', r: 0.002 }, { s: 'box', d: [0.14, 0.012, 0.022], p: [0.19, 0, 0], c: '#b97a4a', r: 0.005 }];
export const PLATE: Part[] = [{ s: 'cyl', d: [0.1, 0.008, 0.12], c: '#fffdf8', n: 22 }, { s: 'cyl', d: [0.12, 0.012, 0.165], p: [0, 0.006, 0], c: '#fffdf8', n: 28 }, { s: 'torus', d: [0.155, 0.004], p: [0, 0.018, 0], e: [90, 0, 0], c: '#2f5fc4', n: 28 }];
/** A folded crêpe for the hand, with what she put in it peeking out. */
export const inHand = (tops: readonly Topping[]): Part[] => [{ s: 'flat', d: [0.13, 0.15, 0.02], shape: 'tri', p: [0, 0.075, 0], c: '#edb866', n: 2 }, { s: 'flat', d: [0.11, 0.13, 0.026], shape: 'tri', p: [0.004, 0.082, 0], c: '#f7d79a', n: 2 }, { s: 'flat', d: [0.09, 0.085, 0.036], shape: 'tri', p: [0, 0.04, 0], c: '#fffaf0', n: 2 }, ...tops.slice(0, 3).map((t, i): Part => ({ s: 'ball', d: [0.018, 0.014, 0.012], p: [-0.036 + i * 0.036, 0.152, 0.004], c: t.line ?? { strawberry: '#e8364c', banana: '#fff0b8', lemon: '#ffd22e', cheese: '#ffc94a', mushroom: '#f3e2cc', egg: '#ffb21f', spinach: '#4f9a3c' }[t.id] ?? '#fff', n: 8 }))];
