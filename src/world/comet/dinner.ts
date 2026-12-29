import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { music } from '../../audio/music';
import { courseOf, inkOf, titleOf, type Creation, type Line } from '../../game/menu';
import type { Part, Spot2 } from '../../game/types';
import type { Drink } from './setting';
import { MAX_PHOTOS } from '../../game/save';
import { store } from '../../store';
import { pictureOf } from '../../view/bosspic';
import { buildProp } from '../../view/build';
import type { Pose } from '../../view/doll';
import type { Touch } from '../../view/stage';
import { near } from '../bits';
import { Deck, type Tile } from '../boss/deck';
import type { Person } from '../person';
import { cup, DOME, TRAY, type Crowd } from './crowd';
import { GOLD } from './furnish';
import { TABLES, type Hall, type TableId } from './room';

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z); const { sin, cos, PI, min, max, random } = Math; const ease = (k: number): number => k * k * (3 - 2 * k);
/** What a dinner costs her. Nobody ever has to pay more than they have. */
export const PRICE = 15; const BITES = 4;
const DRINKS: { pic: string; label: string; col: string; is: Drink }[] = [{ pic: 'cm-lemonade', label: 'Lemonade', col: '#ffe46b', is: 'lemon' }, { pic: 'cm-elder', label: 'Elderflower', col: '#d5eeb0', is: 'elder' }, { pic: 'cm-berry', label: 'Berry fizz', col: '#f2709a', is: 'berry' }, { pic: 'cm-tea', label: 'Star tea', col: '#e8a45a', is: 'tea' }];
const roll: Part[] = [{ s: 'ball', d: [0.05, 0.034, 0.045], p: [0, 0.03, 0], c: '#e0a055', n: 14 }, ...[-1, 0, 1].map((i): Part => ({ s: 'tube', d: [0.005], pts: [[i * 0.022 - 0.008, 0.056, -0.022], [i * 0.022, 0.066, 0], [i * 0.022 + 0.008, 0.056, 0.022]], c: '#fbe6bd', n: 3 }))];
const starBread: Part[] = [...Array.from({ length: 5 }, (_, i): Part => ({ s: 'ball', d: [0.018, 0.02, 0.034], p: [sin(i * PI * 0.4) * 0.03, 0.02, cos(i * PI * 0.4) * 0.03], e: [0, i * 72, 0], c: i % 2 ? '#d99448' : '#e6ab60', n: 9 })), { s: 'ball', d: [0.022, 0.018, 0.022], p: [0, 0.03, 0], c: '#f0c17c', n: 9 }];
const stick: Part[] = [{ s: 'ball', d: [0.022, 0.02, 0.095], p: [0, 0.022, 0], e: [0, 32, 0], c: '#d08b43', n: 12 }, ...[-2, -1, 0, 1, 2].map((i): Part => ({ s: 'ball', d: [0.015, 0.006, 0.004], p: [i * 0.017, 0.04, i * 0.027], e: [0, 62, 0], c: '#fbe3b4', n: 6 }))];
const BREADS: { label: string; parts: Part[] }[] = [{ label: 'Milk bun', parts: roll }, { label: 'Star bun', parts: starBread }, { label: 'Baguette', parts: stick }];
const lift = (l: Part[], x: number, y: number, z: number, k = 1): Part[] => l.map((q) => ({ ...q, d: q.d.map((v) => v * k), p: [(q.p?.[0] ?? 0) * k + x, (q.p?.[1] ?? 0) * k + y, (q.p?.[2] ?? 0) * k + z], ...(q.pts ? { p: undefined, pts: q.pts.map((v) => [v[0]! * k + x, v[1]! * k + y, v[2]! * k + z]) } : {}) }) as Part);
/** The golden bread cart with its glass lid of curved ribs. */
const CART: Part[] = [{ s: 'box', d: [0.72, 0.03, 0.44], p: [0, 0.72, 0], c: '#f4e7e2', f: 'marble', r: 0.01 }, { s: 'box', d: [0.74, 0.02, 0.46], p: [0, 0.705, 0], c: GOLD, f: 'metal', r: 0 }, { s: 'box', d: [0.68, 0.02, 0.4], p: [0, 0.3, 0], c: GOLD, f: 'metal', r: 0 }, { s: 'cyl', d: [0.013, 0.66], p: [0.33, 0.06, 0.19], c: GOLD, n: 7, f: 'metal', mir: 'xz' }, ...[-1, 1].flatMap((x) => [-1, 1].map((z): Part => ({ s: 'torus', d: [0.05, 0.012], p: [x * 0.33, 0.06, z * 0.19], c: GOLD, n: 14, f: 'metal' }))), { s: 'tube', d: [0.012], pts: [[-0.36, 0.72, -0.18], [-0.44, 0.92, -0.18], [-0.44, 0.92, 0.18], [-0.36, 0.72, 0.18]], c: GOLD, n: 4, f: 'metal' },
  ...[-0.21, 0, 0.21].flatMap((x, i) => lift(BREADS[i]!.parts, x, 0.735, 0.08, 1.35)), ...[-0.14, 0.08, 0.24].flatMap((x, i) => lift(BREADS[(i + 1) % 3]!.parts, x, 0.735, -0.1, 1.35)), ...lift(roll, -0.15, 0.32, 0, 1.6), ...lift(stick, 0.12, 0.32, 0, 1.7)];
const JUG: Part[] = [{ s: 'lathe', d: [30], pts: [[0.001, 0], [0.026, 0], [0.034, 0.02], [0.034, 0.045], [0.022, 0.07], [0.026, 0.085]], c: GOLD, f: 'metal' }, { s: 'tube', d: [0.005], pts: [[0.03, 0.07, 0], [0.062, 0.066, 0], [0.056, 0.026, 0], [0.032, 0.02, 0]], c: GOLD, n: 4, f: 'metal' }, { s: 'cone', d: [0.014, 0.03], p: [-0.024, 0.078, 0], e: [0, 0, 60], c: GOLD, n: 8, f: 'metal' }];
const BELL: Part[] = [{ s: 'lathe', d: [48], pts: [[0.145, 0], [0.145, 0.07], [0.125, 0.13], [0.075, 0.172], [0.001, 0.185]], c: '#dcecf6', g: 'glass' }, { s: 'torus', d: [0.146, 0.005], p: [0, 0.004, 0], e: [90, 0, 0], c: GOLD, n: 56, f: 'metal' }, { s: 'ball', d: [0.017, 0.02, 0.017], p: [0, 0.202, 0], c: GOLD, n: 9, f: 'metal' }];
const SHELL = '#8a4a2e'; const half = (turn: number): Part[] => [{ s: 'dome', d: [0.078, 0.082, 0.078], c: SHELL, f: 'gloss', n: 40, e: [0, turn, 0] }];
const FORK: Part[] = [{ s: 'cap', d: [0.006, 0.13], p: [0, -0.02, 0], c: GOLD, n: 6 }, { s: 'box', d: [0.026, 0.014, 0.006], p: [0, 0.1, 0], c: GOLD, r: 0 }, ...[-1, 0, 1].map((x): Part => ({ s: 'cap', d: [0.0032, 0.04], p: [x * 0.01, 0.108, 0], c: GOLD, n: 5 }))];
const SPOON: Part[] = [{ s: 'cap', d: [0.006, 0.14], p: [0, -0.02, 0], c: GOLD, n: 6 }, { s: 'ball', d: [0.018, 0.026, 0.008], p: [0, 0.105, 0], c: GOLD, n: 10 }];
/** The present from the chef: a shell with a pearl of white chocolate. */
const GIFT: Part[] = [{ s: 'cyl', d: [0.125, 0.012], c: '#2f3472', n: 24, f: 'gloss' }, { s: 'torus', d: [0.124, 0.004], p: [0, 0.012, 0], e: [90, 0, 0], c: GOLD, n: 26, f: 'metal' }, { s: 'cyl', d: [0.03, 0.014, 0.032], p: [0, 0.012, 0], c: '#f29bb5', n: 16, r: 0.005 }, { s: 'cyl', d: [0.029, 0.008], p: [0, 0.026, 0], c: '#fff6ea', n: 16 }, { s: 'dome', d: [0.032, 0.02, 0.032], p: [0, 0.034, 0], c: '#f7adc3', n: 16 }, { s: 'ball', d: [0.009, 0.009, 0.009], p: [0, 0.058, 0], c: '#ffe39a', n: 9, f: 'metal' }];

/** Her dinner, from the first hello to the last bite. Every step can be stopped, and nothing in it can go wrong. */
export class Dinner {
  readonly deck: Deck; on = false; /** Something else uses the tray: its X ends that. */ quit: (() => void) | null = null; private n = 0; private things = new Set<THREE.Object3D>(); private plates: THREE.Object3D[] = []; private steps = new Set<(dt: number) => void>(); private mates: Person[] = []; private table: TableId = 'window'; private staff: Person | null = null; private drink = 0; private touch: ((p: Touch, how: 'down' | 'drag' | 'up' | 'tap') => void) | null = null; private saved = 0;
  constructor(readonly hall: Hall, readonly crowd: Crowd) { const { w, p } = hall; this.deck = new Deck(w.pins.root.parentElement!, () => { if (this.quit) this.quit(); else this.stop(); }); p.each((dt) => { for (const f of [...this.steps]) f(dt); if (this.on) { this.view(); this.scale(dt); /* A hello that ends late may not bring the markers back. */ w.hidePins(true); } }); p.leave(() => { this.n++; this.on = false; this.away(this.mine); this.mine = null; this.jugAway(); for (const o of this.plates) this.crowd.free(o); this.deck.gone(); }); }

  // ---------- small tools; all of them stop by themselves when she leaves the table ----------
  private wait(s: number): Promise<void> { const n = this.n; return new Promise((r) => this.hall.g.later(s, () => { if (n === this.n) r(); })); }
  private sync<T>(q: Promise<T>): Promise<T> { const n = this.n; return new Promise((r) => { void q.then((v) => { if (n === this.n) r(v); }); }); }
  private make(l: Part[], at?: THREE.Vector3): THREE.Group { const o = this.hall.g.make(l); if (at) o.position.copy(at); this.things.add(o); return o; }
  private drop(o: THREE.Object3D): void { this.things.delete(o); this.hall.g.drop(o); }
  private over(secs: number, f: (k: number) => void): Promise<void> { const n = this.n; return new Promise((r) => { let t = 0; const step = (dt: number): void => { t += dt; const k = min(1, t / secs); f(k); if (k === 1) { this.steps.delete(step); if (n === this.n) r(); } }; this.steps.add(step); }); }
  private walk(q: Person, to: Spot2, secs = 6): Promise<void> { const n = this.n; return new Promise((r) => { let done = false; const end = (): void => { if (done) return; done = true; if (n === this.n) r(); }; q.go(this.hall.p.grid, near(this.hall.p.grid, to), end); this.hall.g.later(secs, end); }); }
  private say(q: Person, pics: string[], s = 2): void { this.hall.w.life.speak(q, pics, s); }
  private pose(q: Person, pose: Pose, secs: number): void { const n = this.n; q.doll.pose = pose; this.hall.g.later(secs, () => { if (n === this.n && q.sitting && q.doll.pose === pose) q.doll.pose = 'sit'; }); }
  private get who(): Person[] { return [this.hall.w.me, ...this.mates]; }
  private chime(up = 0): void { [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** ((s + up) / 12), 523 * 2 ** ((s + up) / 12), 0.9, 0.05, 'sine', i * 0.07)); }

  // ---------- where one looks from ----------
  private close = 0; private want = 0; /** Dishes look a little bigger from across the table, or one would hardly see them. */ private big = 1; private mine: THREE.Group | null = null; private lay: typeof import('./setting') | null = null; /** With the sauce she poured. */ private dish: Creation | null = null;
  /** 0 the whole table, 1 her plate. */
  private look(close: number): void { this.want = close; this.hall.dim(this.table, close ? 0.12 : 1); }
  private view(): void {
    const { w } = this.hall; const c = w.stage.canvas; const wide = c.clientWidth > c.clientHeight; const a = c.clientWidth / c.clientHeight; const T = TABLES[this.table]; const plate = this.crowd.spot(this.table, 0); this.close = this.want; const tray = wide ? min(0.36, 320 / c.clientWidth) : 0;
    const [tall, need, pitch] = this.close ? [wide ? 0.285 : 0.3, 0.33, 47] : [2.05, 1.95, 11]; const span = max(tall, need / (a * (1 - tray))); const at = this.close ? V(plate.x, plate.y + 0.025, plate.z - (wide ? 0.014 : 0.004)) : V(T.x, 1.04, T.z - 0.3); at.x += span * a * tray / 2; if (!wide) { const down = span * (this.close ? 0.07 : 0.14); at.y -= down * cos(pitch * PI / 180); at.z += down * sin(pitch * PI / 180); }
    /* Turned a little sideways: straight on, the soft light in the ceiling would shine back from the plate and wash it out. */ w.focus = { at, tall: span, pitch, ...(this.close && wide ? { yaw: -12 } : {}), ease: 3.4, clear: this.close ? 0.9 : wide ? 2.1 : 3.8, far: 70 };
  }

  private scale(dt: number): void {
    const c = this.hall.w.stage.canvas; const to = this.close ? 1 : c.clientWidth > c.clientHeight ? 1.14 : 1.32; this.big += (to - this.big) * min(1, dt * 5); for (const o of this.plates) o.scale.setScalar(this.big);
    if (this.mine) { this.lay!.drift(this.mine, performance.now() / 1000); const e = this.mine.getObjectByName('show'); if (e) { e.visible = !this.plates.length; e.scale.setScalar(this.big > 1.1 ? 1.12 : 1); } }
  }
  private jug: THREE.Group | null = null; private jugAway(): void { const o = this.jug; this.jug = null; if (o && this.things.has(o)) this.drop(o); else this.crowd.free(o); }
  private away(o: THREE.Group | null): void { if (!o) return; this.lay!.calm(o); this.crowd.free(o); }
  /** Her own place, fine enough to look at from close by. Without it (nothing could be loaded) she sits at a place like all others. */
  private place(): void {
    const { hall, table } = this; const c = hall.w.stage.canvas; const old = this.mine; this.mine = this.lay?.setting(this.drink < 0 ? null : DRINKS[this.drink]!.is, c.clientWidth > c.clientHeight) ?? null; this.away(old); if (this.mine) { this.mine.position.copy(hall.plateAt(table, 0)); hall.g.root.add(this.mine); }
    hall.table(table, false, this.mates.length + 1, this.drink < 0 ? undefined : DRINKS[this.drink]!.col, this.mine ? 1 : 0);
  }

  // ---------- the evening ----------
  async start(id: TableId): Promise<void> {
    const { hall, crowd } = this; const { w, p, g } = hall; const { me } = w; if (this.on || w.busy) return; this.on = true; this.n++; this.table = id; const T = TABLES[id]; const m = w.life.meeting; this.mates = m.mates.length && m.mates.length >= m.with.length ? m.board().slice(0, T.seats.length - 1) : []; me.doll.give(null);
    this.staff = crowd.waiters[1] ?? crowd.waiters[0] ?? null; const { staff, host } = { staff: this.staff, host: crowd.host }; if (staff) { crowd.mine.add(staff); staff.doll.give(null); }
    g.begin({ at: V(me.x, 1.1, me.z), tall: 3 }); this.want = 0; this.view(); this.deck.on(); this.deck.hint('cm-dome', 'Welcome'); w.grab = { down: (q) => { this.touch?.(q, 'down'); return !!this.touch; }, drag: (q) => this.touch?.(q, 'drag'), up: (q) => this.touch?.(q, 'up'), tap: (q) => { this.touch?.(q, 'tap'); return true; } };
    await this.sync(w.blink(() => { hall.haze(id !== 'terrace'); this.who.forEach((q, i) => { const s = T.seats[i]!; /* Who is far away on the floor is not drawn, so friends come along to their chair first. */ if (i) { q.put([s.p[0], s.p[2]]); q.doll.give(null); } q.sit(s.p, s.ry); }); for (const q of [host, staff]) q?.put(near(p.grid, [T.x + (q === host ? -1.15 : -2.3), T.z + (q === host ? 0.75 : 1.2)]), q === host ? 160 : 110); const c = w.stage.canvas; if (id === 'window' && c.clientWidth > c.clientHeight) for (const q of crowd.guests) if (q.table === 'solo') crowd.aside.add(q.q); }));
    if (host) { host.face(me.x, me.z); this.bow(host); this.say(host, ['cm-comet', 'heart'], 2); } this.chime(); await this.wait(0.9);
    // The swans open their wings and become napkins.
    for (let i = 0; i <= this.mates.length; i++) g.fx.burst(crowd.spot(id, i).add(V(0, 0.08, 0)), { n: 10, cols: ['#ffd7de', '#ffffff'], up: 0.9, out: 0.5, fall: 0.9, size: 0.05 }); this.drink = -1; if (!this.lay) this.lay = await this.sync(import('./setting').catch(() => null)); this.place(); sfx.shuffle(); this.pose(me, 'laugh', 1.2); await this.wait(1);
    await this.drinks(); if (host) void this.walk(host, [-7.6, -1.2], 12).then(() => host.faceAngle(30)); await this.bread();
    const list = crowd.menu(); const savory = list.filter((d) => courseOf(d) === 'savory'); const sweet = list.filter((d) => courseOf(d) === 'sweet'); const eaten: Creation[] = []; let surprise = false;
    const pick = async (from: Creation[], hint: string): Promise<Creation> => {
      const l = from.filter((d) => !eaten.includes(d)); const all = l.length ? l : from; let d = all[Math.floor(random() * all.length)]!;
      if (!surprise) { const { platePicture } = await this.sync(import('../../view/gourmet/pic')); const few = all.slice(0, 5); const tiles: Tile[] = [...few.map((q): Tile => ({ img: platePicture(w.stage.renderer, q, 256), label: titleOf(q), big: true, word: true })), { pic: 'cm-surprise', label: 'Surprise me', big: true, word: true }]; this.deck.hint('cm-guide', hint); const i = await this.deck.choose(tiles); if (i === few.length) surprise = true; else d = few[i]!; }
      eaten.push(d); return d;
    };
    await this.course(await pick(savory, 'First'), 'sauce'); await this.course(await pick(savory, 'Then'), 'smoke'); await this.course(await pick(sweet, 'Dessert'), 'shell'); await this.gift(); await this.bill(); this.done();
  }
  private bow(q: Person): void { bow(this.hall, q); }

  private async drinks(): Promise<void> {
    const { hall, crowd, table } = this; const { w } = hall; this.deck.hint('cm-lemonade', 'Something sparkling?'); this.drink = await this.deck.choose(DRINKS.map((d) => ({ pic: d.pic, label: d.label, big: true, word: true }))); const d = DRINKS[this.drink]!; this.deck.hint(null);
    sfx.bubbles(); for (let i = 0; i < 6; i++) tone(700 + i * 90, 760 + i * 90, 0.09, 0.03, 'sine', i * 0.06); this.place(); const at = crowd.spot(table, 0); hall.g.fx.burst([at.x + 0.136, at.y + 0.13, at.z - 0.15], { n: 16, cols: [d.col, '#ffffff'], up: 0.8, out: 0.2, fall: 0.4, size: 0.03, ring: true }); await this.wait(0.9);
    this.deck.hint('cm-lemonade', 'Cheers'); await this.deck.ok('Cheers', d.pic); this.deck.hint(null); this.who.forEach((q) => { const c = hall.g.make(cup, null); q.doll.give(c); this.pose(q, 'hold', 2); hall.g.later(2.1, () => { q.doll.give(null); hall.g.drop(c); }); }); [0, 0.12, 0.2].forEach((s, i) => tone(1568 + i * 210, 1568 + i * 210, 0.9, 0.05, 'sine', s)); this.crowd.sparkle(TABLES[table].x, 1.15, TABLES[table].z - 0.1, 18); crowd.toast('duo'); crowd.toast('trio'); w.life.speak(w.me, ['yum', 'heart'], 1.8); await this.wait(2.2);
  }
  private async bread(): Promise<void> {
    const { hall, table, staff } = this; const { w, g } = hall; const T = TABLES[table]; const side = -1; const cart = this.make(CART); const y = table === 'terrace' ? 0.02 : 0; const to = V(T.x + side * 0.55, y, T.z + 0.92); const from = V(T.x + side * 3.2, y, T.z + 1.3); cart.position.copy(from); staff?.put([from.x + side * 0.72, from.z], side > 0 ? -90 : 90); this.deck.hint('cm-bread', 'Bread cart'); if (staff) staff.doll.pose = 'walk';
    const rollAt = (a: THREE.Vector3, b: THREE.Vector3, s: number): Promise<void> => this.over(s, (k) => { cart.position.lerpVectors(a, b, ease(k)); cart.rotation.y = side > 0 ? 0 : PI; if (staff) { staff.x = cart.position.x + side * 0.72; staff.z = cart.position.z; if (k < 1) staff.doll.pose = 'walk'; } }); if (staff) staff.gait = 'walk';
    await rollAt(from, to, 1.7); if (staff) { staff.doll.pose = 'idle'; staff.face(T.x, T.z); } sfx.ding(); const r = w.stage.renderer; const i = await this.deck.choose([...BREADS.map((b): Tile => ({ img: breadPic(r, b.parts), label: b.label, big: true, word: true })), { pic: 'heart', label: 'Later', big: true, word: true }]); this.deck.hint(null);
    if (i < 3) { const s = this.crowd.spot(table, 0); const o = this.make(BREADS[i]!.parts, V(s.x - 0.02, s.y + 0.01, s.z)); g.fx.jump(o); sfx.pop(); await this.wait(0.7); w.me.doll.give(null); this.pose(w.me, 'eat', 1.5); await this.wait(0.7); sfx.munch(); this.drop(o); this.say(w.me, ['cm-bread', 'heart'], 1.6); await this.wait(0.9); }
    void rollAt(to, from, 1.6).then(() => { if (staff) { staff.doll.pose = 'idle'; } this.drop(cart); }); await this.wait(0.7);
  }
  /** Everybody gets the same dish, under silver. */
  private async course(d: Creation, how: 'sauce' | 'smoke' | 'shell'): Promise<void> {
    const { hall, crowd, table, staff } = this; const { w, g } = hall; const T = TABLES[table]; const { me } = w; this.dish = d; this.deck.hint('cm-dome', titleOf(d)); this.look(0); await this.wait(0.5);
    if (staff) { const tray = g.make(TRAY, null); staff.put(near(hall.p.grid, [T.x - 2.4, T.z + 1.1]), 0); staff.doll.give(tray); await this.walk(staff, [T.x - 1.05, T.z + 0.85], 3); staff.face(T.x, T.z); staff.doll.give(null); g.drop(tray); staff.act('hold', 0.8); }
    const plates = this.who.map((_, i) => crowd.plate(d, table, i, i > 0)); this.plates = plates.filter((q) => q !== null); if (how === 'sauce') { /* she pours it herself */ }
    const domes = this.who.map((_, i) => this.make(how === 'smoke' ? BELL : DOME, crowd.spot(table, i))); domes.forEach((o, i) => g.later(i * 0.12, () => { g.fx.jump(o, 0.1); sfx.drop(); }));
    const smoke = how === 'smoke' ? this.who.map((_, i) => this.make(fog(i), crowd.spot(table, i))) : []; const shell = how === 'shell' ? this.make([...half(0)], crowd.spot(table, 0).add(V(0, 0.012, 0))) : null; if (shell) shell.visible = false;
    await this.wait(0.5); this.look(1); this.deck.hint(how === 'smoke' ? 'cm-comet' : 'cm-dome', how === 'smoke' ? 'A little cloud' : 'Ready?'); await this.tapOr('Lift', 'cm-dome'); this.deck.hint(null); this.chime(how === 'shell' ? 5 : how === 'smoke' ? 3 : 0); music.duck(1.6); if (shell) shell.visible = true;
    // Up they go, all at the same moment.
    void this.over(1.1, (k) => { domes.forEach((o, i) => { const s = crowd.spot(table, i); o.position.set(s.x + ease(k) * 0.16, s.y + ease(k) * 0.5, s.z - ease(k) * 0.05); o.rotation.z = -ease(k) * 0.5; o.scale.setScalar(max(0.001, 1 - max(0, k - 0.65) / 0.35)); }); smoke.forEach((o) => { o.scale.set(1 + k * 1.3, 1 + k * 0.3, 1 + k * 1.3); }); });
    this.who.forEach((_, i) => { const s = crowd.spot(table, i); g.fx.burst([s.x, s.y + 0.06, s.z], { n: how === 'smoke' ? 46 : 20, cols: ['#ffffff', '#f3eefc'], up: 0.45, out: how === 'smoke' ? 0.5 : 0.22, fall: -0.12, size: how === 'smoke' ? 0.09 : 0.05, secs: 1.7 }); crowd.sparkle(s.x, s.y + 0.08, s.z, 10); }); if (how === 'smoke') sfx.steam(); await this.wait(0.35); for (const o of smoke) this.drop(o); await this.wait(0.8); domes.forEach((o) => this.drop(o)); this.mates.forEach((q) => this.say(q, ['wow', 'heart'], 1.4));
    if (how === 'sauce') await this.sauce(d); if (shell) await this.crack(shell); if (how === 'smoke') { this.say(me, ['wow'], 1.4); }
    await this.bites(d, how === 'shell' ? SPOON : FORK); for (const o of this.plates) crowd.free(o); this.plates = [];
  }
  /** A button, or a tap anywhere on the food. */
  private tapOr(label: string, pic: string): Promise<void> { return this.sync(new Promise<void>((r) => { const end = (): void => { this.touch = null; this.deck.clear(); r(); }; void this.deck.ok(label, pic).then(end); this.touch = (_, how) => { if (how === 'tap') { sfx.pop(); end(); } }; })); }

  /** She pours: the jug follows her finger and leaves a shining line. Or it pours by itself. */
  private async sauce(d: Creation): Promise<void> {
    const { hall, crowd, table } = this; const { w, g } = hall; const s = crowd.spot(table, 0); const c = inkOf(d.sauce); const jug = this.lay?.jug(c) ?? this.make(JUG); jug.position.set(s.x + 0.12, s.y + 0.05, s.z + 0.02); g.root.add(jug); this.jug = jug; const pts: [number, number][] = []; const drops: THREE.Object3D[] = []; let sound = 0;
    const pour = (x: number, z: number): void => { const l = Math.hypot(x, z); const k = l > 0.098 ? 0.098 / l : 1; const [a, b] = [x * k, z * k]; jug.position.set(s.x + a + 0.077, s.y + 0.035, s.z + b); jug.rotation.z = 0.75; const q = pts[pts.length - 1]; if (q && Math.hypot(q[0] - a, q[1] - b) < 0.0065) return; if (pts.length > 70) return; pts.push([a, b]); const o = this.make([{ s: 'ball', d: [0.0062, 0.0028, 0.0062], c, n: 9, f: 'gloss' }], V(s.x + a, s.y + 0.013, s.z + b)); drops.push(o); if (sound++ % 3 === 0) tone(880 + pts.length * 9, 900 + pts.length * 9, 0.12, 0.025, 'sine'); };
    this.deck.hint('cm-dome', 'Pour the sauce'); await this.sync(new Promise<void>((r) => {
      let over = false; const end = (): void => { if (over) return; over = true; this.touch = null; this.deck.clear(); r(); };
      this.touch = (p, how) => { const f = w.floor(p, s.y + 0.02); if (!f || over) return; if (how !== 'tap' || pts.length === 0) pour(f.x - s.x, f.z - s.z); jug.rotation.z = how === 'up' ? 0 : 0.75; if (pts.length > 34 && how === 'up') end(); };
      void this.deck.ok('Pour', 'cm-dome').then(() => { if (over) return; this.touch = null; if (pts.length > 8) { end(); return; } void this.over(1.7, (k) => { const a = k * PI * 2.7 - 1.2; const q = 0.03 + k * 0.062; pour(cos(a) * q, sin(a) * q); }).then(end); });
    }));
    // The line becomes a part of the dish.
    const n = min(18, pts.length); const line: Line = { how: 'swirl', c: d.sauce, p: Array.from({ length: n }, (_, i) => pts[Math.floor(i * (pts.length - 1) / max(1, n - 1))]!).flatMap(([x, z]) => [Math.round(x * 1000), Math.round(z * 1000)]) }; const old = this.plates[0];
    if (n > 2 && old) { this.dish = { ...d, lines: [...d.lines, line] }; const o = crowd.plate(this.dish, table, 0, false); if (o) { crowd.free(old); this.plates[0] = o; } } for (const o of drops) this.drop(o); jug.rotation.z = 0; sfx.sparkle(); this.chime(7); crowd.sparkle(s.x, s.y + 0.06, s.z, 14); void this.over(0.6, (k) => { jug.position.y = s.y + 0.09 + k * 0.3; jug.scale.setScalar(max(0.001, 1 - k)); }).then(() => this.jugAway()); await this.wait(0.7);
  }
  /** Three taps with the spoon, and the shell of chocolate opens like a flower. */
  private async crack(shell: THREE.Group): Promise<void> {
    const { g } = this.hall; const s = shell.position; const lines: THREE.Object3D[] = []; this.deck.hint('cm-dome', 'Tap, tap, tap');
    for (let i = 0; i < 3; i++) { await this.tapOr('Tap', 'cm-dome'); tone(1100 + i * 220, 900 + i * 220, 0.16, 0.09, 'triangle'); g.fx.jump(shell, 0.08); g.fx.burst([s.x, s.y + 0.08, s.z + 0.02], { n: 8, cols: ['#ffd97a', '#fff3c4'], up: 0.7, out: 0.4, fall: 1.2, size: 0.03 }); if (i < 2) for (let q = 0; q < 3; q++) { const a = i * 1.1 + q * 2.1; lines.push(this.make([{ s: 'tube', d: [0.0022], pts: [0, 0.35, 0.7, 1.05].map((e, m) => { const b = a + (m % 2 ? 0.2 : -0.15); return [sin(b) * sin(e) * 0.079, cos(e) * 0.083, cos(b) * sin(e) * 0.079]; }), c: '#ffd97a', n: 2 }], s.clone())); } }
    for (const o of [shell, ...lines]) this.drop(o); this.deck.hint(null); sfx.sparkle(); this.chime(9); const bits = Array.from({ length: 6 }, (_, i) => { const o = this.make([{ s: 'ball', d: [0.034, 0.006, 0.026], p: [0, 0, 0.03], c: SHELL, f: 'gloss', n: 7 }], s.clone().add(V(0, 0.045, 0))); o.rotation.y = i * PI / 3; return o; });
    g.fx.burst([s.x, s.y + 0.06, s.z], { n: 34, cols: ['#ffd97a', '#ffffff', '#ff9fbd'], up: 1.3, out: 0.7, fall: 1.3, size: 0.045 }); await this.over(0.8, (k) => bits.forEach((o, i) => { const a = i * PI / 3; o.position.set(s.x + sin(a) * k * 0.11, s.y + 0.045 + sin(k * PI) * 0.05 - k * 0.035, s.z + cos(a) * k * 0.11); o.rotation.x = k * 2.6; o.scale.setScalar(max(0.001, 1 - k * k)); })); bits.forEach((o) => this.drop(o)); await this.wait(0.3);
  }
  /** A few bites, whenever she likes. A photo of the dish first, if she wants one. */
  private async bites(d: Creation, tool: Part[]): Promise<void> {
    const { hall, crowd } = this; const { w, g } = hall; const { me } = w; let shot = false;
    for (let i = 1; i <= BITES; i++) {
      this.look(1); if (i > 1) await this.wait(0.35); this.deck.hint('yum', titleOf(d)); const act = await this.sync(new Promise<number>((r) => { const end = (k: number): void => { this.touch = null; this.deck.clear(); r(k); }; const l: Tile[] = [{ pic: 'yum', label: 'Bite', big: true, word: true }]; if (i === 1 && !shot) l.push({ pic: 'camera', label: 'Photo', big: true, word: true }); void this.deck.choose(l).then(end); this.touch = (_, how) => { if (how === 'tap') { sfx.pop(); end(0); } }; }));
      if (act === 1) { shot = true; await this.photo(d); i--; continue; }
      this.look(0); this.deck.hint(null); const t = g.make(tool, null); me.doll.give(t); this.pose(me, 'eat', 1.5); this.mates.forEach((q, j) => g.later(0.2 + j * 0.25, () => { if (this.on) this.pose(q, 'eat', 1.5); })); await this.wait(0.75); sfx.munch(); for (const o of this.plates) crowd.food?.eat(o, i / BITES); await this.wait(0.7); me.doll.give(null); g.drop(t);
      if (i === 1) { this.pose(me, 'cheer', 1.3); this.say(me, ['yum', 'star', 'heart'], 1.8); w.life.fx('heart', me, 1.4); sfx.giggle(); this.mates.forEach((q) => { this.pose(q, 'laugh', 1.4); this.say(q, ['wow', 'yum'], 1.6); }); await this.wait(1.2); } else if (this.mates.length && i === 3) { const q = this.mates[i % this.mates.length]!; this.pose(q, 'laugh', 1.4); this.say(q, [['laugh', 'heart'], ['moon', 'wow'], ['yum', 'yum']][Math.floor(random() * 3)]!, 1.7); sfx.giggle(); await this.wait(0.8); }
    }
    this.look(0); this.deck.hint(null); crowd.sparkle(TABLES[this.table].x, 1, TABLES[this.table].z - 0.2, 12); await this.wait(0.5);
  }
  /** A picture for her album: the dish on dark velvet, with a golden edge. */
  private async photo(d: Creation): Promise<void> {
    const { w } = this.hall; const { platePicture } = await this.sync(import('../../view/gourmet/pic')); sfx.camera(); const im = new Image(); im.src = platePicture(w.stage.renderer, this.dish ?? d, 512); await this.sync(im.decode().catch(() => {})); const c = document.createElement('canvas'); c.width = 420; c.height = 560; const x = c.getContext('2d')!; const f = x.createRadialGradient(210, 270, 40, 210, 280, 380); f.addColorStop(0, '#4b4a9c'); f.addColorStop(1, '#17193f'); x.fillStyle = f; x.fillRect(0, 0, 420, 560);
    for (let i = 0; i < 46; i++) { const a = i * 137.5; x.globalAlpha = 0.25 + (i % 5) * 0.14; x.fillStyle = i % 3 ? '#ffe3a0' : '#ffb7c9'; x.beginPath(); x.arc((a * 3.1) % 420, (a * 1.7) % 560, 1 + (i % 4) * (i % 7 ? 0.6 : 3), 0, 7); x.fill(); } x.globalAlpha = 1; x.drawImage(im, 15, 85, 390, 390); x.strokeStyle = '#f3b843'; x.lineWidth = 5; x.strokeRect(14, 14, 392, 532); x.fillStyle = '#ffe9b8'; x.font = '700 27px Georgia, serif'; x.textAlign = 'center'; x.fillText(titleOf(d), 210, 518);
    const url = c.toDataURL('image/jpeg', 0.85); const s = store.get(); const full = s.album.length >= MAX_PHOTOS; if (!full) store.set({ album: [...s.album, url] }); this.saved++; w.life.shot([]); const e = document.createElement('div'); e.className = 'cm-photo'; e.innerHTML = `<img alt="" src="${url}">`; w.pins.root.parentElement!.append(e); const gone = (): void => e.remove(); this.hall.p.leave(gone); setTimeout(gone, 2000); this.deck.hint('camera', full ? 'Album is full' : 'In your album'); await this.wait(1.7);
  }
  /** One tiny thing from the chef, with sugar that sparkles like stars. */
  private async gift(): Promise<void> {
    const { hall, crowd, table } = this; const { g, w } = hall; const { chef } = crowd; this.deck.hint('cm-gift', 'From the chef'); const s = crowd.spot(table, 0); const o = this.lay?.treat() ?? this.make(GIFT); o.position.copy(s); g.root.add(o); this.plates = [o]; const dome = this.make(DOME, s); g.fx.jump(dome, 0.1); if (chef) this.say(chef, ['heart'], 2); this.staff?.act('wave', 1.4); await this.wait(0.8); this.look(1); await this.tapOr('Lift', 'cm-gift'); this.chime(12); await this.over(0.8, (k) => { dome.position.set(s.x + ease(k) * 0.14, s.y + ease(k) * 0.45, s.z); dome.scale.setScalar(max(0.001, 1 - max(0, k - 0.6) / 0.4)); }); this.drop(dome); this.say(w.me, ['laugh', 'heart'], 1.6); this.deck.hint('star', 'Star sugar'); await this.tapOr('Sprinkle', 'star'); this.deck.hint(null);
    for (let i = 0; i < 7; i++) g.later(i * 0.14, () => { tone(1300 + i * 160, 1500 + i * 160, 0.3, 0.035, 'sine'); g.fx.burst([s.x + (random() - 0.5) * 0.06, s.y + 0.22, s.z], { n: 12, cols: ['#ffd97a', '#ffffff', '#ffb35c', '#ffe9b8'], up: 0.25, out: 0.14, fall: 0.9, size: 0.03, secs: 1 }); }); await this.wait(1.1); g.fx.burst([s.x, s.y + 0.05, s.z], { n: 50, cols: ['#ffd97a', '#ffffff', '#ff9f5c'], up: 1, out: 0.45, fall: 0.6, size: 0.045, secs: 1.3 }); sfx.star(); await this.wait(0.9); await this.tapOr('Bite', 'yum'); this.look(0); this.pose(w.me, 'eat', 1.4); await this.wait(0.7); sfx.munch(); this.plates = []; if (this.things.has(o)) this.drop(o); else crowd.free(o); await this.wait(0.7); this.pose(w.me, 'cheer', 1.6); w.life.fx('star', w.me, 1.6); this.say(w.me, ['cm-comet', 'heart'], 2); await this.wait(1.4);
  }
  private async bill(): Promise<void> {
    const { w } = this.hall; const s = store.get(); const free = s.free || s.chef > 0 || s.coins < PRICE; if (free) { this.deck.hint('cm-bill', s.free ? 'A lovely evening' : s.chef > 0 ? 'Free for the chef' : 'On the house'); await this.deck.ok('Thank you', 'heart'); } else { this.deck.hint('cm-bill', `${PRICE} coins`); await this.deck.ok('Pay', 'coin'); store.earn(-PRICE); sfx.coin(); }
    const { host } = this.crowd; const at = TABLES[this.table]; if (host && Math.hypot(host.x - at.x, host.z - at.z) < 3) this.bow(host); this.staff?.act('wave', 1.6); w.life.bump('dine'); store.once('dined'); this.mates.forEach((q) => { this.say(q, ['yum', 'heart'], 1.8); }); await this.wait(0.8);
  }
  /** She gets up: at the end, or whenever she likes. */
  stop(): void { if (this.on) this.done(); }
  private done(): void {
    const { hall, crowd, table } = this; const { w, g, p } = hall; const { me } = w; this.n++; this.on = false; this.steps.clear(); this.touch = null; this.deck.off(); crowd.aside.clear(); this.away(this.mine); this.mine = null; this.jugAway(); hall.dim(table, 1); hall.haze(true); for (const o of this.plates) crowd.free(o); this.plates = []; for (const o of [...this.things]) this.drop(o); hall.table(table); me.doll.give(null); const T = TABLES[table];
    const at = near(p.grid, [T.x, T.z + 1.35]); me.put(at, 0); const used: Spot2[] = [at]; for (const q of this.mates) { q.doll.give(null); const b = near(p.grid, [T.x, T.z + 1.35], (x, z) => used.every((u) => Math.hypot(u[0] - x, u[1] - z) > 0.8)); used.push(b); q.put(b, 0); } for (const m of w.life.meeting.mates) { m.own = 0.6; m.n.carry(null); } this.mates = [];
    const q = this.staff; this.staff = null; if (q) { crowd.mine.delete(q); q.doll.give(null); q.put(near(p.grid, [q.x, q.z]), 0); } const h = crowd.host; if (h && Math.hypot(h.x + 7.6, h.z + 1.2) > 1) h.go(p.grid, near(p.grid, [-7.6, -1.2]), () => h.faceAngle(30)); g.end();
  }
}
/** Balls of cloud that fill the glass bell. */
function fog(k: number): Part[] { return Array.from({ length: 15 }, (_, i): Part => { const a = i * 2.4 + k; const r = 0.1 * Math.sqrt((i % 5) / 5 + 0.1); const y = 0.02 + (i / 15) * 0.1; const s = 0.034 + (i % 3) * 0.009; return { s: 'ball', d: [s, s * 0.85, s], p: [sin(a) * r * (1 - y * 3), y, cos(a) * r * (1 - y * 3)], c: i % 2 ? '#f6f1ff' : '#e6def6', n: 9 }; }); }
const pics = new Map<Part[], string>(); function breadPic(r: THREE.WebGLRenderer, l: Part[]): string { let u = pics.get(l); if (!u) pics.set(l, u = pictureOf(r, buildProp({ parts: l }), 160)); return u; }
/** A bow: hand on the heart, and down from the hips. */
export function bow(hall: Hall, q: Person): void {
  const D = q.doll; let t = 0; q.act('idle', 1.6); D.tune = (f) => { const k = sin(min(1, t / 1.5) * PI) ** 0.8; f.r.spine[0]! += k * 0.34; f.r.chest[0]! += k * 0.22; f.r.head[0]! += k * 0.16; const L = f.arm[1]; L.h = [0.03 + (L.h[0]! - 0.03) * (1 - k), 0.80 * k + L.h[1]! * (1 - k), 0.15 * k + L.h[2]! * (1 - k)]; };
  const step = (dt: number): void => { t += dt; if (t > 1.5) { hall.beats.delete(step); D.tune = null; } }; hall.beats.add(step);
}
