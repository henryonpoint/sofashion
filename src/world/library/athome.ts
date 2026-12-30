import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { perch } from '../../game/holidays';
import { bookOf } from '../../game/loans';
import type { Placed, Spot2, Vec3 } from '../../game/types';
import { ITEMS } from '../../view/build';
import type { Frame } from '../../view/poses';
import { near } from '../bits';
import type { Decorator } from '../decorate';
import type { Eater } from '../meet';
import type { Person } from '../person';
import type { PetActor } from '../pet';
import { Play } from '../play';
import { B, C } from '../rides/kit';
import type { Place } from '../world';
import { Reader } from './book';
import { Hud } from './hud';
import { VOLUMES } from './volumes';

/** A picture book from the library, read at home: on the sofa, in bed, or on a blanket on the floor, with whoever is there. */
interface Spot { p: Vec3; ry: number; lie: boolean; id: string; cost: number }
const D = Math.PI / 180; const rooms = new WeakMap<Place, Corner>();
export function readAtHome(d: Decorator, i: Placed): void { const { w, p } = d; const v = VOLUMES.find((q) => q.id === bookOf(i.item)); if (!v || w.place !== p) return; let c = rooms.get(p); if (!c) rooms.set(p, c = new Corner(d)); void c.open(d, i, v); }

/** Hands at the edges of the big book, eyes on the page. `flat`: her legs lie straight, in bed or on a blanket. */
const holding = (flat: boolean, own: boolean) => (f: Frame, t: number): void => { f.r.head[0] = 0.3 + Math.sin(t * 0.7) * 0.03; f.r.neck[0] = 0.1; f.r.spine[0] = 0.09; if (own) f.arm.forEach((a) => { a.h = [0.225, 0.6, 0.245]; a.e = [1, -0.5, -0.4]; a.f = [-0.3, -0.1, 1]; a.n = [-0.6, 0.6, 0]; }); if (flat) f.leg.forEach((l, i) => { l.p = [0.004, 0.012, 0.4 + (i ? Math.sin(t * 0.9) * 0.008 : 0)]; l.k = [0.05, 1, 0.2]; l.r = [0.75 + Math.sin(t * 1.1 + i * 2) * 0.05, 0.05]; l.free = true; }); };

class Corner {
  private g: Play; private hud: Hud; private reader: Reader | null = null; private busy = false; private things: THREE.Object3D[] = []; private back: (() => void)[] = []; private pals: Person[] = []; private n = 0;
  constructor(d: Decorator) { const { w, p } = d; this.g = new Play(w, p); this.hud = new Hud(w); p.each((dt) => this.clear(dt)); p.leave(() => { this.hud.gone(); w.pets.hold = false; w.me.doll.tune = null; }); }
  private seat: Vec3 | null = null; private away = new Set<Person>(); private invite: ((e: Eater) => void) | null = null; private guests: Eater[] = []; private look = 0;
  /** Whoever comes to look over her shoulder stays out of the picture until the book is closed. */
  private clear(dt: number): void {
    const s = this.seat; if (!s) return; if ((this.look -= dt) < 0) { this.look = 0.6; for (const e of this.guests) if (!e.on() && this.pals.includes(e.q)) { this.pals = this.pals.filter((q) => q !== e.q); e.q.doll.tune = null; } /* Who has just come in sits down too. */ if (this.pals.length < 2) for (const e of this.g.w.life.meeting.table().slice(0, 2)) if (this.guests.length < 2) { e.q.doll.group.visible = true; this.away.delete(e.q); this.invite?.(e); } else e.free(null); }
    for (const q of this.g.p.people) if (q !== this.g.w.me && !this.pals.includes(q) && Math.hypot(q.x - s[0], q.z - s[2]) < 3) { this.away.add(q); q.doll.group.visible = false; } }
  /** Seats of this room, the best one first: near her, facing us, and wide enough for a friend. */
  private seats(d: Decorator, more: boolean): Spot[] {
    const { me } = this.g.w; return d.state.items.flatMap((i): Spot[] => {
      const def = ITEMS[i.item]!; if (!def.seats || i.on || i.wall || /tub|float|hammock|toilet|pool|swing/.test(def.id) || def.cat === 'bath') return []; const q = d.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2);
      return def.seats.map((o) => { const [a, y, b0] = perch(def, o); const lie = o.pose === 'lie'; const b = lie ? b0 - 0.42 : b0; const p: Vec3 = [d.at.x + q.x + a * c + b * s, q.y + y, d.at.z + q.z - a * s + b * c]; const ry = ((q.rot * 90 + (o.ry ?? 0) + 540) % 360) - 180; return { p, ry, lie, id: i.id, cost: Math.hypot(p[0] - me.x, p[2] - me.z) + (Math.abs(ry) > 100 ? 40 : Math.abs(ry) > 50 ? 2.5 : 0) + (more && !lie && def.size[0] < 1.2 ? 1.5 : 0) + (def.size[1] > 0 && def.cat !== 'rest' ? 1 : 0) }; });
    }).filter((s) => s.cost < 30).sort((a, b) => a.cost - b.cost);
  }
  async open(d: Decorator, i: Placed, v: (typeof VOLUMES)[number]): Promise<void> {
    if (this.busy || d.on) return; this.busy = true; const { g } = this; const { w, p } = g; const { me } = w; const { grab } = w; this.back.push(() => { w.grab = grab; }); w.hidePins(true); sfx.shuffle(); me.act('hold', 1); await w.blink(() => {
      if (w.place !== p) return; const eaters = w.life.meeting.table(); const l = this.seats(d, eaters.length > 0); const floor = !l[0]; const at: Spot2 = floor ? near(p.grid, [me.x, me.z], (x, z) => d.holds(x, z) && [-0.5, 0.5].every((q) => p.grid.free(x + q, z)) && p.grid.free(x, z + 0.5)) : [0, 0]; const s: Spot = l[0] ?? { p: [at[0], 0.05, at[1]], ry: 0, lie: true, id: '', cost: 0 }; const was: Spot2 = [me.x, me.z];
      const turn = Math.max(-38, Math.min(38, s.ry)); const [fx, fz] = [Math.sin(s.ry * D), Math.cos(s.ry * D)]; const [sx, sz] = [Math.cos(s.ry * D), -Math.sin(s.ry * D)]; const flat = s.lie;
      if (floor) this.things.push(g.make([B(1.7, 0.02, 1.25, s.p[0], 0.01, s.p[2] + 0.25, '#c8566a', { r: 0.008, f: 'plaid' }), B(1.62, 0.006, 1.17, s.p[0], 0.028, s.p[2] + 0.25, '#f7ecd8', { r: 0.003, f: 'plaid' }), C(0.24, 0.12, s.p[0] - 0.52, 0.03, s.p[2] - 0.08, '#e8b04a', 20, { r: 0.05 })]));
      me.sit(s.p, s.ry); me.doll.give(null); me.doll.tune = holding(flat, true); if (s.lie && !floor) this.throw(s, fx, fz);
      // Friends on the next seat, or on a pouf beside her.
      const free = l.filter((q) => q.id === s.id && q !== s && !q.lie && Math.hypot(q.p[0] - s.p[0], q.p[2] - s.p[2]) > 0.4); let k = -1; this.invite = (e) => { k++; const q = free[k]; let to: Vec3; let ry = s.ry; if (q) to = q.p; else { const o = k ? 1 : -1; const [x, z] = near(p.grid, [s.p[0] + sx * o * 0.95 + fx * 0.15, s.p[2] + sz * o * 0.95 + fz * 0.15], (a, b) => d.holds(a, b) && Math.hypot(a - s.p[0], b - s.p[2]) > 0.6); to = [x, 0.4, z]; ry = Math.atan2(s.p[0] + fx * 0.5 - x, s.p[2] + fz * 0.5 - z) / D; this.things.push(g.make([C(0.27, 0.36, x, 0, z, k ? '#7fb0a8' : '#e8b04a', 24, { r: 0.08, f: 'velvet' }), C(0.02, 0.012, x, 0.36, z, '#8e2f4f', 10)])); } e.rise(); e.q.sit(to, ry); e.q.doll.give(null); e.q.doll.tune = holding(false, false); this.pals.push(e.q); this.guests.push(e); this.back.push(() => { e.q.doll.tune = null; if (e.on()) { e.rise(); e.free(null); } }); }; for (const e of eaters.slice(0, 2)) this.invite(e);
      this.seat = s.p;
      this.pet(d, s, [fx, fz], [sx, sz], free.length > 0 && !eaters.length ? free[0]!.p : null);
      const thing = d.take(i.id); d.hold(i.id, true); if (thing) thing.o.visible = false; this.back.push(() => { const q = d.furniture.live.get(i.id); if (q) q.o.visible = true; if (d.item(i.id)) d.hold(i.id, false); });
      const mid: Vec3 = [s.p[0] + fx * 0.47, s.p[1] + (flat ? 0.27 : 0.17), s.p[2] + fz * 0.47]; const nook = { at: mid, tilt: 30 * D, turn: turn * D, size: 0.6, begin: () => { /* everyone sits already */ }, end: () => { this.stop(was); }, turned: (k: number, of: number) => this.chat(k, of), look: (low: boolean, up: boolean) => ({ at: new THREE.Vector3(mid[0], mid[1] + (up ? 0.17 : low ? 0.12 : 0.045), mid[2]), tall: up ? 0.98 : low ? 0.62 : 0.5, wide: 0.61, yaw: turn, pitch: low ? 30 : 47, ease: 3.4, clear: 0.75 }) };
      if (!this.reader) this.reader = new Reader(g, this.hud, nook, () => { this.busy = false; }); else this.reader.lay(nook); w.focus = { at: new THREE.Vector3(mid[0], s.p[1] + 0.42, mid[2]), tall: 1.75, wide: this.pals.length ? 2.3 : 1.5, yaw: turn, pitch: 14, ease: 1e7, clear: 1.3 };
    }); if (w.place !== p || !this.reader) { this.busy = false; return; } await new Promise<void>((f) => { g.later(this.pals.length || w.pets.mine.length ? 1.7 : 0.9, f); }); if (w.place === p) await this.reader.open(v);
  }
  /** A blanket over her legs. */
  private throw(s: Spot, fx: number, fz: number): void { const o = this.g.make([B(0.72, 0.06, 0.62, 0, 0, 0, '#7fb0a8', { r: 0.028, f: 'plaid' })]); o.position.set(s.p[0] + fx * 0.52, s.p[1] + 0.04, s.p[2] + fz * 0.52); o.rotation.y = s.ry * D; this.things.push(o); }
  private pet(d: Decorator, s: Spot, [fx, fz]: Spot2, [sx, sz]: Spot2, seat: Vec3 | null): void {
    const { w } = this.g; const a: PetActor | undefined = [...w.pets.mine].sort((q, r) => Math.hypot(q.x - s.p[0], q.z - s.p[2]) - Math.hypot(r.x - s.p[0], r.z - s.p[2]))[0]; if (!a) return; const from: Spot2 = [a.x, a.z]; const rest = a.rest; w.pets.hold = true;
    const o = this.pals.length ? 1 : -1; const at: Vec3 = seat ? [seat[0] + fx * 0.05, seat[1], seat[2] + fz * 0.05] : s.lie ? [s.p[0] + sx * o * 0.46 + fx * 0.2, s.id ? s.p[1] : 0.04, s.p[2] + sz * o * 0.46 + fz * 0.2] : [s.p[0] + sx * o * 0.55 + fx * 0.45, 0.001, s.p[2] + sz * o * 0.55 + fz * 0.45]; a.put(at, s.ry); a.rest = 'sit'; a.doll.joy = 1.5; this.g.later(5, () => { if (this.busy) a.rest = 'lie'; });
    this.back.push(() => { w.pets.hold = false; a.rest = rest; a.put(d.holds(...from) ? from : w.pets.beside(0)); });
  }
  /** Now and then somebody has something to say about a picture. */
  private chat(k: number, of: number): void { const { w } = this.g; const q = this.pals[this.n++ % Math.max(1, this.pals.length)]; if (q && this.n % 2) w.say(q, [['wow', 'heart'], ['laugh'], ['eyes', 'question'], ['heart']][this.n % 4]!, 1.8); if (k === of - 1) w.life.bump('homebook'); }
  private stop(was: Spot2): void { const { w, p } = this.g; this.seat = null; for (const q of this.away) q.doll.group.visible = true; this.away.clear(); this.invite = null; this.guests = []; for (const f of this.back) f(); this.back = []; for (const o of this.things) this.g.drop(o); this.things = []; this.pals = []; w.me.doll.tune = null; w.me.stand(); w.me.put(p.grid.free(...was) ? was : near(p.grid, was), 0); this.busy = false; }
}
