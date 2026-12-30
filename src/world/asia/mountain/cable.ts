import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import { calm } from '../../../view/calm';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { B, C, Crowd, many, night, S, seatIn, seatOut, snap, T, type Hud, type Seat } from '../../rides/kit';
import { DOCK, ROUTE, soft, type P3 } from './land';
import type { Mist } from './mist';

/** The cable car: five open cabins go round without ever stopping, out between the peaks, up through a cloud and home again. */
const RED = '#f2574a'; const CREAM = '#fff4e2'; const DARK = '#5f5a72';
const CABIN: Part[] = [
  B(2.5, 0.1, 1.5, 0, 0, 0, '#d9a26c', { r: 0.03 }), B(2.56, 0.5, 0.09, 0, 0.05, 0.74, RED, { r: 0.03 }), B(2.56, 0.5, 0.09, 0, 0.05, -0.74, RED, { r: 0.03 }), B(0.09, 0.5, 1.5, 1.24, 0.05, 0, RED, { r: 0.03, mir: 'x' }), B(2.62, 0.07, 0.13, 0, 0.53, 0.75, CREAM, { r: 0.02 }), B(2.62, 0.07, 0.13, 0, 0.53, -0.75, CREAM, { r: 0.02 }), B(0.13, 0.07, 1.5, 1.25, 0.53, 0, CREAM, { r: 0.02, mir: 'x' }),
  B(2.3, 0.09, 0.44, 0, 0.42, -0.4, CREAM, { r: 0.03 }), B(2.3, 0.34, 0.07, 0, 0.56, -0.62, '#ffb9a8', { r: 0.03 }), ...[-1, 1].flatMap((s) => [B(0.08, 1.4, 0.08, s * 1.2, 0.5, 0.7, CREAM), B(0.08, 1.4, 0.08, s * 1.2, 0.5, -0.7, CREAM)]), B(2.8, 0.13, 1.75, 0, 1.86, 0, RED, { r: 0.05 }), B(2.4, 0.12, 1.4, 0, 1.98, 0, CREAM, { r: 0.05 }), C(0.05, 0.3, 0, 2.05, 0, DARK, 7), C(0.12, 0.09, -0.16, 2.3, 0, DARK, 9, { e: [90, 0, 0] }), C(0.12, 0.09, 0.16, 2.3, 0, DARK, 9, { e: [90, 0, 0] }), B(0.5, 0.1, 0.08, 0, 2.22, 0, DARK),
  ...[-0.9, -0.3, 0.3, 0.9].map((x) => S(0.05, 0.055, 0.05, x, 1.74, 0.84, '#ffe2a0', 6, { g: 'glow' })), T(0.012, [[-1.35, 1.84, 0.86], [0, 1.8, 0.86], [1.35, 1.84, 0.86]], DARK, 2),
];
const LAP = 62; const N = 5; const M = new THREE.Matrix4(); const V = new THREE.Vector3(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const ONE = new THREE.Vector3(1, 1, 1);
export class Cable {
  private hero: THREE.Group; private rest; private hold: THREE.Object3D[] = []; private crowd: Crowd; private seats: Seat[]; private u = 0.05; private yaw = 0; private pull = 0; private on = false; private wait = false; private shots: string[] = []; private crew: Person[] = []; private bell = 0; private cheer = 0; private wide = 5;
  constructor(readonly g: Play, readonly mist: Mist, readonly hud: Hud, readonly done: (urls: string[]) => void) {
    this.hero = g.make(CABIN); this.hero.userData.ride = true; this.rest = many(g, CABIN.map((q): Part => (q.s === 'box' ? { ...q, r: 0 } : q.s === 'ball' ? { ...q, n: 5 } : q)), N - 1, [0, 10, -55], 80); for (let i = 1; i < N; i++) { const o = g.add(new THREE.Object3D()); o.userData.ride = true; this.hold.push(o); }
    this.crowd = new Crowd(g, this.hold.flatMap((on, i): Seat[] => (i % 2 ? [{ on, p: [0.2, 0.5, -0.36], ry: 12, who: null }] : [{ on, p: [-0.45, 0.5, -0.36], ry: 10, who: null }, { on, p: [0.4, 0.5, -0.36], ry: -14, who: null }])), [0, 10, -55], 80); this.seats = [0, -0.76, 0.76].map((x) => ({ on: this.hero, p: [x, 0.51, -0.34] as P3, ry: -x * 14, who: null }));
    g.p.leave(() => { if (this.on) this.off(); });
  }
  get riding(): boolean { return this.on; }
  start(): void {
    const { w } = this.g; if (this.on || this.wait) return; this.wait = true; w.busy = true; sfx.door(); void w.blink(() => {
      this.wait = false; this.on = true; this.u = 0.004; this.yaw = this.pull = 0; this.shots = []; w.me.doll.give(null); w.hidePins(true); seatIn(w.me, this.seats[0]!); this.crew = w.life.meeting.board().slice(0, 2); this.crew.forEach((q, i) => seatIn(q, this.seats[i + 1]!));
      this.hud.show([{ pic: 'am-wave', label: 'Wave', tap: () => this.wave() }, { pic: 'camera', label: 'Photo', big: true, tap: () => this.photo() }], { pic: 'am-off', label: 'Get off', tap: () => { sfx.pop(); this.leave(); } });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_p, dx) => { this.pull = Math.max(-1, Math.min(1, this.pull - dx / 190)); } }; this.place(0, 0); this.look(1e6);
    });
  }
  private wave(): void { const { w } = this.g; for (const q of [w.me, ...this.crew]) q.doll.pose = 'wave'; this.cheer = 2.2; sfx.giggle(); w.say(w.me, ['heart'], 1.6); for (const o of this.hold) if (o.position.distanceTo(this.hero.position) < 34) { w.say(o.position.clone().setY(o.position.y + 2.7), ['am-wave'], 1.8); break; } }
  private photo(): void { const { w } = this.g; if (this.shots.length >= 4) this.shots.shift(); for (const q of [w.me, ...this.crew]) q.doll.pose = 'laugh'; this.cheer = 1.6; const p = this.hero.position; this.shots.push(snap(w, { at: [p.x, p.y + 1.7, p.z], tall: 6.4, wide: 0, yaw: this.yaw, pitch: 5, clear: 1 + Math.abs(Math.sin(this.yaw * Math.PI / 180)) * 0.9 })); sfx.camera(); }
  leave(): void { const { w } = this.g; if (!this.on || this.wait) return; this.wait = true; const l = this.shots; void w.blink(() => { this.off(); this.done(l); }); }
  private off(): void { const { w } = this.g; this.on = this.wait = false; w.extraLamps.length = 0; this.mist.inside(0); this.hud.hide(); seatOut(w, this.seats[0]!, [DOCK[0], -5.4]); for (const i of [1, 2]) seatOut(w, this.seats[i]!, [DOCK[0] + (i === 1 ? -1 : 1), -4.9]); for (const m of w.life.meeting.mates) m.own = 3; this.crew = []; w.busy = false; this.g.end(); }
  /** Where the cabins are now. */
  private place(t: number, dt: number): void {
    this.u = (this.u + dt / LAP) % 1; const put = (o: THREE.Object3D, k: number, i: number): void => { const u = (this.u + k) % 1; ROUTE.getPointAt(u, V); o.position.copy(V); const s = calm() ? 0 : 1; o.rotation.set(Math.sin(t * 0.8 + i) * 0.012 * s, 0, Math.sin(t * 0.62 + i * 2) * 0.028 * s); }; put(this.hero, 0, 0); this.hero.updateMatrix(); this.hold.forEach((o, i) => { put(o, (i + 1) / N, i + 1); o.updateMatrix(); this.rest.set(i, M.compose(o.position, Q.setFromEuler(E.copy(o.rotation)), ONE)); }); this.rest.done(); this.crowd.step();
  }
  private look(dt: number): void {
    const { w } = this.g; const u = this.u; const c = w.stage.canvas; const tall = c.clientHeight > c.clientWidth; const far = soft(0.06, 0.2, u) * (1 - soft(0.36, 0.42, u)) + soft(0.53, 0.62, u) * (1 - soft(0.88, 0.97, u)); const k = Math.min(1, dt * 2); this.wide += ((tall ? 6 + far * 7.5 : 4.6 + far * 6) - this.wide) * k; this.yaw += (this.pull * 48 - this.yaw) * Math.min(1, dt * 4); const p = this.hero.position; const at = V.set(p.x, p.y + 1.15 + far * (tall ? 1.1 : 0.8), p.z); w.focus = { at: at.clone(), tall: this.wide, yaw: this.yaw, pitch: 5 + far * 4, clear: 1 + Math.abs(Math.sin(this.yaw * Math.PI / 180)) * 0.9, ease: 1e4, far: 1500 };
  }
  step(dt: number, t: number): void {
    this.place(t, dt); if (!this.on) return; const { w } = this.g; w.busy = true; this.look(dt); w.extraLamps.length = 0; if (night()) w.extraLamps.push({ at: new THREE.Vector3(this.hero.position.x, this.hero.position.y + 1.5, this.hero.position.z + 1), col: '#ffcf8f', r: 4.5 }); const u = this.u; const cloud = soft(0.4, 0.47, u) * (1 - soft(0.5, 0.56, u)); this.mist.inside(cloud); if (cloud > 0.5 && this.bell !== 1) { this.bell = 1; [0, 1, 2, 3].forEach((i) => tone([523, 659, 784, 1047][i]!, [523, 659, 784, 1047][i]!, 1.4, 0.035, 'sine', i * 0.22)); } if (cloud < 0.1) this.bell = 0;
    if (this.cheer > 0 && (this.cheer -= dt) <= 0) for (const q of [w.me, ...this.crew]) q.doll.pose = 'sit'; if (u > 0.992) this.leave();
  }
}
