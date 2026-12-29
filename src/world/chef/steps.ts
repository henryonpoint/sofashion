import * as THREE from 'three';
import * as snd from '../../audio/chef';
import { sfx } from '../../audio/sfx';
import { dishOf, type Ticket } from '../../game/chef';
import { FORM, luck, MAINS } from '../../game/menu';
import { buildBit, buildCreation, eat, seedOf, toneOf } from '../../view/gourmet';
import { gourmet } from '../../view/gourmet/mat';
import { mix, TAU } from '../../view/gourmet/mold';
import type { Touch } from '../../view/stage';
import type { Play } from '../play';
import type { World } from '../world';
import { bag, bell, board, bowl, cloth, dome, dropper, fork, form, jug, meshOf, pan, Skin, spoon, Swarm, Tint, whisk } from './forms';
import type { ChefHud } from './hud';

export interface Table { g: Play; w: World; hud: ChefHud; ticket: Ticket; /** The middle of the velvet, on the island. */ at: THREE.Vector3; done(s: Step): void }
const { sin, cos, hypot, min, max, floor, PI, abs } = Math; const clamp = (x: number, a = 0, b = 1): number => max(a, min(b, x)); const ease = (k: number): number => k * k * (3 - 2 * k); const GOLD = ['#ffd673', '#fff3c4', '#ffffff'];
const P = new THREE.Vector3();

/** One thing done by hand. The hand that shows the way follows `hint`; following it from 0 to 1 does the whole step, and that is what "Do it" does as well. */
export abstract class Step {
  share = 0; over = false; auto = false; held = false; /** The finger on the velvet, in meters from its middle. */ x = 0; z = 0; /** How far the finger went since the last touch. */ protected way = 0; /** How long doing it by itself takes. */ secs = 3.4; readonly root = new THREE.Group(); protected t = 0; protected beat = 0; private laid: THREE.Object3D[] = [];
  constructor(protected s: Table) {}
  /** Lay everything out. Apart from the constructor, because the fields of a step are only there after it. */
  open(): this { this.root.position.copy(this.s.at); this.root.position.y += 0.0066; this.s.g.add(this.root); this.start(); return this; }
  abstract start(): void;
  /** Where the finger goes: x, height and z in meters. */
  abstract hint(u: number): [number, number, number];
  /** Height of the sheet the finger moves on. */
  high = 0.03; view = { tall: 0.42, wide: 0.26, pitch: 48, up: 0.02 };
  down(): void {} move(): void {} lift(): void {} each(_dt: number): void {}
  protected put<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, s = 1, to: THREE.Object3D = this.root): T { o.position.set(x, y, z); o.scale.setScalar(s); this.s.g.add(o, to); this.laid.push(o); return o; }
  protected world(x: number, y: number, z: number): THREE.Vector3 { return P.set(x, y, z).add(this.s.at); }
  protected puff(x: number, y: number, z: number, n: number, cols: string[], size = 0.008, up = 0.3): void { this.s.g.fx.burst(this.world(x, y, z), { n, up, out: 0.12, fall: 0.5, secs: 0.7, size, cols }); }
  touch(q: Touch | [number, number], first = false): void { const r = this.s.w.aim(Array.isArray(q) ? { x: q[0], y: q[1], moved: 0 } as unknown as Touch : q).ray; const t = (this.s.at.y + this.high - r.origin.y) / r.direction.y; const x = r.origin.x + r.direction.x * t - this.s.at.x; const z = r.origin.z + r.direction.z * t - this.s.at.z; this.way = first ? 0 : hypot(x - this.x, z - this.z); this.x = x; this.z = z; if (first) { this.held = true; this.down(); } else this.move(); }
  tick(dt: number): void { this.t += dt; this.beat -= dt; this.each(dt); }
  protected add(k: number): void { if (!this.over) this.share = min(1, this.share + k); }
  protected finish(): void { if (this.over) return; this.over = true; this.share = 1; this.s.done(this); }
  end(): void { for (const o of this.laid) this.s.g.drop(o); this.laid = []; this.s.g.drop(this.root); }
}
const main = (t: Ticket): string => (MAINS.some((q) => q.id === t.main) ? t.main : 'scallop');

/** Butter over everything, again and again, until it is golden. */
class Baste extends Step {
  private tool!: THREE.Group; private food: { o: THREE.Group; tint: Tint; x: number; z: number; k: number; hop: number }[] = []; private foam!: Swarm;
  start(): void {
    this.view = { tall: 0.46, wide: 0.28, pitch: 50, up: 0.03 }; this.high = 0.035; this.put(form((m) => { m.turned([[0, 7], [70, 7], [74, 4], [74, 0], [0, 0]], '#2b2f33', 'gloss', 40); m.turned([[60, 7.6], [66, 8.6], [70, 7.2]], '#ff9d47', 'gold', 40); })); this.put(pan(), 0, 0.009); this.put(form((m) => m.surf(6, 40, (u, v) => { const a = v * TAU; const r = u * 92 * (1 + 0.02 * sin(a * 5)); return [sin(a) * r, 6 + 0.6 * sin(a * 7) * u, cos(a) * r]; }, (u, v) => mix('#f6c14a', '#e39a2e', 0.4 + 0.4 * sin(v * 40 + u * 9)), 'gloss', true)), 0, 0.009);
    const k = main(this.s.ticket); const n = k === 'salmon' ? 2 : k === 'carrot' ? 4 : 3; const pale = k === 'salmon' ? '#f6b196' : k === 'prawn' ? '#cfd4d6' : k === 'carrot' ? '#e9a96c' : '#fbf1e2';
    for (let i = 0; i < n; i++) { const a = n === 2 ? i * PI + PI / 2 : i / n * TAU + 0.5; const r = n === 2 ? 0.030 : 0.043; const x = n === 4 ? (i - 1.5) * 0.030 : n === 2 ? 0 : sin(a) * r; const z = n === 4 ? 0 : n === 2 ? (i - 0.5) * 0.062 : cos(a) * r; const o = this.put(buildBit(k, luck(i, 5), 1, 0.3), x, 0.017, z, n === 2 ? 1.45 : n === 4 ? 1.5 : 1.7); o.rotation.y = n === 4 ? (i - 1.5) * 0.12 : i * 2.2; const tint = new Tint(o, pale); tint.set(0); this.food.push({ o, tint, x, z, k: 0, hop: 0 }); }
    this.foam = new Swarm(form((m) => m.ball(3, 2, 3, '#fff3cf', 'foam', 6)), 34); this.put(this.foam.mesh); this.tool = this.put(spoon(), 0.06, 0.05, 0.05, 1.25);
  }
  hint(u: number): [number, number, number] { const a = u * TAU * 4; const r = 0.050 + 0.014 * sin(a * 0.5); return [sin(a) * r, 0.05, cos(a) * r]; }
  down(): void { snd.baste(); } move(): void { if (hypot(this.x, this.z) > 0.14) return; this.add(this.way / 1.15); if (this.beat <= 0) { this.beat = 0.34; snd.baste(); this.puff(this.x, 0.05, this.z, 5, ['#fff6de', '#ffe2a0'], 0.010, 0.35); }
    for (const f of this.food) if (hypot(f.x - this.x, f.z - this.z) < 0.042) { f.k = min(1, f.k + this.way * 2.2); if (f.hop <= 0) { f.hop = 1; this.puff(f.x, 0.05, f.z, 3, ['#ffd884'], 0.007, 0.2); } } }
  each(dt: number): void {
    const s = this.tool; const c = clamp(1 - dt * 14); s.position.x = this.held ? this.x + (s.position.x - this.x) * c : s.position.x; s.position.z = this.held ? this.z + (s.position.z - this.z) * c : s.position.z; s.position.y = 0.040 + (this.held ? abs(sin(this.t * 7)) * 0.010 : 0.022 + sin(this.t * 2) * 0.004); s.rotation.x = this.held ? sin(this.t * 7) * 0.22 : 0;
    this.food.forEach((f, i) => { f.hop -= dt * 3; f.tint.set(max(f.k * 0.55, this.share)); f.o.position.y = 0.017 + max(0, sin(clamp(f.hop) * PI)) * 0.005; f.o.rotation.z = sin(this.t * 9 + i * 2) * 0.012; });
    for (let i = 0; i < 34; i++) { const life = (this.t * (0.6 + luck(i, 2) * 0.8) + luck(i, 3) * 9) % 1; const a = luck(i, floor(this.t * 0.7 + luck(i, 3) * 9)) * TAU; const r = 0.030 + luck(i, 8) * 0.060; this.foam.set(i, sin(a) * r, 0.0155, cos(a) * r, sin(life * PI) * (0.6 + luck(i, 9))); }
    if (this.held || luck(floor(this.t * 5), 1) > 0.82) if (this.beat <= 0) { this.beat = 0.5; snd.sizzle(this.held ? 1 : 0.4); } if (this.share >= 1 && !this.over) { snd.baste(); this.puff(0, 0.08, 0, 20, GOLD, 0.010, 0.6); this.finish(); }
  }
}
/** Threads of sugar from a fork, round and round. */
class Spun extends Step {
  private nest!: THREE.Group; private tool!: THREE.Group; private from = 0; private line!: THREE.Line; private pts!: THREE.BufferAttribute; private a = 0;
  start(): void { this.view = { tall: 0.40, wide: 0.25, pitch: 42, up: 0.045 }; this.high = 0.06; this.put(board(210, 190, '#22363a')); this.put(form((m) => m.turned([[0, 30], [22, 27], [40, 17], [50, 4], [52, 0]], '#e7b64d', 'gold', 40)), 0, 0.009); this.nest = this.put(buildBit('spun', 0.37, 1), 0, 0.012, 0, 2.9); const g = meshOf(this.nest).geometry; this.from = g.index!.count; g.setDrawRange(0, 0); this.tool = this.put(fork(), 0.05, 0.12, 0.02, 0.9);
    const geo = new THREE.BufferGeometry(); this.pts = new THREE.BufferAttribute(new Float32Array(4 * 14 * 3), 3); geo.setAttribute('position', this.pts); const idx: number[] = []; for (let l = 0; l < 4; l++) for (let i = 0; i < 13; i++) idx.push(l * 14 + i, l * 14 + i + 1); geo.setIndex(idx); this.line = this.put(new THREE.LineSegments(geo, this.s.g.keep(new THREE.LineBasicMaterial({ color: '#ffd36b' })))); this.line.frustumCulled = false; }
  hint(u: number): [number, number, number] { const a = u * TAU * 4.5; return [sin(a) * 0.055, 0.06, cos(a) * 0.045]; }
  move(): void { if (hypot(this.x, this.z) > 0.15) return; this.add(this.way / 1.25); this.a += this.way * 16; if (this.beat <= 0) { this.beat = 0.13; snd.thread(this.share); this.puff(this.x, 0.06, this.z, 1, ['#ffe39a'], 0.005, 0.1); } }
  each(dt: number): void {
    const s = this.tool; const c = clamp(1 - dt * 12); if (this.held) { s.position.x = this.x + (s.position.x - this.x) * c; s.position.z = this.z + (s.position.z - this.z) * c; } s.position.y = 0.085 + sin(this.t * 3) * 0.004; s.rotation.z = -clamp(s.position.x * 5, -0.4, 0.4);
    meshOf(this.nest).geometry.setDrawRange(0, floor(this.share * 30) / 30 * this.from); const on = this.held && !this.over; this.line.visible = on; if (on) { for (let l = 0; l < 4; l++) { const a = this.a + l * 0.9; const ex = sin(a) * 0.050; const ez = cos(a) * 0.050; const ox = (l - 1.5) * 0.005; for (let i = 0; i < 14; i++) { const k = i / 13; const q = k * k; this.pts.setXYZ(l * 14 + i, s.position.x + ox + (ex - s.position.x - ox) * q, s.position.y + (0.022 - s.position.y) * k - sin(k * PI) * 0.006, s.position.z + (ez - s.position.z) * q); } } this.pts.needsUpdate = true; }
    this.nest.rotation.y += dt * 0.25; if (this.share >= 1 && !this.over) { snd.gold(); this.puff(0, 0.10, 0, 26, GOLD, 0.010, 0.6); this.finish(); }
  }
}
/** Rosettes: hold, they grow; let go, they get their point. */
class Pipe extends Step {
  private rose: { o: THREE.Group; k: number; x: number; z: number; pop: number }[] = []; private tool!: THREE.Group; private on = -1; secs = 5;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 46, up: 0.05 }; this.high = 0.055; const warm = this.s.ticket.id === 'birthday'; this.put(form((m) => { m.turned([[0, 8], [118, 8], [122, 6], [122, 2], [118, 0], [0, 0]], '#e7b64d', 'gold', 56); m.turned([[0, 46], [82, 46], [87, 44], [89, 40], [89, 26]], '#fff1ea', 'cream', 56); m.turned([[89, 27], [90, 26], [90, 23], [89, 22]], '#e6b04b', 'gold', 56); m.turned([[89, 23], [89, 12], [90, 8]], '#fbd3d9', 'cream', 56); }));
    for (let i = 0; i < 7; i++) { const a = (i - 1) / 6 * TAU; const [x, z] = i ? [sin(a) * 0.055, cos(a) * 0.055] : [0, 0]; const o = this.put(form((m) => m.surf(24, 40, (u, v) => { const a2 = v * TAU; const y = 38 * Math.pow(1 - u, 1.0); const r = (24 * Math.pow(u, 0.72) * (1 - 0.32 * Math.pow(u, 9))) * (1 + 0.17 * sin(a2 * 7 + u * 7)); return [sin(a2) * r, y * 0.8, cos(a2) * r]; }, (u, v) => mix(i % 2 ? '#fff3df' : warm ? '#ffb3c4' : '#fffaf0', i % 2 ? '#f2cf9a' : '#f18aa4', 0.35 * clamp(0.5 - 0.5 * sin(v * TAU * 7 + u * 7)) + u * 0.12), 'cream', true)), x, 0.045, z, 0.001); o.visible = false; this.rose.push({ o, k: 0, x, z, pop: 0 }); } this.tool = this.put(bag(), 0.05, 0.11, 0.03, 0.9); this.tool.rotation.set(-0.25, 0, -0.3);
  }
  hint(u: number): [number, number, number] { const n = min(6.999, u * 7); const i = floor(n); const k = n - i; const a = this.rose[i]!; const b = this.rose[min(6, i + 1)]!; const g = ease(clamp((k - 0.78) / 0.22)); return [a.x + (b.x - a.x) * g, 0.055, a.z + (b.z - a.z) * g]; }
  down(): void { this.pick(); } move(): void { if (this.on < 0 || this.rose[this.on]!.k >= 1) this.pick(); } lift(): void { const r = this.rose[this.on]; if (r && r.k > 0.55) r.k = 1; this.on = -1; }
  private pick(): void { let best = -1; let near = 0.06; this.rose.forEach((r, i) => { const d = hypot(r.x - this.x, r.z - this.z); if (r.k < 1 && d < near) { near = d; best = i; } }); if (best !== this.on && best >= 0) snd.squeeze(this.share); this.on = best; }
  each(dt: number): void {
    const r = this.rose[this.on]; if (this.held && !r) this.pick(); if (this.held && r && r.k < 1) { r.o.visible = true; r.k = min(1, r.k + dt * 1.9); if (this.beat <= 0) { this.beat = 0.16; snd.squeeze(r.k); } if (r.k >= 1) { snd.dab(this.share); r.pop = 1; this.puff(r.x, 0.09, r.z, 6, ['#ffffff', '#ffd1dc'], 0.007, 0.25); } }
    for (const q of this.rose) { if (!q.o.visible) continue; q.pop = max(0, q.pop - dt * 3); const w = 1 + sin(q.pop * PI * 2) * 0.10; const k = ease(clamp(q.k)); q.o.scale.set(k * w, k / w, k * w); q.o.rotation.y = -k * 1.6; } this.share = this.over ? 1 : this.rose.reduce((n, q) => n + q.k, 0) / 7;
    const c = clamp(1 - dt * 14); const tx = r ? r.x : this.held ? this.x : this.tool.position.x; const tz = r ? r.z : this.held ? this.z : this.tool.position.z; this.tool.position.x = tx + (this.tool.position.x - tx) * c; this.tool.position.z = tz + (this.tool.position.z - tz) * c; const ty = this.held && r ? 0.052 + r.k * 0.032 : 0.105; this.tool.position.y = ty + (this.tool.position.y - ty) * c; this.tool.scale.set(0.9 - (this.held ? 0.05 : 0), 0.9, 0.9);
    if (this.rose.every((q) => q.k >= 1) && !this.over) { this.puff(0, 0.10, 0, 20, ['#ffffff', '#ffd1dc', '#ffe39a'], 0.009, 0.5); this.finish(); }
  }
}
/** A long pull over the chocolate, and it rolls up by itself. */
class Curl extends Step {
  private lane: { o: THREE.Group; k: number; x: number; pop: number }[] = []; private tool!: THREE.Group; private on = -1; private cut: THREE.Mesh[] = []; secs = 3.6;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 48, up: 0.02 }; this.put(board(236, 236, '#efe9e2')); this.put(form((m) => m.surf(5, 48, (u, v) => { const a = v * TAU; const q = (n: number): number => Math.sign(n) * Math.pow(abs(n), 0.16); const [k, y] = ([[0, 10], [0.96, 10], [0.99, 9], [1, 6], [1, 1], [0.99, 0]] as const)[Math.round(u * 5)]!; return [q(sin(a)) * 92 * k, y, q(cos(a)) * 92 * k]; }, '#4a2415', 'gloss', true)), 0, 0.009);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.056; const m = meshOf(this.put(form((f) => f.surf(8, 6, (u, v) => [(v - 0.5) * 46, 0, u * 160], (_u, v) => mix('#6b3a22', '#8a5233', 0.5 + 0.5 * sin(v * 34)), 'moist')), x, 0.0195, -0.08)); m.scale.z = 0.001; this.cut.push(m); const o = this.put(form((f) => f.surf(90, 6, (u, v) => { const a = u * TAU * 3.4; const r = 3.5 + u * 10.5; return [(v - 0.5) * 48 + (u - 0.5) * 5, sin(a) * r, cos(a) * r]; }, (u, v) => mix(mix('#54291a', '#9c6340', 0.5 + 0.5 * sin(v * 26 + u * 5)), '#c48a5c', v < 0.05 || v > 0.95 || u > 0.97 ? 0.7 : 0), 'gloss')), x, 0.024, -0.08, 0.001); this.lane.push({ o, k: 0, x, pop: 0 }); }
    this.tool = this.put(form((m) => { m.surf(1, 1, (u, v) => [(v - 0.5) * 56, u * 34, -u * 20], '#e3e8ec', 'steel'); m.tube([[-26, 34, -20], [0, 35, -20.5], [26, 34, -20]], 5.5, '#5d3a28', 'grain', 9); }), 0, 0.06, -0.05);
  }
  hint(u: number): [number, number, number] { const n = min(2.999, u * 3); const i = floor(n); const k = n - i; const back = clamp((k - 0.8) / 0.2); const z = back ? 0.085 - 0.17 * ease(back) : -0.085 + 0.17 * k / 0.8; return [this.lane[i]!.x + (back && i < 2 ? 0.056 * ease(back) : 0), 0.03, z]; }
  private pick(): void { let near = 9; this.on = -1; this.lane.forEach((l, i) => { const d = abs(l.x - this.x); if (l.k < 1 && d < near) { near = d; this.on = i; } }); }
  down(): void { this.pick(); } lift(): void { this.on = -1; }
  move(): void { let l = this.lane[this.on]; if (!l || l.k >= 1) { if (this.z > 0) return; this.pick(); l = this.lane[this.on]; } if (!l) return; const k = clamp((this.z + 0.075) / 0.15); if (k > l.k && k < l.k + 0.45) { if (this.beat <= 0) { this.beat = 0.10; snd.scrape(k); } l.k = k; if (k >= 0.985) { l.k = 1; l.pop = 1; snd.dab(0.4); this.puff(l.x, 0.05, 0.08, 8, ['#8b5637', '#ffd673'], 0.007, 0.35); } } }
  each(dt: number): void {
    this.lane.forEach((l, i) => { l.pop = max(0, l.pop - dt * 2.4); const s = l.k ? 0.32 + 0.68 * l.k : 0.001; l.o.scale.set(l.k ? 1 : 0.001, s, s); l.o.position.set(l.x, 0.020 + 0.0145 * s + sin(l.pop * PI) * 0.03, -0.08 + l.k * 0.16); l.o.rotation.set(l.k * 13, (i - 1) * -0.55 * l.k * l.k + (i === 1 ? 0.5 : 0) * l.k * l.k * (l.k === 1 ? 1 : 0), 0, 'YXZ'); this.cut[i]!.scale.z = max(0.001, l.k); }); this.share = this.over ? 1 : this.lane.reduce((n, l) => n + l.k, 0) / 3;
    const l = this.lane[this.on]; const live = this.held && l && l.k < 1; const tx = l ? l.x : this.held ? this.x : 0; const tz = live ? -0.08 + l.k * 0.16 - 0.012 : this.held ? this.z : -0.05; const ty = live ? 0.020 : 0.05 + sin(this.t * 2) * 0.003; const c = clamp(1 - dt * 18); const q = this.tool.position; q.set(tx + (q.x - tx) * c, ty + (q.y - ty) * c, tz + (q.z - tz) * c); if (this.lane.every((n) => n.k >= 1)) this.finish();
  }
}
/** A shining coat runs down all sides. */
class Glaze extends Step {
  private coat!: Skin; private c = new Float32Array(48); private tool!: THREE.Group; private flow!: THREE.Mesh; private col = '#3d2a8c'; private specks!: Swarm;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 36, up: 0.05 }; this.high = 0.075; const t = this.s.ticket; const tone = toneOf(dishOf(t)); this.col = t.main === 'mirror' ? ['#3d2a8c', '#b01c5c', '#12678a'][floor(tone * 31) % 3]! : t.main === 'moonball' ? '#3a1a10' : '#f07f9f';
    this.put(form((m) => { m.turned([[0, 5], [104, 5], [112, 9], [116, 9], [115, 4], [108, 0], [0, 0]], '#e9edf0', 'steel', 56); for (let i = -5; i <= 5; i++) { const w = Math.sqrt(max(0, 74 * 74 - (i * 13) ** 2)); m.tube([[i * 13, 20, -w], [i * 13, 20, w]], 1.2, '#e7b64d', 'gold', 5); } m.tube(Array.from({ length: 41 }, (_, i) => [sin(i / 40 * TAU) * 74, 20, cos(i / 40 * TAU) * 74]), 1.8, '#e7b64d', 'gold', 6); })); const R = 58; const f = (u: number, v: number, off = 0): [number, number, number] => { const a = min(1, u / 0.78) * PI / 2; const a2 = v * TAU; const r = (sin(a) * R + off * sin(a)) + (u > 0.78 ? off : 0); return [sin(a2) * r, 24 + (u > 0.78 ? (1 - (u - 0.78) / 0.22) * 14 : 14 + cos(a) * (R * 0.84 + off)), cos(a2) * r]; };
    this.put(form((m) => m.surf(20, 48, (u, v) => f(u, v), '#fff3e2', 'cream', true))); this.coat = new Skin(26, 48, (u, v) => f(u, v, 2), this.col, 'mirror'); this.put(this.coat.mesh); this.shape = f; this.tool = this.put(jug(this.col), 0.05, 0.16, 0.0, 0.95); this.flow = meshOf(this.put(form((m) => m.turned([[3.4, 0], [2.6, -300], [3, -700], [4.4, -1000]], this.col, 'gloss', 10)), 0, 0, 0)); this.flow.visible = false; this.specks = new Swarm(form((m) => m.ball(1, 1, 1, '#f7d27a', 'gold', 5)), 60); this.put(this.specks.mesh); this.wear();
  }
  private shape!: (u: number, v: number, off?: number) => [number, number, number];
  hint(u: number): [number, number, number] { const a = u * TAU * 2.6; const r = 0.018 + 0.022 * u; return [sin(a) * r, 0.075, cos(a) * r]; }
  private wear(): void { this.coat.move((i, j) => { const u = i / 26; const lip = this.c[j]! * 1.12; const k = clamp((lip - u) * 9 + 0.1); return this.shape(u, j / 48, -4 + k * 6.4 + (k > 0.05 && k < 0.95 ? 1.4 : 0)); }); }
  each(dt: number): void {
    const on = this.held && !this.over && hypot(this.x, this.z) < 0.11; const c = clamp(1 - dt * 12); const q = this.tool.position; if (this.held) { q.x = this.x + (q.x - this.x) * c; q.z = this.z - 0.030 + (q.z - this.z + 0.030) * c; } const tip = on ? 0.9 : 0.1; this.tool.rotation.x += (tip - this.tool.rotation.x) * (1 - c); this.flow.visible = on && this.tool.rotation.x > 0.55; const fx = q.x; const fz = q.z + 0.040; this.flow.position.set(fx, q.y - 0.002, fz); const top = 0.036 + 0.052 * Math.sqrt(max(0, 1 - (hypot(fx, fz) / 0.06) ** 2)); this.flow.scale.y = max(0.01, q.y - top);
    if (this.flow.visible) { const a = Math.atan2(fx, fz); const r = clamp(hypot(fx, fz) / 0.05); for (let j = 0; j < 48; j++) { const d = abs(((j / 48 * TAU - a + PI * 3) % TAU) - PI); const n = (1 - r) * 0.5 + (0.5 + r) * Math.exp(-d * d * 1.6); this.c[j] = min(1, this.c[j]! + dt * n * 0.72); } if (this.beat <= 0) { this.beat = 0.2; snd.pour(); } } else for (let j = 0; j < 48; j++) if (this.c[j]! > 0.05) this.c[j] = min(1, this.c[j]! + dt * 0.02);
    if (!this.over) { const wob = this.c.map((v, j) => (v * 2 + this.c[(j + 1) % 48]! + this.c[(j + 47) % 48]!) / 4); if (this.flow.visible) this.c.set(wob); this.wear(); this.share = this.c.reduce((n, v) => n + min(1, v / 0.93), 0) / 48; if (this.share > 0.985) { for (let i = 0; i < 60; i++) { const v = luck(i, 4) * 0.3 + i * 0.004; const p = this.shape(0.12 + luck(i, 6) * 0.6, v, 2.2); this.specks.set(i, p[0] / 1000, p[1] / 1000, p[2] / 1000, 0.5 + luck(i, 7) * 1.3); } snd.gold(); this.puff(0, 0.12, 0, 24, GOLD, 0.010, 0.5); this.finish(); } }
  }
}
/** Drop by drop, and every drop becomes a pearl. */
class Pearl extends Step {
  private all!: Swarm; private n = 0; private list: { x: number; z: number; y: number; t: number; s: number }[] = []; private tool!: THREE.Group; private far = 1; private dip = 0; secs = 4.2; private ripple!: THREE.Mesh[];
  start(): void {
    this.view = { tall: 0.40, wide: 0.25, pitch: 52, up: 0.03 }; this.high = 0.03; const tone = toneOf(dishOf(this.s.ticket)); const pal = [['#ff7a1f', '#ff9a3a'], ['#2a2533', '#4a4258'], ['#f5b92e', '#ffd569'], ['#d3164a', '#f24a72']][floor(tone * 53) % 4]!; this.put(board(230, 210, '#22363a')); this.put(bowl(96, '#fdfaf3', 'china', 0.42), 0, 0.009); this.put(form((_m, c) => c.turned([[0, 30], [60, 30], [86, 30.4], [89, 31]], '#d6f0f4', 'glass', 48)), 0, 0.009);
    this.all = new Swarm(form((m) => m.ball(5.4, 5.4, 5.4, (u) => mix(pal[1]!, pal[0]!, u), 'jelly', 14)), 44, (i) => { const k = 0.88 + luck(i, 3) * 0.2; return [min(1, k), min(1, k), min(1, k)]; }); this.put(this.all.mesh); this.ripple = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.0085, 0.0100, 26), this.s.g.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))); m.rotation.x = -PI / 2; m.renderOrder = 4; return this.put(m, 0, 0.0405, 0); }); this.tool = this.put(dropper(pal[0]!), 0.04, 0.10, 0.02, 1.1); this.tool.rotation.z = -0.35;
  }
  hint(u: number): [number, number, number] { const a = u * TAU * 3; const r = 0.066 * (1 - u * 0.7); return [sin(a) * r, 0.03, cos(a) * r]; }
  down(): void { this.drip(); } move(): void { this.far += this.way; if (this.far > 0.021) this.drip(); }
  private drip(): void { if (this.n >= 44) return; this.far = 0; let { x, z } = this; const r = hypot(x, z); if (r > 0.13) return; if (r > 0.072) { x *= 0.072 / r; z *= 0.072 / r; } for (let k = 0; k < 6; k++) for (const q of this.list) { const d = hypot(q.x - x, q.z - z); if (d < 0.0105) { const a = d > 0.0005 ? Math.atan2(x - q.x, z - q.z) : this.n * 2.4; x += sin(a) * (0.011 - d); z += cos(a) * (0.011 - d); } } this.list.push({ x, z, y: 0.09, t: 0, s: 0.85 + luck(this.n, 5) * 0.3 }); this.n++; this.dip = 1; const m = this.ripple[this.n % 3]!; m.position.x = x; m.position.z = z; m.userData.t = -0.22; snd.drip(luck(this.n, 2)); }
  each(dt: number): void {
    if (this.held && !this.over) { this.far += dt * 0.11; if (this.far > 0.021) this.drip(); } this.list.forEach((q, i) => { if (q.t > 1.4) return; q.t += dt; const fall = clamp(q.t / 0.22); const sink = ease(clamp((q.t - 0.22) / 1)); const y = 0.085 + (0.041 - 0.085) * fall * fall - sink * (0.013 - hypot(q.x, q.z) * hypot(q.x, q.z) * 1.2); this.all.set(i, q.x, y, q.z, q.s * (0.55 + 0.45 * clamp((q.t - 0.15) * 4)), 0, i, 0, fall < 1 ? 1.35 : 1); });
    for (const m of this.ripple) { const t = (m.userData.t as number | undefined) ?? 9; m.userData.t = t + dt; const k = clamp(t / 0.7); m.scale.setScalar(0.6 + k * 2.4); (m.material as THREE.MeshBasicMaterial).opacity = t < 0 ? 0 : (1 - k) * 0.7; }
    const c = clamp(1 - dt * 16); this.dip = max(0, this.dip - dt * 5); const q = this.tool.position; if (this.held) { q.x = this.x + (q.x - this.x) * c; q.z = this.z + (q.z - this.z) * c; } q.y = 0.088 - sin(this.dip * PI) * 0.007; this.share = this.over ? 1 : min(1, this.n / 26); if (!this.over && this.n >= 26 && this.list.at(-1)!.t > 0.8) { snd.gold(); this.puff(0, 0.05, 0, 18, GOLD, 0.009, 0.5); this.finish(); }
  }
}
/** Back and forth over the blade; slices rain down. */
class Truffle extends Step {
  private ball!: THREE.Group; private all!: Swarm; private fall: { t: number; x: number; z: number; y: number; a: number }[] = []; private far = 0; private dir = 0; secs = 3.8;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 40, up: 0.05 }; this.high = 0.10; this.put(form((m) => { m.turned([[0, 7], [70, 7], [98, 14], [103, 18], [105, 17], [100, 9], [72, 1], [0, 0]], '#24383d', 'china', 56); m.turned([[103.4, 18.4], [105.4, 17.6]], '#e7b64d', 'gold', 56); })); this.all = new Swarm(buildBit('truffle', 0.4, 0.7), 22); this.put(this.all.mesh);
    this.put(form((m) => { m.surf(2, 6, (u, v) => [(v - 0.5) * 128, 96 + u * 0.1, (u - 0.5) * 62 - 6], '#e2e7ea', 'steel'); m.surf(2, 6, (u, v) => [(v - 0.5) * 128, 94, (u - 0.5) * 62 - 6], '#b9c1c6', 'steel', false, true); m.surf(1, 6, (u, v) => [(u - 0.5) * 8, 97, (v - 0.5) * 48 - 6], '#2c3236', 'gloss'); m.tube([[-64, 95, 25], [-64, 95, -37], [-66, 96, -60], [-88, 104, -96], [-120, 116, -140]], 3.6, '#d8ab52', 'gold', 8); m.tube([[64, 95, 25], [0, 95.500, 25.500], [-64, 95, 25]], 2.4, '#d8ab52', 'gold', 7); m.tube([[64, 95, 25], [64, 95, -37], [0, 95.5, -37.5], [-64, 95, -37]], 2.4, '#d8ab52', 'gold', 7); }));
    this.ball = this.put(form((m) => m.ball(25, 21, 23, (u, v) => mix('#2b211c', '#574436', 0.5 + 0.5 * sin(u * 34) * sin(v * TAU * 11)), 'crust', 34, ([x, y, z]) => { const k = 1 + 0.045 * sin(x * 0.7) * sin(z * 0.8 + 1) + 0.03 * sin(y * 1.3 + x * 0.4); return [x * k, y * k, z * k]; })), 0, 0.116, -0.006);
  }
  hint(u: number): [number, number, number] { return [0.046 * sin(u * TAU * 5), 0.10, 0.002 + 0.006 * sin(u * 9)]; }
  move(): void { const x = clamp(this.x, -0.046, 0.046); const d = x - this.ball.position.x; this.ball.position.x = x; this.ball.rotation.z -= d * 9; this.add(abs(d) / 0.78); this.far += abs(d); if (abs(d) > 0.0004 && Math.sign(d) !== this.dir) { this.dir = Math.sign(d); snd.shave(); } if (this.far > 0.036 && this.fall.length < 22) { this.far = 0; const i = this.fall.length; const a = i * 2.4; const r = 0.010 + 0.052 * Math.sqrt(luck(i, 6)); this.fall.push({ t: 0, x: sin(a) * r, z: cos(a) * r * 0.9 + 0.012, y: 0.009 + i * 0.0008, a }); if (this.beat <= 0) { this.beat = 0.12; snd.shave(); } } }
  each(dt: number): void {
    this.fall.forEach((f, i) => { if (f.t > 1) return; f.t = min(1.01, f.t + dt * 1.7); const k = min(1, f.t); const e = k * k * 0.6 + k * 0.4; const w = sin(k * PI * 2.5) * (1 - k); this.all.set(i, f.x * e + w * 0.018, 0.092 + (f.y - 0.092) * e, -0.006 + (f.z + 0.006) * e, 1.7, w * 1.2 + (1 - k) * 0.5 + (luck(i, 8) - 0.5) * 0.25 * k, f.a, w + (luck(i, 9) - 0.5) * 0.25 * k); }); const s = 1 - this.share * 0.22; this.ball.scale.set(s, s, s); this.ball.position.y = 0.0965 + 0.0195 * s; if (this.share >= 1 && !this.over) { snd.gold(); this.puff(0, 0.05, 0.02, 16, ['#d8b98a', '#fff3c4'], 0.008, 0.4); this.finish(); }
  }
}
/** Six corners to the middle, and it is a little purse. */
class Parcel extends Step {
  private skin!: Skin; private f = new Float32Array(6); private to = new Float32Array(6); private on = -1; private tie!: THREE.Group; secs = 5; private tied = 0;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 50, up: 0.02 }; this.high = 0.015; this.put(form((m) => { m.turned([[0, 10], [112, 10], [116, 8], [116, 2], [112, 0], [0, 0]], '#e3bd8c', 'grain', 60); for (let i = 0; i < 70; i++) { const a = i * 2.4; const r = 30 + 80 * luck(i, 3); m.at(sin(a) * r, 10.3, cos(a) * r, 0, () => m.ball(1.2 + luck(i, 5) * 1.6, 0.35, 1.2 + luck(i, 6) * 1.6, '#fffaf0', 'crumb', 5)); } }));
    this.put(form((m) => { m.ball(23, 13, 23, (u, v) => mix('#7fb048', '#f7f0d8', 0.5 + 0.5 * sin(u * 23 + v * 40)), 'cream', 26, ([x, y, z]) => { const k = 1 + 0.07 * sin(x * 0.6) * sin(z * 0.7); return [x * k, y * k, z * k]; }); for (let i = 0; i < 16; i++) { const a = i * 2.4; const r = 17 * Math.sqrt(luck(i, 2)); m.at(sin(a) * r, 11.5 - r * r * 0.018, cos(a) * r, 0, () => m.ball(2.1, 2.1, 2.1, ['#3f8f2f', '#ff9d2f', '#e8436a'][i % 3]!, 'gloss', 8)); } }), 0, 0.014, 0, 1.28);
    this.skin = new Skin(18, 72, (u, v) => { const a = v * TAU; return [sin(a) * u * 82, 11, cos(a) * u * 82]; }, (u, v) => mix(mix('#fff0cf', '#f3d79b', 0.4 + 0.3 * sin(v * TAU * 9 + u * 5)), '#a9c86a', u > 0.93 ? 0.8 : 0), 'moist'); this.put(this.skin.mesh, 0, 0, 0, 1.28); this.tie = this.put(form((m) => { m.tube(Array.from({ length: 33 }, (_, i) => [sin(i / 32 * TAU) * 13, sin(i * 0.8) * 0.8, cos(i / 32 * TAU) * 13]), 1.6, '#4f9a38', 'leaf', 6); for (const d of [-1, 1]) { m.tube([[0, 0, 13], [d * 9, 7, 18], [d * 17, 0, 19], [d * 8, -4, 17], [0, 0, 13.5]], 1.3, '#4f9a38', 'leaf', 6); m.tube([[0, 0, 13.5], [d * 6, -8, 19], [d * 13, -16, 21]], 1.2, '#4f9a38', 'leaf', 6); } }), 0, 0.12, 0, 0.001); this.shape();
  }
  private shape(): void { const { f } = this; const all = f.reduce((a, b) => a + b, 0) / 6; const T = 11; this.skin.move((i, j) => { const a = j / 72 * TAU; const r = i / 18 * 82; const s = a / TAU * 6; const i0 = floor(s) % 6; const k = f[i0]! + (f[(i0 + 1) % 6]! - f[i0]!) * ease(s - floor(s)); const r0 = 29; if (r <= r0) return [sin(a) * r, T + k * all * 3 * (r / r0) ** 2, cos(a) * r]; const l = r - r0; const g = 1 + 0.10 * all; const ang = k * 1.92; const n = l / 53; const bend = ang * (0.55 + 0.45 * n); let rr = r0 * g + cos(bend) * l; const pinch = all * k; const y = T + 3 * k * all + sin(min(bend, 1.75)) * l * (1 - 0.18 * pinch); const neck = 11 + 34 * abs(n - 0.66) ** 1.3 * (n > 0.66 ? 1.6 : 1.0); rr = rr * (1 - pinch) + (n < 0.66 ? r0 * g + (11 - r0 * g) * ease(n / 0.66) : neck) * pinch; rr = max(4, rr) * (1 + 0.16 * pinch * n * sin(a * 11) + 0.03 * k * sin(a * 11)); return [sin(a) * rr, y, cos(a) * rr]; }); }
  hint(u: number): [number, number, number] { const n = min(5.999, u * 6); const i = floor(n); const k = n - i; const a = i / 6 * TAU; const b = (i + 1) / 6 * TAU; const back = clamp((k - 0.75) / 0.25); const r = back ? 0.018 + 0.062 * ease(back) : 0.080 - 0.066 * ease(k / 0.75); const q = back && i < 5 ? a + (b - a) * ease(back) : a; return [sin(q) * r * 1.28, 0.02, cos(q) * r * 1.28]; }
  private pick(): void { if (hypot(this.x, this.z) < 0.036) { this.on = -1; return; } const a = (Math.atan2(this.x, this.z) + TAU) % TAU; let i = Math.round(a / TAU * 6) % 6; if (this.to[i]! >= 1) { const o = [1, 5, 2, 4, 3].map((d) => (i + d) % 6).find((q) => this.to[q]! < 1); if (o === undefined || min(abs(o - i), 6 - abs(o - i)) > 1) { this.on = -1; return; } i = o; } this.on = i; }
  down(): void { this.pick(); if (this.on >= 0) snd.fold(); } lift(): void { this.on = -1; }
  move(): void { if (this.on < 0) { this.pick(); return; } const a = this.on / 6 * TAU; const r = (this.x * sin(a) + this.z * cos(a)) / 1.28; const k = clamp((0.078 - r) / 0.054); if (k > this.to[this.on]!) this.to[this.on] = k > 0.94 ? 1 : k; if (this.to[this.on] === 1) { snd.fold(); snd.dab(this.share); this.on = -1; } }
  each(dt: number): void { let moved = false; for (let i = 0; i < 6; i++) { const d = this.to[i]! - this.f[i]!; if (abs(d) > 0.001) { this.f[i] = this.f[i]! + d * min(1, dt * 14); moved = true; } } if (moved) this.shape(); this.share = this.over ? 1 : this.to.reduce((a, b) => a + b, 0) / 6; if (this.share >= 0.999 && !this.over) { this.tied += dt * 1.8; const k = clamp(this.tied); this.tie.scale.setScalar(1.28 * ease(min(1, k * 1.6)) * (2 - k)); this.tie.position.y = 1.28 * (0.09 - ease(k) * 0.046); if (this.tied > 1) { sfx.pop(); this.puff(0, 0.06, 0, 18, ['#ffe39a', '#a9d86a', '#ffffff'], 0.009, 0.5); this.finish(); } } }
}
/** One long breath, and sugar turns into a glass ball. */
class Blow extends Step {
  private ball!: THREE.Group; private swirl!: THREE.Group; private fruit!: THREE.Group; private k = 0; private wob = 0; secs = 3.6;
  start(): void {
    this.view = { tall: 0.40, wide: 0.25, pitch: 35, up: 0.06 }; this.high = 0.06; this.put(form((m) => { m.turned([[0, 14], [26, 14], [34, 17], [36, 14], [30, 8], [60, 3], [64, 0], [0, 0]], '#e7b64d', 'gold', 44); })); this.fruit = this.put(buildBit('raspberry', 0.3), 0, 0.016, 0.004, 1.7); this.put(buildBit('blueberry', 0.6), 0.016, 0.015, 0.006, 1.6, this.root); this.put(buildBit('viola', 0.2), -0.017, 0.016, 0.004, 1.5);
    this.ball = this.put(form((_m, c) => c.ball(56, 56, 56, (u, v) => mix('#ffd0dc', '#ffb7e0', 0.5 + 0.5 * sin(u * 6 + v * TAU)), 'glass', 44)), 0, 0.04, 0, 0.2); this.swirl = this.put(form((m) => { for (let l = 0; l < 3; l++) m.tube(Array.from({ length: 46 }, (_, i) => { const t = i / 45; const a = t * PI * 0.92 + 0.13; const b = t * TAU * 1.1 + l * TAU / 3; return [sin(a) * sin(b) * 56.4, cos(a) * 56.4, sin(a) * cos(b) * 56.4]; }), (t) => 0.35 + sin(t * PI) * 1.1, ['#ffffff', '#ff7fa8', '#f4c65c'][l]!, 'gloss', 5); }), 0, 0.04, 0, 0.2);
    this.put(form((m) => { m.tube([[46, 34, 10], [90, 46, 40], [150, 62, 86]], (t) => 3.2 + t, '#d8ab52', 'gold', 10); }), 0, 0.02, 0);
  }
  hint(u: number): [number, number, number] { return [0.012 * sin(u * 14), 0.07, 0.03 + 0.006 * sin(u * 20)]; }
  down(): void { snd.breath(this.k); } lift(): void { this.wob = 1; }
  each(dt: number): void {
    if (this.held && !this.over) { this.k = min(1, this.k + dt / 3.1); if (this.beat <= 0) { this.beat = 0.19; snd.breath(this.k); if (luck(floor(this.t * 9), 2) > 0.5) this.puff(0.03, 0.08, 0.02, 1, ['#ffffff', '#ffd1e2'], 0.006, 0.1); } } this.wob = max(0, this.wob - dt * 1.1); const breath = this.held ? sin(this.t * 7) * 0.012 : 0; const s = 0.42 + 0.58 * (1 - (1 - this.k) ** 1.6) + breath; const w = sin(this.wob * 19) * this.wob * 0.07; for (const o of [this.ball, this.swirl]) { o.scale.set(s * (1 + w), s * (1 - w), s * (1 + w)); o.position.y = 0.014 + 0.055 * s * (1 - w); } this.swirl.rotation.y = this.ball.rotation.y += dt * (0.4 + this.k); this.share = this.over ? 1 : this.k; this.fruit.rotation.y += dt * 0.3; if (this.k >= 1 && !this.over) { snd.gold(); this.wob = 1; this.puff(0, 0.11, 0, 26, ['#ffffff', '#ffc2d8', '#ffe39a'], 0.010, 0.5); this.finish(); }
  }
}
/** Round and round, and the bowl fills with clouds. */
class Foam extends Step {
  private skin!: Skin; private tool!: THREE.Group; private bub!: Swarm; private a = 0; private shown = -1;
  start(): void {
    this.view = { tall: 0.42, wide: 0.26, pitch: 48, up: 0.04 }; this.high = 0.055; this.put(board(230, 210, '#22363a')); this.put(bowl(94, '#d98254', 'gold', 0.62), 0, 0.009); this.skin = new Skin(16, 48, (u, v) => { const a = v * TAU; return [sin(a) * u * 85, 38, cos(a) * u * 85]; }, (u, v) => mix('#fffef6', '#f3ecc4', 0.25 + 0.2 * sin(u * 17 + v * TAU * 3)), 'cream'); this.put(this.skin.mesh, 0, 0.009); this.bub = new Swarm(form((m) => m.ball(4, 3.6, 4, '#fffdf4', 'pearl', 9)), 70); this.put(this.bub.mesh, 0, 0.009); this.tool = this.put(whisk(), 0.03, 0.05, 0.02, 0.95); this.tool.rotation.set(-0.35, 0, -0.35); this.shape();
  }
  private h(r: number, a: number): number { const k = this.share; const w = this.a * 0.12; return 36 + k * (46 * Math.sqrt(max(0, 1 - r * r * 0.9)) + 7 * sin(a * 3 + r * 6 - w) * r + 4 * sin(a * 5 - r * 9 + w)) * (0.4 + 0.6 * k) + (1 - k) * 1.5 * sin(r * 20 - this.a); }
  private shape(): void { this.skin.move((i, j) => { const r = i / 16; const a = j / 48 * TAU; const R = 85 + this.share * 3; return [sin(a) * r * R, i === 0 ? this.h(0, 0) : i === 16 ? 40 + this.share * 7 : this.h(r, a), cos(a) * r * R]; }); }
  hint(u: number): [number, number, number] { const a = u * TAU * 6; return [sin(a) * 0.040, 0.055, cos(a) * 0.034]; }
  move(): void { if (hypot(this.x, this.z) > 0.14) return; this.add(this.way / 1.35); this.a += this.way * 60; if (this.beat <= 0) { this.beat = 0.17; snd.foam(); } }
  each(dt: number): void {
    const q = this.tool.position; const c = clamp(1 - dt * 14); let { x, z } = this; const r = hypot(x, z); if (r > 0.055) { x *= 0.055 / r; z *= 0.055 / r; } if (this.held && !this.over) { q.x = x + (q.x - x) * c; q.z = z + (q.z - z) * c; q.y += (0.024 + this.share * 0.012 - q.y) * (1 - c); } else q.y += (0.085 + sin(this.t * 2) * 0.004 - q.y) * (1 - c); this.tool.rotation.y += this.way && this.held ? dt * 9 : 0; if (abs(this.a - this.shown) > 0.4 || this.over) { this.shown = this.a; if (!this.over) this.shape(); }
    for (let i = 0; i < 70; i++) { const life = (this.t * (0.35 + luck(i, 2) * 0.5) + luck(i, 3) * 7) % 1; const n = floor(this.t * (0.35 + luck(i, 2) * 0.5) + luck(i, 3) * 7); const a = luck(i, n + 1) * TAU; const rr = Math.sqrt(luck(i, n + 31)) * 0.88; this.bub.set(i, sin(a) * rr * 0.085, this.h(rr, a) / 1000, cos(a) * rr * 0.085, life < 0.9 ? sin(min(1, life / 0.4) * PI / 2) * (0.35 + luck(i, 9)) * (0.4 + this.share * 0.8) : 0); }
    if (this.share >= 1 && !this.over) { this.shape(); sfx.bubbles(); this.puff(0, 0.09, 0, 22, ['#ffffff', '#fdf6d8'], 0.012, 0.5); this.finish(); }
  }
}
/** Everything finds its place: sauce first, then piece after piece under her finger. */
export class Plate extends Step {
  body!: THREE.Group; private from = 0; private n = 0; private all = 0; private far = 0; private fly: { o: THREE.Group; t: number; x: number; z: number; fx: number; fz: number; y: number; i: number } | null = null; private d!: ReturnType<typeof dishOf>; private drawn = 0; secs = 6.5; private soft = 0;
  start(): void { this.view = { tall: 0.40, wide: 0.26, pitch: 50, up: 0.015 }; this.high = 0.02; const d = this.d = dishOf(this.s.ticket); this.put(buildCreation({ plate: d.plate, bits: [], lines: [] })); this.body = this.put(buildCreation(d, { bare: true })); this.from = (this.body.userData.eat as { from: number }).from; this.all = d.bits.length; eat(this.body, 1); this.sauce(0); }
  private sauce(k: number): void { const m = this.body.children.find((o) => (o as THREE.Mesh).material === gourmet) as THREE.Mesh | undefined; m?.geometry.setDrawRange(0, floor(this.from * k / 3) * 3); }
  hint(u: number): [number, number, number] { const L = this.d.lines; const part = 0.3; if (u < part && L.length) { const n = u / part * L.length; const p = L[min(L.length - 1, floor(n))]!.p; const c = p.length / 2; const i = min(c - 1, floor((n % 1) * c)); return [p[i * 2]! / 1000, 0.02, p[i * 2 + 1]! / 1000]; } const b = this.d.bits[min(this.all - 1, this.n)]!; return [b.x / 1000 + 0.012 * sin(this.t * 6), 0.03, b.z / 1000 + 0.012 * cos(this.t * 6)]; }
  down(): void { this.far = 9; this.go(0.004); } move(): void { if (hypot(this.x, this.z) < 0.17) this.go(this.way); }
  private go(w: number): void { if (this.over) return; if (this.drawn < 1) { this.drawn = min(1, this.drawn + w / 0.34); this.sauce(this.drawn); if (this.beat <= 0) { this.beat = 0.14; if (this.d.lines.some((l) => l.how === 'dots') && this.drawn > 0.6) snd.dab(this.drawn); else snd.pour(); } return; } this.far += w; if (!this.fly && this.far > 0.020) this.next(); }
  private next(): void { const b = this.d.bits[this.n]; if (!b) return; this.far = 0; const o = this.put(buildBit(b.k, seedOf(b), 1, toneOf(this.d))); o.rotation.y = b.t * PI / 180; const big = (FORM[b.k]?.[0] ?? 8) > 15; this.fly = { o, t: 0, x: b.x / 1000, z: b.z / 1000, fx: this.x, fz: this.z, y: 0.012, i: this.n }; if (big) sfx.pop(); }
  each(dt: number): void {
    if (this.held && this.drawn >= 1) this.far += dt * 0.055; if (this.held && this.drawn < 1) this.go(dt * 0.03); if (this.held && !this.fly && this.drawn >= 1 && this.far > 0.020) this.next(); const f = this.fly;
    if (f) { f.t += dt * (this.auto ? 6.5 : 5); const k = clamp(f.t); f.o.position.set(f.fx + (f.x - f.fx) * ease(k), f.y + (1 - k * k) * 0.055, f.fz + (f.z - f.fz) * ease(k)); f.o.scale.setScalar(1 + (1 - k) * 0.35); if (k >= 1) { this.s.g.drop(f.o); this.fly = null; this.n++; eat(this.body, 1 - this.n / this.all); snd.dab(this.n / this.all); this.soft = 1; if (this.n % 3 === 0) this.puff(f.x, 0.04, f.z, 4, GOLD, 0.006, 0.2); if (this.n >= this.all) { eat(this.body, 0); snd.gold(); this.puff(0, 0.06, 0, 26, GOLD, 0.009, 0.5); this.finish(); } } }
    this.soft = max(0, this.soft - dt * 6); this.body.position.y = -0.0004 * sin(this.soft * PI); this.share = this.over ? 1 : this.drawn * 0.3 + this.n / this.all * 0.7;
  }
}
/** The rim must shine. */
class Wipe extends Step {
  private spots: { o: THREE.Group; k: number; x: number; z: number }[] = []; private tool!: THREE.Group; secs = 3;
  start(): void { this.view = { tall: 0.38, wide: 0.26, pitch: 50, up: 0.015 }; this.high = 0.02; const d = dishOf(this.s.ticket); this.put(buildCreation(d)); const col = this.s.ticket.sauce === 'white' ? '#f1e2c4' : ['#b01644', '#3f8a35', '#f5a81c'][this.s.ticket.id.length % 3]!; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4 + (luck(i, 2) - 0.5) * 0.5; const x = sin(a) * 0.108; const z = cos(a) * 0.108; this.spots.push({ o: this.put(form((m) => m.ball(5.5, 1.7, 7.5, col, 'gloss', 12, ([p, y, q]) => [p * (1 + 0.2 * sin(q * 0.5 + i)), y, q])), x, 0.0135, z), k: 1, x, z }); this.spots.at(-1)!.o.rotation.y = a * 2; } this.tool = this.put(cloth(), 0.12, 0.03, 0.05, 1); }
  hint(u: number): [number, number, number] { const a = u * TAU * 1.12 + 0.1; return [sin(a) * 0.108, 0.02, cos(a) * 0.108]; }
  move(): void { for (const s of this.spots) if (s.k > 0 && hypot(s.x - this.x, s.z - this.z) < 0.036) { s.k = max(0, s.k - this.way * 28); if (s.k <= 0) { snd.squeak(luck(floor(this.t * 7), 1)); this.puff(s.x, 0.03, s.z, 7, ['#ffffff', '#fff3c4'], 0.008, 0.25); } } if (this.beat <= 0 && this.way > 0.001) { this.beat = 0.28; snd.squeak(this.share); } }
  each(dt: number): void { const c = clamp(1 - dt * 16); const q = this.tool.position; if (this.held) { q.x = this.x + (q.x - this.x) * c; q.z = this.z + (q.z - this.z) * c; } q.y = this.held ? 0.011 : 0.028; this.tool.rotation.y = Math.atan2(q.x, q.z); for (const s of this.spots) { s.o.scale.setScalar(max(0.001, s.k)); s.o.visible = s.k > 0; } this.share = this.over ? 1 : 1 - this.spots.reduce((n, s) => n + s.k, 0) / 6; if (!this.over && this.spots.every((s) => s.k <= 0)) { snd.gold(); this.finish(); } }
}
/** Down comes the dome. Ding! */
class Bell extends Step {
  private lid!: THREE.Group; private knob!: THREE.Group; private rung = 0; secs = 1.3;
  start(): void { this.view = { tall: 0.52, wide: 0.33, pitch: 30, up: 0.055 }; this.high = 0.03; this.put(buildCreation(dishOf(this.s.ticket)), -0.035, 0, -0.045); this.lid = this.put(dome(), -0.035, 0.36, -0.045); this.knob = this.put(bell(), 0.105, 0, 0.125, 1.05); }
  hint(u: number): [number, number, number] { return [0.105, 0.065 + 0.03 * (1 - ease(clamp(u * 1.6))), 0.125]; }
  down(): void { if (this.rung || this.t < 0.75 || (!this.auto && hypot(this.x - 0.105, this.z - 0.125) > 0.15)) return; this.rung = 1; snd.ding(); this.s.g.fx.jump(this.knob, 0.3); this.puff(0.105, 0.08, 0.125, 20, GOLD, 0.010, 0.6); this.s.g.later(0.75, () => this.finish()); }
  each(): void { const k = clamp(this.t / 0.7); const e = 1 - (1 - k) ** 3; const y = 0.36 + (0.004 - 0.36) * e; this.lid.position.y = y; if (k >= 1 && !this.beatDown) { this.beatDown = true; sfx.pop(); this.s.g.fx.jump(this.lid, 0.05); } if (!this.rung && !this.auto && this.t > 1.4) this.knob.rotation.z = sin(this.t * 22) * 0.05 * max(0, sin(this.t * 2)); this.share = this.over ? 1 : 0; if (this.auto && !this.held && !this.rung && this.t > 0.8) this.down(); } private beatDown = false;
}
export const KINDS: Record<string, new (s: Table) => Step> = { baste: Baste, spun: Spun, pipe: Pipe, curl: Curl, glaze: Glaze, pearl: Pearl, truffle: Truffle, parcel: Parcel, blow: Blow, foam: Foam, plate: Plate, wipe: Wipe, bell: Bell };
