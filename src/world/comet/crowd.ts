import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { tonight, type Creation } from '../../game/menu';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import { near } from '../bits';
import { thin } from '../hospital';
import { detail, lod } from '../lod';
import { START } from '../../game/look';
import { Person } from '../person';
import { GUESTS, TEAM, wear, type One } from './crew';
import { GOLD } from './furnish';
import { BENCH, TABLES, type Hall, type TableId } from './room';

type Gourmet = typeof import('../../view/gourmet');
export interface Guest { q: Person; table: TableId; seat: number; dish: THREE.Group | null; /** How much is eaten, 0 to 1. */ k: number; t: number; act: number }
export const DOME: Part[] = [{ s: 'lathe', d: [48], pts: [[0.168, 0], [0.166, 0.03], [0.15, 0.085], [0.11, 0.13], [0.05, 0.155], [0.001, 0.16]], c: '#eef0f8', f: 'metal' }, { s: 'torus', d: [0.168, 0.006], p: [0, 0.004, 0], e: [90, 0, 0], c: GOLD, n: 60, f: 'metal' }, { s: 'ball', d: [0.018, 0.02, 0.018], p: [0, 0.176, 0], c: GOLD, n: 9, f: 'metal' }];
/** A golden tray with a dome on it, for a waiter's hand. */
export const TRAY: Part[] = [{ s: 'cyl', d: [0.2, 0.012], p: [0, 0.07, 0.1], c: GOLD, n: 20, f: 'metal' }, ...DOME.map((q): Part => ({ ...q, p: [q.p?.[0] ?? 0, (q.p?.[1] ?? 0) + 0.082, (q.p?.[2] ?? 0) + 0.1] }))];
const NOTEBOOK: Part[] = [{ s: 'box', d: [0.12, 0.012, 0.16], p: [0, 0.02, 0.03], c: '#f3b843', f: 'metal', r: 0.004 }, { s: 'box', d: [0.11, 0.006, 0.15], p: [0, 0.031, 0.03], c: '#fffaf0', r: 0 }, { s: 'cyl', d: [0.005, 0.13], p: [0.03, 0.05, 0.02], e: [50, 0, 20], c: '#2f3472', n: 6 }];
const CUP: Part[] = [{ s: 'lathe', d: [12], pts: [[0.0001, 0], [0.021, 0], [0.027, 0.105]], c: '#eaf6ff', g: 'glass' }, { s: 'cyl', d: [0.0235, 0.074, 0.02], p: [0, 0.004, 0], c: '#ffe37a', n: 12, g: 'glow' }, { s: 'tube', d: [0.003], pts: [[-0.008, 0.05, 0], [0.014, 0.142, 0]], c: '#ff8fa8', n: 1 }];
const some = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

/** Everybody else in the room. They come and go on their own, and never ask anything of her. */
export class Crowd {
  readonly guests: Guest[] = []; readonly waiters: Person[] = []; host: Person | null = null; pianist: Person | null = null; chef: Person | null = null; food: Gourmet | null = null;
  /** Waiters who belong to her dinner for now. */
  readonly ready: Promise<void>; readonly mine = new Set<Person>(); /** Not drawn for now: they would sit behind the buttons. */ readonly aside = new Set<Person>(); private near = 0; private near0 = false; private how = 0; private turn = 0; /** Guests wait with their next dish while something special goes on. */ still = false;
  constructor(readonly hall: Hall) {
    const { g, p, w } = hall; thin(w, p, (q) => this.aside.has(q)); void import('../../view/gourmet').then((m) => { if (w.place !== p) return; this.food = m; this.first(); }).catch(() => { /* not on this device: they enjoy their lemonade */ });
    GUESTS.forEach((o, i) => this.come(o.who, [0, 0], 0, (q) => { const s = TABLES[o.table].seats[o.seat]!; /* Where they are counts for who is drawn. */ q.put([s.p[0], s.p[2]]); q.sit(s.p, s.ry); this.guests.push({ q, table: o.table, seat: o.seat, dish: null, k: Math.random() * 0.6, t: 2 + i * 2, act: 0 }); this.first(); }));
    this.come(TEAM.waiter, [6.9, -1.9], 0, (q) => { this.waiters.push(q); q.pace = 1.7; g.later(4, () => this.round(q)); });
    this.ready = (async () => { const l = await Promise.all((['celeste', 'dario'] as const).map((id) => Person.sure({ ...START, ...TEAM[id].look }, wear(TEAM[id]), id))); if (w.place !== p) { for (const q of l) q.doll.dispose(); return; } const [a, b] = l as [Person, Person]; a.put([-7.6, -1.2], 30); b.put([2.6, 0.4], 0); for (const q of l) w.add(q); this.host = a; this.waiters.push(b); b.pace = 1.7; g.later(12, () => this.round(b)); })();
    this.come(TEAM.pianist, [0, 0], 0, (q) => { this.pianist = q; q.put([BENCH.p[0], BENCH.p[2]]); q.sit(BENCH.p, BENCH.ry, 'work'); });
    this.come(TEAM.chef, [9.3, -4.55], 0, (q) => { this.chef = q; });
    p.each((dt) => this.step(dt)); p.leave(() => { for (const q of this.guests) if (q.dish) this.food?.freeCreation(q.dish); });
  }
  private come(o: One, at: Spot2, face: number, then: (q: Person) => void): void { this.hall.g.join(o.look, wear(o), at, face, then); }
  /** What the kitchen serves tonight: her own dishes first. */
  menu(): Creation[] { return tonight(store.get().menu); }
  /** Where the plate of a seat stands. */
  spot(table: TableId, seat: number): THREE.Vector3 { return this.hall.plateAt(table, seat).add(new THREE.Vector3(0, 0.012, 0)); }
  plate(d: Creation, table: TableId, seat: number, far = true): THREE.Group | null { const f = this.food; if (!f) return null; const o = f.buildCreation(d, { far }); o.position.copy(this.spot(table, seat)); o.rotation.y = TABLES[table].seats[seat]!.ry * Math.PI / 180; this.hall.g.root.add(o); return o; }
  free(o: THREE.Object3D | null): void { if (o) this.food?.freeCreation(o); }
  private dishes = 0;
  private first(): void { if (!this.food) return; for (const q of this.guests) if (!q.dish) { q.dish = this.plate(this.next(), q.table, q.seat); if (q.dish) this.food.eat(q.dish, q.k); } }
  private next(): Creation { const l = this.menu(); return l[this.dishes++ % l.length]!; }
  /** One free moment of a waiter: bring somebody their next dish, or just look after the room. */
  private round(q: Person): void {
    const { g, p, w } = this.hall; const n = ++this.turn; const again = (s: number): void => g.later(s, () => this.round(q)); if (this.mine.has(q)) { again(3); return; } void n;
    const hungry = [...new Set(this.guests.filter((x) => x.k >= 1).map((x) => x.table))]; const t = this.still ? undefined : some(hungry); if (!t || !this.food) { again(4); return; }
    const pick = near(p.grid, [11.3, -2.5]); const T = TABLES[t]; const at = near(p.grid, [T.x + (T.x > 0 ? -0.9 : 0.9), T.z + 0.95]); const mine = (): boolean => this.mine.has(q);
    q.go(p.grid, pick, () => { q.faceAngle(180); if (mine()) { again(3); return; } const tray = g.make(TRAY, null); q.doll.give(tray); sfx.ding();
      g.later(0.7, () => { if (mine()) { q.doll.give(null); g.drop(tray); again(3); return; } q.go(p.grid, at, () => { q.face(T.x, T.z); q.doll.give(null); g.drop(tray); if (!mine()) q.act('hold', 0.9); for (const x of this.guests) if (x.table === t) { this.free(x.dish); x.dish = this.plate(this.next(), x.table, x.seat); x.k = 0; x.t = 1.6 + Math.random() * 2; } this.sparkle(T.x, T.y + 0.1, T.z); w.life.speak(q, ['cm-dome', 'heart'], 1.6); g.later(1.6, () => { if (!mine()) { q.go(p.grid, near(p.grid, some<Spot2>([[6.9, -1.7], [2.6, 0.2], [-2.6, 0.2]])), () => q.faceAngle(0)); } again(5); }); }); }); });
  }
  sparkle(x: number, y: number, z: number, n = 12): void { this.hall.g.fx.burst([x, y, z], { n, cols: ['#ffe9a8', '#ffffff', '#ffc35c'], up: 1, out: 0.6, fall: 0.8, size: 0.05 }); }
  private step(dt: number): void {
    const { g, w } = this.hall; this.near = w.focus && w.focus.tall <= 3 ? this.near + dt : 0; /* The camera needs a moment to come near: until then everyone stays simple. */ const how = this.near < 1.3 ? 1.9 : 1.2; lod.coarse = Math.max(lod.coarse, how); if (how !== this.how || !w.focus !== !this.near0) { this.how = how; for (const q of this.hall.p.people) if (q !== w.me) detail(q.doll.group, false); } this.near0 = !!w.focus;
    for (const q of this.guests) {
      if ((q.act -= dt) < 0 && q.q.doll.pose !== 'sit') { q.q.doll.pose = 'sit'; if (q.act > -1) q.q.doll.give(null); }
      if ((q.t -= dt) > 0 || q.act > 0) continue; const solo = q.table === 'solo'; const see = q.q.doll.group.visible && !w.busy && !w.focus;
      if (q.dish && q.k < 1 && Math.random() < 0.6) { q.q.doll.pose = 'eat'; q.act = 1.5; q.k = Math.min(1, q.k + 0.2); const d = q.dish; const k = q.k; g.later(0.7, () => { if (q.dish === d) this.food!.eat(d, k); }); q.t = 4 + Math.random() * 5;
        // The very serious guest melts at the first bite.
        if (solo && k <= 0.21) g.later(1.5, () => { q.q.doll.pose = 'cheer'; q.act = 1.4; w.life.fx('heart', q.q, 2); w.say(q.q, ['cm-guide', 'star', 'heart'], 2.6); });
      } else if (solo) { const b = g.make(NOTEBOOK, null); q.q.doll.give(b); q.q.doll.pose = 'hold'; q.act = 3; g.later(3.2, () => { q.q.doll.give(null); g.drop(b); }); q.t = 6 + Math.random() * 4; if (see) w.life.speak(q.q, some([['cm-guide', 'question'], ['cm-guide', 'star']]), 2);
      } else if (Math.random() < 0.4) this.toast(q.table); else { q.q.doll.pose = 'laugh'; q.act = 1.7; q.t = 6 + Math.random() * 6; if (see) w.life.speak(q.q, some([['laugh'], ['heart', 'cm-dome'], ['star'], ['moon', 'heart'], ['yum']]), 1.8); }
    }
  }
  /** Lemonade in the air: everybody at the table lifts a glass. */
  toast(t: TableId): void { const { g } = this.hall; for (const q of this.guests) if (q.table === t) { const c = g.make(CUP, null); q.q.doll.give(c); q.q.doll.pose = 'hold'; q.act = 2.2; q.t = 7 + Math.random() * 5; g.later(2.3, () => { q.q.doll.give(null); g.drop(c); }); } }
  /** They stand by her: clapping hands and happy faces. */
  cheer(secs = 3): void { for (const q of this.guests) { q.q.doll.give(null); q.q.doll.pose = Math.random() < 0.5 ? 'cheer' : 'laugh'; q.act = secs + Math.random(); q.t = secs + 2; } for (const q of [this.host, ...this.waiters]) if (q && !q.walking && !this.mine.has(q)) { q.face(this.hall.w.me.x, this.hall.w.me.z); q.act('cheer', secs); } }
}
export const cup = CUP;
