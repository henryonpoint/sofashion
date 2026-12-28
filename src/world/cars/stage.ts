import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { carDef, type CarLook } from '../../game/cars';
import type { Part, Vec3 } from '../../game/types';
import { calm } from '../../view/calm';
import { buildCar, type CarView } from '../../view/cars';
import type { Play } from '../play';
import type { Touch } from '../../view/stage';
import type { World } from '../world';
import { seatIn } from '../rides/kit';
import { horn as honk } from '../../audio/car';

/** What she is looking at on a car. */
export type Look = 'all' | 'wheel' | 'side' | 'hood' | 'door' | 'back' | 'inside' | 'top' | 'face' | 'plate';
const R = Math.PI / 180; const HUES = ['#ff5f93', '#ffcf5c', '#8fd6f5', '#cdb6ff', '#9fe3cf'];
/** One car on a turntable or a lift: she turns it with a finger, sits in it, and the camera goes to what she changes. */
export class CarStage {
  readonly hub = new THREE.Group(); car: CarView | null = null; model = ''; look: CarLook | null = null; turn = 0.6; private vel = 0; private to: number | null = null; private grow = 1; still = 9; /** Turns slowly by itself. */ idle = true; at: Look = 'all'; inside = false; private spin = 0; /** How high the lift is, on top of `pos`. */ rise = 0;
  constructor(readonly g: Play, readonly w: World, readonly pos: Vec3, readonly yaw = 0) { this.hub.position.set(...pos); g.root.add(this.hub); g.p.each((dt) => this.step(dt)); g.p.leave(() => { this.out(); this.car?.dispose(); this.hub.removeFromParent(); }); }
  get size(): [number, number, number] { return this.model ? carDef(this.model).size : [3.4, 1.6, 1.6]; }
  /** Puts a car here. `how` pop: it lands with a little bounce and a spin. */
  show(model: string, look: CarLook, how: 'pop' | 'still' = 'pop'): void { if (model === this.model && this.car) { this.restyle(look); return; } const back = this.inside; this.out(); this.car?.dispose(); this.car = buildCar(model, look); this.car.roof(look.down, true); this.model = model; this.look = look; this.hub.add(this.car.group); if (how === 'pop') { this.grow = 0; this.spin = 1; } if (back) this.sit(); }
  clear(): void { this.out(); this.car?.dispose(); this.car = null; this.model = ''; this.look = null; }
  restyle(look: CarLook, bounce = false): void { if (!this.car) return; const down = this.look?.down; this.car.restyle(look); if (down !== look.down) this.car.roof(look.down); this.look = look; if (bounce) this.grow = 0.35; }
  bounce(): void { this.grow = 0.3; }
  /** One quick turn, all dressed up. */
  vroom(): void { if (!calm()) this.spin = 2.2; }
  private step(dt: number): void {
    this.still += dt; this.vel *= Math.exp(-dt * 3.2); this.grow = Math.min(1, this.grow + dt * 1.7); this.spin *= Math.exp(-dt * 4);
    if (this.to !== null) { const d = Math.atan2(Math.sin(this.to - this.turn), Math.cos(this.to - this.turn)); this.turn += d * Math.min(1, dt * 6); if (Math.abs(d) < 0.004) this.to = null; } else this.turn += this.vel * dt + (this.idle && this.still > 2.5 && !calm() && !this.inside ? dt * 0.22 : 0);
    this.hub.position.y += (this.pos[1] + this.rise - this.hub.position.y) * Math.min(1, dt * 3.5); this.hub.rotation.y = this.turn + this.spin * 2.4; if (this.car) { const e = 1 + Math.sin(this.grow * 11) * (1 - this.grow) * 0.1; const k = Math.min(1, this.grow * 5 + 0.2); this.car.group.scale.set((2 - e) * k, e * k, (2 - e) * k); this.car.step(dt, { v: 0, steer: 0 }); }
  }
  drag(dx: number): void { this.still = 0; this.to = null; this.turn += dx * 0.011; this.vel = dx * 0.24; }
  face(deg: number): void { this.to = deg * R; this.vel = 0; this.still = 0; }
  /** Camera and turn for one part of the car. `dir` is where the front of the car points on the screen: 0 to us, 90 to the right. */
  see(at: Look = this.at, ease = 5, turn = true): void {
    this.at = at; const [l, h, width] = this.size; const [x, y, z] = this.pos; if (this.g.p !== this.w.place) return; const p = (dy: number, tall: number, wide: number, pitch: number, dir: number | null, dx = 0): void => { this.w.focus = { at: new THREE.Vector3(x + dx, y + this.rise + dy, z), tall, wide, pitch, ease, yaw: this.yaw }; if (turn && dir !== null) this.face(dir); };
    const W = l * 1.02 + 0.35;
    if (this.inside) p(h * 0.62, 2.2, 2.0, 15, null); else if (at === 'all') { const c = this.w.stage.canvas; const long = l > 5 && c.clientHeight > c.clientWidth * 0.9; p(h * 0.5, h * 1.5 + 0.5, long ? l * 0.84 : W, 15, long ? 28 : 38); } else if (at === 'wheel') p(0.42, 1.35, 1.7, 8, 78, l * 0.3); else if (at === 'side' || at === 'door') p(h * 0.48, h * 1.3, at === 'door' ? l * 0.72 : W, 9, 90);
    else if (at === 'hood') p(h * 0.5, h * 1.35, width * 1.55, 30, 8); else if (at === 'back') p(h * 0.46, h * 1.3, width * 1.5, 12, 176); else if (at === 'inside') p(h * 0.66, h * 0.95, l * 0.6, this.look?.down ? 34 : 14, 62); else if (at === 'top') p(h * 0.8, h * 1.7 + 0.8, W, 20, 48); else if (at === 'face') p(h * 0.42, h * 1.05, width * 1.35, 7, 12); else p(0.5, 1.7, 1.5, 6, 180);
  }
  grab(tap: (p: Touch) => void = () => { this.bounce(); sfx.tap(); }): void { this.w.grab = { down: () => true, drag: (_p, dx) => this.drag(dx), up: () => {}, tap: (p) => { tap(p); return true; } }; }
  /** Where a finger touches the car, in the car's own metres (z to the front, y up), or null. */
  touch(p: Touch): { z: number; y: number; x: number; at: THREE.Vector3; n: THREE.Vector3 } | null {
    if (!this.car) return null; const hit = this.w.aim(p).intersectObject(this.car.group, true).find((q) => { const m = (q.object as THREE.Mesh).material as THREE.ShaderMaterial; return !m.transparent || 'uCarA' in m.uniforms; }); if (!hit) return null; const l = this.car.group.worldToLocal(hit.point.clone()); const n = (hit.face?.normal.clone() ?? new THREE.Vector3(0, 0, 1)).transformDirection(hit.object.matrixWorld); return { x: l.x, y: l.y, z: l.z, at: hit.point, n };
  }
  /** Which sticker place is nearest to a spot on the car. */
  spot(q: { x: number; y: number; z: number }): 'hood' | 'door' | 'side' | 'back' { const [l, , width] = this.size; if (q.z < -l * 0.4) return 'back'; if (q.z > l * 0.18 && Math.abs(q.x) < width * 0.42) return 'hood'; return q.z > -l * 0.08 && q.z < l * 0.28 ? 'door' : q.z >= l * 0.28 ? 'hood' : 'side'; }
  honk(): void { if (!this.look) return; honk(this.look.horn); this.bounce(); }
  sit(): void { const s = this.car?.seats[0]; if (!s || s.who) return; this.inside = true; this.w.me.doll.give(null); seatIn(this.w.me, s); }
  /** Out again, to `at` beside the car. */
  out(at?: [number, number], face = 0): void { this.inside = false; const s = this.car?.seats[0]; if (!s?.who) return; s.who = null; s.clear?.(false); this.w.scene.add(this.w.me.doll.group); this.w.me.stand(); if (at) this.w.me.put(at, face); }
  confetti(n = 3): void { const [x, y, z] = this.pos; for (let i = 0; i < n; i++) this.g.later(i * 0.28, () => { for (const s of [-1, 1]) this.g.fx.burst([x + s * this.size[0] * 0.5, y + 0.4, z + 0.9], { n: 26, up: 5, out: 1.5, fall: 4.2, secs: 2, cols: HUES, size: 0.075 }); if (i % 2 === 0) sfx.sparkle(); }); }
}
/** A wide satin ribbon round a car and a big bow on top, for the hand-over. */
export function bow([, h, w]: readonly [number, number, number], c = '#ff4f86', d = '#ff86ab'): Part[] {
  const y = h + 0.02; const W = w + 0.06; const loop = (s: number): Part[] => [{ s: 'ball', d: [0.36, 0.2, 0.2], p: [s * 0.36, y + 0.08, -0.1], e: [0, 0, s * 22], c, n: 14, f: 'velvet' }, { s: 'ball', d: [0.2, 0.1, 0.205], p: [s * 0.4, y + 0.17, -0.1], e: [0, 0, s * 22], c: d, n: 12 }, { s: 'box', d: [0.17, 0.62, 0.035], p: [s * 0.24, y - 0.42, w > 1 ? 0.24 : 0.12], e: [18, 0, s * 16], c: d, r: 0.01 }];
  return [{ s: 'box', d: [W, 0.05, 0.26], p: [0, y, -0.1], c, r: 0.015, f: 'velvet' }, ...[-1, 1].map((s): Part => ({ s: 'box', d: [0.05, y - 0.1, 0.26], p: [s * W / 2, 0.12, -0.1], c, r: 0.015, f: 'velvet' })), ...[-1, 1].flatMap(loop), { s: 'ball', d: [0.15, 0.15, 0.16], p: [0, y + 0.06, -0.1], c, n: 12, f: 'velvet' }];
}
