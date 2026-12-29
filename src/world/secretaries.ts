import * as THREE from 'three';
import { play } from '../audio/tunes';
import { sfx } from '../audio/sfx';
import { cupParts } from '../game/cafe';
import { myCar } from '../game/cars';
import { someGuy } from '../game/guys';
import { dateOf, dressFor, lookOf } from '../game/friends';
import type { Part, Spot2 } from '../game/types';
import { store } from '../store';
import type { Pose } from '../view/doll';
import { near } from './bits';
import type { Decorator } from './decorate';
import { hasPlace, Menu } from './hq';
import { neighbour } from './neighbours';
import { Person } from './person';
import type { Play } from './play';
import { B, C, F, S, T } from './rides/kit';
import type { Knob } from './rides/kit';
import type { Place, World } from './world';

/** The two who run her day. Opal keeps the diary, Rafi gets things. They have desks of their own that she can change, they have fun, and they are friends after work too. */
const boss = Object.values(import.meta.glob<{ nextWork?: (w: World) => void }>('./boss.ts', { eager: true }))[0];
/** The next work of the day comes from the business side of the company. */
export const nextWork = boss?.nextWork;
const G = '#d8b26a';
const bloom = (x: number, y: number, z: number, c: string): Part[] => [T(0.006, [[x * 0.3, 0.06, z * 0.3], [x, y, z]], '#6f9a5c', 2), S(0.045, 0.036, 0.045, x, y - 0.01, z, c, 8), S(0.018, 0.018, 0.018, x, y + 0.036, z, '#ffe9b0', 6)];
export const THINGS: Record<string, { parts: Part[]; say: string[]; secs: number; eat: boolean }> = {
  coffee: { parts: cupParts({ size: 's', drink: 'latte', top: 'heart', treat: 'none', col: 0 }), say: ['coffee', 'heart'], secs: 16, eat: false },
  'hq-lunch': { parts: [{ s: 'lathe', d: [16], p: [0, 0, 0], pts: [[0, 0], [0.05, 0], [0.12, 0.07], [0.13, 0.09], [0.11, 0.08], [0, 0.06]], c: '#fffaf4' }, S(0.05, 0.035, 0.05, -0.05, 0.07, 0.02, '#8dbb52', 8), S(0.045, 0.035, 0.045, 0.045, 0.07, 0.035, '#f29a3a', 8), S(0.04, 0.032, 0.04, 0, 0.07, -0.055, '#e8484f', 8), S(0.03, 0.026, 0.03, 0.005, 0.095, 0.02, '#ffe9b0', 7), T(0.005, [[0.06, 0.08, 0], [0.14, 0.2, -0.03]], '#8a5a3f', 0)], say: ['hq-lunch', 'heart'], secs: 9, eat: true },
  'hq-flowers': { parts: [C(0.018, 0.13, 0, -0.06, 0, '#bfe3ee', 10, { d: [0.02, 0.15, 0.075] }), ...bloom(0, 0.25, 0, '#a3324f'), ...bloom(0.08, 0.2, 0.03, '#e58fa6'), ...bloom(-0.08, 0.2, 0.02, '#f6cf6e'), ...bloom(0.03, 0.19, 0.09, '#fffaf4'), ...bloom(-0.04, 0.21, -0.07, '#e58fa6')], say: ['hq-flowers', 'heart'], secs: 14, eat: false },
  'hq-next': { parts: [B(0.24, 0.31, 0.022, 0, -0.06, 0, '#a3324f', { r: 0.006 }), B(0.225, 0.29, 0.012, 0.004, -0.05, 0.01, '#fffaf4'), F('star', 0.08, 0.08, 0.008, 0, 0.1, 0.02, G), B(0.012, 0.31, 0.03, -0.12, -0.06, 0, G)], say: ['hq-next', 'star'], secs: 4, eat: false },
  cake: { parts: [C(0.09, 0.075, 0, 0, 0, '#ffd9e4', 16), C(0.094, 0.02, 0, 0.06, 0, '#fffaf4', 16), S(0.022, 0.022, 0.022, 0.03, 0.08, 0.02, '#e8484f', 7), B(0.012, 0.07, 0.012, -0.02, 0.08, 0, '#8fd3ff'), S(0.012, 0.02, 0.012, -0.02, 0.15, 0, '#ffd95e', 6, { g: 'glow' })], say: ['cake', 'crown'], secs: 8, eat: true },
  trophy: { parts: [C(0.05, 0.03, 0, 0, 0, '#6b4531', 14), C(0.014, 0.06, 0, 0.03, 0, G, 8), { s: 'lathe', d: [14], p: [0, 0.09, 0], pts: [[0, 0], [0.03, 0.01], [0.055, 0.07], [0.06, 0.12], [0.05, 0.12], [0, 0.05]], c: '#f0c96f' }, F('star', 0.07, 0.07, 0.01, 0, 0.13, 0.055, '#fff3c4')], say: ['crown', 'star'], secs: 9, eat: false },
  's-balloon': { parts: [T(0.004, [[0, 0, 0], [0.03, 0.25, 0], [0, 0.5, 0]], '#fffaf4', 3), F('heart', 0.34, 0.32, 0.09, 0, 0.5, 0, '#e8557f', 6)], say: ['s-balloon', 'heart'], secs: 14, eat: false },
};
const CAN: Part[] = [C(0.07, 0.12, 0, 0, 0, '#e58f4a', 14, { d: [0.06, 0.12, 0.075] }), T(0.012, [[0.06, 0.03, 0], [0.13, 0.08, 0], [0.18, 0.15, 0]], '#e58f4a', 4), S(0.024, 0.016, 0.024, 0.185, 0.155, 0, G, 8), T(0.009, [[-0.06, 0.02, 0], [-0.12, 0.07, 0], [-0.05, 0.13, 0]], G, 6)];
/** What she can give them. It stays on their desk. */
const GIFTS: { id: string; label: string; at: [number, number]; parts: Part[] }[] = [
  { id: 'hq-flowers', label: 'Flowers', at: [-0.78, 0.16], parts: [{ s: 'lathe', d: [14], pts: [[0, 0], [0.05, 0], [0.065, 0.08], [0.04, 0.15], [0.055, 0.18]], c: '#bfe3ee' }, ...[...bloom(0, 0.34, 0, '#a3324f'), ...bloom(0.08, 0.28, 0.02, '#e58fa6'), ...bloom(-0.08, 0.28, 0.02, '#f6cf6e'), ...bloom(0.01, 0.27, 0.08, '#fffaf4')]] },
  { id: 'hq-truffles', label: 'Truffles', at: [0.42, -0.02], parts: [F('heart', 0.2, 0.19, 0.035, 0, 0.1, 0, '#a3324f', 6, { e: [-90, 0, 0], p: [0, 0.0, 0.1] }), ...[[-0.04, 0.02], [0.04, 0.02], [0, 0.065], [0, -0.01]].map(([x, z], i) => S(0.022, 0.018, 0.022, x!, 0.035, z!, ['#6b3f2a', '#e9cfa8', '#8a5238', '#f3d9d2'][i]!, 7))] },
  { id: 'hq-mug', label: 'Star mug', at: [0.56, 0.12], parts: [C(0.045, 0.1, 0, 0, 0, '#fffaf4', 14), C(0.038, 0.004, 0, 0.099, 0, '#6b3f2a', 12), F('star', 0.05, 0.05, 0.008, 0, 0.05, 0.045, G), { s: 'torus', d: [0.028, 0.008], p: [0.055, 0.05, 0], c: '#fffaf4', n: 12 }] },
  { id: 'hq-plant', label: 'Little plant', at: [-0.82, -0.02], parts: [C(0.05, 0.08, 0, 0, 0, '#e58f4a', 12, { d: [0.05, 0.08, 0.065] }), ...[0, 1, 2, 3, 4, 5].map((i) => F('leaf', 0.07, 0.19, 0.012, Math.sin(i) * 0.02, 0.07, Math.cos(i) * 0.02, i % 2 ? '#6f9a5c' : '#8dbb72', 5, { e: [24, i * 60, 0] }))] },
];
const LOOKS = [['hq-front-wave', 'hq-desk1', 'Wave'], ['hq-front-glass', 'hq-desk2', 'Glass'], ['hq-front-shell', 'hq-desk3', 'Shell'], ['hq-front-walnut', 'hq-desk4', 'Walnut']] as const;
const YAY = ['#f0c96f', '#e58fa6', '#fffaf4', '#8fd3ff'];
/** On Fridays they dance when she comes in. */
export const FRIDAY = new Date().getDay() === 5;
/** What each of them does between two jobs: a pose, seconds, and what they think. */
const DAY: Record<'opal' | 'rafi', [Pose, number, string[]?][]> = {
  opal: [['work', 6], ['phone', 4, ['phone', 'hq-next']], ['work', 5], ['laugh', 1.6, ['coffee', 'laugh']], ['sit', 2.4, ['hq-next', 'thumbs']], ['work', 7], ['eat', 2.4], ['phone', 3.4, ['phone', 'cat', 'laugh']]],
  rafi: [['work', 5], ['laugh', 1.8, ['shoe', 'star']], ['work', 5], ['sit', 2, ['coffee', 'question']], ['phone', 3.6, ['phone', 'hq-lunch']], ['work', 4], ['cheer', 1.4, ['music', 'heart']], ['hold', 2, ['coffee', 'heart']]],
};

class Secretary {
  /** Not at the desk: on the way with something, or dancing. */
  away = false; left = 2 + Math.random() * 3; /** Counts what they set out to do, so an old plan stops when a new one starts. */ token = 0; private i = Math.floor(Math.random() * 6); private key = ''; private gifts: THREE.Group | null = null; private things = '';
  constructor(readonly team: Team, readonly id: 'opal' | 'rafi', readonly q: Person, private desk: string) {}
  get deskItem(): ReturnType<Decorator['item']> { const d = this.team.front; const all = d.state.items.filter((i) => i.item.startsWith('hq-front-')); return d.item(this.desk) ?? all[this.id === 'opal' ? 0 : 1]; }
  /** Somewhere on the desk, in the room. */
  at(x: number, z: number): { x: number; z: number; y: number; rot: number } | null { const i = this.deskItem; if (!i) return null; const d = this.team.front; const l = d.furniture.live.get(i.id); const p = d.furniture.pose(i); const [px, py, pz] = l ? [l.o.position.x, l.o.position.y, l.o.position.z] : [p.x, p.y, p.z]; const a = p.rot * Math.PI / 2; const [s, c] = [Math.sin(a), Math.cos(a)]; return { x: d.at.x + px + x * c + z * s, z: d.at.z + pz - x * s + z * c, y: py, rot: p.rot }; }
  sit(pose: Pose = 'sit'): void { const s = this.at(0, -0.3); if (!s) return; this.q.sit([s.x, s.y + 0.47, s.z], s.rot * 90, pose); this.q.x = s.x; this.q.z = s.z; this.key = `${s.x.toFixed(2)},${s.z.toFixed(2)},${s.rot},${s.y.toFixed(2)}`; }
  /** Get up and step out from behind the desk. */
  up(): void { this.away = true; this.token++; const s = this.at(0, -0.95) ?? { x: this.q.x, z: this.q.z }; const [x, z] = this.q.sitting ? near(this.team.p.grid, [s.x, s.z]) : [this.q.x, this.q.z]; if (this.q.sitting) this.q.put([x, z]); this.q.pace = 2.5; }
  /** Back to the desk. */
  back(): void { const n = ++this.token; const s = this.at(0, -0.95); this.q.pace = 1.9; if (!s) { this.away = false; return; } this.q.go(this.team.p.grid, near(this.team.p.grid, [s.x, s.z]), () => { if (n !== this.token) return; this.away = false; this.sit('sit'); this.left = 1.5; }); }
  step(dt: number): void {
    const w = this.team.w; const s = this.at(0, -0.3); this.keep(); if (this.away || !s) return; const n = w.life.find(this.id); const key = `${s.x.toFixed(2)},${s.z.toFixed(2)},${s.rot},${s.y.toFixed(2)}`;
    if (!this.q.sitting) this.sit(); else if (key !== this.key) this.sit(this.q.doll.pose); if (n?.held || this.team.menu === this) { this.q.face(w.me.x, w.me.z); if (this.q.doll.pose === 'work' || this.q.doll.pose === 'phone') this.q.doll.pose = 'sit'; this.left = 2; return; }
    if ((this.left -= dt) > 0) return; const l = DAY[this.id]; const [pose, secs, say] = l[this.i = (this.i + 1) % l.length]!; this.q.faceAngle(s.rot * 90); this.q.doll.pose = pose; this.left = secs; if (say && !w.busy && !w.focus && Math.hypot(this.q.x - w.me.x, this.q.z - w.me.z) < 6) w.say(this.q, say, Math.min(secs + 0.6, 2.6));
  }
  /** The presents she gave stand on the desk. */
  private keep(): void {
    const done = store.get().done; const s = this.at(0, 0); const have = GIFTS.filter((q) => done.includes(`hq:${this.id}:${q.id}`)); const key = s ? `${have.length}|${s.x.toFixed(3)},${s.z.toFixed(3)},${s.y.toFixed(3)},${s.rot},${this.deskItem!.item}` : ''; if (key === this.things) return; this.things = key; const { g } = this.team; g.drop(this.gifts); this.gifts = null; if (!s || !have.length) return;
    const top = this.deskItem!.item === 'hq-front-shell' ? 0.786 : this.deskItem!.item === 'hq-front-walnut' ? 0.781 : 0.762; const deep = this.deskItem!.item === 'hq-front-wave' ? -0.06 : 0.14; const o = this.gifts = g.add(new THREE.Group()); o.position.set(s.x, s.y + top, s.z); o.rotation.y = s.rot * Math.PI / 2; for (const q of have) { const m = g.make(q.parts, o); m.position.set(q.at[0], 0, q.at[1] + deep); }
  }
}

export class Team {
  readonly opal!: Secretary; readonly rafi!: Secretary; private list: Secretary[] = []; private hud: Menu; menu: Secretary | null = null; ready = false; /** When both are in. */ readonly here: Promise<void>;
  constructor(readonly w: World, readonly p: Place, readonly g: Play, readonly front: Decorator, then: () => void) {
    this.hud = new Menu(w.pins.root.parentElement!); p.leave(() => { this.hud.gone(); play(-1); }); this.here = this.come(then).catch((e) => console.error(e));
    p.each((dt) => { for (const s of this.list) s.step(dt); });
  }
  private async come(then: () => void): Promise<void> {
    const [a, b] = await Promise.all((['opal', 'rafi'] as const).map(async (id) => { const d = await neighbour(id); return Person.sure(lookOf(d, dateOf()), dressFor(d, store.get().season, 'hq'), id); })); if (this.w.place !== this.p) { a!.doll.dispose(); b!.doll.dispose(); return; }
    const me = this as { opal: Secretary; rafi: Secretary }; [me.opal, me.rafi] = [new Secretary(this, 'opal', this.w.add(a!), 'deska'), new Secretary(this, 'rafi', this.w.add(b!), 'deskb')]; this.list = [me.opal, me.rafi]; for (const s of this.list) { s.sit(); this.p.on(`talk ${s.id}`, () => this.open(s)); } this.ready = true; this.taps(); then();
  }
  /** Where to tap them: they and their desk together. */
  taps(): void { for (const s of this.list) { const c = s.at(0, 0.05); if (!c) { this.p.untap(s.id); continue; } const f = s.at(s.id === 'opal' ? 1.12 : -1.12, 0.95)!; this.p.tap({ id: s.id, label: s.id === 'opal' ? 'Opal' : 'Rafi', icon: s.id === 'opal' ? 'hq-next' : 'coffee', at: [c.x, 0, c.z], box: [1.8, 1.5, 1.4], ry: c.rot * 90, stand: near(this.p.grid, [f.x, f.z]), act: `talk ${s.id}` }); } }
  /** They say hello when she comes in. */
  hello(): void { for (const s of this.list) if (!s.away) { s.q.doll.pose = 'wave'; this.hush(s, 2.2); } this.w.say(this.opal.q, FRIDAY ? ['music', 'heart'] : ['hand', 'crown'], 2.4); this.g.later(0.7, () => this.w.say(this.rafi.q, ['hand', 'coffee', 'question'], 2.2)); if (FRIDAY) this.g.later(3, () => { if (!this.w.busy && !this.rafi.away && !this.opal.away) this.dance(7); }); }
  hush(s: Secretary, secs: number): void { s.left = secs; }

  // ---------- what she can ask ----------
  private open(s: Secretary): void {
    const { w, g } = this; if (this.menu || w.busy) return; if (s.away) { w.say(s.q, ['heart'], 1.2); return; } this.menu = s; sfx.pop(); s.q.doll.pose = 'wave'; w.me.face(s.q.x, s.q.z); const c = s.at(0, 0)!; g.begin({ at: new THREE.Vector3((c.x + w.me.x) / 2, 0.95, c.z + 0.2), tall: 3.3, wide: 2.7, pitch: 9 }); this.loose(); this.main(s);
  }
  private loose(): void { this.w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { this.close(); return true; } }; }
  close(): void { if (!this.menu) return; const s = this.menu; this.menu = null; this.hud.hide(); this.g.end(); if (!s.away) this.hush(s, 0.6); }
  private main(s: Secretary): void {
    const { w } = this; const ask = (what: string): Knob => ({ pic: what, label: { coffee: 'Coffee', 'hq-lunch': 'Lunch', 'hq-flowers': 'Flowers' }[what]!, tap: () => { this.close(); w.say(w.me, [what, 'heart'], 1.4); this.bring(s, what); } }); const l: Knob[] = [];
    if (s.id === 'opal') { if (nextWork) l.push({ pic: 'hq-next', label: "What's next?", big: true, tap: () => { this.close(); s.q.doll.pose = 'cheer'; w.say(s.q, ['hq-next', 'star'], 1.4); this.g.later(0.7, () => { if (!w.busy) nextWork(w); }); } }); }
    else { l.push(ask('coffee'), ask('hq-lunch'), ask('hq-flowers'), { pic: 'hq-magic', label: 'Surprise!', tap: () => { this.close(); this.surprise(); } }); if (myCar(store.get()) && hasPlace('hqlobby')) l.push({ pic: 'hq-key', label: 'My car', tap: () => { this.close(); w.busy = true; w.say(s.q, ['hq-key', 'thumbs'], 1.8); sfx.ding(); s.q.doll.pose = 'phone'; this.g.later(1.5, () => { w.busy = false; void w.go('avenue.hqlobby'); }); } }); }
    const n = w.life.find(s.id); if (n) l.push({ pic: 'heart', label: 'Chat', tap: () => { this.close(); w.life.meet(n); } });
    l.push({ pic: 'hq-gift', label: 'Gift', tap: () => this.gifts(s) }, { pic: LOOKS.find((q) => q[0] === s.deskItem?.item)?.[1] ?? 'hq-desk1', label: 'Desk', tap: () => this.desks(s) }); this.hud.show(l, { pic: 'fe-off', label: 'Bye', tap: () => this.close() });
  }
  private gifts(s: Secretary): void {
    sfx.pop(); this.hud.show(GIFTS.map((q) => ({ pic: q.id, label: q.label, tap: () => { this.close(); const { w, g } = this; g.fx.hold({ parts: q.parts }, 1.1, false); w.say(w.me, [q.id, 'heart'], 1.4); g.later(1.1, () => {
      store.once(`hq:${s.id}:${q.id}`); s.q.doll.pose = 'cheer'; this.hush(s, 2.6); sfx.sparkle(); const c = s.at(q.at[0], q.at[1])!; g.fx.burst([c.x, 1.05, c.z], { n: 22, up: 1.4, out: 0.8, cols: YAY }); w.say(s.q, [q.id, 'heart', 'thanks!'], 2.2); const n = w.life.find(s.id); if (n && !store.get().today.n[`gift:${s.id}`]) { w.life.bump(`gift:${s.id}`); w.life.befriend(n, 1); } }); } })), { pic: 'fe-off', label: 'Back', tap: () => { sfx.pop(); this.main(s); } });
  }
  private desks(s: Secretary): void {
    sfx.pop(); this.hud.show(LOOKS.map(([item, pic, label]) => ({ pic, label, big: s.deskItem?.item === item, tap: () => { const i = s.deskItem; const d = this.front; if (!i) return; if (i.item !== item) { d.apply({ ...d.state, items: d.state.items.map((o) => (o.id === i.id ? { ...o, item } : o)) }); d.play1(i.id, 0.5, (k, o) => { const e = 1 + Math.sin(k * Math.PI) * 0.07; o.o.scale.set(e, 2 - e, e); }); sfx.sparkle(); const c = s.at(0, 0.2)!; this.g.fx.burst([c.x, 0.9, c.z], { n: 26, up: 1.4, out: 1.2, cols: YAY }); } s.q.doll.pose = 'cheer'; this.w.say(s.q, [pic, 'wow'], 1.6); this.taps(); this.desks(s); } })), { pic: 'fe-off', label: 'Done', tap: () => { this.close(); } });
  }
  // ---------- errands ----------
  /** Somebody gets something and brings it to wherever she is. */
  bring(s: Secretary, what: string, then?: () => void): void {
    const { w, p, g } = this; if (s.away) return; s.up(); const t = THINGS[what]!; const n = s.token; const ok = (): boolean => w.place === p && s.token === n; w.say(s.q, [what === 'cake' || what === 'trophy' || what === 's-balloon' ? 'hq-magic' : what, 'thumbs'], 1.3);
    s.q.go(p.grid, near(p.grid, [-4.7, 1.9]), () => g.later(0.45, () => {
      if (!ok()) return; const o = g.make(t.parts, null); s.q.doll.give(o); let tries = 0;
      const come = (): void => { if (!ok()) { s.q.doll.give(null); g.drop(o); return; } const side = s.q.x < w.me.x ? -1 : 1; s.q.go(p.grid, near(p.grid, [w.me.x + side * 0.75, w.me.z + (w.me.sitting ? 0.9 : 0.05)]), () => {
        const far = Math.hypot(s.q.x - w.me.x, s.q.z - w.me.z); if ((far > 1.9 || w.me.walking) && tries++ < 6) { g.later(0.3, come); return; } s.q.face(w.me.x, w.me.z); if (!w.me.sitting) w.me.face(s.q.x, s.q.z); s.q.act('hold', 1); w.say(s.q, t.say, 1.8);
        g.later(0.6, () => { if (!ok()) return; s.q.doll.give(null); g.drop(o); sfx.sparkle(); g.fx.hold({ parts: t.parts }, t.secs, t.eat); w.say(w.me, ['heart', 'thanks!'], 1.6); s.q.act('wave', 1.1); g.later(1.2, () => { if (!ok()) return; s.back(); then?.(); }); });
      }); }; come();
    }));
  }
  // ---------- what happens by itself, one small thing at a time ----------
  private rest = 24 + Math.random() * 10; private came = false; /** Opens the doors of the elevator; set by the place. */ door: (k: number) => void = () => {};
  /** After a while Rafi waters a plant, and once a visit Opal announces somebody who drops by with something nice. Never while she is in the middle of something. */
  idle(dt: number, green: () => Spot2[], lift: Spot2, front: boolean): void {
    const { w } = this; if (!this.ready || w.busy || w.focus || this.menu || w.me.sitting || this.list.some((s) => s.away)) return; if ((this.rest -= dt) > 0) return; this.rest = 45 + Math.random() * 30;
    if (!this.came && front) { this.came = true; this.visitor(lift); return; } const l = green().sort((a, b) => Math.hypot(a[0] - w.me.x, a[1] - w.me.z) - Math.hypot(b[0] - w.me.x, b[1] - w.me.z)); if (l[0]) this.water(l[Math.min(l.length - 1, Math.floor(Math.random() * 2))]!);
  }
  water(at: Spot2): void {
    const { w, p, g, rafi: s } = this; s.up(); const n = s.token; const ok = (): boolean => w.place === p && s.token === n; const can = g.make(CAN, null); s.q.doll.give(can); const spot = near(p.grid, [at[0] + (at[0] > w.me.x ? -0.6 : 0.6), at[1] + 0.5]);
    s.q.go(p.grid, spot, () => { if (!ok()) { s.q.doll.give(null); g.drop(can); return; } s.q.face(at[0], at[1]); s.q.act('hold', 2.6); w.say(s.q, ['hq-plant', 'heart'], 2); sfx.water(); for (let i = 0; i < 6; i++) g.later(0.3 + i * 0.32, () => g.fx.burst([(s.q.x + at[0]) / 2, 1.05, (s.q.z + at[1]) / 2], { n: 5, up: 0.3, out: 0.3, size: 0.045, secs: 0.7, cols: ['#bfe9ff', '#e6f7ff'] })); g.later(2.8, () => { s.q.doll.give(null); g.drop(can); if (ok()) { sfx.sparkle(); s.back(); } }); });
  }
  visitor(lift: Spot2): void {
    const { w, p, g, opal } = this; const what = ['hq-flowers', 'cake', 's-balloon'][Math.floor(Math.random() * 3)]!; sfx.ding(); opal.q.doll.pose = 'phone'; this.hush(opal, 4); w.say(opal.q, ['hq-lift', 'hand', 'heart'], 2.6); this.door(1);
    const { look, outfit } = someGuy(store.get().season); g.join(look, outfit, lift, 0, (q) => {
      const o = g.make(THINGS[what]!.parts, null); q.doll.give(o); q.pace = 1.7; g.later(1.4, () => this.door(0)); const leave = (): void => { q.go(p.grid, lift, () => { this.door(1); g.later(0.7, () => { q.doll.group.visible = false; this.door(0); w.remove(q); }); }); };
      let tries = 0; const come = (): void => { if (w.place !== p) return; q.go(p.grid, near(p.grid, [w.me.x + (q.x < w.me.x ? -0.8 : 0.8), w.me.z + 0.1]), () => {
        if (Math.hypot(q.x - w.me.x, q.z - w.me.z) > 1.9 && tries++ < 4) { g.later(0.3, come); return; } if (w.busy || w.focus || Math.hypot(q.x - w.me.x, q.z - w.me.z) > 1.9) { leave(); return; }
        q.face(w.me.x, w.me.z); w.me.face(q.x, q.z); q.act('wave', 1.4); w.say(q, ['crown', 'heart'], 1.8); g.later(1.6, () => { q.doll.give(null); g.drop(o); sfx.sparkle(); g.fx.hold({ parts: THINGS[what]!.parts }, THINGS[what]!.secs, THINGS[what]!.eat); w.say(w.me, [what, 'thanks!'], 1.8); q.act('laugh', 1.4); g.later(2, () => { q.act('wave', 1); g.later(1.1, leave); }); });
      }); }; g.later(0.9, come);
    });
  }
  private last = -1;
  private surprise(): void {
    const { g, w } = this; let k = Math.floor(Math.random() * 4); if (k === this.last) k = (k + 1) % 4; this.last = k; if (k === 3) { this.dance(9); return; } const what = ['cake', 'trophy', 's-balloon'][k]!; w.say(this.rafi.q, ['hq-magic', 'question'], 1.4); this.opal.q.doll.pose = 'laugh'; this.hush(this.opal, 2);
    this.bring(this.rafi, what, () => { sfx.applause(); w.me.act('cheer', 1.6); g.fx.burst([w.me.x, 1.8, w.me.z], { n: 40, up: 2.6, out: 1.6, secs: 1.8, cols: YAY }); if (!this.opal.away) { this.opal.q.doll.pose = 'cheer'; this.hush(this.opal, 2); } });
  }
  /** Everybody dances, right where she is. */
  dance(secs = 8, music = true): void {
    const { w, p, g } = this; if (music) { play(3); g.later(secs, () => play(-1)); } this.list.forEach((s, i) => { if (s.away) return; s.up(); const n = s.token; g.later(i * 1.1, () => { if (s.token !== n || w.place !== p) return; s.q.go(p.grid, near(p.grid, [w.me.x + (i ? 1 : -1), w.me.z + 0.1]), () => { s.q.faceAngle(0); s.q.act('dance', secs); w.life.fx('music', s.q, 2.5); }); }); }); if (!w.me.sitting) g.later(0.8, () => { if (!w.me.walking) { w.me.faceAngle(0); w.me.act('dance', secs - 1); } }); g.later(secs + 1.2, () => { for (const s of this.list) if (s.away) s.back(); });
  }
  spot(s: Secretary): Spot2 { return [s.q.x, s.q.z]; }
}
