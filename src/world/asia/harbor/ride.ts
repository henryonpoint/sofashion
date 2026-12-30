import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Spot2 } from '../../../game/types';
import { store } from '../../../store';
import { calm } from '../../../view/calm';
import { toyTown } from '../../../view/material';
import { blend, mold, Mold } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { B, S, seatIn, seatOut, type Seat, type View } from '../../rides/kit';
import { bob, UP } from './boats';
import { Desk, dolphin, lantern, noise, PI, plants, soft } from './kit';
import { LOW } from './skyline';
import type { Water } from './water';

/** The crossing: about a minute on the upper deck. She draws the boat nearer or further with a finger, wakes lotus lamps on the water, waves, takes pictures; or simply sits and looks. */
const FROM = -2; const TO = 128; const NEAR = -37; const FAR = -54; const SPEED = 3.1;
const lotus = (): Mold => mold((m) => { m.fade = 0; m.cyl(0.62, 0.7, 0.05, 0, 0, 0, '#4fae82', 12); for (const [n, r, h, c] of [[8, 0.52, 0.26, '#ff9fc8'], [6, 0.36, 0.42, '#ffc0dc']] as const) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + n; const [s, k] = [Math.sin(a), Math.cos(a)]; const w = r * 0.42; const tip: [number, number, number] = [s * r, 0.05 + h, k * r]; const l: [number, number, number] = [s * r * 0.45 + k * w, 0.08 + h * 0.35, k * r * 0.45 - s * w]; const q: [number, number, number] = [s * r * 0.45 - k * w, 0.08 + h * 0.35, k * r * 0.45 + s * w]; m.tri([0, 0.05, 0], l, tip, c).tri([0, 0.05, 0], tip, q, blend(c, '#ffffff', 0.25)); m.tri(tip, l, [0, 0.05, 0], blend(c, '#c84f8f', 0.3)).tri(q, tip, [0, 0.05, 0], blend(c, '#c84f8f', 0.3)); } });
/** The green island as it looks from the boat: hills, a beach, houses on stilts. */
const isle = (): Mold => mold((m) => { m.fade = 0; const H = (x: number, z: number): number => { const e = 1 - Math.hypot(x / 46, z / 24); return e < 0 ? e * 12 : soft(0, 0.9, e) * (15 + 8 * noise(x + 50, z + 50, 13)) + 0.7 * noise(x, z, 4) - 0.2; }; const s = 3; for (let x = -48; x < 48; x += s) for (let z = -24; z < 24; z += s) { const h = [H(x, z), H(x + s, z), H(x + s, z + s), H(x, z + s)] as const; if (Math.max(...h) < 0) continue; const mid = (h[0] + h[2]) / 2; const c = mid < 0.9 ? '#f6e3bd' : blend('#5fb872', '#8fd083', noise(x, z, 6)); m.up([x, h[0], z], [x + s, h[1], z], [x + s, h[2], z + s], [x, h[3], z + s], c, mid < 0.9 ? 'plain' : 'grass'); if (mid > 2 && z > -6 && noise(x * 3, z * 5, 2) > 0.52) m.ball(1.5, 1.3, 1.4, x, mid + 0.7, z, blend('#3f9a63', '#6cc07f', noise(z, x, 3)), 6, { kind: 'sway', bump: 0.12 }); } for (let i = 0; i < 7; i++) { const x = -26 + i * 3.4; const z = 23 + (i % 2) * 2; const c = ['#ffd2c4', '#bfe4dc', '#ffe6b0', '#cfd8f4'][i % 4]!; for (const e of [-1, 1]) for (const k of [-1, 1]) m.box(0.16, 1.8, 0.16, x + e, -0.6, z + k, '#8a6a58'); m.box(2.7, 0.14, 2.8, x, 1.1, z, '#c98f5a'); m.box(2.3, 1.6, 2, x, 1.2, z - 0.2, c, { skip: 't' }); m.gable(2.3, 2, 0.8, x, 2.8, z - 0.2, ['#c4655a', '#5f9a94', '#8a7ab8'][i % 3]!, c); m.box(0.5, 0.6, 0.06, x - 0.5, 1.7, z + 0.82, '#ffe2a0', { kind: 'pane' }); m.box(0.6, 1.1, 0.06, x + 0.5, 1.2, z + 0.82, '#8f5a44'); } for (let i = 0; i < 5; i++) m.stamp(plants.palm(4.5, i), 6 + i * 5, 0.8, 20.5 - i * 0.7, i); });

export class Trip {
  private seats: Seat[]; private on = false; private x = 0; private z = NEAR; private aim = 0; private vz = 0; private side = 0; private t = 0; private shots: string[] = []; private lamps: { o: THREE.Mesh; fire: THREE.Mesh; lit: number; x: number; z: number }[] = []; private birds: { o: THREE.Group; w: THREE.Object3D[]; t: number; x: number; z: number }[] = []; private pod: THREE.Group[] = []; private leap = -1; private honk = 0; private dock: THREE.Vector3; private far: THREE.Mesh | null = null; private keys = 0; private leaving = false; private scale = 0; private went = false; private stage: THREE.Object3D[] = []; private warm = { at: new THREE.Vector3(), col: '#ffc98a', r: 4.5 };
  /** `way`: 1 from the city to the island, -1 back home. `x0`: where in this place the trip begins. */
  constructor(readonly g: Play, readonly desk: Desk, readonly sea: Water, readonly boat: THREE.Mesh, readonly o: { way: 1 | -1; to: string; ashore: Spot2; boats: { o: THREE.Object3D; x: number; z: number }[]; photos: (urls: string[]) => void; /** The view changes for the crossing, and back. */ sea?: (on: boolean) => void }) {
    this.dock = boat.position.clone(); boat.userData.ride = true; this.seats = [[1.05, 16], [2.05, -6], [2.75, -14]].map(([x, ry]) => ({ on: boat, p: [x!, UP + 0.5, 0.92], ry: ry!, who: null })); // a bench along the rail, only out while somebody rides
    g.make([B(2.7, 0.07, 0.42, 1.5, UP + 0.42, 0.86, '#c98f5a', { r: 0.02 }), B(2.7, 0.3, 0.05, 1.5, UP + 0.52, 0.63, '#c98f5a', { r: 0.02 }), B(0.08, 0.42, 0.34, 0.3, UP, 0.86, '#7d5138'), B(0.08, 0.42, 0.34, 2.7, UP, 0.86, '#7d5138')], boat); g.add(new THREE.Mesh(mold((m) => { m.fade = 0; for (const x of [0.3, 1.93]) m.stamp(lantern('#ffb45a', 0.62), x, UP + 1.62, 0.55); }).geometry(), toyTown), boat);
    const key = (down: boolean) => (e: KeyboardEvent): void => { if (!this.on) return; const k = ({ ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 } as Record<string, number>)[e.code]; if (k) this.keys = down ? k : 0; }; const [a, b] = [key(true), key(false)]; addEventListener('keydown', a); addEventListener('keyup', b); g.p.leave(() => { removeEventListener('keydown', a); removeEventListener('keyup', b); this.ashore(); }); g.p.each((dt) => this.idle(dt));
  }
  get riding(): boolean { return this.on; }
  private crew(): Person[] { return this.seats.map((s) => s.who).filter((q): q is Person => !!q); }
  /** Things that are only there for the trip. */
  private set(): void {
    const { g } = this; const { way } = this.o; const geo = g.keep(lotus().geometry()); const flame = g.keep(mold((m) => { m.fade = 0; m.ball(0.17, 0.24, 0.17, 0, 0.42, 0, '#ffd98a', 8, { kind: 'neon' }); m.ball(0.1, 0.12, 0.1, 0, 0.5, 0, '#fff6d8', 6, { kind: 'neon' }); }).geometry());
    for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(geo, toyTown); const fire = new THREE.Mesh(flame, toyTown); o.add(fire); fire.scale.setScalar(0.001); const x = way * (14 + i * 6.6); const z = -45 + Math.sin(i * 1.15 + way) * 10; o.position.set(x, LOW, z); this.lamps.push({ o, fire, lit: 0, x, z }); g.root.add(o); this.stage.push(o); }
    for (let i = 0; i < 5; i++) { const o = g.make([S(0.1, 0.085, 0.24, 0, -0.08, 0, '#ffffff', 7), S(0.07, 0.065, 0.07, 0, 0, 0.2, '#ffffff', 7), { s: 'cone', d: [0.022, 0.08], p: [0, 0, 0.26], e: [90, 0, 0], c: '#f0a040', n: 5 }]); const ws = [-1, 1].map((s) => { const q = g.make([{ s: 'flat', shape: 'leaf', d: [0.2, 0.6, 0.02], p: [0, 0, 0], e: [90, 0, 90], c: '#e8eef6', n: 3 }], o); q.position.x = s * 0.28; return q; }); o.visible = false; this.birds.push({ o, w: ws, t: 9, x: 0, z: 0 }); } for (let i = 0; i < 3; i++) { const o = g.make(dolphin()); o.visible = false; this.pod.push(o); }
    if (way > 0) { this.far = g.add(new THREE.Mesh(isle().geometry(), toyTown)); this.far.position.set(TO + 22, LOW, -92); this.stage.push(this.far); }
  }
  start(): void {
    const { g } = this; const { w } = g; if (this.on || this.leaving || w.busy || this.desk.on) return; this.leaving = true; w.busy = true; sfx.door(); const n = w.life.meeting.board();
    void w.blink(() => { this.leaving = false; if (!this.lamps.length) this.set(); for (const q of this.stage) q.visible = true; this.o.sea?.(true); this.on = true; w.extraLamps.push(this.warm); this.went = false; this.x = FROM; this.z = this.aim = NEAR - 4; this.t = 0; this.side = 0; this.vz = 0; this.shots = []; this.leap = -1; w.me.doll.give(null); seatIn(w.me, this.seats[0]!); n.slice(0, 2).forEach((q, i) => seatIn(q, this.seats[i + 1]!)); this.o.boats.forEach((b) => b.o.position.set(b.x, b.o.position.y, b.z)); this.place(0);
      this.desk.open('ferry', { view: () => this.view(), leave: 'Get off', step: (dt, t) => this.sail(dt, t), end: () => { if (!this.went) void w.blink(() => { this.ashore(); this.show(); }); }, knobs: [{ pic: 'ah-wave', label: 'Wave', tap: () => this.wave() }, { pic: 'camera', label: 'Photo', big: true, tap: () => this.photo() }, { pic: 'ah-horn', label: 'Horn', tap: () => this.horn() }, { pic: this.o.way > 0 ? 'as-isle' : 'ah-show', label: 'Arrive', tap: () => this.land() }] });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_p, dx, dy) => { this.aim = Math.max(FAR, Math.min(NEAR, this.aim + dy * 0.075)); this.side = Math.max(-1, Math.min(1, this.side - dx / 200)); } }; this.horn(false);
    });
  }
  private show(): void { if (this.shots.length) this.o.photos(this.shots.slice()); }
  /** Everybody off, the boat back to its pier. */
  private ashore(): void {
    if (!this.on) return; this.on = false; this.o.sea?.(false); const { w } = this.g; const e = w.extraLamps.indexOf(this.warm); if (e >= 0) w.extraLamps.splice(e, 1); const at = this.o.ashore; seatOut(w, this.seats[0]!, at); this.seats.slice(1).filter((s) => s.who).forEach((s, i) => seatOut(w, s, [at[0] + (i ? -0.95 : 0.95), at[1] + 0.2])); for (const m of w.life.meeting.mates) if (m.own > 1e8) m.own = 0.5; this.boat.position.copy(this.dock); this.boat.rotation.set(0, 0, 0); this.sea.boat(0, null); for (const o of this.stage) o.visible = false; for (const b of this.birds) b.o.visible = false; for (const d of this.pod) d.visible = false;
  }
  private land(): void { if (this.went || !this.on) return; this.went = true; const { w } = this.g; if (store.once('as-ferry')) store.earn(10, 1); sfx.ding(); const to = this.o.to; void w.go(to); }
  private view(): View { const T = this.desk.tall; const { way } = this.o; const k = soft(TO - 26, TO, Math.abs(this.x)); const h = (T ? 8.1 : 5.6) + k * (T ? 4.2 : 3); const slow = calm() ? 0 : Math.sin(this.t * 0.11) * 3; return { at: [this.x + (T ? 1.55 : 1.6 + way * 0.9) + way * k * 1.5, LOW + (T ? 4.55 : 3.9) + k * 1, this.z], tall: h, wide: 3.7, yaw: this.side * 13 + slow, pitch: 2.2, clear: 9, ease: 5 }; }
  private place(t: number): void { const o = this.boat; const { way } = this.o; o.position.set(this.x, LOW, this.z); bob(o, t, LOW, 0.8, 1); o.rotation.y = Math.max(-0.3, Math.min(0.3, -way * this.vz * 0.16)); o.updateMatrixWorld(); this.warm.at.set(this.x + 1.5, LOW + UP + 1.5, this.z + 1.7); this.sea.boat(0, o, this.on ? 1 : 0, way * PI / 2); }
  private sail(dt: number, t: number): void {
    if (this.went) return; this.t += dt; const { way } = this.o; const { w } = this.g; this.aim = Math.max(FAR, Math.min(NEAR, this.aim + this.keys * dt * 6)); const v = Math.max(-1.9, Math.min(1.9, (this.aim - this.z) * 0.6)); this.vz += (v - this.vz) * Math.min(1, dt * 1.3); this.z += this.vz * dt; this.x += way * SPEED * soft(0, 3, this.t) * dt; this.side *= Math.exp(-dt * 0.25); this.place(t);
    // Lotus lamps: they wake when the boat glides by.
    for (const l of this.lamps) { bob(l.o, t, LOW, 1, l.x); const near = Math.hypot(l.x - this.x - way * 2, (l.z - this.z) * 1.1) < 5.4; if (near && !l.lit) { l.lit = 0.01; const f = 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14][this.scale++ % 7]! / 12); tone(f, f, 0.9, 0.05, 'triangle'); tone(f * 2, f * 2, 0.5, 0.02, 'sine', 0.05); this.g.fx.burst([l.x, LOW + 0.5, l.z], { n: 9, up: 1.4, out: 0.8, fall: 1.2, cols: ['#ffd98a', '#ff9fc8', '#ffffff'], size: 0.09, secs: 1.5 }); } if (l.lit) { l.lit = Math.min(1, l.lit + dt * 0.9); l.fire.scale.setScalar(0.2 + l.lit * 1.1 + Math.sin(t * 1.3 + l.x) * 0.05); l.o.scale.setScalar(1 + l.lit * 0.25); } }
    // Pink dolphins come to look, two thirds of the way.
    if (this.leap < 0 && Math.abs(this.x) > 70) { this.leap = 0; w.say(this.over(), ['ah-dolphin', 'heart'], 2.4); }
    if (Math.abs(this.x) >= TO) this.land();
  }
  private over(q = 0): THREE.Vector3 { const s = this.seats[q]!; return this.boat.localToWorld(new THREE.Vector3(s.p[0], s.p[1] + 1.35, s.p[2])); }
  private idle(dt: number): void {
    this.honk = Math.max(0, this.honk - dt); if (!this.on) return; const { way } = this.o;
    this.birds.forEach((b, i) => { b.t += dt; b.o.visible = b.t > 0 && b.t < 5; if (!b.o.visible) return; b.o.position.set(b.x + way * b.t * (3.2 + i * 0.3), LOW + 2.4 + b.t * (0.7 + (i % 3) * 0.22), b.z + Math.sin(b.t + i) * 0.8); b.o.rotation.y = way * 1.35; b.w.forEach((q, k) => { q.rotation.z = (k ? 1 : -1) * Math.sin(b.t * 8 + i) * 0.55; }); });
    if (this.leap >= 0) { this.leap += dt * 0.42; this.pod.forEach((d, i) => { const k = this.leap - i * 0.22; const u = ((k % 1) + 1) % 1; d.visible = k > 0 && this.leap < 6; const x = this.x + way * (4.5 + i * 1.6) - way * this.leap * 0.9; d.position.set(x, LOW - 0.9 + Math.sin(u * PI) * 1.75, this.z - 7 - i * 1.1); d.rotation.set(-Math.cos(u * PI) * 0.85, way * PI / 2, 0, 'YXZ'); if (d.visible && (u < dt * 0.42 || u > 1 - dt * 0.42)) this.g.fx.burst([x, LOW, d.position.z], { n: 10, up: 1.7, cols: ['#ffffff', '#c4f4f0'], size: 0.1 }); }); }
  }
  private both(pose: 'wave' | 'cheer', secs: number): void { const l = this.crew(); for (const q of l) q.doll.pose = pose; this.g.later(secs, () => { if (this.on) for (const q of l) q.doll.pose = 'sit'; }); }
  private wave(): void { this.both('wave', 1.9); sfx.giggle(); this.gulls(2); this.g.w.say(this.over(), [['heart'], ['ah-wave'], ['ah-junk', 'heart']][Math.floor(Math.random() * 3)]!, 1.6); }
  private gulls(n: number): void { for (const b of this.birds.slice(0, n)) if (b.t > 5) { b.t = -Math.random() * 0.8; b.x = this.x - this.o.way * (1 + Math.random() * 5); b.z = this.z - 3 - Math.random() * 3; } }
  private horn(loud = true): void { if (this.honk > 0) return; this.honk = 1.6; for (const [f, d] of [[147, 0], [185, 0.02], [220, 0.03]] as const) tone(f, f * 0.985, 1, loud ? 0.06 : 0.03, 'triangle', d); this.gulls(loud ? 5 : 3); }
  private photo(): void { const v = this.view(); for (const q of this.crew()) q.doll.pose = 'cheer'; const url = this.desk.shoot({ ...v, at: [this.x + 1.5, LOW + 4.7, this.z], tall: 6.4, yaw: 0, pitch: 2 }, false); this.both('cheer', 1.2); this.shots.push(url); if (this.shots.length > 6) this.shots.shift(); album(url); this.g.w.say(this.over(), ['camera', 'heart'], 1.5); }
}
/** Pictures from the crossing wait here until she is ashore on the other side. */
const waiting: string[] = []; const album = (u: string): void => { waiting.push(u); if (waiting.length > 6) waiting.shift(); };
export const landed = (): string[] => waiting.splice(0);
