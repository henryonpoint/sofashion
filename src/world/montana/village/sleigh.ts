import * as THREE from 'three';
import { hoof, nicker, snort } from '../../../audio/horse';
import { sfx, tone } from '../../../audio/sfx';
import { PLAIN } from '../../../game/horses';
import type { Part, Season } from '../../../game/types';
import { HorseView } from '../../../view/horse';
import { world as light } from '../../../view/material';
import { mold } from '../../drive/mesh';
import { detail } from '../../lod';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { B, C, O, S, T, night, seatIn, seatOut, snap, type Seat } from '../../rides/kit';
import { mtFolk } from '../folk';
import { plant, soft, type P3 } from '../nature';
import { W } from './build';
import type { Game } from './game';
import { BRIDGE, lay, LONG, ROUTE } from './land';

/** Two big horses and a red sleigh in winter, a wagon with straw in the other seasons. Once round: past the stable, through the pines, over the covered bridge, across the meadow, home. */
const { sin, cos, PI, abs, min, max, atan2 } = Math; const REST = LONG - 1.6; const TEAM = 3.35; const DECK = lay(BRIDGE[0] - 6.4, BRIDGE[1]) + 0.05; const V = new THREE.Vector3(); const U = new THREE.Vector3();
const road = (x: number, z: number): number => { const y = lay(x, z); if (abs(z - BRIDGE[1]) > 4) return y; const k = 1 - soft(5.2, 7.4, abs(x - BRIDGE[0])); return y + (DECK - y) * k; };
const at = (s: number, o: THREE.Vector3): THREE.Vector3 => ROUTE.getPointAt((((s % LONG) + LONG) % LONG) / LONG, o);
const wheel = (r: number): Part[] => [O(r, 0.035, 0, 0, 0, '#c9503f', 20, { e: [0, 90, 0] }), C(0.07, 0.12, 0, -0.06, 0, '#7a4f35', 9, { e: [0, 0, 90] }), ...Array.from({ length: 5 }, (_, i): Part => { const a = i / 5 * PI + 0.01; return T(0.018, [[0, cos(a) * r, sin(a) * r], [0, -cos(a) * r, -sin(a) * r]], '#e2b45c', 1); })];
export class Sleigh {
  readonly car: THREE.Group; private s = REST; private v = 0; private want = 0; private fast = false; private on = false; private wait = false; private horses: HorseView[] = []; private seats: Seat[]; private box: Seat; private wheels: THREE.Group[] = []; private crew: Person[] = []; private shots: string[] = []; private cheer = 0; private far = 0; private beat = 0; private ropes: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>; private pull = 0; private aside = 0; private rest = 5; private head = 0; private y = 0; private tip = 0;
  constructor(readonly g: Play, readonly game: Game, private season: Season) {
    const white = season === 'winter'; const red = white ? '#c8403c' : '#2f7a70'; const trim = '#e2b45c'; const pad = white ? '#8f2f38' : '#f0dfc0'; const { p } = g; const P: [number, number, number][] = white ? [[-1.25, 0.62, 1.52], [-1.05, 0.46, 1.4], [-0.6, 0.4, 1.16], [-0.1, 0.38, 0.92], [0.4, 0.38, 0.86], [0.95, 0.4, 0.98], [1.25, 0.5, 1.2], [1.42, 0.66, 1.36]] : [[-1.3, 0.5, 1.06], [1.3, 0.5, 1.06]];
    this.car = g.make([
      ...(white ? [...[-1, 1].flatMap((s) => [T(0.03, [[s * 0.78, 0.05, -1.45], [s * 0.78, 0.045, 0.9], [s * 0.78, 0.1, 1.4], [s * 0.78, 0.32, 1.72], [s * 0.78, 0.62, 1.7], [s * 0.78, 0.7, 1.5]], trim, 14), ...[-0.9, 0.0, 0.85].flatMap((z) => [-0.14, 0.14].map((o) => T(0.024, [[s * 0.78, 0.05, z + o], [s * 0.7, 0.42, z]], '#8a5a3c', 0)))]), B(1.7, 0.05, 1.9, 0, 0.42, 0.08, '#8a5a3c')] : [B(1.96, 0.08, 2.7, 0, 0.44, 0, W.log[1]!), B(0.12, 0.12, 2.4, 0, 0.36, 0, W.timber), B(1.96, 0.06, 0.08, 0, 1.04, -1.3, trim), ...[-1, 1].flatMap((s) => [-0.9, 0, 0.9].map((z) => B(0.06, 0.6, 0.09, s * 0.98, 0.46, z, trim))), B(0.7, 0.36, 0.3, -0.5, 0.48, -1.12, '#e6c46e'), B(0.6, 0.3, 0.3, 0.5, 0.48, -1.12, '#f0d488')]),
      B(1.86, 0.08, 0.5, 0, 0.7, -0.62, W.log[2]!, { r: 0.02 }), B(1.8, 0.08, 0.46, 0, 0.77, -0.6, pad, { r: 0.03 }), B(1.86, 0.5, 0.09, 0, 0.82, -0.9, white ? red : W.log[1]!, { r: 0.03, e: [-8, 0, 0] }), B(1.7, 0.36, 0.05, 0, 0.88, -0.84, pad, { r: 0.02, e: [-8, 0, 0] }),
      B(1.3, 0.08, 0.42, 0, 0.92, 0.66, W.log[2]!, { r: 0.02 }), B(1.2, 0.06, 0.38, 0, 0.99, 0.66, pad, { r: 0.02 }), B(1.2, 0.5, 0.3, 0, 0.44, 0.66, white ? red : W.log[1]!), B(1.76, 0.34, 0.06, 0, 0.5, 0.02, '#c9503f', { r: 0.03 }), B(1.765, 0.05, 0.062, 0, 0.6, 0.021, '#fff1df', { r: 0.02 }),
      T(0.035, [[0, 0.5, 1.3], [0, 0.72, 2.2], [0, 0.98, 4.35]], W.log[2]!, 6), B(1.5, 0.07, 0.07, 0, 0.6, 1.72, W.timber, { r: 0.02 }), ...[-1, 1].flatMap((s) => [T(0.014, [[s * 0.92, 0.9, 1.1], [s * 0.96, 1.52, 1.12]], W.iron, 0), B(0.11, 0.17, 0.11, s * 0.96, 1.5, 1.12, '#ffe3a4', { g: 'glow' }), B(0.15, 0.04, 0.15, s * 0.96, 1.67, 1.12, W.iron)]),
    ]); this.car.userData.ride = true;
    const side = mold((m) => { m.fade = 0; for (const s of [-1, 1]) { const q = (a: P3, b: P3, c: P3, d: P3, col: string): void => { if (s > 0) m.quad(a, b, c, d, col); else m.quad(d, c, b, a, col); }; const [o, n, r] = [s * 0.99, s * 0.93, s * 0.02]; for (let i = 0; i + 1 < P.length; i++) { const [z0, l0, h0] = P[i]!; const [z1, l1, h1] = P[i + 1]!; q([o, l1, z1], [o, l0, z0], [o, h0, z0], [o, h1, z1], red); q([n, l0, z0], [n, l1, z1], [n, h1, z1], [n, h0, z0], W.log[1]!); q([o + r, h1, z1], [o + r, h0, z0], [n - r, h0, z0], [n - r, h1, z1], trim); q([o + r, h1 - 0.07, z1], [o + r, h0 - 0.07, z0], [o + r, h0, z0], [o + r, h1, z1], trim); } }
      const board = (z0: number, y0: number, z1: number, y1: number): void => { m.quad([-0.99, y0, z0], [0.99, y0, z0], [0.99, y1, z1], [-0.99, y1, z1], red); m.quad([0.99, y0, z0 - 0.03], [-0.99, y0, z0 - 0.03], [-0.99, y1, z1 - 0.03], [0.99, y1, z1 - 0.03], W.log[1]!); }; const [zb, lb, hb] = P[0]!; m.quad([0.99, lb, zb], [-0.99, lb, zb], [-0.99, hb, zb], [0.99, hb, zb], red); m.quad([-0.99, lb, zb + 0.05], [0.99, lb, zb + 0.05], [0.99, hb, zb + 0.05], [-0.99, hb, zb + 0.05], W.log[1]!); if (white) { board(1.0, 0.4, 1.42, 0.68); board(1.42, 0.68, 1.42, 1.28); } else board(1.3, 0.5, 1.3, 1.06); });
    this.car.add(plant(g, side)); if (!white) for (const [x, z, r] of [[-1.1, -0.85, 0.46], [1.1, -0.85, 0.46], [-1.1, 0.95, 0.4], [1.1, 0.95, 0.4]] as const) { const q = g.make(wheel(r), this.car); q.position.set(x, r + 0.035, z); this.wheels.push(q); }
    this.seats = [0, -0.6, 0.6].map((x) => ({ on: this.car, p: [x, 0.85, -0.6] as P3, ry: 0, who: null })); this.box = { on: this.car, p: [0, 1.05, 0.68], ry: 0, who: null };
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 6 * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.ropes = g.add(new THREE.LineSegments(lg, g.keep(new THREE.LineBasicMaterial({ color: '#4a3024' })))); this.ropes.frustumCulled = false;
    let gone = false; p.leave(() => { gone = true; if (this.on) this.off(); this.box.who?.doll.group.removeFromParent(); for (const h of this.horses) h.dispose(); });
    void Promise.all((['palomino', 'chestnut'] as const).map((coat, i) => HorseView.make({ ...PLAIN, breed: 'cob', coat, mark: i ? 'blaze' : 'star', bridle: 'western', leather: '#4a2f22', over: 'garland', ribbon: '#c8403c', touch: white ? 'bow' : 'flowers' }, true))).then((l) => { if (gone) { for (const h of l) h.dispose(); return; } this.horses = l; for (const h of l) { h.ground = road; h.ridden = true; h.shine = 0.8; g.root.add(h.group); } this.team(0, 0, true); }).catch(() => { /* on a device that never fetched them the sleigh waits without them */ });
    const { look } = mtFolk(season, { spot: 'ranch', guy: true, old: true, chance: () => 0.37 }); const { outfit } = mtFolk(season, { spot: 'ranch', guy: true, chance: () => 0.61 }); g.join(look, outfit, [20.5, 1.2], 0, (q) => { this.man = q; seatIn(q, this.box); q.doll.tune = (f) => { f.arm.forEach((a) => { a.h = [0.1, 0.72, 0.27]; a.e = [0.9, -0.5, -0.5]; a.f = [-0.3, 0, 1]; a.n = [0, -1, 0]; }); }; }); this.place(0, 0);
  }
  man: Person | null = null; /** A photo has its own view. */ private still = false;
  get riding(): boolean { return this.on || this.wait; }
  start(): void {
    const { w } = this.g; if (this.riding || this.game.id) return; this.wait = true; w.busy = true; sfx.pop(); nicker(); void w.blink(() => {
      this.wait = false; this.on = true; this.s = REST; this.v = 0; this.want = 4.1; this.fast = false; this.far = 0; this.pull = this.aside = 0; this.shots = []; w.me.doll.give(null); w.hidePins(true); seatIn(w.me, this.seats[0]!); this.crew = w.life.meeting.board().slice(0, 2); this.crew.forEach((q, i) => seatIn(q, this.seats[i + 1]!));
      this.game.hud.show([{ pic: 'mv-bell', label: 'Bells', tap: () => this.bells() }, { pic: 'mv-wave', label: 'Wave', tap: () => this.wave() }, { pic: 'mv-trot', label: 'Faster', lit: () => this.fast, tap: () => { this.fast = !this.fast; this.want = this.fast ? 6.4 : 4.1; sfx.pop(); if (this.fast) snort(0.4); } }, { pic: 'camera', label: 'Photo', tap: () => this.photo() }], { pic: 'mv-off', label: 'Get off', tap: () => { sfx.pop(); this.leave(); } });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_p, dx) => { this.pull = max(-1, min(1, this.pull - dx / 220)); } }; this.place(0, 0); this.view(1e6);
    });
  }
  private riders(): Person[] { return [this.g.w.me, ...this.crew]; }
  private bells(): void { [1568, 1976, 1760, 2093, 1568, 1976, 2349, 2093].forEach((f, i) => tone(f, f * 0.995, 0.22, 0.03, 'sine', i * 0.11)); this.horses.forEach((h) => h.shakeHead()); const c = this.car.position; this.g.fx.burst([c.x, c.y + 1.9, c.z], { n: 10, cols: ['#ffd95e', '#fff3c4'], up: 1.6, out: 1.2 }); }
  private wave(): void { const eye = this.g.w.cam.position.clone(); for (const q of this.riders()) { q.doll.pose = 'wave'; q.doll.lookAt(eye); } this.cheer = 2.2; sfx.giggle(); }
  private photo(): void { if (this.shots.length > 3) this.shots.shift(); const p = this.car.position; /* As far round to their faces as the woods go: behind the camera's back there is no valley. */ const h = atan2(sin(this.head), cos(this.head)); const a = cos(h) > 0.3 ? max(-1.1, min(1.1, h + (h > 0 ? -0.72 : 0.72))) : (h > 0 ? 1.2 : -1.2); const eye = new THREE.Vector3(p.x + sin(a) * 10, p.y + 2, p.z + cos(a) * 10); for (const q of this.riders()) { q.doll.pose = 'laugh'; q.doll.lookAt(eye); } this.cheer = 1.6; this.still = true; this.shots.push(snap(this.g.w, { at: [p.x - sin(this.head) * 0.1, p.y + 1.9, p.z - cos(this.head) * 0.1], tall: 5.6, wide: 0, yaw: a * 180 / PI, pitch: 7, clear: 4.5 })); this.still = false; sfx.camera(); }
  leave(): void { if (!this.on || this.wait) return; this.wait = true; const l = this.shots; const { w } = this.g; void w.blink(() => { this.off(); if (l.length) w.sheet('mt-photos', { urls: l }); }); }
  private off(): void { const { w } = this.g; this.on = this.wait = false; w.extraLamps.length = 0; this.game.hud.hide(); for (const q of this.riders()) q.doll.lookAt(null); seatOut(w, this.seats[0]!, [21.2, 1.7]); for (const i of [1, 2]) seatOut(w, this.seats[i]!, [21.2 + (i === 1 ? -1.1 : 1.1), 2.1]); for (const m of w.life.meeting.mates) m.own = 3; this.crew = []; w.busy = false; this.s = REST; this.v = 0; this.want = 0; this.place(0, 0); this.team(0, 0, true); this.g.end(); }
  /** Where the sleigh is now. */
  private place(dt: number, t: number): void {
    at(this.s - 0.95, U); at(this.s + 0.95, V); const [y0, y1] = [road(U.x, U.z), road(V.x, V.z)]; this.head = atan2(V.x - U.x, V.z - U.z); const x = (U.x + V.x) / 2; const z = (U.z + V.z) / 2; const y = (y0 + y1) / 2 + 0.02; const k = dt ? min(1, dt * 9) : 1; this.y += (y - this.y) * k; this.tip += (-atan2(y1 - y0, 1.9) - this.tip) * k; const j = min(1, this.v / 4); this.car.position.set(x, this.y + sin(t * 7.3) * 0.006 * j, z); this.car.rotation.set(this.tip + sin(t * 3.1) * 0.006 * j, this.head, sin(t * 2.3) * 0.010 * j, 'YXZ'); this.car.updateMatrix(); for (const q of this.wheels) q.rotation.x += this.v * dt / 0.45;
  }
  private team(dt: number, t: number, still = false): void {
    at(this.s + TEAM - 0.5, U); at(this.s + TEAM + 0.5, V); const a = atan2(V.x - U.x, V.z - U.z); const [mx, mz] = [(U.x + V.x) / 2, (U.z + V.z) / 2]; at(this.s + TEAM + 1.5, U); const b = atan2(U.x - V.x, U.z - V.z); const turn = atan2(sin(b - a), cos(b - a)) * this.v;
    this.horses.forEach((h, i) => { const o = i ? -0.56 : 0.56; h.group.position.x = mx + cos(a) * o; h.group.position.z = mz - sin(a) * o; h.group.rotation.y = a; h.speed = this.v; h.turn = turn; if (still) h.snap(); h.group.visible = this.on || abs(this.g.w.me.x - 25) < 13; if (h.group.visible || still) h.update(dt, t + i * 0.37); });
    // Reins to the driver's hands, traces to the sleigh.
    const pos = this.ropes.geometry.getAttribute('position') as THREE.BufferAttribute; this.ropes.visible = !!this.horses[0]?.group.visible; if (!this.ropes.visible) return; const c = this.car.matrixWorld; this.car.updateMatrixWorld(); const put = (n: number, p: THREE.Vector3): void => { pos.setXYZ(n, p.x, p.y, p.z); };
    this.horses.forEach((h, i) => { h.group.updateMatrixWorld(); const q = h.group.matrixWorld; const s = i ? -1 : 1; for (const j of [0, 1]) { const n = (i * 2 + j) * 6; const e = j ? -1 : 1; put(n, V.copy(h.bit[j]!).applyMatrix4(q)); U.set(s * 0.35 + e * 0.1, 1.3, 2.0).applyMatrix4(c); put(n + 1, U); put(n + 2, U); put(n + 3, V.set(s * 0.1, 1.68, 0.96).applyMatrix4(c)); put(n + 4, V.set(e * 0.27, 0.92, 0.32).applyMatrix4(q)); put(n + 5, V.set(s * 0.56 + e * 0.16, 0.64, 1.74).applyMatrix4(c)); } }); pos.needsUpdate = true;
  }
  /** From in front and to one side: when they come home, everybody's face is in the picture. */
  private yaw(): number { return 54 * sin(this.head) + 30 * cos(this.head) + this.aside * 26; }
  private view(dt: number): void { const { w } = this.g; const tl = this.game.tall; this.aside += (this.pull - this.aside) * min(1, dt * 4); const p = this.car.position; const o = tl ? 0.5 : 1.4; w.focus = { at: new THREE.Vector3(p.x + sin(this.head) * o, p.y + (tl ? 3.0 : 2.0), p.z + cos(this.head) * o), tall: tl ? 9.6 : 6.2, yaw: this.yaw(), pitch: tl ? 9 : 4, clear: tl ? 4.8 : 4.2, ease: 1e4, far: 1500 }; }
  step(dt: number, t: number): void {
    const { w } = this.g; if (this.on) {
      w.busy = true; this.game.hud.tick(); const left = LONG - 0.1 - this.far; const go = min(this.want, 0.5 + left * 0.45); this.v += (go - this.v) * min(1, dt * (go > this.v ? 0.7 : 1.6)); const d = this.v * dt; this.s += d; this.far += d; this.game.hud.meter(this.far / LONG); this.place(dt, t); if (!this.still) this.view(dt); w.extraLamps.length = 0; const p = this.car.position; if (night()) { const a = this.yaw() * PI / 180; w.extraLamps.push({ at: new THREE.Vector3(p.x + sin(a) * 1.6, p.y + 2.3, p.z + cos(a) * 1.6), col: '#ffcf8f', r: 5.5 }, { at: new THREE.Vector3(p.x + sin(this.head + 0.6) * 1.7, p.y + 2.3, p.z + cos(this.head + 0.6) * 1.7), col: '#ffcf8f', r: 3 }); }
      if ((this.beat += this.v * dt * (this.v > 5 ? 1.15 : 1.35)) > 1) { this.beat = 0; hoof(abs(p.x - BRIDGE[0]) < 6 && p.z < -58 ? 'wood' : this.season === 'winter' ? 'snow' : 'path', 0.5); if (this.season === 'winter') { tone(2093 + Math.random() * 300, 2050, 0.09, 0.012); this.g.fx.burst([p.x + sin(this.head) * 1.7, p.y + 0.1, p.z + cos(this.head) * 1.7], { n: 3, cols: ['#ffffff', '#e6f0ff'], up: 0.8, out: 0.9, size: 0.07, secs: 0.7 }); } }
      if (this.cheer > 0 && (this.cheer -= dt) <= 0) for (const q of this.riders()) { q.doll.pose = 'sit'; q.doll.lookAt(null); } if (this.far > LONG * 0.3) this.game.stamp('sleigh', 20, 1); if (left < 0.6) this.leave();
    } else if ((this.rest -= dt) < 0) { this.rest = 5 + Math.random() * 7; const h = this.horses[Math.random() < 0.5 ? 0 : 1]; if (h?.group.visible) { if (Math.random() < 0.5) h.swishTail(); else h.shakeHead(); } }
    if (this.man) { this.man.doll.group.visible = this.on || abs(w.me.x - 24) < 11; detail(this.man.doll.group, false, 1.6); } const close = !this.on && Math.hypot(w.me.x - 25, w.me.z) < 4; for (const h of this.horses) h.lookAt(close ? V.set(w.me.x, 1.4, w.me.z) : null); this.team(dt, t); this.ropes.material.color.set('#4a3024').multiply(light.uAmbient.value); void S;
  }
}
