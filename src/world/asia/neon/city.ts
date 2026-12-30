import * as THREE from 'three';
import type { Play } from '../../play';
import { toyTown } from '../../../view/material';
import { mold, type Mold } from '../../drive/mesh';
import { Signs, type Sign } from './signs';
import { Towers, type Tower } from './towers';
import { LIGHTS, Wet } from './wet';
import type { Crossing } from './folk';

/** The towers around the crossing. The first ones make the two streets that lead away on either side of the great screen. */
const TOWERS: Tower[] = [
  // The one with the great screen.
  { x: 0, z: -17.2, w: 4.6, d: 7.2, h: 6.75, y: 3.2, c: '#c9b4ee', k: 3, edge: '#ff8fd0' },
  // Left street, from near to far.
  { x: -9.2, z: -15.8, w: 6.0, d: 6, h: 15, c: '#6fa8dc', k: 1, edge: '#6fe6ff' }, { x: -8.8, z: -23, w: 5.0, d: 6, h: 11.5, c: '#f5ae98', k: 0 }, { x: -9.4, z: -30, w: 6.0, d: 6, h: 19, c: '#a48be0', k: 2, edge: '#b58cff' }, { x: -8.6, z: -38, w: 4.6, d: 5, h: 26, c: '#6fc4cc', k: 1, steps: 3, edge: '#7ff0c8' }, { x: -5.6, z: -49, w: 5, d: 5, h: 31, c: '#c9a0dc', k: 2, steps: 2, edge: '#ff8fd0' },
  // Right street.
  { x: 9.3, z: -15.6, w: 6.2, d: 6, h: 13, c: '#f09cb6', k: 0, edge: '#ff9e6b' }, { x: 9.0, z: -22.6, w: 5.2, d: 6, h: 17.5, c: '#6f82cc', k: 4, edge: '#6fe6ff' }, { x: 9.4, z: -30, w: 5.6, d: 6, h: 13, c: '#f7cf94', k: 0 }, { x: 8.4, z: -37, w: 4.4, d: 5, h: 23, c: '#8fa4ee', k: 2, edge: '#ffe07a' }, { x: 5.0, z: -47, w: 5, d: 5, h: 36, c: '#86bcec', k: 1, steps: 4, edge: '#6fe6ff' },
  // Behind the great screen, higher still.
  { x: -4.4, z: -41, w: 4.4, d: 4, h: 25, c: '#cdbfe6', k: 1, edge: '#8fa8ff' }, { x: 4.4, z: -43, w: 4.0, d: 4, h: 30, c: '#e6bfd6', k: 2, steps: 2, edge: '#ffb37a' },
];
/** The rows behind the shops along the street; only their tops can be seen. */
const back = (): Tower[] => { const C = ['#a8bfe0', '#e6c4c9', '#c9b8e0', '#b4d8d0', '#ecd6b8', '#93a8d4', '#dcb4cc']; const E = [undefined, '#6fe6ff', '#ff8fd0', undefined, '#b58cff', '#ffe07a', '#7ff0c8']; const l: Tower[] = []; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const r = (i * 0.618 + (s > 0 ? 0.3 : 0)) % 1; l.push({ x: s * (15.4 + i * 4.3), z: -14 - r * 7, w: 3.4 + r * 1.8, d: 5, h: 13 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 2.3, c: C[(i + (s > 0 ? 3 : 0)) % 7]!, k: [0, 1, 2, 4, 0, 2][(i * 2 + (s > 0 ? 1 : 0)) % 6]!, edge: E[(i * 3 + (s > 0 ? 2 : 0)) % 7], steps: i % 4 === 1 ? 2 : 1 }); if (i % 2) l.push({ x: s * (17 + i * 4.6), z: -32 - r * 10, w: 5, d: 5, h: 20 + r * 14, c: C[(i * 2) % 7]!, k: 1 + i % 2, edge: E[i % 7], steps: 1 + i % 3 }); } return l; };
/** Green mountains right behind the city, as in Hong Kong. */
const PEAKS: { z: number; c: string; pts: [number, number][] }[] = [
  { z: -78, c: '#7fae9c', pts: [[-90, 14], [-70, 24], [-55, 19], [-38, 33], [-26, 26], [-14, 38], [-4, 29], [8, 40], [20, 30], [34, 36], [50, 22], [66, 30], [90, 15]] },
  { z: -66, c: '#6fa284', pts: [[-90, 8], [-64, 16], [-48, 11], [-32, 21], [-20, 15], [-9, 23], [2, 16], [15, 24], [28, 14], [44, 22], [60, 12], [90, 9]] },
];
/** Tall signs hang out over the crossing one behind the other; small ones hang in front of the shops. */
const SIGNS: Sign[] = [
  { of: 'tea', at: [-2.42, 4.3, -2.9], h: 2.2 }, { of: 'market', at: [2.36, 2.95, -2.95], h: 2.5 }, { of: 'cat', at: [-2.34, 7.0, -3.1], h: 1.0 },
  { of: 'music', at: [-3.05, 5.0, -5.4], h: 3.0 }, { of: 'dumplings', at: [3.1, 5.3, -5.4], h: 2.9 }, { of: 'moon', at: [-3.2, 8.6, -5.5], h: 1.2 },
  { of: 'cafe', at: [-5.4, 4.6, -12.7], h: 3.6 }, { of: 'noodles', at: [5.5, 4.4, -12.6], h: 3.4 }, { of: 'flower', at: [-5.6, 9.0, -13.0], h: 3.2 }, { of: 'sweet', at: [5.6, 8.6, -12.8], h: 3.3 }, { of: 'star', at: [-5.6, 4.2, -20.5], h: 2 }, { of: 'market', at: [5.7, 6.0, -20.5], h: 5 }, { of: 'books', at: [-5.8, 7.4, -21], h: 4.2 }, { of: 'heart', at: [5.7, 4.0, -27.5], h: 1.9 }, { of: 'tea', at: [-5.8, 5.4, -28], h: 4.4 },
  // Over the doors, and along the street.
  { of: 'mask', at: [-9.5, 3.05, -2.3], h: 1.15 }, { of: 'claw', at: [9.7, 3.05, -2.3], h: 1.15 }, { of: 'dress', at: [20.2, 3.35, -2.1], h: 0.95 }, { of: 'flower', at: [-12.1, 4.2, -2.1], h: 2.3 }, { of: 'cafe', at: [-15.95, 3.9, -2.1], h: 2.8 }, { of: 'books', at: [-22.6, 3.6, -2.0], h: 1.7 }, { of: 'cup', at: [-19.7, 4.2, -2.1], h: 0.95 }, { of: 'sweet', at: [7.0, 4.4, -2.1], h: 2.4 }, { of: 'music', at: [12.15, 4.6, -2.1], h: 3.0 }, { of: 'star', at: [17.75, 5.4, -2.1], h: 1.1 }, { of: 'dumplings', at: [22.75, 4.0, -2.1], h: 2.9 }, { of: 'heart', at: [-7.1, 5.4, -2.1], h: 1.0 },
];
const GLOW: Record<string, string> = { tea: '#3bffb0', market: '#ff4fb0', cafe: '#ffc44a', noodles: '#ffb35a', flower: '#ff5fc0', dumplings: '#ff5a4a', music: '#3fc8ff', sweet: '#5ff0e0', books: '#6f9fff', bubble: '#ff7fb8', cat: '#b06fff', moon: '#6f8fff', heart: '#ff8fbf', cup: '#5fe0b0', star: '#ff8a5a', mask: '#ff8fba', claw: '#7f6fff', dress: '#ffb35a' };

const taxi = (c: string, c2: string): Mold => mold((m) => {
  m.fade = 0; m.box(1.9, 0.42, 0.98, 0, 0.26, 0, c, { top: c2 }); m.box(1.16, 0.44, 0.88, -0.08, 0.68, 0, c2, { lean: 0.09 }); m.box(0.9, 0.3, 0.9, -0.08, 0.74, 0, '#ffe0a0', { kind: 'pane' }); m.box(0.07, 0.4, 0.92, -0.08, 0.68, 0, c2); m.box(0.34, 0.13, 0.2, -0.08, 1.12, 0, '#ffe9a8', { kind: 'glow' }); m.box(1.94, 0.09, 1.0, 0, 0.3, 0, '#efeaf6');
  for (const s of [1, -1]) { m.box(0.05, 0.13, 0.2, 0.95, 0.44, s * 0.3, '#fff3c4', { kind: 'glow' }); m.box(0.05, 0.11, 0.18, -0.95, 0.46, s * 0.32, '#ff5a6a', { kind: 'glow' }); for (const x of [-0.58, 0.6]) m.ball(0.2, 0.2, 0.07, x, 0.2, s * 0.46, '#35304f', 9); }
});
/** A tram with two floors, green and cream. */
const tram = (): Mold => mold((m) => {
  m.fade = 0; m.box(4.6, 0.3, 1.3, 0, 0.12, 0, '#35304f'); m.box(4.8, 1.15, 1.45, 0, 0.36, 0, '#2f8f78', { skip: 't' }); m.box(4.8, 1.2, 1.45, 0, 1.51, 0, '#3aa389', { top: '#fff1dc' }); m.box(4.9, 0.14, 1.5, 0, 1.46, 0, '#fff1dc'); m.box(4.5, 0.12, 1.2, 0, 2.71, 0, '#fff1dc');
  for (let i = 0; i < 6; i++) for (const y of [0.76, 1.86]) m.box(0.56, 0.56, 1.5, -1.9 + i * 0.76, y, 0, '#ffe2a4', { kind: 'pane' }); m.box(1.7, 0.2, 1.52, 0, 1.66 - 1.2, 0, '#ffd45e'); for (const s of [1, -1]) m.ball(0.06, 0.09, 0.09, 2.4, 0.6, s * 0.45, '#fff3c4', 6, { kind: 'glow' });
});
/** Three cars of the sky train: white with a pink band, rows of lit windows with people in them. */
const LONG = 5.4;
const train = (): Mold => mold((m) => {
  m.fade = 0; for (let k = 0; k < 3; k++) {
    const x = (k - 1) * LONG; m.box(5.2, 1.3, 1.3, x, 0.1, 0, '#fdfaff', { top: '#d9d4ea' }); m.box(5.22, 0.16, 1.32, x, 0.28, 0, '#ff7fb4'); m.box(5.22, 0.06, 1.32, x, 0.18, 0, '#6fc7e8'); m.box(0.25, 0.9, 0.9, x + LONG / 2 - 0.1, 0.25, 0, '#5a508c'); for (let i = 0; i < 5; i++) { m.box(0.72, 0.52, 1.34, x - 1.9 + i * 0.95, 0.62, 0, '#fff0c4', { kind: 'pane' }); if ((i + k) % 3 !== 1) { const c = ['#8f7fd0', '#e88fae', '#6f9fc8'][(i + k * 2) % 3]!; m.box(0.24, 0.2, 0.02, x - 1.9 + i * 0.95 + (i % 2 ? 0.12 : -0.1), 0.62, 0.675, c); m.ball(0.095, 0.1, 0.02, x - 1.9 + i * 0.95 + (i % 2 ? 0.12 : -0.1), 0.9, 0.675, ['#4a3348', '#6b4632', '#2f2433'][(i * 2 + k) % 3]!, 7); } } }
  for (const s of [1, -1]) { m.box(0.4, 0.8, 1.2, s * (LONG * 1.5 - 0.02), 0.2, 0, '#5a508c'); m.ball(0.08, 0.1, 0.1, s * (LONG * 1.5 + 0.16), 0.4, 0.4, '#fff3c4', 6, { kind: 'glow' }); }
});
const RAIL_Z = -12.5; const RAIL_Y = 3.55;
/** The high track in front of the great screen. */
const rail = (): Mold => mold((m) => { m.fade = 0; m.box(60, 0.42, 1.5, 0, RAIL_Y - 0.5, RAIL_Z, '#cfc6e2', { top: '#8d84a8' }); m.box(60, 0.1, 0.1, 0, RAIL_Y - 0.06, RAIL_Z + 0.72, '#f3eefa'); m.box(60, 0.06, 0.06, 0, RAIL_Y - 0.34, RAIL_Z + 0.76, '#ff8fd0', { kind: 'neon' }); for (const x of [-15, -9, -3.35, 3.35, 9, 15]) { m.cyl(0.24, 0.28, RAIL_Y - 0.9, x, 0, RAIL_Z, '#d9d1ea', 10, { cap: false }); m.box(0.9, 0.42, 1.2, x, RAIL_Y - 0.9, RAIL_Z, '#c4bada', { lean: -0.001 }); } });

/** Everything of the city that is not the street itself. */
export class City {
  readonly train: THREE.Mesh; /** 0 to 1 while a train goes by, else below 0. */ ride = -1; private next = 6; private cars: { o: THREE.InstancedMesh; m: Mold }[] = []; private fleet: { k: number; x: number; z: number; d: 1 | -1; v: number; stop: number }[] = [];
  readonly passes: (() => void)[] = [];
  constructor(private g: Play, private cross: Crossing) {
    new Towers(g, [...TOWERS, ...back()], PEAKS); new Signs(g, SIGNS); new Wet(g, LIGHTS);
    // A soft light around each sign, only at night.
    g.make(SIGNS.map((s) => { const k = s.h * (['tea', 'noodles', 'flower', 'sweet', 'books'].includes(s.of) ? 0.36 : ['bubble', 'cat', 'moon', 'heart', 'cup', 'star', 'mask', 'claw', 'dress'].includes(s.of) ? 1 : 0.29); return { s: 'halo', d: [k * 0.5 + s.h * 0.42, s.h * 0.78], p: [s.at[0], s.at[1] + s.h / 2, s.at[2] - 0.2], c: GLOW[s.of]!, n: 14, g: 'halo' }; }));
    const solid = (m: Mold): THREE.Mesh => g.add(new THREE.Mesh(g.keep(m.geometry()), toyTown)); solid(rail()); this.train = solid(train()); this.train.position.set(-60, RAIL_Y, RAIL_Z); this.train.visible = false;
    for (const m of [taxi('#ff7f8f', '#fff1f4'), taxi('#5fc0a8', '#eafff6'), tram()]) { const o = g.add(new THREE.InstancedMesh(g.keep(m.geometry()), toyTown, 3)); o.frustumCulled = false; o.count = 0; this.cars.push({ o, m }); }
    this.fleet = [{ k: 0, x: -22, z: -6.6, d: 1, v: 4.2, stop: -4.6 }, { k: 1, x: -31, z: -6.6, d: 1, v: 4.2, stop: -7.4 }, { k: 2, x: 30, z: -9.7, d: -1, v: 3.4, stop: 6.4 }, { k: 0, x: 18, z: -9.7, d: -1, v: 4, stop: 4.6 }];
    g.p.each((dt) => this.step(dt));
  }
  /** Calls the next train. */
  call(): void { if (this.ride < 0) this.next = Math.min(this.next, 0.4); }
  private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private V = new THREE.Vector3(); private S = new THREE.Vector3(1, 1, 1);
  private step(dt: number): void {
    const { w } = this.g; const near = Math.abs(w.cam.position.x) < 5 + w.cam.aspect * 12;
    if (this.ride < 0) { if ((this.next -= dt) < 0) { this.ride = 0; if (near) for (const f of this.passes) f(); } } else { this.ride += dt / 11; const x = -34 + this.ride * 68; this.train.position.x = x; this.train.visible = near; if (this.ride > 1) { this.ride = -1; this.next = 9 + Math.random() * 9; this.train.visible = false; } }
    // Cars drive only while people wait, and stop before the stripes in good time.
    const go = this.cross.light === 'wait' && !this.cross.still && this.cross.t > 0.8 && this.cross.t < this.cross.long - 2.6 && !(w.me.z < -4.6); const n = [0, 0, 0];
    for (const c of this.fleet) { const s = c.x * c.d; const line = -Math.abs(c.stop); const inside = s > line + 0.3; const stop = !go && !inside && s > line - 4 * 1.2; const want = stop ? (s >= line - 0.1 ? 0 : 1.1) : c.v; const real = stop && s >= line - 0.1 ? 0 : want; c.x += real * c.d * dt; if (c.x * c.d > 26) c.x = -c.d * (24 + Math.random() * 12); const i = n[c.k]!++; this.Q.setFromAxisAngle(UP, c.d > 0 ? 0 : Math.PI); this.cars[c.k]!.o.setMatrixAt(i, this.M.compose(this.V.set(c.x, 0, c.z), this.Q, this.S)); }
    this.cars.forEach((c, i) => { c.o.count = n[i]!; c.o.visible = near && n[i]! > 0; c.o.instanceMatrix.needsUpdate = true; });
  }
}
const UP = new THREE.Vector3(0, 1, 0);
