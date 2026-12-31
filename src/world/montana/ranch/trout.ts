import * as THREE from 'three';
import { blend, dice, mold, rgb, type Mold } from '../../drive/mesh';
import type { Play } from '../../play';
import { dry } from './gear';
import { mix, soft, type P3 } from './land';

/** The trout of the river, each in its own colors. Nose along +z, half a metre long. */
export interface Kind { id: string; back: string; side: string; belly: string; stripe: string; spot: string; fin: string; halo?: string }
export const TROUT: readonly Kind[] = [
  { id: 'rainbow', back: '#5f8f7d', side: '#c9d9d4', belly: '#fff6ee', stripe: '#ff7a94', spot: '#38484a', fin: '#9cbaa6' }, { id: 'cutthroat', back: '#a5823c', side: '#efc873', belly: '#ffe9bd', stripe: '#ff9468', spot: '#43352d', fin: '#ea7a40' },
  { id: 'brook', back: '#42674f', side: '#7f9a68', belly: '#ff9a4e', stripe: '#a9ad74', spot: '#ffe08a', fin: '#ff7a3d', halo: '#6fa8d8' }, { id: 'brown', back: '#83592f', side: '#dda957', belly: '#ffe6ab', stripe: '#e9ba68', spot: '#5a2c26', fin: '#cd8e4c', halo: '#f6dfb0' }, { id: 'golden', back: '#87953f', side: '#ffd24e', belly: '#fff2b4', stripe: '#ff6048', spot: '#54452a', fin: '#ff9c3c' }
];
const { sin, cos, PI, abs } = Math; const L = 0.52;
const shape = (k: Kind): Mold => mold((m) => {
  m.fade = 0; const [back, side, belly, stripe] = [k.back, k.side, k.belly, k.stripe].map(rgb) as number[][]; const N = 16; const A = 12; const tall = (u: number): number => 0.076 * sin(Math.min(1, u * 1.35 + 0.06) * PI * 0.5) ** 0.8 * (1 - 0.72 * soft(0.45, 1, u)); const P = (i: number, j: number): P3 => { const u = i / N; const a = j / A * 2 * PI; const h = i ? tall(u) : 0.012; return [sin(a) * h * 0.58, cos(a) * h + (u < 0.1 ? -0.006 : 0), L / 2 - u * L * 0.86]; };
  const col = (i: number, j: number): number[] => { const c = cos(j / A * 2 * PI); let q = mix(side!, back!, soft(0.2, 0.75, c)); q = mix(q, belly!, soft(-0.25, -0.75, c)); const u = i / N; return mix(q, stripe!, soft(0.42, 0.1, abs(c - 0.02)) * soft(0.1, 0.24, u) * 0.92); };
  const nrm = (i: number, j: number): P3 => { const a = j / A * 2 * PI; const v = new THREE.Vector3(sin(a) / 0.58, cos(a), i < 4 ? (4 - i) * 0.25 : -0.12).normalize(); return [v.x, v.y, v.z]; };
  m.room(N * A * 6); for (let i = 0; i < N; i++) for (let j = 0; j < A; j++) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]] as const) m.v(...P(i + a, j + b), ...nrm(i + a, j + b), col(i + a, j + b) as [number, number, number], 0);
  // Spots, some with a pale ring around them.
  const d = dice(k.id.length * 7 + 3); const both = (a: P3, b: P3, c: P3, col0: string, n?: P3): void => { m.tri(a, b, c, col0, 'plain', n, n, n); m.tri(a, c, b, col0, 'plain', n, n, n); };
  for (const s of [-1, 1]) for (let i = 0; i < 34; i++) { const u = 0.2 + d() * 0.76; const a = Math.acos(Math.max(-0.4, k.id === 'cutthroat' ? 0.9 - (1 - u) * 0.5 - d() * 0.6 : 0.85 - d() * 0.75)); const h = tall(u); const r = 0.0052 + d() * 0.003; const at = (e: number, f: number, o: number): P3 => { const q = a + e / (h * 0.8); return [s * sin(q) * h * 0.58 * (1 + o), cos(q) * h * (1 + o), L / 2 - u * L * 0.86 + f]; }; const dot = (r0: number, o: number, c0: string): void => { for (let q = 0; q < 6; q++) { const [x, y] = [q / 6 * 6.283, (q + 1) / 6 * 6.283]; both(at(0, 0, o), at(sin(x) * r0, cos(x) * r0, o), at(sin(y) * r0, cos(y) * r0, o), c0, [s * sin(a), cos(a), 0]); } }; const red = i % 3 === 0 && (k.id === 'brook' || k.id === 'brown'); if (k.halo) dot(r * 1.9, 0.03, k.halo); dot(red ? r * 1.2 : r, 0.06, red ? '#e8483c' : k.spot); }
  const fin = (l: P3[], c: string): void => { for (let i = 1; i < l.length - 1; i++) both(l[0]!, l[i]!, l[i + 1]!, i % 2 ? c : blend(c, '#ffffff', 0.12)); }; const z = -L / 2 + L * 0.13;
  fin([[0, 0, z + 0.03], [0, 0.018, z], [0, 0.085, z - 0.085], [0, 0.03, z - 0.07], [0, -0.03, z - 0.07], [0, -0.085, z - 0.085], [0, -0.018, z]], k.fin); fin([[0, 0.06, 0.05], [0, 0.125, 0], [0, 0.11, -0.05], [0, 0.055, -0.055]], blend(k.back, k.side, 0.4)); fin([[0, 0.036, -0.13], [0, 0.062, -0.155], [0, 0.034, -0.16]], k.fin); fin([[0, -0.045, -0.07], [0, -0.095, -0.11], [0, -0.035, -0.125]], k.fin);
  for (const s of [-1, 1]) { fin([[s * 0.03, -0.045, 0.13], [s * 0.085, -0.085, 0.075], [s * 0.04, -0.06, 0.09]], k.fin); fin([[s * 0.02, -0.06, 0], [s * 0.05, -0.1, -0.05], [s * 0.02, -0.06, -0.035]], k.fin); m.ball(0.0125, 0.0135, 0.0125, s * 0.026, 0.02, 0.205, '#f7e3a0', 8).ball(0.008, 0.009, 0.008, s * 0.032, 0.02, 0.208, '#231c2a', 7); if (k.id === 'cutthroat') m.ball(0.006, 0.007, 0.03, s * 0.014, -0.044, 0.18, '#ff4a34', 6); }
});
export class Trout {
  readonly o: THREE.Mesh; private base: Float32Array; /** How much it wriggles. */ wag = 1; private t = Math.random() * 9;
  constructor(private g: Play, readonly kind: Kind) { this.o = g.add(new THREE.Mesh(shape(kind).geometry(), dry)); this.o.frustumCulled = false; this.base = Float32Array.from(this.o.geometry.attributes.position!.array); }
  step(dt: number, pace = 9): void { this.t += dt * pace; const a = this.o.geometry.attributes.position as THREE.BufferAttribute; const b = this.base; for (let i = 0; i < a.count; i++) { const u = Math.max(0, 0.16 - b[i * 3 + 2]!) / 0.42; a.setX(i, b[i * 3]! + sin(this.t - u * 2.6) * u * u * 0.075 * this.wag); } a.needsUpdate = true; }
  off(): void { this.g.drop(this.o); }
}
