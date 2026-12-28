import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { dateOf, lookOf, town } from '../../game/friends';
import { chatter, liftPay, nextLift } from '../../game/lifts';
import type { StopDef } from '../../game/roads';
import { store } from '../../store';
import type { Pose } from '../../view/doll';
import { neighbour } from '../neighbours';
import type { Person } from '../person';
import type { Seat } from '../rides/kit';
import type { Driving } from './index';
import { petsIn } from './petseat';
import { slide } from './parked';
import { trip } from './trip';

/** Somebody in the car besides her. `top` stays just above their head, for bubbles. */
export interface Rider { q: Person; s: Seat; id: string; top: THREE.Vector3 }
const HI = 1.3;
/** Everybody in the car with her: friends who are meeting her, pets, and whoever she gives a ride. Also opens the places to stop on the way. */
export class Company {
  readonly riders: Rider[] = []; pets = 0; private sayIn = 5; private k = 0; private songs = 0; readonly her = new THREE.Vector3();
  constructor(readonly d: Driving) {
    const { w } = d; const ids = w.life.meeting.with.slice(0, d.car.seats.length - 1); let left = ids.length; const belts = (): void => { if (--left > 0) return; tone(900, 1300, 0.05, 0.04, 'triangle', 0.2); };
    for (const id of ids) void this.bring(id, belts); if (ids.length) w.life.bump('roadtrip'); w.life.bump('drives'); let seen = false;
    d.also((dt, t) => { if (!seen && w.pets.mine.length && !w.busy) { seen = true; this.pets = petsIn(w, d.car, d.def.id); } this.step(dt, t); });
    d.onHorn(() => { this.act('cheer', 0.9); for (const a of w.pets.mine) if (this.pets && Math.random() < 0.7) { a.sound(); break; } });
  }
  /** Fetches somebody who lives in town and puts them on a free seat, or with `free` anywhere first. */
  async bring(id: string, then?: (r: Rider) => void, free?: (q: Person) => void): Promise<void> {
    const { d } = this; const n = await neighbour(id).catch(() => null); if (!n || d.w.place !== d.p) return; d.g.join(lookOf(n, dateOf()), d.w.life.wears(n, true), [0, 0], 0, (q) => { if (free) { free(q); return; } const r = this.seat(q, id); if (r) then?.(r); });
  }
  seat(q: Person, id: string): Rider | null { if (!this.d.ride(q)) return null; const s = this.d.car.seats.find((x) => x.who === q)!; const r: Rider = { q, s, id, top: new THREE.Vector3() }; this.riders.push(r); this.place(r.s, r.top); return r; }
  out(r: Rider): void { this.riders.splice(this.riders.indexOf(r), 1); r.s.who = null; r.s.clear?.(false); }
  place(s: Seat, v: THREE.Vector3): void { s.on.updateWorldMatrix(true, false); s.on.localToWorld(v.set(s.p[0], s.p[1] + HI, s.p[2])); }
  say(r: Rider | null, pics: string[], secs = 2): void { this.d.w.life.speak(r ? r.top : this.her, pics, secs); }
  /** Everybody does the same for a moment. The one at the wheel only when the car stands. */
  act(pose: Pose, secs = 1.2, all = false): void { const l = this.riders.map((r) => r.q); if (all) l.push(this.d.w.me); for (const q of l) this.pose(q, pose, secs); }
  pose(q: Person, pose: Pose, secs: number): void { q.doll.pose = pose; this.d.g.later(secs, () => { if (q.sitting && q.doll.pose === pose) q.doll.pose = 'sit'; }); }
  private step(dt: number, t: number): void {
    const { d } = this; this.place(d.car.seats[0]!, this.her); for (const r of this.riders) { this.place(r.s, r.top); r.q.doll.group.rotation.z = d.radio.n >= 0 ? Math.sin(t * 3.1 + r.s.p[0]) * 0.035 : 0; }
    if (!this.riders.length || d.held || (this.sayIn -= dt) > 0) return; this.sayIn = 8 + Math.random() * 5; const near = d.map.stops.map((s) => [s, Math.hypot(s.at[0] - d.s.x, s.at[1] - d.s.z)] as const).filter(([s, m]) => m < 70 && m > 12 && (s.at[0] - d.s.x) * Math.sin(d.s.a) + (s.at[1] - d.s.z) * Math.cos(d.s.a) > 0).sort((a, b) => a[1] - b[1])[0]?.[0];
    const c = chatter(this.k++, { near: near?.icon, song: d.radio.n >= 0, night: store.get().time === 'night', season: store.get().season, pet: this.pets > 0 }); const r = this.riders[this.k % this.riders.length]!; this.say(r, c.pics);
    if (c.how === 'sing') { this.act('dance', 3); [523, 659, 784, 659].forEach((f, i) => tone(f, f * 1.01, 0.22, 0.035, 'sine', i * 0.24 + (this.songs % 2) * 0.05)); this.songs++; d.g.later(1.3, () => this.say(null, ['music', 'music'], 1.6)); }
    else if (c.how === 'point') { this.pose(r.q, 'wave', 1.6); sfx.tap(); d.g.later(1.8, () => this.say(null, ['wow'], 1.4)); } else { if (c.pics[0] === 'laugh') { sfx.giggle(); this.pose(r.q, 'laugh', 1.4); } d.g.later(2.2, () => this.say(null, ['heart'], 1.3)); }
  }
}

/** A neighbor waves by the road. She may take them where they want to go: they get in, she drives or lets the car drive, and they say thank you. */
class Lifts {
  private n = Math.floor(Math.random() * 90); private wait = 3; private at: { q: Person; o: THREE.Group; from: StopDef; to: StopDef; id: string; top: THREE.Vector3; hand: number } | null = null; private on: { r: Rider; to: StopDef } | null = null; private moving = false;
  constructor(private d: Driving, private c: Company) { d.also((dt) => this.step(dt)); d.p.leave(() => this.at?.o.removeFromParent()); }
  private late = false;
  private knob(): void { const { d } = this; const { at, on } = this; if (d.looking) { this.late = true; return; } d.buttons(at ? [{ pic: 'c-ride', label: 'Give a ride', tap: () => this.pick(), gone: () => !this.at || this.moving || d.held || !this.close(this.at.from) }] : on ? [{ pic: on.to.icon, label: 'Take there', tap: () => d.goTo(on.to), gone: () => d.held || this.moving || !!d.way || this.close(on.to) }] : []); }
  private close(s: StopDef): boolean { return Math.hypot(s.at[0] - this.d.s.x, s.at[1] - this.d.s.z) < 13; }
  /** A spot beside the road, off the lanes. */
  private curb(s: StopDef, along = 0): [number, number] { const n = this.d.roads.near(...s.at, s.face * Math.PI / 180); let [ux, uz] = [s.at[0] - n.x, s.at[1] - n.z]; const l = Math.hypot(ux, uz); if (l < 0.5) { ux = -Math.cos(n.a); uz = Math.sin(n.a); } else { ux /= l; uz /= l; } const m = n.w + 1.5; return [n.x + ux * m + Math.sin(n.a) * along, n.z + uz * m + Math.cos(n.a) * along]; }
  private step(dt: number): void {
    const { d, c } = this; const s = store.get(); if (d.looking) return; if (this.late) { this.late = false; this.knob(); }
    if (this.on && !this.moving && !d.held && this.close(this.on.to) && Math.abs(d.s.v) < 3) { this.drop(); return; }
    if (this.at) { const a = this.at; const far = Math.hypot(a.o.position.x - d.s.x, a.o.position.z - d.s.z); if (!this.moving) { a.o.rotation.y = Math.atan2(d.s.x - a.o.position.x, d.s.z - a.o.position.z); a.q.doll.pose = far < 70 ? 'wave' : 'idle'; if (far < 75 && (a.hand -= dt) < 0) { a.hand = 4.4; d.w.life.speak(a.top, far < 26 ? [a.to.icon, 'question'] : ['hand'], 2.8); } } return; }
    if (this.on || this.moving || trip.test || (this.wait -= dt) > 0) return; this.wait = 25; if (!d.car.seats.some((q) => !q.who) || c.riders.length >= d.car.seats.length - 1) return;
    const all = [...town(s).keys()]; const l = nextLift(all, [...d.w.life.meeting.with, ...(s.plan?.who ?? [])], d.map.stops, [d.s.x, d.s.z], dateOf(), this.n++); if (!l) return; const [from, to] = [l.from, l.to].map((id) => d.map.stops.find((q) => q.id === id)!) as [StopDef, StopDef]; this.moving = true;
    void c.bring(l.who, undefined, (q) => { const [x, z] = this.curb(from, 3.4); const o = d.g.add(new THREE.Group()); o.position.set(x, d.y(x, z) + 0.05, z); o.add(q.doll.group); q.sit([0, 0, 0], 0, 'idle'); q.doll.seated = false; this.at = { q, o, from, to, id: l.who, top: new THREE.Vector3(x, d.y(x, z) + 1.95, z), hand: 0 }; this.moving = false; this.knob(); }).then(() => d.g.later(12, () => { if (!this.at) this.moving = false; }));
  }
  /** Over to the door on their side, and in. */
  private pick(): void {
    const a = this.at; const { d, c } = this; if (!a || this.moving || d.held) return; this.moving = true; d.held = true; d.way = null; sfx.pop(); slide(d.car, true); const seat = d.car.seats.find((s) => !s.who)!; const from = a.o.position.clone();
    this.walk(a.q, a.o, from, () => this.door(seat), () => { const r = c.seat(a.q, a.id); a.q.doll.group.removeFromParent(); if (r) { r.s.on.add(a.q.doll.group); r.q.sit(r.s.p, r.s.ry); this.on = { r, to: a.to }; sfx.drop(); tone(900, 1300, 0.05, 0.05, 'triangle', 0.3); c.say(r, [a.to.icon, 'heart'], 3); } slide(d.car, false); d.g.drop(a.o); this.at = null; this.moving = false; d.held = false; this.knob(); });
  }
  private door(s: Seat): THREE.Vector3 { const side = Math.sign(s.p[0]) || 1; const { x, z, a } = this.d.s; const m = this.d.car.size[2] / 2 + 0.35; return new THREE.Vector3(x + Math.cos(a) * side * m + Math.sin(a) * s.p[2], 0, z - Math.sin(a) * side * m + Math.cos(a) * s.p[2]); }
  private walk(q: Person, o: THREE.Group, from: THREE.Vector3, to: () => THREE.Vector3, then: () => void): void {
    const { d } = this; let k = 0; let done = false; q.doll.pose = 'walk'; const v = new THREE.Vector3();
    d.also((dt) => { if (done) return; const b = to(); k = Math.min(1, k + dt * 2.6 / Math.max(1, from.distanceTo(b))); v.lerpVectors(from, b, k); o.rotation.y = Math.atan2(b.x - from.x, b.z - from.z); o.position.set(v.x, d.y(v.x, v.z) + 0.05, v.z); q.doll.pose = 'walk'; q.doll.speed = 2.6; if (k >= 1) { done = true; then(); } });
  }
  private drop(): void {
    const { d, c } = this; const { r, to } = this.on!; this.moving = true; d.held = true; d.way = null; slide(d.car, true); const o = d.g.add(new THREE.Group());
    d.g.later(0.7, () => {
      const at = this.door(r.s); c.out(r); o.position.copy(at); r.q.doll.group.removeFromParent(); o.add(r.q.doll.group); r.q.sit([0, 0, 0], 0, 'idle'); r.q.doll.seated = false; sfx.drop(); const [x, z] = this.curb(to, -1.5);
      this.walk(r.q, o, at, () => new THREE.Vector3(x, 0, z), () => {
        o.rotation.y = Math.atan2(d.s.x - x, d.s.z - z); r.q.doll.pose = 'cheer'; const pay = liftPay(store.get().today.n.lift ?? 0); const life = d.w.life; const top = new THREE.Vector3(x, d.y(x, z) + 1.95, z); life.speak(top, pay ? ['heart', 'coin'] : ['heart', 'heart'], 2.6); if (pay) { store.earn(pay); sfx.coin(); } else sfx.sparkle(); d.g.fx.burst(top, { n: 12, up: 1.6, cols: ['#ff8fb8', '#ffd95e'] }); if (store.get().friends[r.id] !== undefined) store.set({ friends: { ...store.get().friends, [r.id]: store.get().friends[r.id]! + 1 } }); life.bump('lift');
        slide(d.car, false); this.on = null; this.moving = false; d.held = false; this.wait = 30; this.knob(); d.g.later(1.6, () => { r.q.doll.pose = 'wave'; }); d.g.later(14, () => { const p = d.p.people; const i = p.indexOf(r.q); if (i >= 0) p.splice(i, 1); r.q.doll.dispose(); d.g.drop(o); });
      });
    });
  }
}
/** Joins a drive that has just begun. */
export function along(d: Driving): void {
  const c = new Company(d); if (!trip.test) new Lifts(d, c); if (import.meta.env.DEV) Object.assign(window, { co: c });
  if (d.map.id === 'home') void import('./stops').then((m) => { if (d.w.place === d.p) m.stops(d, c); });
  else void import('../france/stop-crepe').then((m) => { if (d.w.place === d.p) m.crepeStop(d, c); });
}
