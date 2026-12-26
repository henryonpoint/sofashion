import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { prizes, type Size } from '../../game/rides';
import { toyHalo, world as light } from '../../view/material';
import { detail, lod } from '../lod';
import { someGuy } from '../../game/guys';
import type { Part, Spot2, TapDef } from '../../game/types';
import { store } from '../../store';
import type { Person } from '../person';
import { Ctl, Play } from '../play';
import type { Place, World } from '../world';
import { Race, Rings, Stand, Striker, type Fair } from './games';
import { CANDY, GOLD, HOT, Hud, many, O, S, seatIn, seatOut, snap, T, type Ride, type Seat, type View } from './kit';
import { BigWheel, Bumpers, Carousel, Chairs, Fireworks } from './round';
import { signs } from './signs';
import { Coaster, Flume } from './track';

export { seatIn, seatOut, type Seat } from './kit';
/** What the panel shows: prizes to choose from, a photo to keep, or the glitter bar. */
export type FunCard = { kind: 'prize'; ids: string[]; take(id: string): void } | { kind: 'photo'; url: string } | { kind: 'glitter' };
/** By game: small, middle and big prizes. Home things start with `item:`. */
const PRIZES: Record<string, string[][]> = {
  rings: [['item:own-plush-duck', 'item:plush-bow', 'item:own-plush-cat'], ['item:own-plush-bunny-bow', 'item:own-plush-cat-scarf', 'item:kid-bunny'], ['item:own-plush-bear-crown', 'item:own-plush-bunny-crown', 'item:kid-bear']],
  strike: [['star-clips', 'padded-headband', 'butterfly-clips'], ['heart-shades', 'knot-headband', 'star-party-glasses'], ['flower-crown', 'pearl-headband', 'item:star-lamp']],
  race: [['item:own-plush-duck-bow', 'item:own-plush-whale', 'item:globe'], ['item:own-plush-whale-scarf', 'item:bunny-lamp', 'item:own-plush-duck-scarf'], ['item:own-plush-whale-crown', 'item:moon-lantern', 'item:star-garland']],
};
let here: Park | null = null;
/** The seats of a ride, or of all of them, for whoever comes along. The first one of each is the player's. Use `seatIn` and `seatOut` with them. */
export const seats = (id?: string): Seat[] => (here ? here.rides.filter((r) => !id || r.id === id).flatMap((r) => r.seats.slice(1).filter((s) => !s.who)) : []);

export class Park {
  readonly rides: Ride[]; private parts: { own: THREE.Object3D[]; box: THREE.Box3; on: boolean }[] = []; private eye = new THREE.Frustum(); private lens = new THREE.Matrix4(); private still = false; readonly card = new Ctl<{ c: FunCard | null }>({ c: null }); private g: Play; private hud: Hud; private now: Ride | null = null; private game: Fair | null = null; private pals: Person[] = []; private home: Spot2[] = [[-12.2, -1.4]]; private busy = false; private wait: string | null = null; private sky: Fireworks; private feet: [number, number] = [0, 0]; private away = new Map<Person, { s: Seat; r: Ride; t: number }>(); private juggle = 0; private balls: ReturnType<typeof many>; private jug: Person | null = null; private hop = 9; private carried: Part[] | null = null; private far = false;
  constructor(readonly w: World, readonly p: Place) {
    const g = this.g = new Play(w, p); this.hud = new Hud(w.pins.root.parentElement!); this.sky = new Fireworks(g); const root = p.built.root; const had = new Set<THREE.Object3D>(); const mark = (r: Ride, x0: number, x1: number, z0: number, z1: number, top: number): Ride => { const own: THREE.Object3D[] = []; for (const o of root.children) if (!had.has(o)) { had.add(o); o.traverse((m) => { own.push(m); }); } this.parts.push({ own, box: new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, top, z1)), on: true }); return r; }; for (const o of root.children) had.add(o);
    this.rides = [mark(new Coaster(g, w), 6.5, 28.6, -23.4, -6, 13.5), mark(new BigWheel(g, w, this.sky), -28, -15, -15.8, -9.5, 15), mark(new Carousel(g, w), -10, -1.2, -10.9, -2.2, 7), mark(new Chairs(g, w), -3.6, 8, -14, -2.6, 9.5), mark(new Bumpers(g, w), 19, 28.4, -8.2, -2.2, 3.8), mark(new Flume(g, w), -19, -9.2, -24, -3.4, 9)]; here = this; signs(g);
    g.join({ skin: 4, hair: 3, hairCol: 4, fringe: 1, eyeCol: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'high-tops', col: 1 } }, this.home[0]!, 10, (q) => { this.pals.push(q); detail(q.doll.group, false, 1.35); });
    const boss = someGuy(store.get().season); g.join(boss.look, boss.outfit, [9.9, -1.7], 0, (q) => { this.jug = q; detail(q.doll.group, false, 1.7); q.doll.pose = 'work'; }); this.balls = many(g, [S(0.065, 0.065, 0.065, 0, -0.065, 0, HOT, 8), O(0.064, 0.012, 0, 0, 0, GOLD, 10)], 4, [9.9, 1.6, -1.4], 1.5);
    // While she chooses a horse she moves from one to the next.
    for (const r of this.rides) if (r instanceof Carousel) { const sit = r.sitOn.bind(r); r.sitOn = (i) => { this.empty(r); const l = r.seats.map((s) => { const q = s.who; if (q) { s.who = null; s.clear?.(false); } return q; }); sit(i); l.forEach((q, j) => { if (q) seatIn(q, r.seats[j]!); }); }; }
    for (const r of this.rides) p.on(`ride-${r.id}`, () => this.ride(r));
    for (const q of [new Rings(g, w, this.hud), new Striker(g, w, this.hud), new Race(g, w, this.hud)]) p.on(`play-${q.id}`, () => this.play(q));
    for (const [k, at] of [['floss', [-9.9, -2.2]], ['corn', [5.6, -2.5]], ['lemon', [18.4, -1.9]]] as const) { const q = new Stand(g, w, this.hud, k, [...at]); p.on(`stand-${k}`, () => this.play(q)); }
    p.on('glitter', () => this.open({ kind: 'glitter' })); p.on('moon', () => this.moon()); p.on('balloon', (t) => this.balloon(t)); p.on('juggler', () => this.fun());
    p.each((dt, t) => this.step(dt, t)); p.leave(() => { here = null; this.stop(true); for (const [q, a] of this.away) seatOut(w, a.s, [q.x, q.z]); this.away.clear(); this.hud.gone(); w.cam.fov = 26; lod.coarse = 1; toyHalo.visible = true; detail(w.me.doll.group, true); });
  }
  /** Rides out of the picture are not drawn at all, nor those at the other end of the park while she rides. `all` for a photo, which looks from somewhere else. */
  private cull(all = false): void { const { cam } = this.w; this.eye.setFromProjectionMatrix(this.lens.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const r = this.now; this.parts.forEach((q, i) => { const on = (all || this.eye.intersectsBox(q.box)) && (!r || Math.abs(this.rides[i]!.mid[0] - r.mid[0]) < 20); if (on !== q.on) { q.on = on; for (const o of q.own) o.layers.set(on ? 0 : 7); } if (on) for (const o of q.own) if (o instanceof THREE.InstancedMesh) o.visible = all || this.some(o); }); }
  private one = new THREE.Matrix4(); private ball = new THREE.Sphere();
  /** Is any of these many things in the picture? */
  private some(o: THREE.InstancedMesh): boolean { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, this.one); if (this.one.getMaxScaleOnAxis() > 0 && this.eye.intersectsSphere(this.ball.copy(g.boundingSphere!).applyMatrix4(this.one))) return true; } return false; }
  private photo(v: View): string { this.still = true; this.cull(true); detail(this.w.me.doll.group, true); const url = snap(this.w, v); this.still = false; return url; }
  private open(c: FunCard): void { this.card.set({ c }); this.w.sheet('funpark', this); }
  private get tall(): boolean { const c = this.w.stage.canvas; return c.clientHeight > c.clientWidth; }

  // ---------- rides ----------
  /** Friends who hopped on by themselves make room. */
  private empty(r: Ride): void { for (const [q, a] of this.away) if (a.r === r) { seatOut(this.w, a.s, r.exit); this.away.delete(q); } }
  /** Who rides along: friends she came with, all of them, or else somebody from the park. */
  private crew(r: Ride): Person[] { const l = this.w.life.meeting.mates.map((m) => m.n.p); if (l.length) return l.slice(0, r.seats.length - 1); const q = this.friend(r); return q ? [q] : []; }
  private friend(r: Ride): Person | null { const free = this.pals.filter((q) => !this.away.has(q)); const q = (free.length ? free : this.pals).sort((a, b) => Math.abs(a.x - r.exit[0]) - Math.abs(b.x - r.exit[0]))[0] ?? null; if (q && this.away.has(q)) { seatOut(this.w, this.away.get(q)!.s, r.exit); this.away.delete(q); } return q; }
  ride(r: Ride): void {
    if (this.busy || this.now || this.game) return; this.busy = true; const { w } = this; w.busy = true; sfx.door(); void w.blink(() => {
      this.busy = false; if (here !== this) return; this.empty(r); r.begin(); r.t = 0; r.on = true; r.over = false; r.photo = null; r.want = 0; const l = this.crew(r); seatIn(w.me, r.seats[0]!); l.forEach((q, i) => seatIn(q, r.seats[i + 1]!)); this.now = r; this.wait = null; w.me.doll.give(null); w.hidePins(true); this.controls(r); this.aim(r.view(0, this.tall), 1e6); this.touch();
      if (r instanceof Carousel) r.onPick = () => this.controls(r);
    });
    if (r instanceof Carousel) r.onPick = null;
  }
  private controls(r: Ride): void { this.hud.show(r.knobs(), { pic: 'fp-off', label: 'Get off', tap: () => { sfx.pop(); r.over = true; } }); }
  private aim(v: View, ease = v.ease): void { const { w } = this; const f = w.focus ?? { at: new THREE.Vector3(), tall: 5 }; f.at.set(...v.at); Object.assign(f, { tall: v.tall, wide: v.wide, yaw: v.yaw ?? 0, pitch: v.pitch ?? 6, clear: v.clear, ease }); w.focus = f; const c = w.stage.canvas; const span = Math.max(v.tall, (v.wide ?? 0) * c.clientHeight / c.clientWidth); const d = span / 0.4617; f.clear = this.game ? v.clear : Math.max(v.clear ?? 0, Math.min(d - 0.3, d * (1 - 2 * v.at[1] * Math.cos((v.pitch ?? 6) * 0.01745) / span * 26 / (v.fov ?? 26) ) + 0.4)); const lens = v.fov ?? 26; w.cam.fov += (lens - w.cam.fov) * (ease! > 1000 ? 1 : 0.06); }
  private touch(): void {
    const { w } = this; let at: { x: number; y: number } | null = null; const r = this.now; const q = this.game; const R = 46;
    w.grab = { down: (p) => { q?.down(p); if (r?.steer) { at = { x: p.x, y: p.y }; this.hud.stick({ ...this.host(at), dx: 0, dy: 0 }); } return true; }, tap: () => true, drag: (p, dx, dy) => { q?.drag(p, dx, dy); r?.swipe?.(dx, dy); if (at && r?.steer) { let x = (p.x - at.x) / R; let y = (p.y - at.y) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } r.steer(x, y, true); this.hud.stick({ ...this.host(at), dx: x * 34, dy: y * 34 }); } }, up: () => { q?.up(); if (at && r?.steer) { at = null; r.steer(0, 0, false); this.hud.stick(null); } } };
  }
  /** From the picture to the box that holds the buttons. */
  private host(p: { x: number; y: number }): { x: number; y: number } { const a = this.w.stage.canvas.getBoundingClientRect(); const b = document.querySelector('.rd')!.getBoundingClientRect(); return { x: p.x + a.left - b.left, y: p.y + a.top - b.top }; }
  private free(): void { const { w } = this; w.focus = null; w.grab = null; w.cam.fov = 26; w.busy = false; w.hidePins(false); this.hud.hide(); }
  /** Everybody gets off, now. `gone` when she leaves the park as well. */
  private stop(gone = false): void {
    const { w } = this; const r = this.now; if (r) { this.now = null; r.on = false; r.end(); const [x, z] = r.exit; seatOut(w, r.seats[0]!, [x, z]); r.seats.slice(1).filter((s) => s.who).forEach((s, i) => seatOut(w, s, [x + (i % 2 ? -0.85 : 0.85), z + 0.1], i % 2 ? 20 : -20)); w.cam.fov = 26; } if (this.game) { this.game.end(); this.game = null; } if (gone) return; this.free();
  }
  private leave(r: Ride): void {
    if (this.busy) return; this.busy = true; void this.w.blink(() => {
      this.busy = false; if (here !== this || this.now !== r) return; const all = r.t > 12; const f = r.seats[1]!.who; this.stop(); const { w } = this; const first = all && store.once(`ride:${r.id}`); if (first) { store.earn(5, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.6); this.g.fx.burst([w.me.x, 1.3, w.me.z], { n: 30, up: 3 }); w.me.act('cheer', 1.6); if (this.rides.every((q) => store.did(`ride:${q.id}`)) && store.once('ride:all')) { this.g.later(2.8, () => { store.earn(20, 1); w.say(w.me, ['star', 'fp-coaster', 'heart'], 3); sfx.applause(); }); } } else if (all) w.me.act(Math.random() < 0.5 ? 'laugh' : 'cheer', 1.5); if (f) { f.act('wave', 2); w.say(f, [['heart'], ['s-wow'], [`fp-${{ swing: 'swing', carousel: 'horse' }[r.id] ?? r.id}`, 'heart']][Math.floor(Math.random() * 3)]!, 2.4); } this.hop = 14;
      if (this.wait) { const url = this.wait; this.wait = null; this.g.later(first ? 1.6 : 0.5, () => { if (!this.now && !this.game && here === this) this.open({ kind: 'photo', url }); }); }
    });
  }

  // ---------- fair games and stands ----------
  play(q: Fair): void {
    if (this.busy || this.now || this.game) return; this.busy = true; const { w } = this; w.busy = true; void w.blink(() => { this.busy = false; if (here !== this) return; this.game = q; q.t = 0; q.over = false; q.prize = null; w.me.doll.give(null); w.me.put(q.stand, q.face); w.hidePins(true); this.hud.show(q.knobs(), { pic: 'fp-off', label: 'Stop', tap: () => { sfx.pop(); q.over = true; } }); q.begin(); this.aim(q.view(this.tall), 1e6); this.touch(); });
  }
  private finish(q: Fair): void {
    if (this.busy) return; this.busy = true; void this.w.blink(() => { this.busy = false; if (here !== this || this.game !== q) return; const { w } = this; const size = q.prize; this.stop(); w.me.put(q.back, 0); if (q instanceof Stand) { if (q.treat) { this.g.fx.hold({ parts: q.treat.parts }, q.treat.secs); q.treat = null; w.say(w.me, ['heart'], 1.8); if (store.once(`stand:${q.id}`)) store.earn(3); } } else if (size !== null) this.win(q.id, size); });
  }
  private win(id: string, size: Size): void {
    const has = (k: string): boolean => store.get().owned.includes(k); const ids = prizes(PRIZES[id]!, size, has); store.earn(3 + size * 3, store.once(`game:${id}`) ? 1 : 0); sfx.coin();
    this.open({ kind: 'prize', ids, take: (k) => { const s = store.get(); store.set({ owned: [...new Set([...s.owned, k])] }); sfx.sparkle(); const { w } = this; if (k.startsWith('item:')) this.g.fx.hold({ use: k.slice(5), sc: 0.8 }, 40, false); else this.wear(k); this.g.fx.burst([w.me.x, 1.5, w.me.z], { n: 26, up: 2.6 }); w.say(w.me, ['heart'], 2); } });
  }
  private wear(id: string): void { void import('../../game/outfit').then(({ garment }) => { const q = garment.get(id); if (q) store.dress(q.slot, { id, col: 0 }); }); }

  // ---------- small things ----------
  private moon(): void {
    const { w, g } = this; if (this.busy || this.now) return; w.me.sit([-26.9, 0.66, -2.92], 0); w.me.doll.pose = 'wave'; this.busy = true; w.busy = true; g.begin({ at: new THREE.Vector3(-26.9, 1.55, -3), tall: this.tall ? 4.4 : 3.6, wide: 2.9, pitch: 3, ease: 4 }); g.later(1.5, () => { w.me.doll.pose = 'cheer'; }); g.later(2.1, () => { sfx.camera(); setTimeout(() => { if (here !== this) return; const url = this.photo({ at: [-26.9, 1.55, -3], tall: 2.9, pitch: 3 }); this.busy = false; w.busy = false; w.me.doll.pose = 'sit'; g.end(); this.open({ kind: 'photo', url }); }, 0); });
  }
  private n = 0; private spot = new THREE.Vector3();
  private balloon(t: TapDef): void { const c = CANDY[this.n++ % 5]!; this.carried = [T(0.005, [[0, 0, 0], [0.02, 0.4, 0], [0, 0.82, 0]], '#d9cbe6', 4), S(0.17, 0.2, 0.17, 0, 0.82, 0, c, 14), { s: 'cone', d: [0.03, 0.05], p: [0, 0.785, 0], c, n: 8 }, S(0.03, 0.045, 0.02, -0.07, 1.08, 0.13, '#ffffff', 6)]; this.g.fx.hold({ parts: this.carried }, 90, false); sfx.pop(); this.g.fx.jump(this.p.built.props.get('balloons'), 0.1); void t; }
  private fun(): void { this.juggle = 6; sfx.applause(); if (this.jug) this.w.say(this.jug, [['star', 'fp-juggle'], ['s-wow'], ['heart']][this.n++ % 3]!, 2); this.w.me.act('cheer', 2); }

  private late = false;
  /** People out of the picture cost nothing, and those in a seat are seen. Runs last, after everybody has moved, also for a photo. */
  private people(): void { const { w } = this; const r = this.now; for (const f of r ? this.p.people : [...this.pals, this.jug]) if (f && f !== w.me) { const o = f.doll.group; if (!r) detail(o, false, 1.35); o.visible = !!r?.seats.some((s) => s.who === f) || !(w.life.meeting.mates.length && this.pals.includes(f)) && !r && Math.abs(this.spot.setFromMatrixPosition(o.matrixWorld).setY(1).project(w.cam).x) < 1.5; } }
  private step(dt: number, t: number): void {
    if (this.still) return; // A photo is being taken.
    const { w } = this; const r = this.now; const q = this.game; const x = w.focus ? w.focus.at.x : w.me.x;
    for (const o of this.rides) { if (o.on) o.t += dt; if (o.on || Math.abs(o.mid[0] - x) < 27) o.step(dt, t); }
    // On a low wide screen everything is small while she strolls: simpler shapes then.
    const far = !this.tall && !w.focus; if (far !== this.far) { this.far = far; lod.coarse = far ? 1.7 : 1; detail(this.p.built.root, !far, 1.7); }
    toyHalo.visible = light.uNight.value > 0.01; this.cull(); detail(w.me.doll.group, w.stage.canvas.clientHeight / (w.focus?.tall ?? 5) > 100);
    if (!this.late) { this.late = true; this.p.each(() => this.people()); }
    this.sky.step(dt, x, r?.id === 'wheel' ? 1.3 : 3.6);
    if (r) { w.busy = true; w.hidePins(true); this.aim(r.view(dt, this.tall)); this.hud.tick(); if (r instanceof Bumpers) this.hud.meter(r.left); else if (r instanceof Chairs) this.hud.meter(r.level); else if (r instanceof Carousel && !r.picking) this.hud.count(Array.from({ length: 3 }, (_, i) => (i < r.rings ? 1 : 0)));
      if (r.photo?.wait) { r.photo.wait = false; const v = r.photo.view; queueMicrotask(() => { if (this.now !== r) return; const up = w.me.doll.pose; this.wait = this.photo(v()); w.me.doll.pose = up; sfx.camera(); }); } if (r.over) this.leave(r); }
    if (q) { w.busy = true; w.hidePins(true); q.t += dt; q.step(dt); if (this.game === q) { this.aim(q.view(this.tall), q.t < 0.1 ? 1e6 : 5); this.hud.tick(); if (q.over) this.finish(q); } }
    // The juggler, and friends who hop on rides of their own when nobody looks.
    this.juggle = Math.max(0, this.juggle - dt); const sp = this.juggle > 0 ? 1.9 : 1.15; this.feet[0] += dt * sp; const n = this.juggle > 0 ? 4 : 3; [0, 1, 2, 3].forEach((i) => { const k = (this.feet[0] + i / n) % 1; const side = Math.floor(this.feet[0] + i / n) % 2 ? 1 : -1; this.one.makeTranslation(9.9 + side * (0.24 - 0.48 * k), i < n && this.jug ? 1.05 + Math.sin(k * Math.PI) * (this.juggle > 0 ? 1.25 : 0.85) : -9, -1.38); this.balls.set(i, this.one); }); this.balls.done();
    if ((this.hop -= dt) < 0) { this.hop = 7; const out = (v: number): boolean => Math.abs(v - w.cam.position.x) > (this.tall ? 7 : 13); for (const f of this.pals) { const a = this.away.get(f); if (a) { if (t - a.t > 40 && out(a.r.mid[0])) { seatOut(w, a.s, this.home[this.pals.indexOf(f)]!); this.away.delete(f); } continue; } if (f.sitting || !out(f.x)) continue; const l = this.rides.filter((o) => !o.on && o.id !== 'coaster' && o.id !== 'flume' && out(o.mid[0])); const o = l[Math.floor(Math.random() * l.length)]; const s = o?.seats.slice(2).find((c) => !c.who); if (!o || !s) continue; seatIn(f, s); f.doll.pose = Math.random() < 0.5 ? 'wave' : 'sit'; this.away.set(f, { s, r: o, t }); } }
  }
}
