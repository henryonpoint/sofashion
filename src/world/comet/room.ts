import * as THREE from 'three';
import type { Vec3 } from '../../game/types';
import { store } from '../../store';
import { toyGlow } from '../../view/material';
import type { Play } from '../play';
import type { Place, World } from '../world';
import { bake, banquette, candle, cloth, fuse, GOLD, piano, Pile, place, tumbler, VELVET } from './furnish';
import { Glows, Stars, type Light } from './stars';
import { GLASS, Lake } from './view';

export interface Chair { p: Vec3; ry: number }
export type TableId = 'window' | 'booth' | 'terrace' | 'chef' | 'duo' | 'solo' | 'trio';
/** A table: its middle, how high and wide it is, and where people sit. The first seat is hers at the tables she can pick. */
export interface Table { id: TableId; x: number; z: number; y: number; r: number; seats: Chair[]; candle: [number, number] }
const chair = (x: number, z: number, a: number, r: number, face = a): Chair => { const t = a * Math.PI / 180; return { p: [x - Math.sin(t) * r, 0.475, z - Math.cos(t) * r], ry: face }; };
const round = (id: TableId, x: number, z: number, r: number, far: number, angles: [number, number][]): Table => ({ id, x, z, y: 0.755, r, seats: angles.map(([a, f]) => chair(x, z, a, far, f)), candle: [-r * 0.52, 0.03] });
export const TABLES: Record<TableId, Table> = {
  window: round('window', 2.1, -4.7, 0.52, 0.8, [[0, 0], [66, 52], [-66, -52]]), terrace: round('terrace', 0, -8.55, 0.52, 0.8, [[0, 0], [66, 52], [-66, -52]]),
  booth: round('booth', -4.4, -0.35, 0.58, 1.0, [[0, 0], [62, 50], [-62, -50]]), chef: round('chef', 9.4, -2.12, 0.58, 1.0, [[0, 0], [62, 50], [-62, -50]]),
  duo: round('duo', -1.95, -4.75, 0.5, 0.8, [[58, 46], [-58, -46]]), solo: round('solo', 4.55, -3.35, 0.46, 0.78, [[0, 0]]), trio: round('trio', 4.5, -0.3, 0.58, 1.0, [[0, 0], [62, 48], [-62, -48]]),
};
/** The four she can choose from. */
export const HERS: TableId[] = ['window', 'booth', 'terrace', 'chef'];
export const isBooth = (id: TableId): boolean => id === 'booth' || id === 'trio' || id === 'chef';
export const PIANO = { x: -4.45, z: -3.25, ry: -118 };
const at = (x: number, z: number, d: number, a: number): [number, number] => [x + Math.sin(a * Math.PI / 180) * d, z + Math.cos(a * Math.PI / 180) * d];
export const BENCH: Chair = { p: [at(PIANO.x, PIANO.z, 1.08, PIANO.ry)[0], 0.475, at(PIANO.x, PIANO.z, 1.08, PIANO.ry)[1]], ry: PIANO.ry + 180 };

/** Everything in the dining room that code makes: the view, the floor, the stars, soft seats, tables, water lights. */
export class Hall {
  readonly lake = new Lake(); readonly stars = new Stars(); readonly glows = new Glows(300); readonly winter = store.get().season === 'winter'; private lotus: THREE.InstancedMesh; private lilies: { x: number; z: number; s: number; at: number }[] = []; private lights: Light[] = []; private pool: THREE.Mesh; private junk: { dispose(): void }[] = [];
  /** What lies on the tables she can choose. */
  private sets = new Map<TableId, THREE.Group>();
  /** Where the plate of a seat stands. */
  plateAt(id: TableId, i: number): THREE.Vector3 { const T = TABLES[id]; const s = T.seats[i]!; const k = (0.5 * T.r + (i ? 0.045 : 0)) / Math.hypot(s.p[0] - T.x, s.p[2] - T.z); return new THREE.Vector3(T.x + (s.p[0] - T.x) * k, T.y + 0.002, T.z + (s.p[2] - T.z) * k); }
  private lay(id: TableId, i: number, swan: boolean, juice?: string, alone = true): THREE.Group { const at = this.plateAt(id, i); const ry = TABLES[id].seats[i]!.ry * Math.PI / 180; const her = this.plateAt(id, 0); /* The side away from her place. */ const side = alone ? 0 : (her.x - at.x) * Math.cos(ry) - (her.z - at.z) * Math.sin(ry) > 0 ? -1 : 1; const o = this.g.make([...place(swan, 32, side), ...tumbler(0.136, -0.15, juice)]); o.position.copy(at); o.rotation.y = ry; return o; }
  /** Lays one of her tables: with swans for those to come, or for `n` people who sit there, with this in their glasses. `from` 1 leaves out her own place, which is made finer. */
  table(id: TableId, swans = true, n = 3, juice?: string, from = 0): void { const old = this.sets.get(id); if (old) this.g.drop(old); this.sets.delete(id); const l = TABLES[id].seats.slice(from, n).map((_, i) => this.lay(id, i + from, swans, juice, !from)); if (l.length) this.sets.set(id, fuse(this.g, l)); }
  constructor(readonly w: World, readonly p: Place, readonly g: Play) {
    const { lake } = this; const root = p.built.root; lake.ice.value = this.winter ? 1 : 0; root.add(lake.far, lake.water, lake.floor, this.stars.root, this.glows.mesh); lake.look(store.get().time);
    this.pool = new THREE.Mesh(new THREE.CircleGeometry(1.34, 40).rotateX(-Math.PI / 2), lake.water.material); this.pool.position.set(0, 0.075, -1.6); this.pool.renderOrder = -6; root.add(this.pool); this.junk.push(this.pool.geometry);
    this.furnish(); this.lotus = this.water(root); this.block();
    p.each((dt, t) => { for (const f of [...this.beats]) f(dt); this.step(t); }); p.leave(() => { lake.dispose(); this.stars.dispose(); this.glows.dispose(); this.lotus.dispose(); for (const j of this.junk) j.dispose(); });
  }
  private furnish(): void {
    const still: THREE.Group[] = []; const pile = new Pile(); const { x, z, ry } = PIANO; pile.put(piano(), x, z, ry);
    pile.put(bake([{ s: 'box', d: [0.62, 0.1, 0.34], p: [0, 0.38, 0], c: VELVET, f: 'velvet', r: 0.04 }, { s: 'cyl', d: [0.022, 0.38], p: [0.24, 0, 0.1], c: GOLD, n: 7, f: 'metal', mir: 'xz' }]), BENCH.p[0], BENCH.p[2], ry);
    const seat = (): THREE.BufferGeometry[] => [...banquette(0.2, 0.12, 0.92, 100, 7, VELVET, 0.76), ...bake([{ s: 'cyl', d: [0.24, 0.2], p: [0, 0.28, 0.01], c: VELVET, n: 16, f: 'velvet', r: 0.04 }])];
    for (const T of Object.values(TABLES)) {
      const booth = isBooth(T.id); if (booth) pile.put(banquette(0.72, 0.5, T.id === 'chef' ? 1.02 : 1.24, 108, 15, T.id === 'chef' ? '#2f7f74' : VELVET), T.x, T.z, 0); else for (const s of T.seats) pile.put(seat(), s.p[0], s.p[2], s.ry);
      pile.put(cloth(T.r, T.y, booth ? 0.34 : 0.1, booth ? 9 : 8), T.x, T.z); if (booth) pile.put(bake([{ s: 'cyl', d: [0.07, 0.5], p: [0, 0.03, 0], c: GOLD, n: 12, f: 'metal' }, { s: 'cyl', d: [0.3, 0.03], c: GOLD, n: 20, f: 'metal' }]), T.x, T.z);
      const [cx, cz] = T.candle; const c = this.g.make(candle); c.position.set(T.x + cx, T.y, T.z + cz); still.push(c); this.lights.push({ x: T.x + cx, y: T.y + 0.11, z: T.z + cz + 0.03, r: 0.62, c: '#ff9c4a', day: 0.35, flick: 0.16 }, { x: T.x + cx, y: T.y + 0.105, z: T.z + cz + 0.06, r: 0.2, c: '#ffe2a8', day: 0.8, flick: 0.1 });
      if (HERS.includes(T.id)) this.table(T.id); else T.seats.forEach((_, i) => still.push(this.lay(T.id, i, false, ['#ffc9d4', '#ffe9a8', '#d8f0b8'][i % 3])));
    }
    fuse(this.g, still); pile.done(this.g); const C = this.lake.candles; Object.values(TABLES).forEach((T, i) => { C[i]!.set(T.x + T.candle[0], T.y + 0.1, T.z + T.candle[1], T.id === 'terrace' ? 0.4 : 1); }); C[8]!.set(9.4, 2.2, -3.7, 1.6); C[9]!.set(12.35, 1.6, -3.6, 0.9); C[10]!.set(-8.75, 2.3, -3.5, 0.9);
  }
  private water(root: THREE.Object3D): THREE.InstancedMesh {
    const rnd = (i: number, k: number): number => { const s = Math.sin(i * 53.7 + k * 91.3) * 9631.7; return s - Math.floor(s); };
    for (let i = 0; i < 400 && this.lilies.length < 58; i++) { const z = -8 - rnd(i, 1) ** 1.6 * 20; const x = (rnd(i, 2) - 0.5) * (22 - z); if (Math.hypot(x, z + 8.25) < 3.1 || (x < -10 && z > -7.2) || this.lilies.some((q) => Math.hypot(q.x - x, q.z - z) < 1.15)) continue; this.lilies.push({ x, z, s: 0.2 + rnd(i, 3) * 0.14, at: -0.28 }); }
    for (const [a, r, s] of [[0.4, 0.95, 0.13], [1.7, 0.8, 0.1], [2.9, 1.0, 0.12], [4.3, 0.86, 0.14], [5.5, 0.98, 0.1]] as const) this.lilies.push({ x: Math.sin(a) * r, z: -1.6 + Math.cos(a) * r, s, at: 0.09 });
    // A water lily that is a lamp: rings of petals, rose at the tips and golden where the light is.
    const pos: number[] = []; const col: number[] = []; const tri = (l: [number[], string][]): void => { const c = new THREE.Color(); for (const [v, h] of l) { pos.push(...v); c.set(h); col.push(c.r, c.g, c.b, 1); } };
    for (const [n, len, up, turn, tip] of [[8, 1, 0.42, 0, '#ff9fbd'], [7, 0.72, 0.72, 0.4, '#ffc2cf'], [5, 0.42, 0.86, 0.1, '#ffe2c4']] as const) for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2; const p = (r: number, y: number, d: number): number[] => [Math.sin(a + d) * r, y, Math.cos(a + d) * r]; const o = p(0.05, 0.05, 0); const e = p(len, up, 0); const l = p(len * 0.6, up * 0.42, -0.3); const r = p(len * 0.6, up * 0.42, 0.3); tri([[o, '#ffe9a0'], [l, '#ffb98f'], [e, tip]]); tri([[o, '#ffe9a0'], [e, tip], [r, '#ffc79a']]); tri([[o, '#fff2b8'], [e, tip], [l, '#ffb98f']]); tri([[o, '#fff2b8'], [r, '#ffc79a'], [e, tip]]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 5.6 + 0.3; const b = (i + 1) / 9 * 5.6 + 0.3; tri([[[0, 0.01, 0], '#3f8f72'], [[Math.sin(a) * 1.35, 0.01, Math.cos(a) * 1.35], '#57a884'], [[Math.sin(b) * 1.35, 0.01, Math.cos(b) * 1.35], '#57a884']]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.computeVertexNormals(); this.junk.push(g); const m = new THREE.InstancedMesh(g, toyGlow, this.lilies.length); m.frustumCulled = false; root.add(m);
    for (const q of this.lilies) this.lights.push({ x: q.x, y: q.at + q.s * 0.5, z: q.z, r: q.s * 4.6, c: '#a8543a', day: 0.08, flick: 0.06 }, { x: q.x, y: q.at - 0.02, z: q.z + 0.1, r: q.s * 7, c: '#7a3a34', kind: 1, day: 0.05 });
    this.stars.list.forEach((s, i) => { if (i % 7 === 0) this.lights.push({ x: s.x, y: s.y, z: s.z + 0.1, r: s.s * 4.4, c: i % 3 === 0 ? '#ffdca0' : '#8a5a2c', kind: i % 3 === 0 ? 2 : 0, day: 0.12, flick: 0.4 }); });
    this.lights.push({ x: 1.9, y: 4.3, z: -2.2, r: 4.4, c: '#3a2010', day: 0.1 }, { x: 9.4, y: 1.9, z: -3.3, r: 5.6, c: '#4a2c14', day: 0.1 }, { x: -8.75, y: 2.4, z: -3.2, r: 4.2, c: '#5f3f22', day: 0 }, { x: 0, y: 1.6, z: -8.4, r: 5, c: '#7a4a24', day: 0 }, { x: 12.35, y: 1.5, z: -3.4, r: 2.6, c: '#7a4a24', day: 0 });
    for (const [x, z] of [[-6.86, -3.45], [-10.75, -3.45], [6.95, -3.45], [13.2, -1.8], [13.2, 0.9], [-13.2, -1.8], [-13.2, 0.9]] as const) this.lights.push({ x, y: 2.32, z, r: 1.5, c: '#8a5426', day: 0.25, flick: 0.05 });
    this.hazeAt = this.lights.findIndex((l) => l.r === 5 && l.z === -8.4);
    this.lights = this.lights.slice(0, 274); this.first = this.lights.length; for (let i = 0; i < 26; i++) this.lights.push({ x: 0, y: -5, z: 0, r: 0.1 + (i % 4) * 0.05, c: i % 3 ? '#ffd98f' : '#fff4d8', kind: i % 2 ? 2 : 0, day: 0.7, flick: 0.5 }); this.glows.set(this.lights); return m;
  }
  /** The warm haze over the terrace is for looking at it from the room, not for sitting in it. */
  private hazeAt = -1;
  haze(on: boolean): void { if (this.hazeAt >= 0) { this.glows.size(this.hazeAt, on ? 1 : 0); this.glows.done(); } }
  /** The candle on a table glows a little less while one looks closely at a plate. */
  dim(id: TableId, k: number): void { const i = Object.keys(TABLES).indexOf(id) * 2; this.glows.size(i, k); this.glows.size(i + 1, k); }
  private first = 0; /** Small movements that end by themselves. */ readonly beats = new Set<(dt: number) => void>();
  /** Walls, glass, water: places where nobody walks. */
  private block(): void {
    const g = this.p.grid; for (let x = -13.2; x <= 13.2; x += 0.2) for (let z = -10.6; z < -2.9; z += 0.2) { const r = Math.hypot(x - GLASS.x, z - GLASS.z); const deck = Math.hypot(x, z + 8.25) < 2.2 && z < -6.6; const door = Math.abs(x) < 0.42 && z > -7.3; if (!deck && !door && (z < -3.25 && r > GLASS.r - 0.3)) g.block(x, z, 0.12, 0.12); }
    for (const T of Object.values(TABLES)) { g.block(T.x, T.z, T.r * 2, T.r * 2); if (isBooth(T.id)) { g.block(T.x, T.z - 0.95, 2.3, 0.9); g.block(T.x, T.z - 0.2, 2.6, 0.9); } else for (const s of T.seats) g.block(s.p[0], s.p[2], 0.5, 0.5); }
    g.block(0, -1.6, 2.6, 1.6); g.block(0, -1.6, 1.6, 2.6); g.block(PIANO.x + 0.2, PIANO.z + 0.1, 2.0, 1.6); g.block(BENCH.p[0], BENCH.p[2], 0.7, 0.7);
  }
  private o = new THREE.Object3D();
  private step(t: number): void {
    this.lake.look(store.get().time); const { o } = this; this.lilies.forEach((q, i) => { o.position.set(q.x, q.at + Math.sin(t * 0.9 + i * 1.7) * 0.012, q.z); o.rotation.set(Math.sin(t * 0.7 + i) * 0.04, i * 1.3 + Math.sin(t * 0.13 + i) * 0.4, 0); o.scale.setScalar(q.s); o.updateMatrix(); this.lotus.setMatrixAt(i, o.matrix); }); this.lotus.instanceMatrix.needsUpdate = true;
    // Dust of stars trickles from the comet into the pool.
    for (let i = 0; i < 26; i++) { const k = (t * 0.11 + i * 0.6180339) % 1; const a = i * 2.4 + k * 2.2; const r = 0.12 + (i % 5) * 0.1 + k * 0.35; this.glows.at(this.first + i, 1.5 * (1 - k) ** 1.6 + Math.sin(a) * r, 3.5 - k * 3.4, -1.9 + 0.3 * k + Math.cos(a) * r); } this.glows.done();
  }
}
