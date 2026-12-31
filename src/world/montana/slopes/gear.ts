import * as THREE from 'three';
import { toyFar, toyTown } from '../../../view/material';
import type { Frame } from '../../../view/poses';
import { blend, Mold, mold } from '../../drive/mesh';
import { detail } from '../../lod';
import { kit as outfit } from '../../../game/guys';
import { store } from '../../../store';
import type { Person } from '../../person';
import type { World } from '../../world';
import type { Play } from '../../play';
import { seatIn, type Seat } from '../../rides/kit';
import { mix, type P3 } from '../nature';
import { log, tubeShape } from './build';

/** Skis, boards, helmets, goggles, poles, torches, and how somebody stands on them. */
const { sin, cos, PI, max } = Math;
export const COLS = ['#e2574c', '#3f8f8a', '#f0b84e', '#5f79b8', '#c86a94', '#f3eee6']; export const LENS = ['#ffb15c', '#7fc4e8', '#e88fb8'];
export interface Kit { board: boolean; col: number; hat: number; /** Which glass, or -1 for none. */ lens: number }
/** What she chose last. It stays until she chooses again. */
export const kit: Kit = { board: false, col: 0, hat: 5, lens: 0 };
export const PALS: Kit[] = [{ board: true, col: 2, hat: 1, lens: 1 }, { board: false, col: 3, hat: 4, lens: 2 }];

/** What suits the snow, in a color that goes with her skis. */
const JACKET = [0, 2, 4, 2, 0, 1]; const theirs = (i: number): number => [2, 3, 4].filter((c) => c !== JACKET[kit.col])[i]!;
/** Warm clothes to borrow for skis and tubes. Whoever has a coat on keeps it. What she chose herself is never touched and comes back afterwards. */
export class Lend {
  private on = -1; private pals = new Set<World['life']['meeting']['mates'][number]>();
  constructor(readonly w: World) {}
  warm(): void { const { w } = this; const { me } = store; const n = JACKET[kit.col]!; if (!me.outfit.coat && this.on !== n) { this.on = n; const o = { ...outfit(me.look.guy ? ['turtleneck:0', `puffer-coat:${n}`, 'cargo-trousers:2', 'snow-boots:3'] : ['turtleneck:1', `puffer-coat:${n}`, 'flared-leggings:0', 'snow-boots:3']) }; if (me.outfit.glasses) o.glasses = me.outfit.glasses; void w.me.doll.dress(me.look, o).catch(() => { /* not on this device: her own clothes are fine */ }); }
    w.life.meeting.mates.slice(0, 2).forEach((m, i) => { if (this.pals.has(m)) return; this.pals.add(m); void w.life.wear(m.n, (look, own) => { const o = { ...outfit(look.guy ? ['turtleneck:0', `puffer-coat:${theirs(i)}`, 'cargo-trousers:2', 'snow-boots:3'] : ['turtleneck:1', `puffer-coat:${theirs(i)}`, 'flared-leggings:0', 'snow-boots:3']) }; if (own.glasses) o.glasses = own.glasses; return o; }).catch(() => { /* they go as they are */ }); }); }
  back(): void { const { w } = this; if (this.on >= 0) { this.on = -1; void w.dress().catch(() => { /* as she is */ }); } for (const m of this.pals) void w.life.wear(m.n, null).catch(() => { /* as they are */ }); this.pals.clear(); }
}
export const helmet = (k: Kit, zip = false): Mold => mold((m) => {
  m.fade = 0; const col = COLS[k.hat]!; const low = (a: number): number => { const f = (1 + cos(a)) / 2; return -0.7 + 1.12 * f ** 1.35; }; const P = (a: number, v: number, s = 1): P3 => { const e = PI / 2 + (low(a) - PI / 2) * v; return [sin(a) * cos(e) * 0.255 * s, sin(e) * 0.262 * s + 0.024, cos(a) * cos(e) * 0.276 * s - 0.012]; }; const [N, K] = [24, 7]; const n = (p: P3): P3 => { const l = Math.hypot(p[0], p[1] - 0.02, p[2]); return [p[0] / l, (p[1] - 0.02) / l, p[2] / l]; };
  const patch = (a: P3, b: P3, c: P3, d: P3, q: string): void => { m.tri(a, b, c, q, 'grass', n(a), n(b), n(c)).tri(a, c, d, q, 'grass', n(a), n(c), n(d)); };
  for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const [a, b] = [j / N * 2 * PI, (j + 1) / N * 2 * PI]; patch(P(a, (i + 1) / K), P(b, (i + 1) / K), P(b, i / K), P(a, i / K), i === K - 1 ? blend(col, '#3a3444', 0.45) : col); }
  for (const s of [-1, 0, 1]) for (let i = 0; i < 3; i++) { const a = s * 0.42; const [u, v] = [0.2 + i * 0.13, 0.27 + i * 0.13]; patch(P(a - 0.05, v, 1.012), P(a + 0.05, v, 1.012), P(a + 0.05, u, 1.012), P(a - 0.05, u, 1.012), '#4a4458'); }
  for (const s of [-1, 1]) { log(m, P(s * 1.5, 1), [s * 0.2, -0.16, 0.06], 0.011, '#4a4458', 5); log(m, [s * 0.2, -0.16, 0.06], [0, -0.262, 0.11], 0.011, '#4a4458', 5); if (!zip) m.ball(0.035, 0.09, 0.075, s * 0.245, -0.045, 0.0, blend(col, '#3a3444', 0.55), 8, { kind: 'grass' }); }
  if (k.lens >= 0 && !zip) { const g = LENS[k.lens]!; const w = 1.02; for (let i = 0; i < 12; i++) { const [a, b] = [-w + i / 12 * 2 * w, -w + (i + 1) / 12 * 2 * w]; const top = (q: number): number => 0.5 + 0.06 * (q / w) ** 2; const bot = (q: number): number => 0.94 - 0.05 * (q / w) ** 4 - 0.05 * Math.exp(-q * q * 40); patch(P(a, bot(a) + 0.04, 1.045), P(b, bot(b) + 0.04, 1.045), P(b, top(b) - 0.06, 1.045), P(a, top(a) - 0.06, 1.045), '#fff8ee'); const c = blend(g, i < 5 ? '#ffffff' : '#5a3a78', i === 3 || i === 4 ? 0.6 : i < 3 ? 0.15 : (i - 5) * 0.05); if (i && i < 11) patch(P(a, bot(a), 1.085), P(b, bot(b), 1.085), P(b, top(b), 1.085), P(a, top(a), 1.085), c); } for (let j = 0; j < 14; j++) { const [a, b] = [w + j / 14 * (2 * PI - 2 * w), w + (j + 1) / 14 * (2 * PI - 2 * w)]; patch(P(a, 0.74, 1.02), P(b, 0.74, 1.02), P(b, 0.6, 1.02), P(a, 0.6, 1.02), '#4a4458'); } }
});
/** Two skis, or one board, with their middle under her feet, pointing along +z. */
export const planks = (k: Kit): Mold => mold((m) => {
  m.fade = 0; const col = COLS[k.col]!; const strip = (x: number, w: number, l: number, waist: number): void => { const n = 12; const at = (i: number): [number, number, number] => { const t = -1 + 2 * i / n; const e = Math.abs(t); return [t * l, 0.012 + 0.1 * max(0, e - 0.8) ** 1.3 * 5 * (t > 0 ? 1.25 : k.board ? 1.1 : 0.4), w * (1 - waist * (1 - t * t)) * (e > 0.86 ? Math.sqrt(max(0.05, 1 - ((e - 0.86) / 0.145) ** 2)) : 1)]; }; for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; const c = i % 4 === 1 ? '#fff4e2' : i > 8 ? blend(col, '#3a3444', 0.25) : col; m.quad([x - a[2], a[1] + 0.02, a[0]], [x + a[2], a[1] + 0.02, a[0]], [x + b[2], b[1] + 0.02, b[0]], [x - b[2], b[1] + 0.02, b[0]], c, 'grass'); m.quad([x + a[2], a[1], a[0]], [x - a[2], a[1], a[0]], [x - b[2], b[1], b[0]], [x + b[2], b[1], b[0]], '#4a4458', 'grass'); for (const s of [-1, 1]) { const q: [P3, P3, P3, P3] = [[x + s * a[2], a[1], a[0]], [x + s * b[2], b[1], b[0]], [x + s * b[2], b[1] + 0.02, b[0]], [x + s * a[2], a[1] + 0.02, a[0]]]; if (s > 0) m.quad(q[1], q[0], q[3], q[2], '#e8e2da', 'grass'); else m.quad(...q, '#e8e2da', 'grass'); } } };
  if (k.board) { strip(0, 0.135, 0.8, 0.12); for (const z of [-0.23, 0.23]) { m.box(0.24, 0.03, 0.12, 0, 0.03, z, '#4a4458', { kind: 'grass' }); m.box(0.2, 0.1, 0.03, 0, 0.05, z - 0.06, '#4a4458', { kind: 'grass' }); } } else for (const s of [-1, 1]) { strip(s * 0.095, 0.048, 0.84, 0.18); m.box(0.075, 0.05, 0.1, s * 0.095, 0.03, 0.14, '#4a4458', { kind: 'grass' }).box(0.075, 0.07, 0.07, s * 0.095, 0.03, -0.13, '#4a4458', { kind: 'grass' }); }
});
const pole = (col: string): Mold => mold((m) => { m.fade = 0; log(m, [0, 0.05, 0.02], [0, -0.72, -0.34], 0.011, col, 5); m.cyl(0.02, 0.018, 0.12, 0, -0.03, 0, '#4a4458', 6); m.cyl(0.05, 0.05, 0.012, 0, -0.66, -0.31, '#4a4458', 7, { under: true }); });
const flare = (): Mold => mold((m) => { m.fade = 0; log(m, [0, -0.2, 0], [0, 0.3, 0], 0.022, '#8a5a3c', 6); m.cyl(0.045, 0.035, 0.09, 0, 0.27, 0, '#4a4458', 7); m.ball(0.06, 0.12, 0.06, 0, 0.44, 0, '#ffb347', 7, { kind: 'glow' }); m.ball(0.035, 0.075, 0.035, 0, 0.42, 0.02, '#fff3c4', 6, { kind: 'glow' }); });

export type How = 'ski' | 'board' | 'tube' | 'zip' | 'chair' | /** Only a helmet. */ 'stand';
const W = [new THREE.Vector3(), new THREE.Vector3()]; const INV = new THREE.Matrix4();
/** Somebody with their things on. `box` is what is moved about: it carries the person and what is under their feet. */
/** Life takes people out of sight by a point one metre above sea level, and slopes go far below that. Whoever rides stays in sight: this step comes after Life's own, because the place only adds it with the first rider. */
const riding = new WeakMap<Play, Set<Rider>>();
const sight = (g: Play): Set<Rider> => { let l = riding.get(g); if (!l) { const n = l = new Set<Rider>(); riding.set(g, n); g.p.each(() => { for (const r of n) r.q.doll.group.visible = true; }); } return l; };
export class Rider {
  readonly box: THREE.Group; private cap: THREE.Mesh; private hands: THREE.Mesh[] = []; readonly seat: Seat; how: How;
  /** -1 left to 1 right; how deep the knees are bent; in the air; arms up for joy. */ turn = 0; deep = 0; air = 0; joy = 0; private t0 = Math.random() * 9;
  constructor(readonly g: Play, readonly q: Person, readonly k: Kit, how: How, torch = false, to?: THREE.Object3D) {
    sight(g).add(this); this.how = how; this.box = g.add(new THREE.Group(), to); const mesh = (m: Mold, p: THREE.Object3D | null): THREE.Mesh => { const o = new THREE.Mesh(m.geometry(), toyTown); p?.add(o); return o; }; this.cap = mesh(helmet(k, how === 'zip'), null); this.cap.material = toyFar; this.cap.userData.under = { c: [0, 0.018, -0.01], r: [0.198, 0.205, 0.202], n: [0, 0.80, -0.60, -0.015] }; q.doll.give(null); if (how !== 'chair') q.doll.helmet(this.cap);
    if (how === 'ski' || how === 'board') mesh(planks(k), this.box); else if (how === 'tube') mesh(mold((m) => { m.fade = 0; tubeShape(m, 0, 0, 0, COLS[k.col]!, 1.12); }), this.box);
    if (torch) this.hands = [mesh(flare(), this.box)]; else if (how === 'ski') this.hands = [0, 1].map(() => mesh(pole(COLS[k.col]!), this.box));
    this.seat = { on: this.box, p: how === 'tube' ? [0, 0.3, 0.06] : how === 'zip' || how === 'stand' ? [0, 0, 0] : [0, 0.045, 0], ry: how === 'board' ? -72 : 0, who: null }; seatIn(q, this.seat); if (how === 'tube') q.doll.pose = 'float'; else if (how !== 'zip') { q.doll.seated = false; q.doll.pose = 'idle'; } q.doll.tune = this.tune; q.doll.fresh(); detail(q.doll.group, false, 1);
  }
  private tune = (f: Frame, t: number): void => {
    const s = this.turn; const d = this.deep; const a = this.air; const j = this.joy; const w = sin(t * 2.1 + this.t0) * 0.012;
    if (this.how === 'ski') { f.hip = [s * 0.03, -0.075 - d * 0.075 + a * 0.02, -0.035 - d * 0.03]; f.r.hips = [0.3 + d * 0.22, 0, 0]; f.r.spine = [0.16, -s * 0.12, s * 0.1]; f.r.chest = [0.06, -s * 0.12, s * 0.06]; f.r.neck = [-0.2, 0, 0]; f.r.head = [-0.2 - d * 0.1, s * 0.12, -s * 0.05]; f.leg.forEach((l, i) => { l.p = [0.0, a * 0.1, a * 0.03 + (i ? s : -s) * 0.03]; l.k = [0.1, 0, 1]; l.r = [0, 0]; }); f.arm.forEach((q, i) => { const o = i ? s : -s; q.h = mix([0.27, 0.72 + w + o * 0.05, 0.23], [0.36, 1.12, 0.05], j); q.e = [0.9, -0.35 - j, -0.7]; q.f = mix([-0.1, 0.05, 1], [0.1, 1, 0.1], j); q.n = [-0.9, -0.2, 0]; }); if (this.hands.length === 1) { const q = f.arm[1]; q.h = [0.3, 1.02 + w, 0.16]; q.e = [0.9, -0.8, -0.3]; q.f = [0.05, 0.4, 0.9]; q.n = [-0.9, 0, 0.1]; } }
    else if (this.how === 'board') { f.hip = [s * 0.02, -0.095 - d * 0.075 + a * 0.02, -0.02 - s * 0.03]; f.r.hips = [0.16 + d * 0.2, 0.15, 0]; f.r.spine = [0.12, 0.22, 0]; f.r.chest = [0.02, 0.24, 0]; f.r.neck = [-0.08, 0.35, 0]; f.r.head = [-0.1, 0.42, 0]; f.leg.forEach((l) => { l.p = [0.14, a * 0.11, 0]; l.k = [0.55, 0, 1]; l.r = [0, 0.16]; }); f.arm.forEach((q, i) => { q.h = mix([0.4, 0.86 + w * 2 + (i ? s : -s) * 0.06 + a * 0.1, 0.1], [0.36, 1.14, 0.05], j); q.e = [0.5, -0.8, -0.5]; q.f = mix([0.8, -0.1, 0.3], [0.1, 1, 0.1], j); q.n = [0, -1, 0]; }); if (this.hands.length === 1) { const q = f.arm[1]; q.h = [0.34, 1.06, 0.12]; q.f = [0.05, 0.4, 0.9]; q.n = [-0.9, 0, 0.1]; } }
    else if (this.how === 'tube') { f.arm.forEach((q, i) => { q.h = mix([0.34, 0.62, 0.06], [0.33, 1.13 + sin(t * 9 + i) * 0.03, 0.08], j); q.e = [0.9, -0.5, -0.6]; q.f = mix([0.2, -0.8, 0.5], [0.15, 1, 0.1], j); }); }
    else if (this.how === 'zip') { f.r.hips = [-0.2, 0, 0]; f.r.spine = [-0.05, 0, 0]; f.leg.forEach((l, i) => { l.p = [-0.01, -0.2 + 0.05 * sin(t * 1.4 + i * 2), 0.24 + 0.03 * sin(t * 1.1 + i)]; }); f.arm.forEach((q, i) => { q.h = mix([0.075, 1.1, 0.13], [0.36, 1.04 + sin(t * 3 + i) * 0.03, 0.06], j); q.e = [0.9, -0.7, 0.2]; q.f = mix([-0.1, 1, 0], [0.8, 0.5, 0.2], j); q.n = [-0.5, 0, 0.6]; }); }
  };
  /** After the person has moved: poles and torch go to the hands. */
  step(): void { if (!this.hands.length) return; this.q.doll.wrists(W[0]!, W[1]!); this.box.updateWorldMatrix(true, false); INV.copy(this.box.matrixWorld).invert(); const one = this.hands.length === 1; this.hands.forEach((o, i) => { const p = W[one ? 1 : i]!.applyMatrix4(INV); o.position.copy(p); if (!one) o.rotation.x = -0.25 - this.deep * 0.5 + this.joy * 2.4; }); }
  /** Where the light of the torch is, in the world. */
  flame(v: THREE.Vector3): THREE.Vector3 { const o = this.hands[0]; return o ? o.localToWorld(v.set(0, 0.45, 0)) : v.setFromMatrixPosition(this.box.matrixWorld); }
  /** Off with everything. `keep` leaves the helmet on. The person is put down by whoever took them. */
  off(): void { const { q } = this; sight(this.g).delete(this); q.doll.tune = null; q.doll.helmet(null); this.cap.geometry.dispose(); this.g.w.scene.add(q.doll.group); q.doll.group.rotation.set(0, 0, 0); q.stand(); q.doll.seated = false; q.doll.pose = 'idle'; q.doll.fresh(); this.seat.who = null; this.g.drop(this.box); detail(q.doll.group, true); }
}
