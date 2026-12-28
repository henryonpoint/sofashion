import * as THREE from 'three';
import { fitLook, type Look } from '../../../game/look';
import type { Outfit } from '../../../game/outfit';
import { smooth, type StopDef } from '../../../game/roads';
import type { Part, Spot2, Vec3 } from '../../../game/types';
import { toyTown, world as light } from '../../../view/material';
import type { Pose } from '../../../view/doll';
import type { Person } from '../../person';
import { Hud } from '../../rides/kit';
import { around } from '../../sky';
import type { Company } from '../along';
import type { Driving } from '../index';
import { Mold } from '../mesh';
import './stops.css';

export interface Look2 { at: Vec3; tall: number; wide?: number; yaw: number; pitch: number; ease?: number; clear?: number }
class StopHud extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('st'); } }
/** A place to pull in: its own little stage beside the road. Spots are measured from its middle, x to the east and z to the south. The car is moved by the stop while she is there. */
export class Site {
  readonly root: THREE.Group; readonly hud: StopHud; /** She is here, with the car on it. */ on = false; private run: { line: Spot2[]; i: number; v: number; top: number; back: number; then: () => void } | null = null; private want: Look2 | null = null; private was = { fov: 26 }; private grab: typeof this.d.w.grab = null; private walkers: { q: Person; o: THREE.Group }[] = [];
  constructor(readonly d: Driving, readonly c: Company, readonly stop: StopDef, readonly o: Spot2) {
    this.root = d.g.add(new THREE.Group()); this.root.position.set(o[0], d.y(...o), o[1]); this.hud = new StopHud(d.w.pins.root.parentElement!); d.p.leave(() => this.hud.gone());
    d.also((dt) => this.step(dt)); d.acts.set(stop.act!, () => { if (!this.on && !d.held) this.enter(); });
  }
  enter: () => void = () => {};
  get tall(): boolean { return this.d.tall; }
  /** Things that never move, in one draw. */
  still(f: (m: Mold) => void, to: THREE.Object3D = this.root): THREE.Mesh { const m = new Mold(); f(m); return this.d.g.add(new THREE.Mesh(m.geometry(), toyTown), to); }
  /** Something made of parts that moves or can go again. */
  part(l: Part[], at: Vec3 = [0, 0, 0], to: THREE.Object3D = this.root): THREE.Group { const o = this.d.g.make(l, to); o.position.set(...at); return o; }
  world(x: number, y: number, z: number): THREE.Vector3 { return new THREE.Vector3(this.o[0] + x, this.root.position.y + y, this.o[1] + z); }
  /** Somebody who belongs here. They stand (or sit) where they are put. */
  person(look: Partial<Look>, outfit: Outfit, at: Vec3, face: number, then: (q: Person, o: THREE.Group) => void = () => {}, sits: Pose | null = null): void { this.d.g.join(fitLook(look), outfit, [0, 0], 0, (q) => { const o = this.d.g.add(new THREE.Group(), this.root); o.position.set(...at); o.add(q.doll.group); q.sit([0, 0, 0], face, sits ?? 'idle'); if (!sits) q.doll.seated = false; this.walkers.push({ q, o }); then(q, o); }); }
  /** The car goes along these spots by itself; `ends` turns it that way at the end (degrees). */
  drive(l: Spot2[], top: number, then: () => void): void { const { s } = this.d; const line = smooth([[s.x, s.z], ...l.map(([x, z]): Spot2 => [this.o[0] + x, this.o[1] + z])]); this.run = { line, i: 0, v: Math.min(2, Math.abs(s.v)), top, back: 0, then }; }
  look(v: Look2): void { this.want = v; this.aim(v.ease ?? 2.6); }
  private aim(ease: number): void { const { w } = this.d; const v = this.want!; const at = this.world(...v.at); w.cam.fov = 26; w.focus = { at, tall: v.tall, wide: v.wide, yaw: v.yaw, pitch: v.pitch, ease, clear: v.clear ?? 26, far: 190 }; }
  /** She has arrived: the stop takes the wheel and the picture. */
  begin(): void { const { d } = this; this.on = true; d.held = true; d.looking = true; d.way = null; d.hud.hide(); this.was.fov = d.w.cam.fov; d.w.grab = this.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true } as NonNullable<typeof d.w.grab>; }
  /** Taps and drags on the picture. */
  touch(g: NonNullable<Driving['w']['grab']>): void { this.grab = g; this.d.w.grab = g; }
  /** Back on the road, facing `deg`. */
  end(out: Spot2[], then?: () => void): void { const { d } = this; this.hud.hide(); this.drive(out, 5, () => { this.on = false; this.want = null; d.held = false; d.looking = false; d.w.focus = null; d.w.grab = null; d.buttons(); then?.(); }); }
  /** Hands off the wheel for a while. */
  free = false;
  private step(dt: number): void {
    const { d } = this; if (!this.on) return; const { s } = d; const r = this.run; if (this.grab && d.w.grab !== this.grab) d.w.grab = this.grab;
    if (r && dt) {
      let left = 0; for (let i = r.i; i < r.line.length - 1; i++) left += Math.hypot(r.line[i + 1]![0] - r.line[i]![0], r.line[i + 1]![1] - r.line[i]![1]); r.v += (Math.min(r.top, 0.5 + left * 0.9) - r.v) * (1 - Math.exp(-dt * 3)); let go = r.v * dt;
      while (go > 0 && r.i < r.line.length - 1) { const b = r.line[r.i + 1]!; const m = Math.hypot(b[0] - s.x, b[1] - s.z); if (m <= go) { s.x = b[0]; s.z = b[1]; go -= m; r.i++; } else { s.x += (b[0] - s.x) / m * go; s.z += (b[1] - s.z) / m * go; go = 0; } }
      const q = r.line[Math.min(r.line.length - 1, r.i + 2)]!; if (Math.hypot(q[0] - s.x, q[1] - s.z) > 0.6) { const a = Math.atan2(q[0] - s.x, q[1] - s.z); const e = Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a)); s.a += e * (1 - Math.exp(-dt * 4)); s.steer = Math.max(-1, Math.min(1, e * 1.6)); } s.v = r.v;
      if (r.i >= r.line.length - 1) { this.run = null; s.v = 0; s.steer = 0; r.then(); }
    } else if (!r) s.v = 0;
    if (this.free) for (const q of d.car.seats) if (q.who) q.who.doll.drive = null;
    if (this.want) { const v = this.want; around.yaw = v.yaw; around.pitch = v.pitch; light.uRound.value.set(this.o[0], this.o[1], 1); } this.hud.tick();
  }
}
/** Things in a row or a cloud that share one shape. */
export function lots(site: Site, geo: THREE.BufferGeometry, mat: THREE.Material, n: number, to: THREE.Object3D = site.root): THREE.InstancedMesh { const o = site.d.g.add(new THREE.InstancedMesh(geo, mat, n), to); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return o; }
