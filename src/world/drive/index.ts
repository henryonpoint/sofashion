import * as THREE from 'three';
import * as sound from '../../audio/car';
import { sfx } from '../../audio/sfx';
import { carDef, lookOf, myCar, type CarDef, type CarLook } from '../../game/cars';
import { angle, drive, follow, type CarState, type Wish } from '../../game/driving';
import { lengthOf, Roads, type RoadMapDef, type StopDef } from '../../game/roads';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { buildCar, type CarView } from '../../view/cars';
import { world as light } from '../../view/material';
import type { Touch } from '../../view/stage';
import type { Person } from '../person';
import { detail } from '../lod';
import { Play } from '../play';
import { seatIn, snap } from '../rides/kit';
import { around } from '../sky';
import type { Place, World } from '../world';
import { Arrows, Signs } from './guide';
import { DriveHud, type DriveKnob } from './hud';
import { Radio } from './radio';
import { onDrive, trip } from './trip';

const D = 180 / Math.PI; const ease = (dt: number, k: number): number => 1 - Math.exp(-dt * k); const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Somebody or something she must not touch. The car stops for it by itself. `soft`: a car, which she may also glide around. */
export interface Block { x: number; z: number; r: number; soft?: boolean; /** Traffic keeps this much more room, such as for somebody who is crossing. */ wide?: number }
/** Her at the wheel on a map of roads. Scenery, traffic and things to do at stops are added by the place's code and by the files next to this one. */
export class Driving {
  readonly g: Play; readonly roads: Roads; readonly car: CarView; readonly def: CarDef; readonly look: CarLook; readonly s: CarState; readonly hud: DriveHud; readonly radio = new Radio();
  /** The line it follows by itself, or null while she steers. `len` is how long all of it is. */
  way: { line: Spot2[]; at: number; to: StopDef; len: number; left: number } | null = null;
  /** The stop she is close to. */
  near: StopDef | null = null;
  /** Something else has the wheel for now (a car wash, a film): the car stands still. */
  held = false;
  /** Something else has the camera (`w.focus`) for now. */
  looking = false;
  /** What happens at stops without a place of their own, by `act`. */
  readonly acts = new Map<string, (s: StopDef) => void>();
  /** What she brakes for. Traffic and people add themselves. */
  readonly blocks = new Set<Block>();
  /** Things to tap from the car: return true when it was yours. */
  readonly taps: ((ray: THREE.Ray, p: Touch) => boolean)[] = [];
  /** The car waits for somebody in front of it. */
  waiting = false;
  /** What it waits for. */
  before: Block | null = null; private tick = 0; private turn: { way: -1 | 0 | 1; left: number; t: number; on: boolean } = { way: 0, left: 0, t: 0, on: false };
  private want: Wish = { gas: 0, turn: 0 }; private each: ((dt: number, t: number) => void)[] = []; private horns: (() => void)[] = []; private gone = false; private arrows: Arrows; private signs: Signs; private down = false; private more: DriveKnob[] = [];
  private cy: number; private peek = { x: 0, y: 0, t: 0, on: false }; private go = 0; private grab: NonNullable<World['grab']>; private pose = { y: 0, vy: 0, pitch: 0, slope: 0, v: 0 }; private bend = 0; private eyeY = 0;
  constructor(readonly w: World, readonly p: Place, readonly map: RoadMapDef) {
    const g = this.g = new Play(w, p); this.roads = new Roads(map); const own = trip.test ? null : myCar(store.get()); const model = trip.test?.model ?? own?.model ?? 'mini'; this.def = carDef(model); this.look = trip.test?.look ?? own?.look ?? lookOf(model); this.down = this.look.down;
    this.car = buildCar(model, this.look); g.root.add(this.car.group); const from = map.stops.find((s) => s.id === trip.from) ?? map.stops[0]!; this.s = { x: from.at[0], z: from.at[1], a: from.face / D, v: 0, steer: 0 }; this.cy = this.s.a; this.eyeY = this.pose.y = this.y(this.s.x, this.s.z);
    w.me.doll.give(null); w.me.doll.fresh(); seatIn(w.me, this.car.seats[0]!); const y = (x: number, z: number): number => this.y(x, z); this.arrows = new Arrows(g, y); this.signs = new Signs(g, map.stops, y);
    this.hud = new DriveHud(w.pins.root.parentElement!); w.wheel = (x, z, keys) => this.steer(x, z, keys); this.buttons(); around.on = true; around.sun = Math.atan2(-light.uSun.value.x, -light.uSun.value.z) * D;
    this.grab = { down: () => { this.peek.on = true; return true; }, drag: (_q, dx, dy) => { const k = 0.32; this.peek.x = clamp(this.peek.x + dx * k, -160, 160); this.peek.y = clamp(this.peek.y + dy * k * 0.6, -14, 26); this.peek.t = 0.5; }, up: () => { this.peek.on = false; }, tap: (q) => { this.tap(q); return true; } }; w.grab = this.grab;
    if (import.meta.env.DEV) Object.assign(window, { drv: this }); this.step(0, 0); const to = map.stops.find((s) => s.id === trip.to); if (to) this.goTo(to);
    p.each((dt, t) => this.step(dt, t)); p.leave(() => { this.gone = true; sound.quiet(); sound.door(); detail(w.me.doll.group, true); w.wheel = null; w.grab = null; around.on = false; light.uRound.value.z = 0; w.cam.fov = 26; this.radio.leave(); for (const s of this.car.seats) if (s.who) { w.scene.add(s.who.doll.group); s.who = null; } w.me.stand(); this.car.dispose(); this.hud.gone(); });
    g.later(0.5, () => sound.belt()); for (const f of onDrive) f(this);
  }
  /** How high the land is. */
  y(x: number, z: number): number { return this.roads.height(x, z); }
  get tall(): boolean { const c = this.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  /** Runs every frame after the car moved. */
  also(f: (dt: number, t: number) => void): void { this.each.push(f); }
  /** Runs when she sounds the horn. */
  onHorn(f: () => void): void { this.horns.push(f); }
  private steer(x: number, z: number, keys: boolean): void {
    if (!x && !z) { this.want = { gas: 0, turn: 0 }; return; } if (this.held) return; this.way = null; const m = Math.min(1, Math.hypot(x, z)); const back = z > 0.35 && (keys || z > Math.abs(x) * 1.2); const bent = Math.sign(x) * Math.max(0, Math.abs(x) - 0.1) / 0.9;
    this.want = back ? { gas: -1, turn: -bent } : keys ? { gas: z < 0 ? 1 : 0.55, turn: x } : { gas: 0.25 + 0.75 * m, turn: Math.sign(bent) * Math.abs(bent) ** 1.35 };
  }
  /** Be driven to a stop. Touching the stick takes over again. */
  goTo(s: StopDef): void { if (this.held) return; const line = this.roads.way([this.s.x, this.s.z], s.at); if (line.length > 1) this.way = { line, at: 0, to: s, len: Math.max(1, lengthOf(line)), left: 1e9 }; }
  /** A tap: a sign, something of the place's own, or a spot on the road to drive to. */
  private tap(q: Touch): void {
    if (this.held || this.w.busy) return; const c = this.w.stage.canvas; const ray = this.w.aim(q).ray; if (this.taps.some((f) => f(ray, q))) return; const s = this.signs.hit(this.w.cam, q.x, q.y, c.clientWidth, c.clientHeight); if (s) { sfx.pop(); this.goTo(s); return; }
    const f = this.w.floor(q, this.pose.y); if (!f || Math.hypot(f.x - this.s.x, f.z - this.s.z) > 90 || Math.hypot(f.x - this.s.x, f.z - this.s.z) < 4) return; const n = this.roads.near(f.x, f.z); if (n.d > n.w + 7) return; sfx.tap(); this.goTo({ id: '', name: '', icon: 'c-key', at: [n.x, n.z], face: 0 }); this.g.fx.burst([n.x, this.y(n.x, n.z) + 0.3, n.z], { n: 10, up: 1.6, out: 1, cols: ['#ffffff', '#ffd1e4'] });
  }
  /** The buttons, with `more` for as long as something of the place needs them. */
  buttons(more: DriveKnob[] = this.more): void {
    this.more = more; const { car, def } = this; this.hud.show([
      { pic: 'c-horn', label: 'Horn', tap: () => this.horn() }, { pic: 'map', label: 'Stops', tap: () => this.w.sheet('drive', { d: this }) }, ...more,
      { pic: 'd-photo', label: 'Photo', at: 'top', tap: () => this.photo() }, { pic: 'c-radio', label: 'Radio', at: 'top', tap: () => { const n = this.radio.next(); this.w.say(this.head(), n < 0 ? ['c-radio', 'fe-off'] : ['c-radio', 't-music'], 1.4); }, look: () => ({ dim: this.radio.n < 0 }) },
      ...(def.open ? [{ pic: 'c-roof', label: 'Roof', at: 'top' as const, tap: () => { this.down = !this.down; car.roof(this.down); sound.roof(this.down); } }] : []),
      { pic: 'c-park', label: 'Park here', at: 'park', gone: () => !this.near || this.held || !!this.way, look: () => ({ pic: this.near?.icon ?? 'c-park', label: this.near?.act ? this.near.name : 'Park here' }), tap: () => { if (this.near) this.stopAt(this.near); } }], { pic: 'fe-off', label: 'Get out', tap: () => this.out() });
  }
  horn(): void { sound.horn(this.look.horn); for (const f of this.horns) f(); }
  /** Just above her head, for bubbles. */
  head(): THREE.Vector3 { const s = this.car.seats[0]!; return s.on.localToWorld(new THREE.Vector3(s.p[0], s.p[1] + 1.35, s.p[2])); }
  stopAt(s: StopDef): void { sfx.pop(); const f = s.act ? this.acts.get(s.act) : undefined; if (f) f(s); else if (s.to) void this.w.go(trip.back || s.to); }
  /** Out of the car at the nearest place there is, wherever she is. */
  out(): void { const l = this.map.stops.filter((s) => s.to).sort((a, b) => Math.hypot(a.at[0] - this.s.x, a.at[1] - this.s.z) - Math.hypot(b.at[0] - this.s.x, b.at[1] - this.s.z)); void this.w.go(trip.back || l[0]!.to!); }
  /** Somebody gets in. False when the car is full. */
  ride(q: Person): boolean { const s = this.car.seats.find((e) => !e.who); if (!s) return false; q.doll.fresh(); seatIn(q, s); return true; }
  /** A picture from in front of the car, with the place behind it. */
  photo(): void {
    const { w, s } = this; const y = this.pose.y; const a = s.a + 0.62; const who = this.car.seats.filter((q) => q.who); for (const q of who) if (q !== this.car.seats[0]) q.who!.doll.pose = 'cheer';
    this.g.later(0.25, () => { const v = { at: [s.x + Math.sin(s.a) * 0.4, y + 1.35, s.z + Math.cos(s.a) * 0.4] as [number, number, number], tall: 4.2, yaw: a * D, pitch: 7, clear: 8 }; const c = w.stage.canvas; const f = w.focus; const was = [around.yaw, around.pitch];
      // One look from there first, so the trees and houses behind the camera are put up.
      for (const q of who) if (q.who) detail(q.who.doll.group, true); this.looking = true; around.yaw = v.yaw; around.pitch = v.pitch; w.focus = { ...v, at: new THREE.Vector3(...v.at), ease: 1e7, far: 230 }; w.cam.fov = 26; w.frame(0.0005, 0, c.clientWidth, c.clientHeight); const url = snap(w, v); this.looking = false; this.tick = 0; [around.yaw, around.pitch] = was as [number, number]; w.focus = f; sfx.camera(); for (const q of who) if (q.who && q !== this.car.seats[0]) q.who.doll.pose = 'sit'; w.sheet('drive-photo', { url }); });
  }
  /** How fast she may go without touching anybody ahead. */
  private free(dt: number): void {
    const { s } = this; const dir = s.v < -0.1 ? -1 : 1; const [fx, fz] = [Math.sin(s.a) * dir, Math.cos(s.a) * dir]; const [l, , wide] = this.car.size; let top = 1e9; this.before = null; for (const b of this.blocks) { const [dx, dz] = [b.x - s.x, b.z - s.z]; const ahead = dx * fx + dz * fz; const side = dx * fz - dz * fx; const near = wide / 2 + b.r + 0.25; if (ahead < 0 || ahead > 26 || Math.abs(side) > near) continue; const left = ahead - l / 2 - b.r - (b.soft ? 0.9 : 1.8); let v = Math.max(0, left) * 1.25; const beside = Math.abs(side) / near; if (b.soft && beside > 0.5) v = Math.max(v, 1.8 * beside); if (b.soft && left < 2.5) { const k = (side > 0 ? -1 : 1) * (near - Math.abs(side)) * dt * 1.6; s.x += fz * k; s.z -= fx * k; } if (v < top) { top = v; this.before = b; } }
    // Bodies never touch: whoever comes too close moves her gently aside.
    for (const b of this.blocks) { if (Math.abs(b.x - s.x) > 6 || Math.abs(b.z - s.z) > 6) continue; for (const k of [0.3, 0, -0.3]) { const [x, z] = [s.x + Math.sin(s.a) * l * k - b.x, s.z + Math.cos(s.a) * l * k - b.z]; const q = Math.hypot(x, z) || 1; const deep = wide / 2 + b.r + 0.12 - q; if (deep <= 0) continue; const m = Math.min(deep, dt * 11) / q; s.x += x * m; s.z += z * m; if (-(x * fx + z * fz) > q * 0.6 && top > 0.2) { top = 0.2; this.before = b; } } }
    const v = Math.abs(s.v); this.waiting = top < 1.5; if (v > top) s.v = dir * Math.max(top, v - Math.max(14, (v - top) * 9) * dt);
  }
  private step(dt: number, t: number): void {
    if (this.gone) return; const { s, w } = this; if (this.tick++ % 20 === 0) for (const q of this.car.seats) if (q.who) detail(q.who.doll.group, false); let wish = this.want; if (w.busy) wish = { gas: 0, turn: 0 }; if (this.held) wish = { gas: s.v > 0.2 ? -1 : 0, turn: 0 }; else if (this.way) { const f = follow(s, this.way.line, this.way.at, this.def.top); this.way.at = f.at; this.way.left = f.left; wish = f.wish; if (f.left < 2.5) { this.way = null; sfx.sparkle(); } }
    if (dt) { this.free(dt); const hit = drive(s, wish, dt, this.def, this.roads); if (hit > 5) { sfx.drop(); this.pose.vy += 0.9; } } this.body(dt, wish); if (this.held && Math.abs(s.v) < 0.3) sound.quiet(); else if (dt && !w.busy) { const on = this.roads.near(s.x, s.z); sound.drive(Math.abs(s.v), this.def.top, this.def.kind === 'scooter' ? 'scooter' : this.def.id, on.d > on.w + 0.3 && on.kind !== 'town'); }
    const { x, z } = s; this.near = this.map.stops.find((q) => Math.hypot(q.at[0] - x, q.at[1] - z) < 9.5) ?? null; this.arrows.show(this.way?.line ?? null, this.way?.at ?? 0, t); this.signs.step(t, this.way?.to ?? null); this.hud.going(this.way ? { icon: this.way.to.icon, name: this.way.to.name, k: clamp(1 - this.way.left / this.way.len, 0, 1) } : null); this.hud.tick(); if (!w.grab && !this.held) w.grab = this.grab; if (!this.looking) this.camera(dt); for (const f of this.each) f(dt, t);
  }
  /** The car sits on the road: it tips on hills, dips when braking and bounces a little. */
  private body(dt: number, wish: Wish): void {
    const { s, pose } = this; const l = this.car.size[0] * 0.31; const [fx, fz] = [Math.sin(s.a), Math.cos(s.a)]; const on = this.roads.near(s.x, s.z); const up = on.d < on.w ? 0.06 : 0.02; const [a, b] = [this.y(s.x + fx * l, s.z + fz * l), this.y(s.x - fx * l, s.z - fz * l)]; const y = (a + b) / 2 + up; pose.slope = Math.atan2(b - a, l * 2);
    if (dt) { const push = clamp((s.v - pose.v) / dt, -16, 12); pose.v = s.v; pose.pitch += (-push * 0.0042 - pose.pitch) * ease(dt, 7); const off = y - pose.y; pose.vy += (off * 210 - pose.vy * 17) * dt; pose.y += pose.vy * dt; if (Math.abs(y - pose.y) > 0.5) { pose.y = y; pose.vy = 0; } if (on.d > on.w + 0.2 && on.kind !== 'town' && Math.abs(s.v) > 3) pose.vy += Math.sin(performance.now() * 0.045) * Math.abs(s.v) * 0.022; } else pose.y = y;
    const o = this.car.group; o.position.set(s.x, pose.y, s.z); o.rotation.set(pose.slope + pose.pitch, s.a, 0, 'YXZ'); this.car.step(dt, { v: s.v, steer: s.steer, brake: wish.gas < 0 || this.waiting, blink: this.signal(dt), night: store.get().time === 'night' });
  }
  /** The turn signal: before a sharp bend on the way she is taken, or while she steers hard at a town pace. It stays on a moment and ticks. */
  private signal(dt: number): -1 | 0 | 1 {
    const { s, way, turn } = this; let q = 0; const v = Math.abs(s.v); if (way) { const at = (k: number): readonly [number, number] => way.line[Math.min(way.line.length - 1, Math.floor(way.at) + k)]!; const [a, b] = [at(0), at(4)]; const [c, e] = [at(12), at(16)]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.5 && Math.hypot(e[0] - c[0], e[1] - c[1]) > 0.5) q = angle(Math.atan2(e[0] - c[0], e[1] - c[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])); if (Math.abs(q) < 0.75) q = 0; } else if (v > 0.6 && v < 9 && Math.abs(this.want.turn) > 0.6) q = s.steer;
    if (Math.abs(q) > 0.3 && !this.held) { turn.way = q > 0 ? 1 : -1; turn.left = 0.9; } else turn.left -= dt; if (turn.left <= 0 || v < 0.05 && !this.waiting) { turn.way = 0; turn.t = 0; return 0; } turn.t += dt; if (turn.t > 0.37) { turn.t -= 0.37; turn.on = !turn.on; sound.tick(turn.on); } return turn.way;
  }
  private camera(dt: number): void {
    const { w, s, peek } = this; const tall = this.tall; const v = Math.abs(s.v); const go = this.go += (v - this.go) * ease(dt, 1.6); const n = this.roads.near(s.x + Math.sin(s.a) * (7 + v * 0.7), s.z + Math.cos(s.a) * (7 + v * 0.7), s.a); const want = n.d < 9 ? clamp(angle(n.a - s.a), -0.6, 0.6) * 0.34 * Math.min(1, v / 7) : 0; this.bend += (want - this.bend) * ease(dt, 2);
    this.cy = angle(this.cy + clamp(angle(s.a + this.bend - this.cy), -1.1, 1.1) * ease(dt, 2.7 + v * 0.05)); if (!dt) this.cy = s.a; if (!peek.on && (peek.t -= dt) < 0) { const k = 1 - ease(dt, 3.4); peek.x *= k; peek.y *= k; }
    const fov = (tall ? 58 : 46) + go * 0.28; const back = (tall ? 7.1 : 6.7) + go * 0.09 + 0.77 + (this.car.size[0] - 3.2) * 0.55 + Math.max(0, this.car.size[0] - 5) * 0.7 * Math.max(0, 1 - go / 6); const up = (tall ? 3.7 : 2.7) + go * 0.02 + peek.y * 0.12; const yaw = this.cy - peek.x / D; const [fx, fz] = [Math.sin(yaw), Math.cos(yaw)]; const [cx, cz] = [s.x - fx * back, s.z - fz * back];
    const land = Math.max(this.pose.y, this.y(cx, cz) * 0.6 + this.pose.y * 0.4, this.y(cx, cz) - up + 1.6); this.eyeY += (land - this.eyeY) * (dt ? ease(dt, 5) : 1); const ahead = this.y(s.x + fx * 16, s.z + fz * 16) - this.y(s.x, s.z);
    // The car stands in the lower third, with the road above it.
    const eye = this.eyeY + up; const drop = Math.atan2(eye - this.pose.y - 0.75, back); const low = Math.atan((tall ? 0.33 : 0.4) * Math.tan(fov / 2 / D)); const pitch = drop - low - clamp(ahead * 0.012, -0.05, 0.07); const d = 12; const cp = Math.cos(pitch); w.cam.fov = fov;
    w.focus = { at: new THREE.Vector3(cx + fx * cp * d, eye - Math.sin(pitch) * d, cz + fz * cp * d), tall: d * 2 * Math.tan(13 / D), yaw: yaw * D + 180, pitch: pitch * D, ease: 1e7, clear: d - 0.45, far: 230 }; around.yaw = yaw * D + 180; around.pitch = pitch * D; light.uRound.value.set(cx, cz, 1); light.uHaze.value.set(48, 150, 0.98);
  }
}
