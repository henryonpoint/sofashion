import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { calm } from '../../../view/calm';
import type { Play } from '../../play';
import { night, snap, type Hud, type Knob } from '../../rides/kit';
import { soft } from '../nature';
import { COLS, kit, PALS, Rider } from './gear';
import { ground, HILL } from './land';

/** The tubing hill: down the smooth lanes towards the camera, spinning if she likes, friends in the lanes beside her. */
const C = (HILL[0] + HILL[1]) / 2; const TOP = -39; const LANE = [0, -2.5, 2.5];
export class Tubing {
  on = false; private l: Rider[] = []; private z = TOP; private v = 0; private spin = 0; private turn = 0; private joy = 0; private state: 'top' | 'go' | 'end' = 'top'; private t = 0; private wait = false; private still = false; private shots: string[] = []; then: (urls: string[]) => void = () => {};
  constructor(readonly g: Play, readonly hud: Hud) { g.p.leave(() => { if (this.on) this.off(); }); }
  start(then: (urls: string[]) => void): void { const { w } = this.g; if (this.on || this.wait) return; this.wait = true; w.busy = true; this.then = then; void w.blink(() => { this.wait = false; this.on = true; this.shots = []; w.hidePins(true); w.me.halt(); w.me.doll.give(null); const crew = w.life.meeting.board().slice(0, 2); this.l = [w.me, ...crew].map((q, i) => new Rider(this.g, q, i ? PALS[i - 1]! : kit, 'tube')); w.grab = { down: () => true, tap: () => { if (this.state === 'top') this.go(); return true; }, up: () => {}, drag: (_q, dx) => { this.spin = Math.max(-7, Math.min(7, this.spin + dx * 0.05)); } }; this.up(); this.step(0.001, 0); }); }
  private out = { pic: 'ms-off', label: 'Done', tap: (): void => { sfx.pop(); this.end(); } };
  private cam: Knob = { pic: 'camera', label: 'Photo', tap: () => this.photo() };
  /** At the top again. */
  private up(): void { this.state = 'top'; this.z = TOP; this.v = 0; this.spin = 0; this.turn = 0; this.joy = 0; this.t = 0; for (const r of this.l) r.q.doll.pose = 'float'; this.hud.show([{ pic: 'ms-palette', label: 'Color', tap: () => { kit.col = (kit.col + 1) % COLS.length; sfx.pop(); const r = this.l[0]!; r.off(); this.l[0] = new Rider(this.g, this.g.w.me, kit, 'tube'); } }, { pic: 'ms-tube', label: 'Go', big: true, tap: () => this.go() }], this.out); }
  private go(): void { if (this.state !== 'top') return; this.state = 'go'; this.v = 2.4; sfx.whoosh(); this.hud.show([{ pic: 'ms-spin', label: 'Spin', tap: () => { this.spin = 6.5; sfx.whoosh(); } }, { pic: 'ms-arms', label: 'Arms up', big: true, tap: () => { this.joy = 1.8; sfx.giggle(); } }, this.cam], this.out); }
  private photo(): void { const { w } = this.g; if (this.shots.length > 3) this.shots.shift(); const p = this.l[0]!.box.position; for (const r of this.l) { r.joy = 1; r.q.doll.update(0.0001, performance.now() / 1000); } this.still = true; this.shots.push(snap(w, { at: [p.x, p.y + (this.l.length > 1 ? 1.7 : 1.1), p.z], tall: 5.6, wide: this.l.length > 1 ? 6.8 : 0, yaw: 0, pitch: 7, clear: 16.6 })); this.still = false; sfx.camera(); }
  private end(): void { if (!this.on || this.wait) return; this.wait = true; const l = this.shots; void this.g.w.blink(() => { this.off(); this.then(l); }); }
  private off(): void { const { w } = this.g; this.on = this.wait = false; this.hud.hide(); w.extraLamps.length = 0; for (const r of this.l) r.off(); this.l = []; w.me.put([C, -2.6]); for (const m of w.life.meeting.mates) m.own = 0; w.busy = false; this.g.end(); }
  step(dt: number, t: number): void {
    if (!this.on || this.still) return; const { w } = this.g; w.busy = true; for (const m of w.life.meeting.mates) m.own = 3; this.t += dt; const s0 = this.z;
    if (this.state === 'go') { const want = this.z > -9 ? 1.5 : 9.6; this.v += (want - this.v) * Math.min(1, dt * (this.z > -9 ? 1.5 : 0.75)); this.z += this.v * dt; for (const b of [-31, -24, -16]) if (s0 < b && this.z >= b) { this.joy = Math.max(this.joy, 0.5); tone(420, 640, 0.25, 0.04); } if (this.z > -5.9) { this.state = 'end'; this.t = 0; this.joy = 2.4; sfx.applause(); this.g.fx.burst([C, 1.4, this.z], { n: 26, cols: ['#ffffff', '#dfeafd'], up: 2.4, out: 2, size: 0.15 }); w.say(w.me, ['laugh', 'heart'], 2); this.hud.show([this.cam, { pic: 'ms-tube', label: 'Again', big: true, tap: () => { if (this.wait) return; this.wait = true; sfx.pop(); void w.blink(() => { this.wait = false; if (this.on) this.up(); }); } }], this.out); } }
    this.joy = Math.max(0, this.joy - dt); this.turn += this.spin * dt; this.spin *= Math.exp(-dt * 0.55); if (Math.abs(this.spin) < 1.6) { const near = Math.round(this.turn / (2 * Math.PI)) * 2 * Math.PI; this.turn += (near - this.turn) * Math.min(1, dt * 2.2); }
    this.l.forEach((r, i) => { const lag = this.state === 'go' ? 1.6 * i * soft(TOP, TOP + 12, this.z) : i * 0.3; const z = this.z - lag; const x = C + LANE[i]!; let hop = 0; for (const b of [-31, -24, -16]) { const k = (z - b) / 2.6; if (k > 0 && k < 1) hop = Math.sin(k * Math.PI) * 0.42; } const y = ground(x, z); r.box.position.set(x, y + hop, z); r.box.rotation.order = 'YXZ'; const still = calm(); r.box.rotation.set(Math.atan2(ground(x, z - 0.5) - ground(x, z + 0.5), 1), (i ? Math.sin(t * 0.9 + i * 2) * 0.7 : this.turn) + Math.sin(t * 1.3 + i) * 0.12 * (still ? 0 : 1), 0); r.joy += ((this.joy > i * 0.2 ? 1 : 0) - r.joy) * Math.min(1, dt * 7); if (this.v > 4 && Math.random() < dt * 14) this.g.fx.burst([x + (Math.random() - 0.5), y + 0.1, z - 0.4], { n: 2, cols: ['#ffffff'], up: 1, out: 0.8, size: 0.13, secs: 0.6 }); });
    const c = w.stage.canvas; const tall = c.clientHeight > c.clientWidth; const p = this.l[0]!.box.position; w.focus = { at: new THREE.Vector3(p.x, ground(C, this.z) + (tall ? 1.7 : 1.15), p.z), tall: tall ? 9.6 : 5.6, wide: this.l.length > 1 ? 6.8 : 4.4, yaw: 0, pitch: tall ? 6 : 5, ease: 1e4, clear: 16.6, far: 1500 }; w.extraLamps.length = 0; if (night()) w.extraLamps.push({ at: new THREE.Vector3(p.x, p.y + 1.7, p.z + 2), col: '#ffdcae', r: 6.5 });
  }
}
