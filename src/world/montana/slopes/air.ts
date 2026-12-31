import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { calm } from '../../../view/calm';
import { toyTown } from '../../../view/material';
import { dice, mold, Mold } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { Crowd, holder, night, snap, seatIn, seatOut, type Hud, type Knob, type Seat } from '../../rides/kit';
import { aspens, drifts, flowers, Glow, grass, mix, pines, plant, rocks, season, shades, skin, soft, strew, turf, type P3 } from '../nature';
import { rgb } from '../../drive/mesh';
import { BARK, HONEY, IRON, log, SLATE } from './build';
import { COLS, kit, PALS, Rider } from './gear';

/** Over the trees: up on a chair with friends, and down on the zip line. The slope climbs to the right; the camera looks at faces, with the mountains behind them. */
const { sin, cos, PI, min, max } = Math; const X0 = 700; export const LONG = 150;
const slope = (x: number): number => 0.3 * (x - 9 * soft(-6, 26, x) * (1 - soft(0, 40, x) * 0)) * soft(-14, 12, x) + 0.9 * sin(x * 0.09) * soft(0, 20, x);
const lie = (x: number, z: number): number => slope(x) + (z < 0 ? 0.05 * -z + 0.0011 * z * z : -0.24 * z) + 0.4 * sin(x * 0.21 + z * 0.3) * soft(2, 8, Math.abs(z));
const cable = (x: number): number => slope(x) + 8; const zip = (x: number): number => slope(x) + 11.6 - 1.6 * sin(PI * x / LONG);
/** A chair for three, hanging from y 0, its front along +z. */
export const chairs = (): Mold => mold((m) => { m.fade = 0; for (let i = 0; i < 4; i++) m.box(2.0, 0.045, 0.1, 0, -2.42, -0.17 + i * 0.115, i % 2 ? HONEY : '#c98d55', { under: true }); for (let i = 0; i < 3; i++) m.box(2.0, 0.12, 0.05, 0, -2.2 + i * 0.17, -0.27 - i * 0.02, i % 2 ? HONEY : '#c98d55', { under: true }); for (const s of [-1, 1]) { log(m, [s * 1.02, -2.4, 0.2], [s * 1.02, -2.4, -0.26], 0.03, '#3f6f76', 5); log(m, [s * 1.02, -2.4, -0.26], [s * 1.02, -1.55, -0.32], 0.03, '#3f6f76', 5); log(m, [s * 1.02, -1.55, -0.32], [s * 0.1, -1.2, -0.3], 0.03, '#3f6f76', 5); } log(m, [0, -1.24, -0.3], [0, -0.5, -0.3], 0.045, '#3f6f76', 6); log(m, [0, -0.52, -0.3], [0, 0.02, 0], 0.045, '#3f6f76', 6); m.box(0.12, 0.12, 0.4, 0, -0.06, 0, IRON, { under: true }); });
type Mode = 'lift' | 'zip'; const V = new THREE.Vector3();
export interface AirEnd { photos: string[]; top: boolean }
export class Air {
  readonly root: THREE.Group; private lines: THREE.Group; private wires: THREE.Group; private hero: THREE.Object3D; private rest: THREE.InstancedMesh; private hold: THREE.Object3D[] = []; private crowd: Crowd; private seats: Seat[]; private glow = new Glow(); private riders: Rider[] = []; private crew: Person[] = []; private yaw = 0; private pull = 0; private shots: string[] = []; private joy = 0; private spin = 0; private v = 0; private x = 0; mode: Mode | null = null; private wait = false; private hum = 0; private still = false; then: (e: AirEnd) => void = () => {};
  constructor(readonly g: Play, readonly hud: Hud, readonly far: THREE.Object3D) {
    const root = this.root = g.add(new THREE.Group()); root.position.x = X0; root.visible = false; this.lines = new THREE.Group(); this.wires = new THREE.Group(); root.add(this.lines, this.wires); this.land();
    const one = g.add(new THREE.Mesh(chairs().geometry(), toyTown), this.lines); this.hero = holder(g, this.lines); this.hero.add(one); const n = 14; this.rest = g.add(new THREE.InstancedMesh(one.geometry, toyTown, n), this.lines); this.rest.frustumCulled = false; for (let i = 0; i < n; i++) this.hold.push(holder(g, this.lines));
    // Painted guests follow the chairs; they are drawn next to the group, so their holders must not be moved by it twice.
    this.crowd = new Crowd(g, this.hold.flatMap((on, i): Seat[] => (i % 4 === 3 ? [] : [{ on, p: [-0.5, -2.36, -0.02], ry: 0, who: null }, { on, p: [0.45, -2.36, -0.02], ry: 0, who: null }])), [X0 + 75, 25, 0], 120); this.seats = [0, 0.66, -0.66].map((x) => ({ on: this.hero, p: [x, -2.36, -0.02] as P3, ry: x * -14, who: null })); g.p.leave(() => { if (this.mode) this.off(); });
  }
  private land(): void {
    const { g, root } = this; const s = season(); const cold = s === 'winter'; const [t1, t2] = turf(s).map(rgb); const white = [250, 252, 255]; const blue = [205, 220, 247];
    const paint = (x: number, z: number): number[] => { const n = 0.5 + 0.28 * sin(x * 0.5 + z * 0.4) + 0.22 * sin(x * 0.19 - z * 0.7 + 2); let q = cold ? mix(white, blue, n * 0.75) : mix(t1!, t2!, n); if (s === 'spring' && sin(x * 0.3 + z * 0.4) + sin(x * 0.8 - z * 0.3) > 0.1) q = mix(q, white, 0.95); return q; };
    const zs = [26, 18, 12, 8, 5, 2.5, 0, -2.5, -5, -8, -12, -17, -23, -31, -42, -56, -75, -100].reverse(); const d = dice(5);
    for (let i = -3; i < 7; i++) {
      const [a, b] = [i * 26, i * 26 + 26]; const m = new Mold(); m.fade = 0; const nx = 11; const at = (e: number, j: number): P3 => { const x = a + 26 * e / nx; const z = zs[j]!; return [x, lie(x, z), z]; }; skin(m, nx, zs.length - 1, at, (e, j) => { const q = at(e, j); return paint(q[0], q[2]); }, 6); const o = { ground: lie }; const up = i >= 0;
      const near = strew(up ? 9 : 4, [a, -17, b, -5], { seed: i + 60, gap: 2.4 }); shades(m, near, { size: 3.6, ground: lie, col: paint }); pines(m, near, { size: 6.2, ...o, seed: 1 }); if (up) { pines(m, strew(4, [a, -4.4, b, 2.5], { seed: i + 70, gap: 3 }), { size: 3.1, ...o }); pines(m, strew(4, [a, 3.5, b, 8.5], { seed: i + 80, gap: 3 }), { size: 3, ...o, how: 'mid' }); } pines(m, strew(13, [a, -34, b, -17], { seed: i + 90, gap: 2 }), { size: 7, ...o, how: 'mid' }); const wood = strew(64, [a, -98, b, -34], { seed: i + 100, gap: 2 }); const leafy = (q: readonly number[]): boolean => season() !== 'winter' && Math.sin(q[0]! * 0.13 + 2) + Math.sin(q[1]! * 0.12 + q[0]! * 0.06) > 0.7; pines(m, wood.filter((q) => !leafy(q)), { size: 7.4, ...o, how: 'far' }); aspens(m, wood.filter(leafy), { size: 6, ...o, how: 'far' });
      aspens(m, strew(up ? 3 : 2, [a, -12, b, -3.5], { seed: i + 110, gap: 3 }), { size: 5, ...o }); rocks(m, strew(4, [a, -8, b, 4], { seed: i + 120 }), { size: 1.1, ...o }); flowers(m, strew(26, [a, -7, b, 4], { seed: i + 130 }), { size: 0.75, ...o }); grass(m, strew(14, [a, -7, b, 5], { seed: i + 140 }), { size: 0.6, ...o }); if (cold || s === 'spring') drifts(m, strew(3, [a, -6, b, 4], { seed: i + 150 }), { size: 3.2, high: 0.4, ...o });
      // A few cabins down in the valley, warm at night.
      if (!up) for (let q = 0; q < 2; q++) { const [x, z] = [a + 5 + d() * 16, -9 - d() * 12]; const y = lie(x, z); m.box(4, 2, 3, x, y - 0.2, z, HONEY); m.gable(4, 3, 1.7, x, y + 1.8, z, SLATE, BARK, { over: 0.5 }); for (const e of [-1, 1]) m.box(0.8, 0.8, 0.06, x + e, y + 0.7, z + 1.5, '#ffd693', { kind: 'pane' }); m.box(0.5, 1.6, 0.5, x + 1.2, y + 2.4, z - 0.4, '#9b9298'); this.glow.add(x, y + 1.1, z + 1.8, 4); }
      plant(g, m, root);
    }
    const t = new Mold(); t.fade = 0; for (let x = 8; x < LONG + 20; x += 26) { const y = lie(x, 0); t.cyl(0.26, 0.17, cable(x) + 0.5 - y, x, y - 0.1, -1.7, '#3f6f76', 9); t.box(0.22, 0.24, 4.4, x, cable(x) + 0.36, -1.7, '#3f6f76', { under: true }); for (const z of [0, -3.4]) t.box(1.7, 0.14, 0.14, x, cable(x) + 0.1, z, IRON, { under: true }); t.box(0.3, 0.05, 0.3, x, cable(x) + 0.62, -1.7, IRON); this.glow.add(x, cable(x) + 0.1, -1.4, 3.4); } for (const z of [0, -3.4]) for (let x = -10; x < LONG + 24; x += 4) log(t, [x, cable(x), z], [x + 4, cable(x + 4), z], 0.03, IRON, 4); plant(g, t, this.lines); this.glow.done(g, root);
    const q = new Mold(); q.fade = 0; for (const z of [0, -2.6, -5.2]) for (let x = -4; x < LONG + 8; x += 6) log(q, [x, zip(x), z], [x + 6, zip(x + 6), z], 0.022, IRON, 4); for (const x of [LONG + 4, -4]) for (const z of [1.6, -6.8]) log(q, [x, lie(x, z) - 0.4, z], [x, zip(x) + 0.5, z], 0.16, HONEY); for (const x of [LONG + 4, -4]) log(q, [x, zip(x) + 0.1, 2], [x, zip(x) + 0.1, -7.2], 0.15, BARK); plant(g, q, this.wires);
  }
  get on(): boolean { return this.mode !== null; }
  private tall(): boolean { const c = this.g.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  /** `hide`: what is put away while they are up here. */
  start(mode: Mode, then: (e: AirEnd) => void): void {
    const { w } = this.g; if (this.mode || this.wait) return; this.wait = true; w.busy = true; this.then = then; sfx.door(); void w.blink(() => {
      this.wait = false; this.mode = mode; this.root.visible = true; this.lines.visible = mode === 'lift'; this.wires.visible = mode === 'zip'; this.shots = []; this.pull = this.joy = this.spin = 0; this.v = mode === 'lift' ? 3.8 : 2; this.x = mode === 'lift' ? 5 : LONG - 1; this.yaw = this.mid(); w.hidePins(true); w.me.doll.give(null); w.me.halt(); this.crew = w.life.meeting.board().slice(0, 2);
      if (mode === 'lift') [w.me, ...this.crew].forEach((q, i) => { const s = this.seats[i]!; if (season() === 'winter' || season() === 'spring') { const r = new Rider(this.g, q, i ? PALS[i - 1]! : kit, 'chair', false, this.hero); seatIn(q, s); q.doll.pose = 'sit'; this.riders.push(r); } else { seatIn(q, s); q.doll.pose = 'sit'; } });
      else this.riders = [w.me, ...this.crew].map((q, i) => { const r = new Rider(this.g, q, i ? PALS[i - 1]! : kit, 'zip', false, this.root); const m = new Mold(); m.fade = 0; const c = COLS[i ? PALS[i - 1]!.col : kit.col]!; for (const s of [-1, 1]) { log(m, [s * 0.13, 0.12, 0.02], [s * 0.1, 0.75, 0.2], 0.018, c, 4); log(m, [s * 0.1, 0.75, 0.2], [0, 1.62, 0.12], 0.018, c, 4); } log(m, [0, 1.6, 0.12], [0, 2.05, 0], 0.022, IRON, 5); m.box(0.07, 0.16, 0.34, 0, 2.03, 0, '#e8b04a', { under: true }); m.cyl(0.06, 0.06, 0.05, 0, 2.14, 0, IRON, 8); r.box.add(new THREE.Mesh(m.geometry(), toyTown)); return r; });
      const wave: Knob = { pic: 'ms-wave', label: 'Wave', tap: () => { this.pose('wave', 2.2); sfx.giggle(); w.say(w.me, ['heart'], 1.5); } }; const cam: Knob = { pic: 'camera', label: 'Photo', big: true, tap: () => this.photo() };
      this.hud.show(mode === 'lift' ? [wave, cam, { pic: 'ms-top', label: 'To the top', tap: () => { sfx.pop(); this.end(true); } }] : [{ pic: 'ms-arms', label: 'Arms up', tap: () => { this.joy = 2.6; sfx.giggle(); } }, { pic: 'ms-spin', label: 'Spin', tap: () => { if (this.spin <= 0) { this.spin = 1; sfx.whoosh(); } } }, cam], { pic: 'ms-off', label: 'Get off', tap: () => { sfx.pop(); this.end(false); } });
      w.grab = { down: () => true, tap: () => true, up: () => {}, drag: (_p, dx) => { this.pull = max(-1, min(1, this.pull - dx / 190)); } }; this.place(0, 0); this.look(1e6);
    });
  }
  private pose(p: 'wave' | 'laugh', secs: number): void { if (this.mode === 'lift') for (const q of [this.g.w.me, ...this.crew]) q.doll.pose = p; this.joy = secs; }
  private mid(): number { return this.mode === 'lift' ? 36 : -17; }
  private view(): { at: P3; tall: number; pitch: number } { const p = this.hero.position; const up = this.tall(); if (this.mode === 'lift') return { at: [X0 + p.x - (up ? 0 : 0.6), p.y - 1.75 + (up ? 0.9 : 0.5), p.z], tall: up ? 7.6 : 5.2, pitch: 5 }; return { at: [X0 + this.x + (up ? 0.2 : 0.6), zip(this.x) - 1.1 + (up ? 0.6 : 0.3), -0.8], tall: up ? 7.8 : 5.4, pitch: 1.5 }; }
  private photo(): void { const { w } = this.g; if (this.shots.length > 3) this.shots.shift(); if (this.mode === 'lift') this.pose('laugh', 1.6); else this.joy = 1.6; const v = this.view(); for (const r of this.riders) r.joy = 1; this.still = true; this.shots.push(snap(w, { at: v.at, tall: 6.2, wide: 0, yaw: this.yaw, pitch: v.pitch, clear: 3 })); this.still = false; sfx.camera(); }
  end(top: boolean): void { const { w } = this.g; if (!this.mode || this.wait) return; this.wait = true; const photos = this.shots; void w.blink(() => { this.off(); this.then({ photos, top }); }); }
  private off(): void {
    const { w } = this.g; const lift = this.mode === 'lift'; this.mode = null; this.wait = false; w.extraLamps.length = 0; this.hud.hide(); if (lift) for (const s of this.seats) seatOut(w, s, [w.me.x, w.me.z]); for (const r of this.riders) { r.off(); } this.riders = []; this.crew = []; for (const m of w.life.meeting.mates) m.own = 3; this.root.visible = false; this.far.position.set(0, 0, 0); this.far.rotation.y = 0; w.busy = false; this.g.end();
  }
  private place(dt: number, t: number): void {
    const still = calm(); if (this.mode === 'lift') { const put = (o: THREE.Object3D, x: number, z: number, down: boolean, i: number): void => { o.position.set(x, cable(x), z); o.rotation.set(0, down ? -PI / 2 : PI / 2, 0); if (!still) o.rotation.z = sin(t * 0.9 + i) * 0.015; o.updateMatrix(); }; this.x += this.v * dt; put(this.hero, this.x, 0, false, 0); this.hold.forEach((o, i) => { const down = i > 6; const k = down ? i - 7 : i; const L = 7 * 22; const x = down ? ((k * 22 - this.x) % L + L) % L : ((this.x + (k + 1) * 22) % L + L) % L; put(o, x - 2, down ? -3.4 : 0, down, i); if (!down && Math.abs(x - 2 - this.x) < 4) o.position.y = -400, o.updateMatrix(); this.rest.setMatrixAt(i, o.matrix); }); this.rest.instanceMatrix.needsUpdate = true; for (const o of this.hold) { o.position.x += X0; o.updateMatrix(); } this.crowd.step(); return; }
    const u = 1 - this.x / LONG; const want = u < 0.12 ? 7 : u > 0.86 ? 4.5 : 10.5; this.v += (want - this.v) * min(1, dt * 0.9); this.x -= this.v * dt; this.riders.forEach((r, i) => { const x = this.x + [0, 1.5, 2.7][i]!; const z = [0, -2.6, -5.2][i]!; const s = still ? 0.3 : 1; r.box.position.set(x, zip(x) - 2.05, z); r.box.rotation.order = 'YXZ'; r.box.rotation.set(sin(t * 1.3 + i) * 0.05 * s, -PI / 2 + 0.25 * sin(t * 0.7 + i * 2) * s + (this.spin > 0 && (!i || this.spin < 0.8) ? (1 - this.spin) ** 1 * 2 * PI : 0), sin(t * 1.1 + i * 2) * 0.05 * s); r.joy += ((this.joy > i * 0.25 ? 1 : 0) - r.joy) * min(1, dt * 6); }); this.spin = max(0, this.spin - dt / 1.5);
    if ((this.hum -= dt) < 0) { this.hum = 0.28; tone(210 + this.v * 16, 200 + this.v * 16, 0.32, 0.012, 'triangle'); if (Math.random() < 0.3) sfx.whoosh(); }
  }
  private look(dt: number): void { const { w } = this.g; const v = this.view(); this.yaw += (this.mid() + this.pull * 34 - this.yaw) * min(1, dt * 4); w.focus = { at: new THREE.Vector3(...v.at), tall: v.tall, yaw: this.yaw, pitch: v.pitch, ease: 1e7, clear: 4.5, far: 1500 }; const p = this.hero.position; const [x, y] = this.mode === 'lift' ? [p.x, p.y] : [this.x, zip(this.x)]; this.far.position.set(X0 + x * 0.94, y - 9 - y * 0.12, 0); this.far.rotation.y = this.mid() * PI / 180; }
  step(dt: number, t: number): void {
    if (!this.mode || this.still) return; const { w } = this.g; w.busy = true; for (const m of w.life.meeting.mates) m.own = 3; this.glow.step(); this.place(dt, t); this.look(dt); for (const r of this.riders) r.step(); w.extraLamps.length = 0; if (night()) { const v = this.view(); w.extraLamps.push({ at: V.set(v.at[0] + sin(this.yaw * PI / 180) * 2.4, v.at[1] + 0.8, v.at[2] + cos(this.yaw * PI / 180) * 2.4).clone(), col: '#ffd9a4', r: 6 }); } if (this.joy > 0 && (this.joy -= dt) <= 0 && this.mode === 'lift') for (const q of [w.me, ...this.crew]) q.doll.pose = 'sit';
    if (!this.wait && (this.mode === 'lift' ? this.x > LONG - 6 : this.x < 4)) this.end(true);
  }
}
