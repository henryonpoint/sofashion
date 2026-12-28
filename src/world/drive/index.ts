import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { carDef, lookOf, myCar, type CarDef, type CarLook } from '../../game/cars';
import { drive, follow, type CarState, type Wish } from '../../game/driving';
import { Roads, type RoadMapDef, type StopDef } from '../../game/roads';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { buildCar, type CarView } from '../../view/cars';
import { world as light } from '../../view/material';
import type { Person } from '../person';
import { Play } from '../play';
import { Hud, seatIn, type Knob } from '../rides/kit';
import type { Place, World } from '../world';
import { trip } from './trip';

const D = 180 / Math.PI;
/** Her at the wheel on a map of roads. Scenery, traffic and things to do at stops are added by the place's code and by the files next to this one. */
export class Driving {
  readonly g: Play; readonly roads: Roads; readonly car: CarView; readonly def: CarDef; readonly look: CarLook; readonly s: CarState; readonly hud: Hud;
  /** The line it follows by itself, or null while she steers. */
  way: { line: Spot2[]; at: number; to: StopDef } | null = null;
  /** The stop she is close to. */
  near: StopDef | null = null;
  /** Something else has the wheel for now (a car wash, a film): the car stands still. */
  held = false;
  /** What happens at stops without a place of their own, by `act`. */
  readonly acts = new Map<string, (s: StopDef) => void>();
  private want: Wish = { gas: 0, turn: 0 }; private yaw: number; private each: ((dt: number, t: number) => void)[] = []; private gone = false;
  constructor(readonly w: World, readonly p: Place, readonly map: RoadMapDef) {
    const g = this.g = new Play(w, p); this.roads = new Roads(map); const own = trip.test ? null : myCar(store.get()); const model = trip.test?.model ?? own?.model ?? 'mini'; this.def = carDef(model); this.look = trip.test?.look ?? own?.look ?? lookOf(model);
    this.car = buildCar(model, this.look); g.root.add(this.car.group); const from = map.stops.find((s) => s.id === trip.from) ?? map.stops[0]!; this.s = { x: from.at[0], z: from.at[1], a: from.face / D, v: 0, steer: 0 }; this.yaw = from.face + 180;
    w.me.doll.give(null); seatIn(w.me, this.car.seats[0]!); this.hud = new Hud(w.pins.root.parentElement!); w.wheel = (x, z, keys) => this.steer(x, z, keys); this.buttons(); this.camera(1e6);
    const to = map.stops.find((s) => s.id === trip.to); if (to) this.goTo(to);
    p.each((dt, t) => this.step(dt, t)); p.leave(() => { this.gone = true; w.wheel = null; light.uRound.value.z = 0; w.cam.fov = 26; for (const s of this.car.seats) if (s.who) { w.scene.add(s.who.doll.group); s.who = null; } w.me.stand(); this.car.dispose(); this.hud.gone(); });
  }
  /** Runs every frame after the car moved. */
  also(f: (dt: number, t: number) => void): void { this.each.push(f); }
  private steer(x: number, z: number, keys: boolean): void {
    if (!x && !z) { this.want = { gas: 0, turn: 0 }; return; } this.way = null; const m = Math.min(1, Math.hypot(x, z)); const back = z > 0.35 && (keys || z > Math.abs(x)); this.want = back ? { gas: -1, turn: -x } : keys ? { gas: z < 0 ? 1 : 0.55, turn: x } : { gas: m, turn: Math.sign(x) * Math.max(0, Math.abs(x) - 0.12) / 0.88 };
  }
  /** Be driven to a stop. Touching the stick takes over again. */
  goTo(s: StopDef): void { this.way = { line: this.roads.way([this.s.x, this.s.z], s.at), at: 0, to: s }; }
  buttons(more: Knob[] = []): void {
    this.hud.show([{ pic: 'c-horn', label: 'Horn', tap: () => sfx.ding() }, { pic: 'map', label: 'Stops', tap: () => this.w.sheet('drive', { d: this }) }, ...more, { pic: 'c-park', label: 'Park here', big: true, gone: () => !this.near, tap: () => { if (this.near) this.stopAt(this.near); } }], { pic: 'fe-off', label: 'Get out', tap: () => this.out() });
  }
  stopAt(s: StopDef): void { sfx.pop(); const f = s.act ? this.acts.get(s.act) : undefined; if (f) f(s); else if (s.to) void this.w.go(trip.back || s.to); }
  /** Out of the car at the nearest place there is, wherever she is. */
  out(): void { const l = this.map.stops.filter((s) => s.to).sort((a, b) => Math.hypot(a.at[0] - this.s.x, a.at[1] - this.s.z) - Math.hypot(b.at[0] - this.s.x, b.at[1] - this.s.z)); void this.w.go(trip.back || l[0]!.to!); }
  /** Somebody gets in. False when the car is full. */
  ride(q: Person): boolean { const s = this.car.seats.find((e) => !e.who); if (!s) return false; seatIn(q, s); return true; }
  private step(dt: number, t: number): void {
    if (this.gone) return; const s = this.s; let wish = this.want; if (this.held) wish = { gas: s.v > 0.2 ? -1 : 0, turn: 0 }; else if (this.way) { const f = follow(s, this.way.line, this.way.at, this.def.top); this.way.at = f.at; wish = f.wish; if (f.left < 2.5) { this.way = null; } }
    const hit = drive(s, wish, dt, this.def, this.roads); if (hit > 4) sfx.drop(); const o = this.car.group; o.position.set(s.x, 0, s.z); o.rotation.y = s.a; this.car.step(dt, { v: s.v, steer: s.steer, brake: wish.gas < 0, night: store.get().time === 'night' });
    this.near = this.map.stops.find((q) => Math.hypot(q.at[0] - s.x, q.at[1] - s.z) < 9) ?? null; this.hud.tick(); this.camera(4); for (const f of this.each) f(dt, t);
  }
  private camera(ease: number): void {
    const { w, s } = this; const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; this.yaw += Math.atan2(Math.sin(s.a + Math.PI - this.yaw / D), Math.cos(s.a + Math.PI - this.yaw / D)) * D; const k = 2.2 + s.v * 0.12; w.cam.fov = 46;
    w.focus = { at: new THREE.Vector3(s.x + Math.sin(s.a) * k, 1.2, s.z + Math.cos(s.a) * k), tall: (tall ? 4.4 : 3.4) + s.v * 0.05, yaw: this.yaw, pitch: tall ? 17 : 13, ease, clear: 30 }; light.uRound.value.set(w.cam.position.x, w.cam.position.z, 1); light.uHaze.value.set(38, 62, 0.92);
  }
}
