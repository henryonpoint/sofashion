import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { dishOf, greetingOf, ideasFor, mayRing, meetAt, outPoints, planWithout, remarks, ringOf, unlocked, type Idea, type Remark, type Room } from '../game/calls';
import { myCar } from '../game/cars';
import { colourName, dateOf, town, VIBE } from '../game/friends';
import { perch } from '../game/holidays';
import { HOMES } from '../game/homes';
import { garment } from '../game/outfit';
import { friendsOf, type Plan } from '../game/social';
import type { Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { art } from '../ui/art';
import { buildProp, ITEMS } from '../view/build';
import type { Pose } from '../view/doll';
import { drop, near, reach } from './bits';
import type { Decorator } from './decorate';
import { decorators } from './decorators';
import type { Life } from './life';
import type { Neighbour } from './neighbours';
import type { Person } from './person';
import type { Place } from './world';

/** Places too small or too busy for company: friends wait outside and join her again after. */
const OUTSIDE = new Set(['drive', 'fr-drive', 'it-drive', 'trail', 'beachride', 'fr-ride', 'subway', 'office', 'cubicle', 'bakerykitchen', 'studio', 'boardroom', 'clinic', 'kidsclinic', 'chefkitchen', 'mt-ride']);
const DANCES = new Set(['karaoke', 'arcade', 'records']);
export const isHome = (id: string): boolean => HOMES.some((h) => h.id === id);
interface Seat { p: Vec3; ry: number; stand: Spot2; /** At home: the thing it belongs to. */ of?: { d: Decorator; id: string; x: number; z: number; rot: number } }
/** A friend who is with her now. */
export interface Mate { n: Neighbour; k: number; seat: Seat | null; /** Seconds until the next look at where to walk. */ t: number; /** Doing something of their own for now: follow later. */ own: number; /** She sat down and there was no seat for them. */ tried: boolean; stuck: number; posed?: boolean; /** Counts their walks, so that an old one cannot stop a new one. */ walks: number; /** Has not said hello yet. */ hi?: boolean; /** Eating with her: only the meal moves them. It ends by itself after this many seconds. */ table?: { t: number } | null }
/** A visiting friend at her table, see `table()`. */
export interface Eater { q: Person; id: string; /** Still here, and still eating with her. */ on(): boolean; rise(): void; /** Back to the visit; with the seat they are on, if any. */ free(seat?: { p: Vec3; ry: number; stand: Spot2; of: Seat['of'] } | null): void }

/** Time together: friends who wait for her, walk along, sit down beside her, visit her at home, and call now and then. */
export class Meet {
  /** Friends who are with her, also while she travels. */
  with: string[] = []; mates: Mate[] = [];
  private p: Place | null = null; private waits: { t: number; f: () => void }[] = []; private talkIn = 12; private ideas: Idea[] = []; private idea: Idea | null = null; private ideaT = 0; /** Friends are at her home with her. */ visiting = false; private touring = false; private lx = 0; private lz = 0; private still = 0; private joinT = 4; private n = 0; private free = 0; private ringT = 0; private gone: Neighbour[] = [];
  constructor(private life: Life) {}

  /* ---------- Plans ---------- */
  /** The plan, if it is one of ours. A party is looked after elsewhere. */
  get plan(): Plan | null { const p = store.get().plan; return p && p.kind !== 'party' ? p : null; }
  /** People who are with her or on their way to her, so they are not anywhere else. */
  away(id: string): boolean { return this.with.includes(id) || !!this.plan?.who.includes(id); }
  /** Make a plan. If she is there already, it starts at once. */
  agree(p: Plan): void {
    this.leaveAll(); store.set({ plan: p }); this.show(); const q = this.p; if (!q || q.def.id !== p.place) return; for (const id of p.who) { const n = this.life.find(id); if (n) this.life.drop(n); } this.arrive(q, 1.2);
  }
  /** Not today. Nobody minds. */
  cancel(): void { this.with = []; store.set({ plan: null }); this.show(); }
  private show(): void {
    const p = this.plan; const on = this.with.length > 0; const who = on ? this.with : p?.who ?? []; const apart = on && !!this.p && OUTSIDE.has(this.p.def.id); this.life.ui.set({ together: who.length && !apart ? { who, mode: !on ? 'wait' : this.visiting ? 'visit' : 'with', place: p?.place ?? '', kind: p?.kind === 'visit' ? 'visit' : 'meet', idea: this.idea?.pic ?? null } : null });
  }
  enter(p: Place): void {
    this.p = p; this.mates = []; this.gone = []; this.waits = []; this.ideas = []; this.idea = null; this.n++; this.touring = false; this.visiting = false; this.still = 0; this.life.ui.set({ ring: null });
    const plan = this.plan; if (!plan) this.with = []; else if (this.with.length) { store.set({ plan: { ...plan, kind: isHome(p.def.id) ? 'visit' : 'meet', place: OUTSIDE.has(p.def.id) ? plan.place : p.def.id, who: this.with } }); this.along(p); } else if (plan.place === p.def.id) this.arrive(p, plan.kind === 'visit' ? 2.6 : 0);
    this.show();
  }
  leave(): void { this.mates = []; this.gone = []; this.waits = []; this.p = null; this.n++; }
  private pause(secs: number): Promise<void> { return new Promise((f) => { this.waits.push({ t: secs, f }); }); }
  private here(n: number): boolean { return n === this.n; }

  /* ---------- Coming ---------- */
  private async bring(id: string, at: Spot2, k: number): Promise<Mate | null> {
    const turn = this.n; const old = this.life.find(id); if (old) this.life.drop(old); const n = await this.life.invite(id, at).catch(() => null); if (!n || !this.here(turn)) return null; n.led = true; this.life.errands.unmark(n);
    const m: Mate = { n, k, seat: null, t: 0, own: 0, tried: false, stuck: 0, walks: 0 }; this.mates.push(m); return m;
  }
  /** They came along from the last place. */
  private along(p: Place): void {
    if (OUTSIDE.has(p.def.id)) return; this.visiting = isHome(p.def.id); this.ideas = this.visiting ? [] : this.pick(p); this.talkIn = 6; this.ideaT = 10; const { me } = this.life.w; const turn = this.n;
    const all = this.with.map((id, k) => this.bring(id, near(p.grid, [me.x + (k ? 0.95 : -0.95), me.z + 0.05], (x, z) => Math.hypot(x - me.x, z - me.z) > 0.7), k)); if (this.visiting) void Promise.all(all).then(async () => { await this.pause(1.6); if (this.here(turn)) void this.tour(); }); else this.settleIn(p);
  }
  private pick(p: Place): Idea[] { if (p.def.id === 'screen') return []; const l = ideasFor(p.def.id, store.get().season, dateOf()).filter((i) => p.def.taps.some((t) => t.act === i.act) || (i.act === 'drive' && !!myCar(store.get()))); return l.length ? l : [{ act: '!dance', pic: 'dance' }]; }
  /** They wait for her in a place, or ring at her door. */
  private arrive(p: Place, secs: number): void { const plan = this.plan!; if (plan.kind === 'visit' && isHome(p.def.id)) void this.ring(p, plan, secs); else void this.wait(p, plan, secs); }
  private async wait(p: Place, plan: Plan, secs: number): Promise<void> {
    const turn = this.n; const { me } = this.life.w; const { grid: g, def } = p; const from: Spot2 = [me.x, me.z]; const used: Spot2[] = [];
    // A few steps away, on the side with more to see, and never behind a door.
    const side = me.x > (def.area[0] + def.area[2]) / 2 ? -1 : 1; const spot = (k: number): Spot2 => { const want: Spot2 = [me.x + side * (2.3 + k * 0.9), Math.min(def.area[3] - 0.5, me.z + 0.3)]; const at = near(g, want, (x, z) => Math.hypot(x - me.x, z - me.z) > 1.4 && this.life.clearOf(x, z) && !used.some((u) => Math.hypot(u[0] - x, u[1] - z) < 0.8) && reach(g, from, [x, z])); used.push(at); return at; };
    if (secs) await this.pause(secs); if (!this.here(turn)) return; const all = await Promise.all(plan.who.map((id, k) => this.bring(id, spot(k), k))); if (!this.here(turn)) return; const l = all.filter((m) => m !== null); if (!l.length) return;
    this.with = [...plan.who]; this.ideas = this.pick(p); this.ideaT = 13; this.talkIn = 16; for (const m of l) { m.own = 9; m.n.p.face(me.x, me.z); m.n.p.act('wave', 3); } this.show();
    await this.pause(0.7); if (!this.here(turn)) return; sfx.sparkle(); l.forEach((m, i) => { m.n.p.face(me.x, me.z); m.n.p.act('wave', 1.8); this.life.speak(m.n.p, i ? ['hand', 'heart'] : ['hello!', 'heart'], 1.9); }); await this.pause(1.7); await this.greetAll(l, turn); if (this.here(turn)) this.settleIn(p);
  }
  private settleIn(p: Place): void { if (!meetAt(p.def.id)?.cup) return; const turn = this.n; void this.pause(5).then(() => { if (this.here(turn)) for (const m of this.mates) { m.n.give('coffee'); this.life.mutter(m.n, ['coffee', 'heart']); } }); }
  private async greetAll(l: Mate[], turn: number): Promise<void> { for (const m of l) { await this.greet(m, turn); if (!this.here(turn) || !this.with.length) return; } }
  /** Next to her, on this friend's side. */
  private beside(m: Mate, gap = 0.9, at: Spot2 = [this.life.w.me.x, this.life.w.me.z]): Spot2 { const g = this.p!.grid; const { me } = this.life.w; const s = m.k ? 1 : -1; return near(g, [at[0] + s * gap, at[1] - 0.04], (x, z) => Math.hypot(x - me.x, z - me.z) > gap - 0.2 && !this.mates.some((o) => o !== m && Math.hypot(o.n.p.x - x, o.n.p.z - z) < 0.5)); }
  private walk(m: Mate, to: Spot2, secs = 6, pace = 2.3): Promise<boolean> { const { p } = m.n; if (m.table) return this.pause(0.3).then(() => false); p.pace = pace; m.seat = null; const k = ++m.walks; return new Promise((r) => { let there = false; const end = (): void => { if (!there) { there = true; r(Math.hypot(p.x - to[0], p.z - to[1]) < 0.5); } }; p.go(this.p!.grid, to, end); void this.pause(secs).then(() => { if (!there && m.walks === k) p.halt(); end(); }); }); }
  /** Hello, in their own way once they know each other. The first one each day counts for friendship. */
  private async greet(m: Mate, turn: number): Promise<void> {
    const { life } = this; const { me } = life.w; const { n } = m; const s = store.get(); const how = greetingOf(n.id, s.friends[n.id]); m.own = 12; await this.walk(m, this.beside(m), 6, 2.4); if (!this.here(turn)) return; n.p.face(me.x, me.z);
    const free = (): boolean => !life.w.busy && !me.walking && !me.sitting && n.far(me.x, me.z) < 1.8; const both = (pose: Pose, secs: number): void => { n.p.act(pose, secs); if (free()) { me.face(n.p.x, n.p.z); me.act(pose, secs); } };
    if (free() && how !== 'wave') {
      if (how === 'hug') { const dx = n.p.x - me.x; const dz = n.p.z - me.z; const d = Math.hypot(dx, dz) || 1; await this.walk(m, [me.x + dx / d * 0.44, me.z + dz / d * 0.44], 1.2, 1.4); if (!this.here(turn)) return; n.p.face(me.x, me.z); both('cheer', 1.5); life.fx('heart', n.p, 1.4); sfx.sparkle(); await this.pause(1.6); void this.walk(m, this.beside(m), 1.5, 1.3); }
      else for (const [pose, secs] of [['wave', 0.6], ['cheer', 0.6], ['laugh', 0.7], ['dance', 1.3]] as const) { if (!this.here(turn)) return; both(pose, secs); (pose === 'laugh' ? sfx.giggle : sfx.pop)(); if (pose === 'dance') { life.speak(n.p, ['fr-shake', 'star'], 1.3); life.fx('star', n.p, 1); } await this.pause(secs); }
    } else { n.p.act((n.def.vibe ? VIBE[n.def.vibe].hello : 'wave') as Pose, 1.4); if (free()) me.act('wave', 1.4); life.speak(n.p, ['heart'], 1.4); await this.pause(1.3); }
    if (!this.here(turn)) return; const pts = outPoints(store.get().today.n, n.id); if (pts) { life.bump(`out:${n.id}`); life.befriend(n, pts); } life.bump('met'); m.hi = false; m.own = 0.4;
  }

  /* ---------- At her home ---------- */
  private front(): Decorator | undefined { return decorators.now?.home.rooms.find((r) => r.room.door.w > 0); }
  /** Where someone comes in: the front door, else an opening or a door of the room she is in, else as near to her as things allow. */
  private door(): Spot2 {
    const g = this.p!.grid; const { me } = this.life.w; const to: Spot2 = [me.x, me.z]; const l: Spot2[] = []; const f = this.front(); const d = decorators.now; if (f) l.push([f.at.x + f.room.door.x, f.at.z - f.room.d / 2 + 0.55]);
    if (d) { for (const q of d.room.gaps ?? []) { const s = q.side === 'left' ? -1 : 1; for (const e of [1.2, 0.1, -0.5]) l.push([d.at.x + s * (d.room.w / 2 + e), d.at.z + (q.z0 + Math.min(q.z1, d.room.d / 2)) / 2]); } for (const q of d.room.inner ?? []) l.push([d.at.x + q.x, d.at.z - d.room.d / 2 + 0.62]); }
    for (const at of l) { const a = near(g, at); if (Math.hypot(a[0] - at[0], a[1] - at[1]) < 0.7 && reach(g, a, to)) return a; } return near(g, [to[0] + 1.4, to[1] + 0.5], (x, z) => Math.hypot(x - to[0], z - to[1]) > 0.7 && reach(g, [x, z], to));
  }
  private swing(at: Spot2): void { const f = this.front(); if (!f || Math.hypot(at[0] - f.at.x - f.room.door.x, at[1] - f.at.z + f.room.d / 2) > 1.4) return; sfx.door(); f.shell.door = 1; f.later(1.4, () => { f.shell.door = 0; }); }
  private async ring(p: Place, plan: Plan, secs: number): Promise<void> {
    const turn = this.n; await this.pause(secs); const { life } = this; const { me } = life.w; while (this.here(turn) && (life.w.busy || (life.w.grab && !life.w.grab.loose))) await this.pause(0.6); if (!this.here(turn) || this.plan?.place !== p.def.id || this.with.length) return;
    [[880, 0], [698, 0.32]].forEach(([f, t]) => tone(f!, f!, 0.6, 0.1, 'triangle', t!)); life.speak(me, ['bell', 'eyes'], 1.8); await this.pause(1.1); if (!this.here(turn)) return; const l: Mate[] = []; this.with = [...plan.who]; this.visiting = true;
    for (const [k, id] of plan.who.entries()) { const at = this.door(); this.swing(at); const m = await this.bring(id, at, k); if (!this.here(turn)) return; if (!m) continue; l.push(m); m.hi = true; m.own = 14; m.n.p.act('wave', 1.4); life.speak(m.n.p, ['hello!', 'home'], 1.8); await this.pause(0.8); void this.walk(m, this.beside(m), 7); }
    if (!l.length) { this.with = []; this.visiting = false; return; } this.show(); await this.greetAll(l, turn); if (!this.here(turn)) return; const best = l.find((m) => unlocked(store.get().friends[m.n.id], 5)); if (best) await this.dish(best, turn); if (this.here(turn)) void this.tour();
  }
  /** A best friend brings what they cook best, once a day. She eats it with them. */
  private async dish(m: Mate, turn: number): Promise<void> {
    m.hi = true; try { await this.treat(m, turn); } finally { m.hi = false; }
  }
  private async treat(m: Mate, turn: number): Promise<void> {
    while (this.here(turn) && m.table) await this.pause(0.6); if (!this.here(turn)) return;
    const id = dishOf(m.n.id); if (store.get().today.n[`dish:${m.n.id}`]) return; const { dish } = await import('../view/food-parts'); if (!this.here(turn)) return; const { life } = this; const { me } = life.w; life.bump(`dish:${m.n.id}`); const make = (): THREE.Group => buildProp({ parts: dish(id) }); m.own = 9; m.n.carry(make()); m.n.p.face(me.x, me.z); m.n.p.act('hold', 5.6); life.speak(m.n.p, [`r-${id}`, 'heart'], 2.2); await this.pause(2.3); if (!this.here(turn)) return;
    if (!life.w.busy && !me.walking && !me.sitting) { const o = make(); me.face(m.n.p.x, m.n.p.z); me.doll.give(o); me.act('hold', 3.2); this.p!.leave(() => drop(o)); sfx.munch(); life.speak(me, ['yum'], 1.6); await this.pause(1.6); if (this.here(turn)) sfx.munch(); await this.pause(1.6); if (!this.here(turn)) return; if (o.parent) me.doll.give(null); drop(o); life.speak(me, ['yum', 'heart'], 1.6); } m.n.carry(null); m.own = 0;
  }
  private things(d: Decorator): Room {
    const s = store.get(); const recent = s.recent.slice(0, 5); const pet = this.life.w.pets.mine[0];
    return { things: d.state.items.map((i) => { const def = ITEMS[i.item]!; const c = d.colours(i)[0]; return { id: i.id, item: i.item, cat: def.cat, styles: def.styles, col: c && /^#[0-9a-f]{6}$/i.test(c) ? colourName(c) : '', fresh: recent.includes(i.item) }; }), wall: '', night: s.time === 'night', lamps: d.state.items.filter((i) => i.lit && ITEMS[i.item]!.light).length, pet: pet ? `pet${pet.pet.kind}` : null };
  }
  /** Someone is here, or on the way here, to visit: nobody else needs to ring the bell. */
  get company(): boolean { return this.visiting || (this.plan?.kind === 'visit' && this.plan.place === this.p?.def.id); }
  /** She serves a dish and the friends who visit eat with her. Until `free` is called, or a minute and a half has passed, nothing here moves them. Nobody is ready while they still say hello. */
  table(): Eater[] {
    if (!this.visiting) return []; return this.mates.filter((m) => !m.hi && !m.table && !m.n.held).map((m): Eater => {
      const me = { t: 90 }; m.table = me; m.walks++; m.seat = null; m.n.p.halt(); const on = (): boolean => m.table === me && this.mates.includes(m);
      return { q: m.n.p, id: m.n.id, on, rise: () => { if (on()) this.up(m); }, free: (seat) => { if (!on()) return; m.table = null; m.seat = seat ?? null; m.tried = !!seat; m.own = 3; } };
    });
  }
  /** Looking around: they walk up to things and say what they think. */
  private async tour(): Promise<void> {
    const turn = this.n; const d = decorators.now; if (!d || this.touring || !this.mates.length) return; this.touring = true; const list = this.mates.flatMap((m, i) => { const l = remarks(this.things(d), m.n.id, dateOf()).filter((r) => r.pics.every((x) => art[x])); return (i ? l.slice(-2) : l.slice(0, 5)).map((r) => [m, r] as [Mate, Remark]); });
    for (const [m, r] of list) {
      while (this.here(turn) && (d.on || this.life.w.busy || this.mates.some((q) => q.table || this.bathes(q)))) await this.pause(0.8); if (!this.here(turn) || !this.mates.includes(m)) break; if (decorators.now !== d) break; m.own = 12; const { p } = m.n; const i = r.at ? d.item(r.at) : undefined;
      if (i) { const q = d.furniture.pose(i); const x = d.at.x + q.x; const z = d.at.z + q.z; const at = near(this.p!.grid, [x, z + 0.75], (a, b) => d.holds(a, b) && reach(this.p!.grid, [p.x, p.z], [a, b])); if (Math.hypot(at[0] - x, at[1] - z) < 2.2) { await this.walk(m, at, 6, 1.9); if (!this.here(turn)) return; if (m.table) continue; p.face(x, z); await this.pause(0.4); } } else {
        // The whole room: a few steps in, a look around, and back to her.
        const { me } = this.life.w; const from: Spot2 = [p.x, p.z]; const at = near(this.p!.grid, [d.at.x + (Math.random() - 0.5) * d.room.w * 0.6, d.at.z + d.room.d * (Math.random() * 0.4 - 0.1)], (a, b) => d.holds(a, b) && Math.hypot(a - me.x, b - me.z) > 0.8 && Math.hypot(a - me.x, b - me.z) < 2.6 && reach(this.p!.grid, from, [a, b])); await this.walk(m, at, 5, 1.7); if (!this.here(turn)) return; if (m.table) continue; p.face(me.x, me.z); await this.pause(0.3);
      }
      if (!this.here(turn)) return; if (m.table) continue; if (r.pose !== 'idle') p.act(r.pose as Pose, 2); this.life.speak(p, r.pics, 2.6); if (r.pose === 'laugh') sfx.giggle(); else sfx.tap(); await this.pause(2.9); m.own = 0.5;
    }
    if (this.here(turn)) { this.touring = false; for (const m of this.mates) m.own = Math.min(m.own, 0.5); }
  }
  /** What a guest does once they feel at home. */
  private async potter(m: Mate): Promise<void> {
    const turn = this.n; const d = decorators.now; const { life } = this; if (!d || d.on) return; const pet = life.w.pets.mine.find((a) => a.rest !== 'sleep' && !a.playing && d.holds(a.x, a.z)); const roll = Math.random();
    if (pet && roll < 0.35) { m.own = 9; const at = near(this.p!.grid, [pet.x + (m.n.p.x < pet.x ? -0.55 : 0.55), pet.z]); if (await this.walk(m, at, 5) && this.here(turn) && !m.table) { m.n.p.face(pet.x, pet.z); pet.face(m.n.p.x, m.n.p.z); m.n.p.act('hold', 2.4); pet.sound(); life.w.pets.burst(pet.top, 'heart', 5); life.speak(m.n.p, [`pet${pet.pet.kind}`, 'heart'], 2.2); await this.pause(2.6); } m.own = 0; return; }
    if (roll < 0.8 && await this.sitDown(m, this.seats(d).filter((s) => ITEMS[d.item(s.of!.id)!.item]!.size[0] > 0.6))) { m.own = 16 + Math.random() * 14; life.mutter(m.n, [['sofa', 'heart'], ['t-tea', 'question'], ['sofa', 'sleep']][Math.floor(Math.random() * 3)]!); return; }
    m.own = 5; await this.walk(m, near(this.p!.grid, [d.at.x + (Math.random() - 0.5) * d.room.w * 0.7, d.at.z + (Math.random() - 0.3) * d.room.d * 0.6], (x, z) => d.holds(x, z) && reach(this.p!.grid, [m.n.p.x, m.n.p.z], [x, z])), 5, 1.5); if (this.here(turn) && !m.table) { m.n.p.act(Math.random() < 0.5 ? 'dance' : 'phone', 2.4); m.own = 4; }
  }

  /* ---------- Sitting down together ---------- */
  private seats(d: Decorator): Seat[] {
    const out: Seat[] = []; for (const i of d.state.items) {
      const def = ITEMS[i.item]!; if (!def.seats || (def.cat !== 'rest' && i.item !== 'mh-hot-tub') || i.on || i.wall) continue; const q = d.furniture.pose(i); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2);
      for (const o of def.seats) { if (o.pose === 'lie') continue; const [a, y, b] = perch(def, o); const p: Vec3 = [d.at.x + q.x + a * c + b * s, q.y + y, d.at.z + q.z - a * s + b * c]; const ry = q.rot * 90 + (o.ry ?? 0); const r = ry * Math.PI / 180; out.push({ p, ry, stand: i.item === 'mh-hot-tub' ? near(this.p!.grid, [d.at.x + q.x + a * 1.4 * c + 1.5 * s, d.at.z + q.z - a * 1.4 * s + 1.5 * c]) : near(this.p!.grid, [p[0] + Math.sin(r) * 0.5, p[2] + Math.cos(r) * 0.5]), of: { d, id: i.id, x: q.x, z: q.z, rot: q.rot } }); }
    } return out;
  }
  /** Seats out in town. A bench has one place of its own; beside it there is room for a friend. */
  private benches(): Seat[] {
    const g = this.p!.grid; return this.p!.def.taps.flatMap((t): Seat[] => {
      const s = t.seat; if (t.act !== 'sit' || !s || s.pose === 'lie') return []; const ry = s.ry ?? t.ry ?? 0; const r = ry * Math.PI / 180; const [ux, uz] = [Math.cos(r), -Math.sin(r)]; const half = (Math.abs(t.box[0] * ux) + Math.abs(t.box[2] * uz)) / 2; const mid = (s.p[0] - t.at[0]) * ux + (s.p[2] - t.at[2]) * uz;
      // the karaoke sofa is longer than the part of it that can be tapped
      return (this.p!.def.id === 'karaoke' ? [0, -0.72, 0.72] : [0, -0.64, 0.64]).filter((o) => !o || this.p!.def.id === 'karaoke' || Math.abs(mid + o) < half - 0.12).map((o) => { const p: Vec3 = [s.p[0] + ux * o, s.p[1], s.p[2] + uz * o]; return { p, ry, stand: near(g, [p[0] + Math.sin(r) * 0.6, p[2] + Math.cos(r) * 0.6]) }; });
    });
  }
  private taken(p: Vec3, but: Neighbour): boolean { return [this.life.w.me, ...this.p!.people].some((q) => q !== but.p && Math.hypot(q.doll.group.position.x - p[0], q.doll.group.position.z - p[2]) < 0.42) || this.mates.some((o) => o.n !== but && o.seat && Math.hypot(o.seat.p[0] - p[0], o.seat.p[2] - p[2]) < 0.42); }
  private async sitDown(m: Mate, l: Seat[], most = 9): Promise<boolean> {
    const turn = this.n; const { me } = this.life.w; const g = this.p!.grid; const from: Spot2 = [m.n.p.x, m.n.p.z]; const s = l.filter((x) => !this.taken(x.p, m.n) && Math.hypot(x.p[0] - me.x, x.p[2] - me.z) < most && Math.hypot(x.stand[0] - x.p[0], x.stand[1] - x.p[2]) < (x.of?.d.item(x.of.id)?.item === 'mh-hot-tub' ? 2.3 : 1.3)).sort((a, b) => Math.hypot(a.p[0] - me.x, a.p[2] - me.z) - Math.hypot(b.p[0] - me.x, b.p[2] - me.z)).find((x) => reach(g, from, x.stand)); if (!s) return false;
    m.own = 8; const p = this.walk(m, s.stand, 6, 2.2); m.seat = s; await p; if (!this.here(turn) || !this.mates.includes(m)) return true; if (m.table) return true; if (m.seat !== s || this.taken(s.p, m.n) || (s.of && !this.stands(s))) { m.seat = null; m.own = 0; return false; } m.n.p.sit(s.p, s.ry); m.own = 1; return true;
  }
  /** In the warm hot tub nobody is called away. */
  private bathes(m: Mate): boolean { const o = m.seat?.of; return !!o && o.d.item(o.id)?.item === 'mh-hot-tub'; }
  private tubOf(d: Decorator, q: Person): boolean { const g = q.doll.group.position; return d.state.items.some((i) => { if (i.item !== 'mh-hot-tub') return false; const o = d.furniture.pose(i); return Math.hypot(d.at.x + o.x - g.x, d.at.z + o.z - g.z) < 1.2; }); }
  /** Is the seat still where it was? She may have moved the sofa. */
  private stands(s: Seat): boolean { const o = s.of; if (!o) return true; const i = o.d.item(o.id); if (!i) return false; const q = o.d.furniture.pose(i); return Math.hypot(q.x - o.x, q.z - o.z) < 0.05 && q.rot === o.rot; }
  private up(m: Mate): void { m.seat = null; if (!m.n.p.sitting) return; m.n.p.stand(); const [x, z] = [m.n.p.doll.group.position.x, m.n.p.doll.group.position.z]; const g = this.p!.grid; if (!g.free(m.n.p.x, m.n.p.z)) m.n.p.put(near(g, [x, z + 0.4])); }
  /** In the film hall the seat next to hers is for her friend; whoever sits there moves over. */
  private cinema(m: Mate): void {
    const { me } = this.life.w; const g = me.doll.group.position; const rows = [[-0.73, 0.46], [0.62, 0.7], [1.97, 0.94]] as const; const row = rows.reduce((a, b) => (Math.abs(b[0] - g.z) < Math.abs(a[0] - g.z) ? b : a)); const xs = [0, 1, 2, 3, 4].map((k) => -0.6 + (k - 2) * 0.96); const at = xs.reduce((a, _, i) => (Math.abs(xs[i]! - g.x) < Math.abs(xs[a]! - g.x) ? i : a), 0);
    const mine = [at - 1, at + 1, at - 2, at + 2].filter((k) => k >= 0 && k < 5 && !this.mates.some((o) => o !== m && o.seat?.p[0] === xs[k])); const k = mine[m.k && mine.length > 1 ? 1 : 0]!; const p: Vec3 = [xs[k]!, row[1], row[0]]; const other = this.p!.people.find((q) => q !== m.n.p && Math.hypot(q.doll.group.position.x - p[0], q.doll.group.position.z - p[2]) < 0.4);
    if (other) for (const [z, y] of rows) for (const x of xs) if (other.doll.group.position.z !== z && ![me, ...this.p!.people].some((q) => Math.hypot(q.doll.group.position.x - x, q.doll.group.position.z - z) < 0.5) && Math.hypot(x - p[0], z - p[2]) > 0.5) { other.sit([x, y, z], 180); m.seat = { p, ry: 180, stand: [p[0], p[2]] }; m.n.p.sit(p, 180); return; }
    m.seat = { p, ry: 180, stand: [p[0], p[2]] }; m.n.p.sit(p, 180);
  }

  /* ---------- Things to do ---------- */
  /** She likes the idea. */
  accept(): void {
    const i = this.idea; const { w } = this.life; if (!i || w.busy) return; this.idea = null; this.ideaT = 26; this.show(); for (const m of this.mates) { if (!m.n.p.sitting && !m.table) m.n.p.act('cheer', 1.2); this.life.speak(m.n.p, ['thumbs'], 1.2); }
    if (i.act === '!dance') { this.life.act('dance'); return; } if (i.act === 'drive') { w.use('mycar'); return; } const { me } = w; const t = this.p!.def.taps.filter((q) => q.act === i.act).sort((a, b) => Math.hypot(a.at[0] - me.x, a.at[2] - me.z) - Math.hypot(b.at[0] - me.x, b.at[2] - me.z))[0]; if (t) w.use(t.id);
  }
  photo(): void { const m = this.mates[0]; if (m) this.life.camera(m.n.id); }
  /** For a picture: company comes to stand beside her, one on each side. Says who the second one is. */
  lineUp(n: Neighbour): Neighbour | null {
    const { me } = this.life.w; const g = this.p!.grid; const l = [n, ...this.mates.map((m) => m.n).filter((x) => x !== n && !x.p.sitting)].slice(0, 2); const other = l[1] ?? null; if (me.sitting || n.p.sitting) return null;
    const side = n.p.x > me.x ? 1 : -1; const room = (x: number, z: number): boolean => g.free(x + side * 0.86, z) && (!other || g.free(x - side * 0.86, z)); if (!room(me.x, me.z)) { const at = near(g, [me.x, me.z], (x, z) => room(x, z) && reach(g, [me.x, me.z], [x, z])); if (room(...at)) me.put(at); }
    l.forEach((x, i) => { x.p.halt(); const at: Spot2 = [me.x + (i ? -side : side) * 0.86, me.z + 0.02]; if (g.free(...at)) x.p.put(at); }); return other;
  }
  /** She gets into a car: everybody who is with her leaves what they do and gets in too. They stay with her wherever she drives. */
  board(): Person[] { this.n++; this.waits = []; this.idea = null; this.touring = false; this.show(); for (const m of this.mates) { m.table = null; this.up(m); m.own = 1e9; m.n.give(null); m.n.p.halt(); } return this.mates.map((m) => m.n.p); }
  /** Until next time. */
  bye(): void {
    const { life } = this; const { me } = life.w; const p = this.p; if (!this.with.length || !p) { this.cancel(); return; } const spots = town({ ...store.get(), plan: null }); if (!me.walking && !me.sitting && !life.w.busy) { const m = this.mates[0]; if (m) me.face(m.n.p.x, m.n.p.z); me.act('wave', 1.6); } sfx.pop(); this.touring = false; const turn = this.n;
    for (const m of this.mates) {
      const { n } = m; this.up(m); n.give(null); n.p.halt(); n.p.face(me.x, me.z); n.p.act('wave', 1.5); life.speak(n.p, ['hand', 'heart'], 1.7); this.gone.push(n);
      void this.pause(1.5).then(() => { if (!this.here(turn) || !life.here.includes(n)) return; const off = (): void => { if (this.gone.includes(n) && life.here.includes(n)) { this.gone.splice(this.gone.indexOf(n), 1); life.drop(n); } };
        // Somebody who would be here anyway simply stays.
        if (spots.get(n.id)?.place === p.def.id) { n.led = false; this.gone.splice(this.gone.indexOf(n), 1); return; }
        const s = p.def.arrive.start!.at; const to = this.visiting || isHome(p.def.id) ? this.door() : near(p.grid, Math.hypot(s[0] - n.p.x, s[1] - n.p.z) > 2.5 ? s : [n.p.x + (n.p.x < me.x ? -6 : 6), n.p.z]); n.p.pace = 2.3; n.p.go(p.grid, to, () => { if (isHome(p.def.id)) this.swing(to); off(); }); void this.pause(9).then(off); });
    }
    this.mates = []; this.with = []; this.idea = null; this.visiting = false; store.set({ plan: null }); this.show();
  }
  /** Everybody goes at once, when a new plan takes the place of this one. */
  private leaveAll(): void { for (const m of this.mates) { m.n.led = false; this.life.drop(m.n); } this.mates = []; this.with = []; this.idea = null; this.visiting = false; this.touring = false; this.n++; this.waits = []; for (const n of [...this.gone]) if (this.life.here.includes(n)) this.life.drop(n); this.gone = []; }
  /** A friend she made was removed or changed. */
  forget(id: string): void { const m = this.mates.find((q) => q.n.id === id); if (m) this.mates.splice(this.mates.indexOf(m), 1); this.with = this.with.filter((w) => w !== id); store.set({ plan: planWithout(store.get().plan, id) }); const n = this.life.find(id); if (n) this.life.drop(n); this.show(); }

  /* ---------- Every moment ---------- */
  private follow(m: Mate, moving: boolean): void {
    const { me } = this.life.w; const { p } = m.n; const g = this.p!.grid; const d = m.n.far(me.x, me.z); const other = this.visiting && !!decorators.now && (d > 6 || !decorators.now.holds(p.x, p.z));
    // Never lost: if there is no way to her, they are simply there again.
    if (d > 11 || m.stuck > 2.5) { m.stuck = 0; p.stand(); m.seat = null; p.put(this.visiting && other ? this.door() : this.beside(m, 1.1)); p.face(me.x, me.z); return; }
    if (this.visiting && !moving && !other && d > 0.62) return;
    if (d > 1.55 || other) {
      if (m.t > 0) return; m.t = 0.4; const goal = me.goal; const to = this.beside(m, 0.9, goal && d < 6 ? [me.x + (goal[0] - me.x) * Math.min(1, 1.6 / Math.max(0.1, Math.hypot(goal[0] - me.x, goal[1] - me.z))), me.z + (goal[1] - me.z) * Math.min(1, 1.6 / Math.max(0.1, Math.hypot(goal[0] - me.x, goal[1] - me.z)))] : undefined);
      if (p.sitting) this.up(m); if (!reach(g, [p.x, p.z], to)) { m.stuck += 1.3; return; } m.stuck = 0; p.pace = d > 3 ? 3.7 : 2.75; p.go(g, to, () => { p.face(me.x, me.z); });
    } else if (d < 0.6 && !p.walking && !moving && m.t <= 0) { m.t = 1; p.pace = 1.6; p.go(g, this.beside(m), () => p.face(me.x, me.z)); }
  }
  tick(dt: number): void {
    const p = this.p; if (!p) return; const { life } = this; const { w } = life; const { me } = w; for (const x of [...this.waits]) if ((x.t -= dt) <= 0) { const i = this.waits.indexOf(x); if (i >= 0) { this.waits.splice(i, 1); x.f(); } } if (this.p !== p) return;
    const moving = me.walking || Math.hypot(me.x - this.lx, me.z - this.lz) > dt * 0.3; this.lx = me.x; this.lz = me.z; this.still = moving ? 0 : this.still + dt; const ui = life.ui.get(); this.phone(dt); if (!this.mates.length) return; const d = decorators.now; const photo = !!ui.photo; const game = w.busy && !!w.focus && !ui.talk && !photo;
    for (const m of this.mates) {
      const { n } = m; m.t -= dt; m.own -= dt;
      // In a picture everybody looks at the camera and does what she does.
      if (photo) { if (!n.p.sitting && n.far(me.x, me.z) < 1.8) { if (n.p.walking) n.p.halt(); n.p.faceAngle(0); if (n.p.doll.pose !== me.doll.pose && !me.sitting) n.p.act(me.doll.pose, 1e9); m.posed = true; } continue; }
      if (m.posed) { m.posed = false; if (!n.p.sitting) n.p.act('idle', 0.01); } if (m.table) { if (!w.busy && (m.table.t -= dt) < 0) m.table = null; continue; } if (n.held) continue; if (m.seat && n.p.sitting && !this.stands(m.seat)) { this.up(m); m.own = 0; } if (d?.on) { if (n.p.walking) n.p.halt(); continue; } if (!n.p.sitting && !n.p.walking && !p.grid.free(n.p.x, n.p.z)) n.p.put(near(p.grid, [n.p.x, n.p.z]));
      // Called away while she is in the hot tub: they come back in.
      if (m.tried && m.own <= 0 && me.sitting && !n.p.sitting && !n.p.walking && !m.seat && this.visiting && d && this.tubOf(d, me)) { m.tried = false; m.own = 3; }
      if (me.sitting && !n.p.sitting && !m.tried && this.still > (p.def.id === 'screen' ? 2.6 : 0.5)) { m.tried = true; if (p.def.id === 'screen') this.cinema(m); else void this.sitDown(m, this.visiting && d ? this.seats(d) : this.benches(), 3.3); continue; }
      if (!me.sitting) { if (m.tried) { m.tried = false; if (n.p.sitting) this.up(m); m.own = 0; } } else if (n.p.sitting) continue;
      if (m.own > 0 && !(moving && n.far(me.x, me.z) > 4.5 && !this.touring)) continue; if (n.p.sitting && this.visiting && !this.touring) { if (d && d.holds(n.p.doll.group.position.x, n.p.doll.group.position.z)) { void this.potterNow(m); continue; } this.up(m); }
      this.follow(m, moving); if (this.visiting && !this.touring && !moving && m.own <= 0 && !n.p.walking && !w.busy) void this.potterNow(m);
    }
    // While she plays, they cheer her on, and keep out of the picture.
    if (game && (this.joinT -= dt) < 0) { this.joinT = 4 + Math.random() * 3; for (const m of this.mates) { if (m.table) continue; const { p: q } = m.n; const f = w.focus!.at; if (!q.sitting && q.z > f.z - 0.2 && Math.abs(q.x - f.x) < 1.2) { m.own = 4; m.n.aside(f.x); continue; } if (q.walking) continue; const pose: Pose = DANCES.has(p.def.id) ? 'dance' : Math.random() < 0.5 ? 'cheer' : 'laugh'; if (q.sitting) { q.doll.pose = 'laugh'; void this.pause(1.8).then(() => { if (q.sitting && q.doll.pose === 'laugh') q.doll.pose = 'sit'; }); } else { q.face(me.x, me.z); q.act(pose, 2.4); } } }
    if (w.busy || this.touring) return;
    if ((this.talkIn -= dt) < 0) { this.talkIn = 13 + Math.random() * 11; const m = this.mates[Math.floor(Math.random() * this.mates.length)]!; if (!m.n.held) this.life.mutter(m.n, this.remark(m, p)); }
    if ((this.ideaT -= dt) < 0) { if (this.idea) { this.idea = null; this.ideaT = 30; this.show(); return; } const i = this.ideas.shift(); if (!i) { this.ideaT = 1e9; return; } this.idea = i; this.ideaT = 28; this.show(); const m = this.mates[0]!; if (!m.n.p.sitting && !m.n.p.walking) { m.n.p.face(me.x, me.z); m.n.p.act('cheer', 1.4); } this.life.speak(m.n.p, [i.pic, 'question'], 2.6); this.talkIn = 9; }
  }
  private async potterNow(m: Mate): Promise<void> { if (m.own > 0) return; m.own = 3 + Math.random() * 4; if (m.n.p.sitting) this.up(m); await this.potter(m); }
  /** Something to say about where they are, what she wears, or whatever is on their mind. */
  private remark(m: Mate, p: Place): string[] {
    const at = meetAt(p.def.id); const col = wears(); const l: string[][] = [[at?.pic ?? 'sun', 'heart'], m.n.def.mumbles[Math.floor(Math.random() * m.n.def.mumbles.length)]!, m.n.def.mumbles[Math.floor(Math.random() * m.n.def.mumbles.length)]!, ['you!', ...(col ? [`fr-c-${col}`] : []), 'wow'], ['s-friends', 'heart']]; const s = store.get(); if (p.def.kind === 'street') l.push([s.season, 'heart'], [{ day: 'sun', sunset: 'sunset', night: 'moon' }[s.time], 'wow']); return l[Math.floor(Math.random() * l.length)]!;
  }

  /* ---------- The phone rings ---------- */
  private phone(dt: number): void {
    const { w, ui } = this.life; const u = ui.get(); const s = store.get(); const busy = w.busy || !!w.focus || (!!w.grab && !w.grab.loose) || !!u.talk || !!u.photo || !!u.moods || document.hidden;
    if (u.ring) { this.ringT -= dt; if (busy || this.ringT < 0) ui.set({ ring: null }); else if (u.ring.how === 'call' && Math.floor(this.ringT / 2.4) !== Math.floor((this.ringT + dt) / 2.4)) buzz(); return; }
    if (!busy) this.free += dt; if (this.free < 60 || !mayRing({ free: this.free, rings: s.today.n.ring ?? 0, plan: !!s.plan || this.with.length > 0, busy })) return; this.call();
  }
  /** Someone calls or texts. Nothing is lost if she lets it be. */
  call(): void {
    this.free = 0; const s = store.get(); const n = this.life.bump('ring'); const r = ringOf(friendsOf(s), this.life.here.map((x) => x.id), this.p?.def.id ?? '', dateOf(), n, s.season); if (!r) return; this.ringT = r.how === 'call' ? 14 : 12; this.life.ui.set({ ring: r }); if (r.how === 'call') buzz(); else sfx.sparkle();
  }
}
const wears = (): string => { const o = store.me.outfit; const g = o.dress ?? o.coat ?? o.top; const c = g && garment.get(g.id)?.cols[g.col]?.[0]; return c ? colourName(c) : ''; };
export const buzz = (): void => { [[660, 0], [880, 0.12], [660, 0.24], [880, 0.36]].forEach(([f, t]) => tone(f!, f!, 0.11, 0.06, 'triangle', t!)); };
