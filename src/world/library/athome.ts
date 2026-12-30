import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { perch } from '../../game/holidays';
import { bookOf } from '../../game/loans';
import type { Placed, Spot2, Vec3 } from '../../game/types';
import { ITEMS } from '../../view/build';
import { world as light } from '../../view/material';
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
interface Spot { p: Vec3; ry: number; lie: boolean; id: string; cost: number; /** How much of the seat goes on to her left and right. */ room: [number, number] }
const D = Math.PI / 180; const rooms = new WeakMap<Place, Corner>();
export function readAtHome(d: Decorator, i: Placed): void { const { w, p } = d; const v = VOLUMES.find((q) => q.id === bookOf(i.item)); if (!v || w.place !== p) return; let c = rooms.get(p); if (!c) rooms.set(p, c = new Corner(d)); void c.open(d, i, v); }

/** Hands at the edges of the big book, eyes on the page. `flat`: her legs lie straight, in bed or on a blanket. */
const legs = (f: Frame, t: number): void => f.leg.forEach((l, i) => { l.p = [0.004, 0.012, 0.4 + (i ? Math.sin(t * 0.9) * 0.008 : 0)]; l.k = [0.05, 1, 0.2]; l.r = [0.75 + Math.sin(t * 1.1 + i * 2) * 0.05, 0.05]; l.free = true; });
const holding = (flat: boolean, half: number) => (f: Frame, t: number): void => { f.r.head[0] = 0.2 + Math.sin(t * 0.7) * 0.03; f.r.head[1] = Math.sin(t * 0.45) * 0.1; f.r.neck[0] = 0.08; f.r.spine[0] = 0.05; f.arm.forEach((a) => { a.h = [half, 0.55, 0.27]; a.e = [1, -0.5, -0.4]; a.f = [-0.3, 0.3, 1]; a.n = [-0.6, 0.6, 0]; }); if (flat) legs(f, t); };
/** A friend leans over to see the picture. `o`: on her right (1) or left (-1), as we see it. */
const leaning = (flat: boolean, o: number, k: number) => (f: Frame, t: number): void => { f.r.head[0] = 0.08 + Math.sin(t * 0.8 + o) * 0.03; f.r.head[1] = -o * 0.38; f.r.head[2] = o * 0.12; f.r.neck[2] = o * 0.08; f.r.spine[2] = o * k; f.r.spine[0] = 0.08; if (flat) legs(f, t); };

class Corner {
  private g: Play; private hud: Hud; private reader: Reader | null = null; private busy = false; private things: THREE.Object3D[] = []; private back: (() => void)[] = []; private pals: Person[] = []; private n = 0;
  constructor(d: Decorator) { const { w, p } = d; this.g = new Play(w, p); this.hud = new Hud(w); p.each((dt) => this.clear(dt)); p.leave(() => { this.hud.gone(); w.pets.hold = false; w.me.doll.tune = null; }); }
  private seat: Vec3 | null = null; private away = new Set<Person>(); private invite: ((e: Eater) => void) | null = null; private guests: Eater[] = []; private look = 0; private full = false; /** The pet makes room when a friend sits down. */ private moved: (() => void) | null = null; private room: Decorator | null = null; private places = new Map<Person, { to: Vec3; ry: number }>();
  /** Whoever comes to look over her shoulder stays out of the picture until the book is closed. */
  private clear(dt: number): void {
    const s = this.seat; if (!s) return; if ((this.look -= dt) < 0) { this.look = 0.6; for (const e of this.guests) if (!e.on() && this.pals.includes(e.q)) { this.pals = this.pals.filter((q) => q !== e.q); e.q.doll.tune = null; } /* Who has just come in sits down too. */ if (this.pals.length < 2 && !this.full) for (const e of this.g.w.life.meeting.table().slice(0, 2)) if (this.guests.length < 2) { const { w } = this.g; void w.blink(() => { if (this.seat === s && e.on()) this.invite?.(e); else if (e.on()) e.free(null); }); } else e.free(null);
      /* Nobody leaves her seat by accident. */ for (const q of this.pals) { q.doll.group.visible = true; const h = this.places.get(q); if (h && (!q.sitting || Math.hypot(q.doll.group.position.x - h.to[0], q.doll.group.position.z - h.to[2]) > 0.05)) this.sit(q, h.to, h.ry); } }
    for (const q of this.pals) q.doll.group.visible = true;
    for (const q of this.g.p.people) if (q !== this.g.w.me && !this.pals.includes(q) && Math.hypot(q.x - s[0], q.z - s[2]) < 3) { this.away.add(q); q.doll.group.visible = false; } }
  /** Straight onto the seat, not gliding there. */
  private sit(q: Person, to: Vec3, ry: number): void { q.put([to[0], to[2]], ry); q.sit(to, ry); q.doll.give(null); /* no little jump onto the seat behind the curtain */ q.doll.group.position.set(...to); q.doll.group.rotation.y = ry * D; for (let i = 0; i < 4; i++) q.doll.update(0.2, light.uTime.value); this.places.set(q, { to, ry }); }
  /** Seats of this room, the best one first: near her, facing us, and wide enough for a friend. */
  private seats(d: Decorator, more: boolean): Spot[] {
    const { me } = this.g.w; return d.state.items.flatMap((i): Spot[] => {
      const def = ITEMS[i.item]!; if (!def.seats || i.on || i.wall || /tub|float|hammock|toilet|pool|swing/.test(def.id) || def.cat === 'bath') return []; const q = d.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2);
      return def.seats.map((o) => { const [a, y, b0] = perch(def, o); const lie = o.pose === 'lie'; const b = lie ? b0 - 0.42 : b0; const p: Vec3 = [d.at.x + q.x + a * c + b * s, q.y + y, d.at.z + q.z - a * s + b * c]; const ry = ((q.rot * 90 + (o.ry ?? 0) + 540) % 360) - 180; const w = o.ry ? 0 : def.size[0] / 2 - (lie ? 0.24 : 0.3); return { p, ry, lie, id: i.id, room: [a + w, w - a], cost: Math.hypot(p[0] - me.x, p[2] - me.z) + (Math.abs(ry) > 100 ? 40 : Math.abs(ry) > 50 ? 2.5 : 0) + (more && !lie && def.size[0] < 1.2 ? 1.5 : 0) + (def.size[1] > 0 && def.cat !== 'rest' ? 1 : 0) }; });
    }).filter((s) => s.cost < 30).sort((a, b) => a.cost - b.cost);
  }
  async open(d: Decorator, i: Placed, v: (typeof VOLUMES)[number]): Promise<void> {
    if (this.busy || d.on) return; this.busy = true; const { g } = this; const { w, p } = g; w.life.ui.hold(true); const { me } = w; const { grab } = w; this.room = d; this.full = false; this.back.push(() => { w.grab = grab; }); w.hidePins(true); sfx.shuffle(); me.act('hold', 1); await w.blink(() => {
      if (w.place !== p) return; const eaters = w.life.meeting.table(); const l = this.seats(d, eaters.length > 0); const floor = !l[0]; const at: Spot2 = floor ? near(p.grid, [me.x, me.z], (x, z) => d.holds(x, z) && [-0.5, 0.5].every((q) => p.grid.free(x + q, z)) && p.grid.free(x, z + 0.5)) : [0, 0]; const s: Spot = l[0] ?? { p: [at[0], 0.05, at[1]], ry: 0, lie: true, id: '', cost: 0, room: [0.62, 0.62] }; const was: Spot2 = [me.x, me.z];
      const turn = Math.max(-38, Math.min(38, s.ry)); const wall = [-1, 1].find((o) => !d.holds(s.p[0] + Math.cos(s.ry * D) * o * 1.15, s.p[2] - Math.sin(s.ry * D) * o * 1.15)) ?? 0; /* never past the end of a wall */ const { canvas } = w.stage; const tallScreen = canvas.clientHeight > canvas.clientWidth; const yaw = turn - wall * (tallScreen ? 3 : 17); const [fx, fz] = [Math.sin(s.ry * D), Math.cos(s.ry * D)]; const [sx, sz] = [Math.cos(s.ry * D), -Math.sin(s.ry * D)]; const flat = s.lie;
      if (floor) this.things.push(g.make([B(1.7, 0.02, 1.25, s.p[0], 0.01, s.p[2] + 0.25, '#c8566a', { r: 0.008, f: 'plaid' }), B(1.62, 0.006, 1.17, s.p[0], 0.028, s.p[2] + 0.25, '#f7ecd8', { r: 0.003, f: 'plaid' }), C(0.24, 0.12, s.p[0] - 0.52, 0.03, s.p[2] - 0.08, '#e8b04a', 20, { r: 0.05 })]));
      const size = tallScreen ? 0.58 : 0.85; this.sit(me, s.p, s.ry); me.doll.tune = holding(flat, size * 0.46 - 0.04); if (s.lie && !floor) this.throw(s, fx, fz);
      // Friends right beside her: on the same sofa, bed or blanket, or on a pouf of their own. Everybody has a side.
      const sides = [-1, 1].sort((a, b) => Number(s.room[b > 0 ? 1 : 0] > 0.55) - Number(s.room[a > 0 ? 1 : 0] > 0.55)); let k = 0;
      this.invite = (e) => { let o = sides[k++]; if (!o || this.full) { e.free(null); return; } const wide = s.room[o > 0 ? 1 : 0]; let to: Vec3; let { ry } = s; const on = wide > 0.55; if (on) { const x = Math.min(tallScreen ? 0.56 : 0.64, wide); const b = tallScreen ? 0.1 : 0.02; to = [s.p[0] + sx * o * x - fx * b, s.p[1], s.p[2] + sz * o * x - fz * b]; } else {
          // Beside a bed against the wall there is only one side, so the second friend sits further down.
          const next = (q: number, on: number): Spot2 | null => { const [x, z] = near(p.grid, [s.p[0] + sx * q * 0.75 + fx * on, s.p[2] + sz * q * 0.75 + fz * on], (a, b) => { const v = (a - s.p[0]) * fx + (b - s.p[2]) * fz; return d.holds(a, b) && ((a - s.p[0]) * sx + (b - s.p[2]) * sz) * q > 0.5 && v > -0.35 && v < on + 0.45 && this.pals.every((h) => { const l = this.places.get(h); return !l || Math.hypot(a - l.to[0], b - l.to[2]) > 0.6; }); }); return p.grid.free(x, z) && d.holds(x, z) && Math.hypot(x - s.p[0], z - s.p[2]) < 1.7 ? [x, z] : null; };
          const l = next(o, 0) ?? next(-o, 0) ?? next(-o, 0.65); if (!l) { k--; this.full = true; e.free(null); return; } const [x, z] = l; const seat = s.lie ? s.p[1] : 0.4; o = Math.sign((x - s.p[0]) * sx + (z - s.p[2]) * sz) || 1; to = [x, seat, z]; ry = s.ry - o * 18; this.things.push(g.make([C(0.27, seat - 0.04, x, 0, z, o > 0 ? '#7fb0a8' : '#e8b04a', 24, { r: 0.08, f: 'velvet' }), C(0.02, 0.012, x, seat - 0.04, z, '#8e2f4f', 10)])); }
        e.rise(); this.sit(e.q, to, ry); e.q.doll.group.visible = true; this.away.delete(e.q); e.q.doll.tune = leaning(on && flat, o, on ? (tallScreen ? 0.28 : 0.2) : tallScreen ? 0.42 : 0.14); this.pals.push(e.q); this.guests.push(e); this.moved?.(); this.back.push(() => { e.q.doll.tune = null; if (e.on()) { e.rise(); e.free(null); } }); }; for (const e of eaters.slice(0, 2)) this.invite(e);
      this.seat = s.p; const pet = this.pet(d); const rest = (): void => { const left = sides[k]; const up = !!left && s.room[left > 0 ? 1 : 0] > 0.55; const [b, c] = up ? [0.52, 0.12] : [0.62, 0.55]; const o = left ?? 1; pet?.put([s.p[0] + sx * o * b + fx * c, up ? s.p[1] : 0.001, s.p[2] + sz * o * b + fz * c], s.ry - o * 14); }; rest(); this.moved = rest;
      const thing = d.take(i.id); d.hold(i.id, true); if (thing) thing.o.visible = false; this.back.push(() => { const q = d.furniture.live.get(i.id); if (q) q.o.visible = true; if (d.item(i.id)) d.hold(i.id, false); });
      const lap = flat ? 0.2 : 0.13; const mid: Vec3 = [s.p[0] + fx * 0.44, s.p[1] + lap + size * 0.25, s.p[2] + fz * 0.44]; const top = s.p[1] + 1.1; const foot = s.p[1] + lap - 0.06;
      // From the lower edge of the book up to her hair, and a little air for the title.
      const nook = { at: mid, tilt: 52 * D, turn: (turn - wall * (tallScreen ? 2 : 13)) * D, size, begin: () => { /* everyone sits already */ }, end: () => { this.stop(was); }, turned: (n: number, of: number) => this.chat(n, of), look: (low: boolean, up: boolean, titled = false) => {
        // On an upright phone a little wider when somebody leans in.
        const { clientWidth: W, clientHeight: H } = canvas; const wide = size * 0.92 * (up && (this.pals.length || w.pets.mine.length) ? 1.36 : 1.1); const over = (titled ? (up ? 128 : H < 461 ? 58 : 74) : up ? 70 : 8) / H; const tall = Math.max((top - foot + 0.03) / (1 - over), wide * H / W); return { at: new THREE.Vector3(mid[0], top + tall * (over - 0.5), mid[2]), tall, wide, yaw, pitch: low ? 17 : 19, ease: 3.4, clear: 0.95 };
      } };
      if (!this.reader) this.reader = new Reader(g, this.hud, nook, () => { this.busy = false; }); else this.reader.lay(nook); w.focus = { at: new THREE.Vector3(mid[0], s.p[1] + 0.42, mid[2]), tall: 1.75, wide: this.pals.length ? 1.9 : 1.5, yaw, pitch: 14, ease: 1e7, clear: 1.3 };
    }); if (w.place !== p || !this.reader) { this.busy = false; w.life.ui.hold(false); return; } await new Promise<void>((f) => { g.later(this.pals.length || w.pets.mine.length ? 1.7 : 0.9, f); }); if (w.place === p) await this.reader.open(v);
  }
  /** A blanket over her legs. */
  private throw(s: Spot, fx: number, fz: number): void { const o = this.g.make([B(0.72, 0.06, 0.62, 0, 0, 0, '#7fb0a8', { r: 0.028, f: 'plaid' })]); o.position.set(s.p[0] + fx * 0.52, s.p[1] + 0.04, s.p[2] + fz * 0.52); o.rotation.y = s.ry * D; this.things.push(o); }
  /** The pet has the free side, or sits at her feet. */
  private pet(d: Decorator): PetActor | null {
    const { w } = this.g; const { me } = w; const a: PetActor | undefined = [...w.pets.mine].sort((q, r) => Math.hypot(q.x - me.x, q.z - me.z) - Math.hypot(r.x - me.x, r.z - me.z))[0]; if (!a) return null; const from: Spot2 = [a.x, a.z]; const { rest } = a; w.pets.hold = true; a.rest = 'sit'; a.doll.joy = 1.5;
    this.back.push(() => { w.pets.hold = false; a.rest = rest; a.put(d.holds(...from) ? from : w.pets.beside(0)); }); return a;
  }
  /** Now and then somebody has something to say about a picture. */
  private chat(k: number, of: number): void { const { w } = this.g; const q = this.pals[this.n++ % Math.max(1, this.pals.length)]; if (q && this.n % 2) w.say(q, [['wow', 'heart'], ['laugh'], ['eyes', 'question'], ['heart']][this.n % 4]!, 1.8); if (k === of - 1) w.life.bump('homebook'); }
  /** Everybody gets up, each on a spot of their own. */
  private stop(was: Spot2): void {
    const { w, p } = this.g; const { me } = w; const seat = this.seat; const pals = this.pals.filter((q) => p.people.includes(q)); this.seat = null; for (const q of this.away) q.doll.group.visible = true; this.away.clear(); this.invite = this.moved = null; for (const f of this.back) f(); this.back = []; for (const o of this.things) this.g.drop(o); this.things = []; this.pals = []; this.guests = []; me.doll.tune = null; me.stand();
    const full: Spot2[] = p.people.filter((q) => q !== me && !pals.includes(q)).map((q) => [q.doll.group.position.x, q.doll.group.position.z]); const inside = (a: number, b: number): boolean => !this.room || this.room.holds(a, b); const place = (q: Person, x: number, z: number, ok: (a: number, b: number) => boolean): void => { const at = near(p.grid, [x, z], (a, b) => inside(a, b) && ok(a, b) && full.every(([c, e]) => Math.hypot(a - c, b - e) > 0.8)); full.push(at); q.put(at, 0); };
    place(me, ...was, () => true); /* Not behind her, where nobody would see them. */ for (const q of pals) { const h = this.places.get(q); place(q, h ? h.to[0] : was[0] + 0.9, (h ? h.to[2] : was[1]) + (seat ? 0.7 : 0), (a) => Math.abs(a - me.x) > 0.75); q.face(me.x, me.z); } this.places.clear(); this.busy = false; w.life.ui.hold(false);
  }
}
