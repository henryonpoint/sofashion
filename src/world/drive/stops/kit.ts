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

export interface Look2 { at: Vec3; tall: number; wide?: number; yaw: number; pitch: number; ease?: number; clear?: number; /** How wide the lens is; 26 is flat, 46 is roomy. */ fov?: number }
const D = 180 / Math.PI;
class StopHud extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('st'); } }
/** A place to pull in: its own little stage beside the road. Spots are measured from its middle, x to the east and z to the south. The car is moved by the stop while she is there. */
export class Site {
  readonly root: THREE.Group; readonly hud: StopHud; /** She is here, with the car on it. */ on = false; private run: { line: Spot2[]; i: number; v: number; top: number; back: number; then: () => void } | null = null; private want: Look2 | null = null; private was = { fov: 26 }; private grab: typeof this.d.w.grab = null; private walkers: { q: Person; o: THREE.Group }[] = [];
  constructor(readonly d: Driving, readonly c: Company, readonly stop: StopDef, readonly o: Spot2, /** Turned round: x then runs west and z north. */ readonly flip = false) {
    this.root = d.g.add(new THREE.Group()); this.root.position.set(o[0], d.y(...o), o[1]); if (flip) this.root.rotation.y = Math.PI; this.hud = new StopHud(d.w.pins.root.parentElement!); d.p.leave(() => { this.hud.gone(); this.quiet(false); });
    if (import.meta.env.DEV) { const all = window as unknown as { sites?: Record<string, Site> }; (all.sites ??= {})[stop.id] = this; }
    d.also((dt) => this.step(dt)); d.acts.set(stop.act!, () => { if (!this.on && !d.held) this.enter(); });
  }
  enter: () => void = () => {};
  get tall(): boolean { return this.d.tall; }
  /** Things that never move, in one draw. */
  still(f: (m: Mold) => void, to: THREE.Object3D = this.root): THREE.Mesh { const m = new Mold(); f(m); return this.d.g.add(new THREE.Mesh(m.geometry(), toyTown), to); }
  /** Something made of parts that moves or can go again. */
  part(l: Part[], at: Vec3 = [0, 0, 0], to: THREE.Object3D = this.root): THREE.Group { const o = this.d.g.make(l, to); o.position.set(...at); return o; }
  world(x: number, y: number, z: number): THREE.Vector3 { const k = this.flip ? -1 : 1; return new THREE.Vector3(this.o[0] + x * k, this.root.position.y + y, this.o[1] + z * k); }
  /** Somebody who belongs here. They stand (or sit) where they are put. */
  person(look: Partial<Look>, outfit: Outfit, at: Vec3, face: number, then: (q: Person, o: THREE.Group) => void = () => {}, sits: Pose | null = null): void { this.d.g.join(fitLook(look), outfit, [0, 0], 0, (q) => { const o = this.d.g.add(new THREE.Group(), this.root); o.position.set(...at); o.add(q.doll.group); q.sit([0, 0, 0], face, sits ?? 'idle'); if (!sits) q.doll.seated = false; this.walkers.push({ q, o }); then(q, o); }); }
  /** The car goes along these spots by itself; `ends` turns it that way at the end (degrees). */
  drive(l: Spot2[], top: number, then: () => void): void { const { s } = this.d; const line = smooth([[s.x, s.z], ...l.map(([x, z]): Spot2 => { const v = this.world(x, 0, z); return [v.x, v.z]; })]); this.run = { line, i: 0, v: Math.min(2, Math.abs(s.v)), top, back: 0, then }; }
  /** Another picture. It turns the short way round, and jumps there with a very large `ease`. */
  look(v: Look2): void { const old = this.d.w.focus?.yaw ?? 0; this.want = { ...v, yaw: old + short(v.yaw + (this.flip ? 180 : 0) - old) }; this.aim(v.ease ?? 2.6, 1); }
  private aim(ease: number, dt: number): void { const { w } = this.d; const v = this.want!; const at = this.world(...v.at); w.cam.fov += ((v.fov ?? 26) - w.cam.fov) * (1 - Math.exp(-dt * ease)) * (dt === 1 && ease < 100 ? 0 : 1); const k = Math.tan(13 / D) / Math.tan(w.cam.fov / 2 / D); w.focus = { at, tall: v.tall * k, wide: v.wide === undefined ? undefined : v.wide * k, yaw: v.yaw, pitch: v.pitch, ease, clear: v.clear ?? 26, far: 190 }; }
  /** She has arrived: the stop takes the wheel and the picture. */
  begin(): void { const { d } = this; this.put(d.s.x, d.s.z); this.on = true; this.quiet(true); d.held = true; d.looking = true; d['signs'].o.visible = false; d.way = null; d.hud.hide(); this.was.fov = d.w.cam.fov; d.w.grab = this.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true } as NonNullable<typeof d.w.grab>; }
  /** Where the car is while the stop moves it: roads and verges do not count here. */
  private spot: Spot2 = [0, 0];
  /** Sets the car down somewhere, for behind a closed curtain. */
  put(x: number, z: number, a = this.d.s.a): void { const { s } = this.d; this.spot = [x, z]; s.x = x; s.z = z; s.a = a; }
  /** Taps and drags on the picture. */
  touch(g: NonNullable<Driving['w']['grab']>): void { this.grab = g; this.d.w.grab = g; }
  /** Back on the road, facing `deg`. */
  end(out: Spot2[], then?: () => void): void { const { d } = this; this.hud.hide(); this.gone = 0; this.drive(out, 5, () => { this.gone = -1; this.on = false; this.quiet(false); this.want = null; d.held = false; d.looking = false; d['signs'].o.visible = true; d.w.focus = null; d.w.grab = null; d.buttons(); then?.(); }); }
  /** No stick while the stop drives. */
  private quiet(v: boolean): void { this.d.w.pins.root.parentElement?.classList.toggle('at-stop', v); }
  /** Seconds since she drove on, or -1: the view falls in behind the car again. */
  private gone = -1;
  /** Hands off the wheel for a while. */
  free = false;
  private step(dt: number): void {
    const { d } = this; if (!this.on) return; const { s } = d; [s.x, s.z] = this.spot; const r = this.run; if (this.grab && d.w.grab !== this.grab) d.w.grab = this.grab;
    if (r && dt) {
      let left = 0; for (let i = r.i; i < r.line.length - 1; i++) left += Math.hypot(r.line[i + 1]![0] - r.line[i]![0], r.line[i + 1]![1] - r.line[i]![1]); r.v += (Math.min(r.top, 0.5 + left * 0.9) - r.v) * (1 - Math.exp(-dt * 3)); let go = r.v * dt;
      while (go > 0 && r.i < r.line.length - 1) { const b = r.line[r.i + 1]!; const m = Math.hypot(b[0] - s.x, b[1] - s.z); if (m <= go) { s.x = b[0]; s.z = b[1]; go -= m; r.i++; } else { s.x += (b[0] - s.x) / m * go; s.z += (b[1] - s.z) / m * go; go = 0; } }
      const q = r.line[Math.min(r.line.length - 1, r.i + 2)]!; if (Math.hypot(q[0] - s.x, q[1] - s.z) > 0.6) { const a = Math.atan2(q[0] - s.x, q[1] - s.z); const e = Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a)); s.a += e * (1 - Math.exp(-dt * 4)); s.steer = Math.max(-1, Math.min(1, e * 1.6)); } s.v = r.v;
      if (r.i >= r.line.length - 1) { this.run = null; s.v = 0; s.steer = 0; r.then(); }
    } else if (!r) s.v = 0;
    this.spot = [s.x, s.z];
    if (this.free) for (const q of d.car.seats) if (q.who) q.who.doll.drive = null;
    if (this.gone >= 0 && (this.gone += dt) > 1.3) { const f = [Math.sin(s.a), Math.cos(s.a)] as const; const yaw = this.want?.yaw ?? 0; const k = this.flip ? -1 : 1; this.want = { at: [(s.x - this.o[0] + f[0] * 2) * k, 2.1, (s.z - this.o[1] + f[1] * 2) * k], tall: this.tall ? 11 : 6.4, yaw: yaw + short(s.a * D + 180 - yaw), pitch: 13, ease: 3, fov: this.tall ? 58 : 46 }; }
    if (this.want) { const v = this.want; if (dt) this.aim(v.ease ?? 2.6, dt); around.yaw = v.yaw; around.pitch = v.pitch; light.uRound.value.set(this.o[0], this.o[1], 1); } this.hud.tick();
  }
}
const short = (a: number): number => Math.atan2(Math.sin(a / D), Math.cos(a / D)) * D;
/** Things in a row or a cloud that share one shape. */
export function lots(site: Site, geo: THREE.BufferGeometry, mat: THREE.Material, n: number, to: THREE.Object3D = site.root): THREE.InstancedMesh { const o = site.d.g.add(new THREE.InstancedMesh(geo, mat, n), to); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return o; }
