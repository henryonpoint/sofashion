import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Grid } from '../game/grid';
import { takeAlong, type Pet } from '../game/pets';
import type { Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { buildProp } from '../view/build';
import { PetDoll, type PetPose } from '../view/petdoll';
import type { Shadows } from '../view/shadows';
import './pets.css';
import { Person } from './person';
import type { Place, World } from './world';

const turnTo = (a: number, b: number, k: number): number => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };
const pick = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
interface Step { pose: PetPose; secs: number; begin?: () => void }

/** One cat or dog in a place: where it is, where it is going and what it is up to. */
export class PetActor {
  x = 0; z = 0; y = 0; ry = 0; busyT = 0;
  /** What it does when nothing else is going on. */
  rest: PetPose = 'idle';
  /** Just above its head, kept up to date, for bubbles. */
  readonly top = new THREE.Vector3();
  private path: Spot2[] = []; private pace = 1.3; private after: (() => void) | null = null; private want: number | null = null; private plan: Step[] = []; private left = 0;
  constructor(readonly doll: PetDoll, public pet: Pet, public mine = false) {}
  /** Real height: its perch, or the ground it walks on, such as a bridge. */
  get h(): number { return this.y || (Person.ground?.(this.x, this.z) ?? 0); }
  get moving(): boolean { return this.path.length > 0; }
  /** In the middle of a trick, a treat or a hello. */
  get playing(): boolean { return this.left > 0 || this.plan.length > 0; }
  put(at: Spot2 | Vec3, face = Math.random() * 360): void { this.stop(); if (at.length === 3) [this.x, this.y, this.z] = at; else { [this.x, this.z] = at; this.y = 0; } this.ry = face * Math.PI / 180; this.want = null; this.sync(); }
  stop(): void { this.path = []; this.after = null; this.plan = []; this.left = 0; }
  go(grid: Grid, to: Spot2, pace = 1.3, then?: () => void): void { this.y = 0; this.plan = []; this.left = 0; this.pace = pace; this.path = grid.path([this.x, this.z], to); this.after = then ?? null; if (!this.path.length) { const f = this.after; this.after = null; f?.(); } }
  face(x: number, z: number): void { if (Math.hypot(x - this.x, z - this.z) > 0.05) this.want = Math.atan2(x - this.x, z - this.z); }
  /** Do these poses one after another. */
  act(...plan: Step[]): void { this.path = []; this.after = null; this.plan = plan; this.left = 0; this.next(); }
  private next(): void { const s = this.plan.shift(); if (s) { this.doll.pose = s.pose; this.left = s.secs; s.begin?.(); } else this.left = 0; }
  sound(): void { if (this.pet.kind === 'cat') sfx.meow(); else sfx.woof(); }
  update(dt: number, t: number): void {
    if (this.left > 0 && (this.left -= dt) <= 0) this.next();
    let go = this.pace * dt; let done = false;
    while (this.path.length && go > 0) { const [px, pz] = this.path[0]!; const dx = px - this.x; const dz = pz - this.z; const d = Math.hypot(dx, dz); if (d > 0.01) this.want = Math.atan2(dx, dz); if (d <= go) { this.x = px; this.z = pz; go -= d; this.path.shift(); done = !this.path.length; } else { this.x += dx / d * go; this.z += dz / d * go; go = 0; } }
    if (this.path.length) this.doll.pose = this.pace > 2.4 ? 'run' : 'walk'; else if (!this.playing) this.doll.pose = this.rest;
    if (this.want !== null) this.ry = turnTo(this.ry, this.want, 1 - Math.exp(-dt * 9)); this.doll.speed = this.path.length ? this.pace : 0;
    if (done) { const f = this.after; this.after = null; f?.(); }
    this.sync(); this.doll.update(dt, t);
  }
  private sync(): void { const g = this.doll.group; const h = this.h; g.position.set(this.x, h, this.z); g.rotation.y = this.ry; const low = this.doll.pose === 'sleep' || this.doll.pose === 'lie' || this.doll.pose === 'roll' ? 0.62 : 1; this.top.set(this.x, h + this.doll.height * g.scale.y * low + 0.12, this.z); }
}

/** Every animal in the place: hers follow her about, and a place may add its own. Cleaned up when she leaves. */
export class Pets {
  readonly all: PetActor[] = [];
  /** A place can answer taps on its own animals. */
  onTap: ((a: PetActor) => void) | null = null;
  /** Hold her pets still, for example in the tub. */
  hold = false;
  private place: Place | null = null; private turn = 0; private still = 0; private playT = 12; private repath = 0; private seen = ''; private bar: { remove(): void } | null = null; private lx = 0; private lz = 0; private ends: (() => void)[] = []; private timers: { t: number; f: () => void }[] = [];
  constructor(private w: World) {}
  get mine(): PetActor[] { return this.all.filter((a) => a.mine); }
  /** All her pets are at home; outside only the ones she takes along. */
  private get home(): boolean { return !!this.place && this.place.def.kind === 'room' && /^(home|dorm)/.test(this.place.def.id); }
  async arrive(p: Place): Promise<void> { this.place = p; await this.sync(true); }
  clear(): void { this.turn++; for (const f of this.ends) f(); this.ends = []; this.timers = []; for (const a of this.all) a.doll.dispose(); this.all.length = 0; this.place = null; this.onTap = null; this.hold = false; this.bar = null; }
  /** Add one of the place's own animals. */
  async add(pet: Pet, at: Spot2 | Vec3, face?: number): Promise<PetActor | null> { const n = this.turn; const d = await PetDoll.make(pet); if (n !== this.turn) { d.dispose(); return null; } const a = new PetActor(d, pet); a.put(at, face); d.snap(); this.all.push(a); this.w.scene.add(d.group); return a; }
  remove(a: PetActor): void { const i = this.all.indexOf(a); if (i >= 0) this.all.splice(i, 1); a.doll.dispose(); }
  /** One of the place's animals goes home with her. */
  adopt(a: PetActor, pet: Pet): void { a.pet = pet; a.mine = true; if (a.y) a.put(this.beside(this.mine.length - 1), 0); a.act({ pose: 'hop', secs: 2.2 }); a.doll.joy = 5; this.burst(a.top, 'heart', 6); store.set({ pets: takeAlong([...store.get().pets, pet], pet.id, true) }); }
  /** Run something a little later, unless she has left. */
  later(secs: number, f: () => void): void { this.timers.push({ t: secs, f }); }
  /** Match the animals here to the save: new pets walk in, coats and clothes change at once. */
  private async sync(first = false): Promise<void> {
    const p = this.place; if (!p) return; const n = this.turn; const list = store.get().pets.filter((q) => this.home || q.along); this.seen = JSON.stringify(list);
    for (const a of this.mine) { const q = list.find((x) => x.id === a.pet.id); if (!q || q.kind !== a.pet.kind) this.remove(a); else { a.pet = q; a.doll.dress(q); } }
    for (const [i, q] of list.entries()) if (!this.mine.some((a) => a.pet.id === q.id)) {
      let d: PetDoll; try { d = await PetDoll.make(q); } catch { continue; } if (n !== this.turn || this.mine.some((a) => a.pet.id === q.id)) { d.dispose(); continue; }
      const a = new PetActor(d, q, true); const me = this.w.me; const at = first && this.home ? this.anywhere(1.2) : this.beside(i, 0.6); a.put(at, me.ry * 57.3 + 20 - i * 40); if (first && this.home && Math.random() < 0.6) { a.rest = 'sleep'; a.busyT = 14 + Math.random() * 20; } d.snap(); this.all.push(a); this.w.scene.add(d.group);
    }
  }
  /** A free spot next to her: first pet on her right, second on her left, a step behind. */
  beside(i: number, r = 0.62): Spot2 {
    const me = this.w.me; const g = this.place!.grid; const base = me.ry + (i % 2 ? -1 : 1) * (Math.PI / 2 + 0.55);
    for (const [da, k] of [[0, 1], [0.5, 1.1], [-0.5, 1], [1.1, 1.1], [-1.1, 1], [2, 1.2], [3, 1.2]] as const) { const a = base + da; const p: Spot2 = [me.x + Math.sin(a) * r * k, me.z + Math.cos(a) * r * k]; if (g.free(...p)) return p; }
    return [me.x, me.z];
  }
  private anywhere(from = 0): Spot2 { const [x0, z0, x1, z1] = this.place!.def.area; const g = this.place!.grid; const me = this.w.me; for (let i = 0; i < 30; i++) { const p: Spot2 = [x0 + 0.3 + Math.random() * (x1 - x0 - 0.6), z0 + 0.3 + Math.random() * (z1 - z0 - 0.6)]; if (g.free(...p) && Math.hypot(p[0] - me.x, p[1] - me.z) > from && this.all.every((a) => Math.hypot(a.x - p[0], a.z - p[1]) > 0.6)) return p; } return [me.x + 0.5, me.z]; }

  update(dt: number, t: number): void {
    const p = this.place; if (!p) return; const list = store.get().pets.filter((q) => this.home || q.along); if (JSON.stringify(list) !== this.seen) void this.sync();
    for (const x of [...this.timers]) if ((x.t -= dt) <= 0) { this.timers.splice(this.timers.indexOf(x), 1); x.f(); }
    const me = this.w.me; const moved = Math.hypot(me.x - this.lx, me.z - this.lz) > dt * 0.3; this.lx = me.x; this.lz = me.z; this.still = moved ? 0 : this.still + dt; this.repath -= dt; const mine = this.mine; const face = new THREE.Vector3(me.x, 1.15, me.z);
    if (!this.hold) mine.forEach((a, i) => {
      const d = Math.hypot(a.x - me.x, a.z - me.z); a.doll.lookAt(a.rest !== 'sleep' && d < 2.6 ? face : null); a.busyT -= dt; if (a.playing) return;
      if (this.home) { this.potter(a); return; }
      if (d > 8) { a.put(this.beside(i)); return; }
      if (d > 1.15 && (this.still === 0 || !a.moving) && (this.repath <= 0 || !a.moving)) { a.rest = 'idle'; a.go(p.grid, this.beside(i), d > 2.1 ? 3.3 : 2.15); }
      else if (!a.moving) { a.rest = me.sitting ? (this.still > 16 ? 'lie' : 'sit') : this.still > 40 ? 'sleep' : this.still > 16 ? 'lie' : this.still > 2.2 ? 'sit' : 'idle'; if (this.still > 0.6 && this.still < 0.7) a.face(me.x, me.z + 0.9); }
    });
    if (this.repath <= 0) this.repath = 0.35;
    // Two pets now and then have a game.
    if (!this.hold && mine.length > 1 && this.still > 1 && (this.playT -= dt) < 0) { this.playT = 22 + Math.random() * 18; const [a, b] = mine as [PetActor, PetActor]; if (![a, b].some((q) => q.rest === 'sleep' || q.playing) && Math.hypot(a.x - b.x, a.z - b.z) < 3) this.game(a, b); }
    for (const a of this.all) a.update(dt, t);
    // Keep friends from standing inside each other.
    for (let i = 0; i < this.all.length; i++) for (let j = i + 1; j < this.all.length; j++) { const a = this.all[i]!; const b = this.all[j]!; const dx = b.x - a.x; const dz = b.z - a.z; const d = Math.hypot(dx, dz) || 0.01; if (d < 0.36 && !a.y && !b.y) for (const [q, s] of [[a, -1], [b, 1]] as const) { const nx = q.x + dx / d * s * dt * 0.5; const nz = q.z + (dz / d || 0.1) * s * dt * 0.5; if (p.grid.free(nx, nz)) { q.x = nx; q.z = nz; } } }
  }
  /** At home: nap, sit, wander, nap again. */
  potter(a: PetActor, zone?: [number, number, number, number]): void {
    if (a.busyT > 0 || a.moving) return; const g = this.place!.grid; const r = Math.random(); a.busyT = 5 + Math.random() * 6;
    if (a.rest === 'sleep' && r < 0.6) { a.busyT = 10 + Math.random() * 15; return; }
    if (r < 0.3 && !zone) { a.rest = 'idle'; a.go(g, this.anywhere(), 1.1, () => { a.rest = 'sleep'; a.busyT = 20 + Math.random() * 25; }); }
    else if (r < 0.75) { a.rest = 'idle'; let to = this.anywhere(); if (zone) for (let i = 0; i < 20; i++) { to = [zone[0] + Math.random() * (zone[2] - zone[0]), zone[1] + Math.random() * (zone[3] - zone[1])]; if (g.free(...to)) break; } a.go(g, to, pick([0.9, 1.1, 1.3]), () => { a.rest = pick(['sit', 'idle', 'lie'] as const); }); }
    else if (r < 0.85) a.act({ pose: pick(['roll', 'bow', 'hop'] as const), secs: 2.4 }); else a.rest = pick(['sit', 'lie'] as const);
  }
  /** Bow, hop, chase, tumble. */
  game(a: PetActor, b: PetActor): void {
    const g = this.place!.grid; a.face(b.x, b.z); b.face(a.x, a.z); a.act({ pose: 'bow', secs: 1.3 }); b.act({ pose: 'sit', secs: 1.0 }, { pose: 'hop', secs: 1.1 });
    this.later(2.2, () => { const m: Spot2 = [(a.x + b.x) / 2, (a.z + b.z) / 2]; const ring = [0, 2.1, 4.2].map((q): Spot2 => [m[0] + Math.sin(q) * 0.75, m[1] + Math.cos(q) * 0.6]); const run = (p: PetActor, i: number, n: number, end: () => void): void => { if (!n) { end(); return; } p.go(g, ring[i % 3]!, 2.6, () => run(p, i + 1, n - 1, end)); };
      run(a, 0, 4, () => a.act({ pose: 'roll', secs: 2.2 })); run(b, 2, 4, () => b.act({ pose: 'hop', secs: 1.6, begin: () => this.burst(b.top, 'heart', 3) })); });
  }
  shade(s: Shadows): void { for (const a of this.all) { const k = a.doll.group.scale.x; const low = a.doll.pose === 'sleep' || a.doll.pose === 'sit'; s.add(a.x, a.h + 0.021, a.z, (low ? 0.13 : 0.10) * k, (low ? 0.14 : 0.19) * k, a.ry, 0.1 * k, 0.28); } }

  /** True if a pet was under the finger. */
  tap(ray: THREE.Ray): boolean {
    let best: PetActor | null = null; let q = Infinity; const c = new THREE.Vector3(); const s = new THREE.Sphere(); const hit = new THREE.Vector3();
    for (const a of this.all) { c.set(a.x, a.h + 0.24, a.z); s.set(c, 0.3 * a.doll.group.scale.x); if (ray.intersectSphere(s, hit)) { const d = hit.distanceTo(ray.origin); if (d < q) { q = d; best = a; } } }
    if (!best) return false; if (!best.mine) { if (this.onTap) this.onTap(best); else this.hello(best); return true; }
    this.hello(best); this.menu(best); return true;
  }
  /** A happy answer to a tap: a cuddle, a trick, hearts and a word. */
  hello(a: PetActor): void {
    const me = this.w.me; const near = Math.hypot(a.x - me.x, a.z - me.z) < 1.6; if (near && !me.sitting) me.face(a.x, a.z); a.face(near ? me.x : a.x, near ? me.z : a.z + 1); a.rest = 'sit'; a.busyT = 6; this.still = Math.min(this.still, 3);
    a.sound(); this.burst(a.top, 'heart', 4); a.doll.joy = 2.5; const trick = pick(['petted', 'petted', 'roll', 'hop', 'beg'] as const); a.act({ pose: trick, secs: trick === 'hop' ? 1.6 : 2.6, begin: () => { if (trick === 'petted' && a.pet.kind === 'cat') sfx.purr(); } });
  }
  /** Three small buttons over her pet: brush, treat, dress. */
  private menu(a: PetActor): void {
    this.bar?.remove(); const el = document.createElement('div'); el.className = 'petbar'; el.innerHTML = '<div></div>'; const pin = this.w.pins.add(el, () => a.top, Infinity, 6); const bar = { remove: () => this.w.pins.remove(pin) }; this.bar = bar;
    for (const [pic, label, f] of [['petbrush', 'Brush', () => this.brush(a)], ['pettreat', 'Treat', () => this.feed(a)], ['petbow', 'Dress up', () => this.w.sheet('pets', a.pet.id)]] as const) { const b = document.createElement('button'); b.innerHTML = art[pic] ?? ''; b.setAttribute('aria-label', label); b.title = label; b.onclick = () => { sfx.pop(); bar.remove(); f(); }; el.firstElementChild!.append(b); }
  }
  brush(a: PetActor): void {
    this.approach(a, () => {
      if (!this.w.me.sitting) this.carry({ parts: [{ s: 'cap', d: [0.013, 0.13], c: 'violet' }, { s: 'box', d: [0.052, 0.1, 0.026], r: 0.012, p: [0, 0.11, 0], c: 'lilac' }, { s: 'box', d: [0.042, 0.085, 0.022], r: 0.006, p: [0, 0.118, 0.018], c: 'pink' }] }, 3.4);
      a.act({ pose: 'petted', secs: 3.4 }, { pose: 'hop', secs: 1 }); a.doll.joy = 4; for (const d of [0.1, 0.9, 1.7, 2.5]) this.later(d, () => { sfx.brush(); this.burst(a.top, 'petspark', 2); }); this.later(3.3, () => { a.sound(); this.burst(a.top, 'heart', 5); }); });
  }
  feed(a: PetActor): void { this.approach(a, () => this.treat(a)); }
  /** Something in her hand for a moment. */
  private carry(p: Parameters<typeof buildProp>[0], secs: number): void { const o = buildProp(p); const { doll } = this.w.me; doll.give(o); let on = true; const drop = (): void => { if (!on) return; on = false; if (o.parent) doll.give(null); o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); }; this.ends.push(drop); this.later(secs, () => { drop(); this.ends = this.ends.filter((f) => f !== drop); }); }
  /** A bowl appears in front of it and is soon empty. */
  treat(a: PetActor): void {
    const bowl = buildProp({ parts: [{ s: 'cyl', d: [0.085, 0.045, 0.07], c: a.pet.kind === 'cat' ? 'mint' : 'sky' }, { s: 'cyl', d: [0.058, 0.004], p: [0, 0.043, 0], c: 'plum' }, { s: 'ball', d: [0.016, 0.011, 0.016], p: [0.024, 0.043, 0], c: 'woodl', ring: 5 }, { s: 'ball', d: [0.018, 0.013, 0.018], p: [0, 0.047, 0], c: 'wood' }] }); const r = 0.33;
    bowl.position.set(a.x + Math.sin(a.ry) * r, a.h, a.z + Math.cos(a.ry) * r); this.w.scene.add(bowl); const gone = (): void => { bowl.removeFromParent(); bowl.traverse((o) => { if (o instanceof THREE.Mesh) (o.geometry as THREE.BufferGeometry).dispose(); }); }; this.ends.push(gone); sfx.drop();
    a.act({ pose: 'eat', secs: 3 }, { pose: 'hop', secs: 1.4 }); for (const d of [0.4, 1, 1.6, 2.2]) this.later(d, () => sfx.munch()); this.later(3, () => { gone(); this.ends = this.ends.filter((f) => f !== gone); a.sound(); a.doll.joy = 3; this.burst(a.top, 'heart', 5); });
  }
  /** Where she can stand to say hello. */
  near(a: PetActor): Spot2 { const me = this.w.me; const d = Math.hypot(me.x - a.x, me.z - a.z) || 1; const k = Math.min(1, 0.65 / d); return [a.x + (me.x - a.x) * k, a.z + (me.z - a.z) * k]; }
  /** She steps over first, if she is far away. */
  private approach(a: PetActor, then: () => void): void {
    const me = this.w.me; a.stop(); a.rest = 'sit'; const d = Math.hypot(a.x - me.x, a.z - me.z); const go = (): void => { me.face(a.x, a.z); a.face(me.x, me.z); if (!me.sitting) me.act('hold', 3); then(); };
    if (d < 1 || me.sitting || this.hold) { go(); return; } a.act({ pose: 'sit', secs: 6 }); const k = 0.6 / d; me.go(this.place!.grid, [a.x + (me.x - a.x) * k, a.z + (me.z - a.z) * k], go);
  }
  /** Little pictures floating up. */
  burst(at: THREE.Vector3, pic: string, n = 4): void {
    const el = document.createElement('div'); el.className = 'petburst'; el.setAttribute('aria-hidden', 'true'); for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.innerHTML = art[pic] ?? ''; e.style.setProperty('--x', `${(i - (n - 1) / 2) * 20 + Math.random() * 8}px`); e.style.animationDelay = `${i * 0.09}s`; el.append(e); } const p = at.clone(); this.w.pins.add(el, () => p, Infinity, 1.8);
  }
}
