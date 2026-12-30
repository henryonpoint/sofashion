import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { BOOKS, CARDS } from '../../game/loans';
import { store } from '../../store';
import type { Person } from '../person';
import type { Play } from '../play';
import { B, C } from '../rides/kit';
import { BH, BW } from './book';
import type { Hud } from './hud';
import { mug, steam, type Life } from './life';
import { box, line, note, pic, pics, rnd, Sheet, type P2 } from './pages';
import { VOLUMES } from './volumes';

/** The book club round the fire: one book, three of its pictures, and what everybody thinks of them. Every answer is a good one. */
const W = 480; const H = 360; const AT = new THREE.Vector3(10.42, 0.07, -1.35);
/** Things to touch first, so that the picture shows what the page can do. */
const POSE: Record<string, P2[]> = { ages: [[720, 270], [900, 270]], homes: [[300, 560], [900, 560]], worlds: [], cook: [[720, 250]], dress: [[300, 400]], flowers: [[300, 330], [900, 330]], house: [[120, 400]] };
const FEEL = [['laugh', 'Funny'], ['wow', 'Wow'], ['heart', 'Sweet'], ['moon', 'Cozy']] as const; const WHERE = [['s-bed', 'In bed'], ['t-fire', 'By the fire'], ['t-park-tree', 'Under a tree'], ['boat', 'On a boat']] as const;

export class Club {
  on = false; private pals: Person[] = []; private own = new Set<Person>(); private old = new Map<Person, [number, number]>(); private things: THREE.Object3D[] = []; private cards: Sheet[] = []; private rest: HTMLCanvasElement[] = []; private pins: { n: number; at: P2; c: string; t: number }[] = []; private stand: THREE.Object3D | null = null; private step2: 'book' | 'wait' | 'picture' | 'cocoa' = 'book'; private t = 0; private up2 = 0; private round = 0; private dean = false; private sips = 0;
  constructor(private g: Play, private hud: Hud, private life: Life) { g.p.each((dt) => this.step(dt)); }
  start(): void {
    if (this.on) return; this.on = true; this.step2 = 'wait'; const { g } = this; const { w, p } = g; void w.blink(() => {
      if (!this.on || w.place !== p) return; const c = w.stage.canvas; const u = c.clientHeight > c.clientWidth; const life = new Set([this.life.librarian, ...this.life.readers]); const mates = p.people.filter((q) => !life.has(q) && q.id && Math.hypot(q.x - w.me.x, q.z - w.me.z) < 9).slice(0, 2); const kind = this.life.readers.filter((q) => q.sitting); this.pals = [...mates, ...kind].slice(0, 2); this.own = new Set(this.pals.filter((q) => life.has(q))); for (const q of this.pals) this.old.set(q, [q.x, q.z]);
      const seat = (q: Person, x: number, y: number, z: number, ry: number): void => { q.put([x, z], ry); q.sit([x, y, z], ry); q.doll.pose = 'sit'; q.doll.tune = null; q.doll.give(null); }; seat(w.me, 9.78, 0.48, -3.31, 34); if (this.pals[0]) seat(this.pals[0], 11.12, 0.48, -3.16, -32); if (this.pals[1]) { seat(this.pals[1], 9.5, 0.17, -2.3, 48); this.things.push(g.make([C(0.33, 0.13, 9.5, 0.02, -2.3, '#e8b04a', 24, { r: 0.05, f: 'velvet' }), C(0.02, 0.01, 9.5, 0.15, -2.3, '#8e2f4f', 10)])); }
      this.life.move([11.35, 0.02, -2.2], -60, 'sit'); this.dean = true; g.begin({ at: new THREE.Vector3(10.42, u ? 1.32 : 0.98, -3.1), tall: u ? 4.9 : 2.75, wide: 2.75, pitch: 10, ease: 1e7, clear: u ? 6.4 : 5 }); this.frame(true); this.hud.open(() => this.stop()); w.grab = { down: () => true, drag: () => { /* only taps */ }, up: () => { /* nothing */ }, tap: (t) => { this.tap(w.aim(t as never)); return true; } };
      this.pals.forEach((q, i) => g.later(0.5 + i * 0.7, () => { if (this.on) { q.doll.pose = 'wave'; w.say(q, [['x-lb-open', 'heart'], ['t-cocoa', 'thumbs']][i]!, 2); g.later(1.4, () => { q.doll.pose = 'sit'; }); } })); this.choose();
    });
  }
  /** While the covers lie over the lower part, everybody moves up a little. */
  private frame(up: boolean): void { const f = this.g.w.focus; const c = this.g.w.stage.canvas; const u = c.clientHeight > c.clientWidth; if (f) { f.at.y = (u ? 1.32 : 0.98) - (up ? (u ? 0.75 : 0.42) : 0); if (!up) f.ease = 4; } }
  /** Which book is it about? The ones she has at home come first. */
  private choose(): void { this.step2 = 'book'; this.frame(true); const { out, read } = store.get().loans; const l = [...new Set([...out, ...read.slice().reverse(), ...BOOKS.map((b) => b.id).sort((a, b) => rnd(a.length * 7 + this.round + a.charCodeAt(0)) - rnd(b.length * 7 + this.round + b.charCodeAt(0)))])].filter((id) => !['flip', 'mirror', 'house'].includes(id)).slice(0, 6); this.hud.say('x-lb-club', 'Pick a book'); this.hud.keys([]); this.hud.shelf(l.map((id) => { const i = BOOKS.findIndex((b) => b.id === id); return { pic: `x-lb-b${i}`, label: BOOKS[i]!.name, tap: () => { if (this.step2 !== 'book') return; this.step2 = 'wait'; sfx.pick(); this.hud.put(null); this.hud.say(null); void this.show(i); } }; })); }
  /** Three real pages of the book, as pictures on a little stand. */
  private async show(i: number): Promise<void> {
    const v = VOLUMES[i]!; await pics([...v.need, 'co-leaf']); const { g } = this; const { w } = g; if (!this.on || w.place !== g.p) return; let t = 2; const l = v.make({ still: true, redraw: () => { /* painted once */ }, spark: () => { /* nothing */ }, say: () => { /* nothing */ }, time: () => t }); const from = l.length > 1 ? 1 : 0; const all = l.map((_, k) => k).slice(from); const pick = [0, 1, 2].map((k) => all[Math.min(all.length - 1, Math.floor((k + 0.5) * all.length / 3))]!); const big = document.createElement('canvas'); big.width = BW; big.height = BH; const x = big.getContext('2d')!;
    if (!this.cards.length) { const s = g.make([B(2.36, 0.04, 0.2, 0, 0, 0.02, '#8a5236'), B(2.3, 0.5, 0.025, 0, 0.03, -0.05, '#6a3f2c', { e: [-14, 0, 0] }), B(2.36, 0.03, 0.03, 0, 0.04, 0.1, '#e8b04a')]); this.stand = s; [0, 1, 2].forEach((k) => { const c = new Sheet(g, W, H, 0.7, s, { cut: true }); c.mesh.position.set((k - 1) * 0.765, 0.32, 0.0); c.mesh.rotation.x = -0.24; this.cards.push(c); }); }
    this.rest = pick.map((n, k) => { const s = l[n]!; x.save(); x.clearRect(0, 0, BW, BH); s.paint(x, t); x.restore(); for (const q of POSE[v.id] ?? []) { s.tap?.(q); t += 0.4; } for (let a = 0; a < 40; a++) { t += 0.06; x.save(); x.clearRect(0, 0, BW, BH); s.paint(x, t); x.restore(); } const c = document.createElement('canvas'); c.width = W; c.height = H; const y = c.getContext('2d')!; box(y, '#fffaf0', 0, 0, W, H, 22); y.save(); y.beginPath(); y.roundRect(16, 16, W - 32, H - 32, 12); y.clip(); const h = H - 32; const wide = h * BW / BH; y.drawImage(big, 16 - (wide - W + 32) / 2, 16, wide, h); for (const o of s.pops ?? []) { const z = h / BH; const q = document.createElement('canvas'); q.width = Math.round(o.w); q.height = Math.round(o.h); o.paint(q.getContext('2d')!, o.w, o.h); y.drawImage(q, 16 - (wide - W + 32) / 2 + (o.x - o.w / 2) * z, 16 + (BH - o.z * 0.62 - o.h) * z, o.w * z, o.h * z); } y.restore(); void k; return c; });
    this.pins = []; this.up2 = 0; this.stand!.visible = true; this.frame(false); this.draw(); this.step2 = 'picture'; sfx.whoosh(); this.hud.say('eyes', 'Which picture?');
  }
  private draw(): void { this.cards.forEach((c, k) => { const { x } = c; x.clearRect(0, 0, W, H); const r = this.rest[k]; if (r) x.drawImage(r, 0, 0); for (const q of this.pins) if (q.n === k) { const s = 1 + Math.max(0, 0.3 - (this.t - q.t)) * 3; const [u, v] = q.at; x.save(); x.translate(u, v); x.rotate((rnd(u) - 0.5) * 0.7); x.scale(s, s); x.fillStyle = 'rgba(60,20,30,.25)'; x.beginPath(); x.ellipse(5, 8, 46, 40, 0, 0, 7); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); line(x, q.c, 8, [[-26, 32], [26, 32]]); pic(x, 'co-leaf', 0, -4, 62); x.restore(); } c.done(); }); }
  private pin(n: number, c: string): void { const k = this.pins.filter((q) => q.n === n).length; this.pins.push({ n, at: [400 - k * 104, 292 - k * 6], c, t: this.t }); this.draw(); this.g.later(0.34, () => { if (this.on) this.draw(); }); tone(180, 90, 0.12, 0.2, 'triangle'); note(this.pins.length * 2); const m = this.cards[n]!; this.g.fx.burst(m.spot(400 - k * 104, 292), { n: 12, up: 0.7, out: 0.5, fall: 0.6, size: 0.035, secs: 1 }); }
  private tap(r: THREE.Raycaster): void {
    if (this.step2 === 'cocoa') { this.sip(); return; } if (this.step2 !== 'picture') return; const h = r.intersectObjects(this.cards.map((c) => c.mesh), false)[0]; if (!h) return; const n = this.cards.findIndex((c) => c.mesh === h.object); this.step2 = 'wait'; this.hud.point(null); this.hud.say(null); const { g } = this; const { w } = g; const l = store.get().loans; this.pin(n, CARDS[Math.max(0, l.card)]!); w.me.doll.pose = 'cheer'; w.say(w.me, ['heart', 'eyes'], 1.4);
    this.pals.forEach((q, i) => g.later(1 + i * 0.9, () => { if (!this.on) return; const same = Math.random() < 0.45; const k = same ? n : (n + 1 + i) % 3; this.pin(k, ['#2f8a94', '#e8743c'][i]!); q.doll.pose = 'cheer'; w.say(q, same ? ['twins', 'heart'] : [['wow', 'thumbs'], ['laugh', 'heart']][i]!, 1.7); g.later(1.1, () => { q.doll.pose = 'sit'; }); })); g.later(1.3, () => { if (this.on) w.me.doll.pose = 'sit'; }); g.later(1.5 + this.pals.length * 0.95, () => { if (this.on) this.ask(); });
  }
  private ask(): void { this.question('heart', 'How was it?', FEEL, (k) => { this.g.later(2.4, () => { if (this.on) this.question('x-lb-open', 'Best place to read?', WHERE, () => { this.g.later(2.4, () => { if (this.on) this.cocoa(); }); }); }); void k; }); }
  /** A question with four pictures as answers. The others have something to say too, and agree with her as often as not. */
  private question(p: string, text: string, l: readonly (readonly [string, string])[], then: (k: number) => void): void {
    const { w } = this.g; let done = false; if (this.stand) this.stand.visible = false; this.hud.say(p, text); this.hud.keys(l.map(([q, label], k) => ({ pic: q, label, tap: () => { if (done || !this.on) return; done = true; this.hud.keys([]); this.hud.say(null); note(k * 2 + 1); w.say(w.me, [q, 'heart'], 2); w.me.doll.pose = l === FEEL && k < 2 ? ['laugh', 'cheer'][k]! as 'laugh' : 'wave'; this.g.later(1.5, () => { if (this.on) w.me.doll.pose = 'sit'; }); this.pals.forEach((o, i) => this.g.later(0.7 + i * 0.6, () => { if (!this.on) return; const same = Math.random() < 0.5; w.say(o, same ? [q, 'thumbs'] : [l[(k + 1 + i) % 4]![0], 'heart'], 1.9); o.doll.pose = same ? 'cheer' : 'laugh'; this.g.later(1.3, () => { o.doll.pose = 'sit'; }); })); then(k); } })));
  }
  /** Cocoa for everybody, and that was the book club. */
  private cocoa(): void {
    const { g } = this; const { w } = g; this.step2 = 'cocoa'; this.sips = 0; ['#e8b04a', '#e2707e', '#7fb0a8'].forEach((c, i) => { const q = [w.me, ...this.pals][i]; if (!q) return; q.doll.pose = 'hold'; q.doll.give(g.make(mug(c), null)); }); this.hud.say('t-cocoa', 'Cheers'); this.hud.can(() => this.sip()); sfx.ding();
  }
  private sip(): void {
    if (this.step2 !== 'cocoa') return; this.step2 = 'wait'; const { g } = this; const { w } = g; this.hud.can(null); this.hud.say(null); [0, 1, 2].forEach((i) => tone([880, 988, 1175][i]!, [880, 988, 1175][i]!, 0.5, 0.05, 'sine', i * 0.08)); for (const q of [w.me, ...this.pals]) steam(g, [q.x, 1.25, q.z + 0.2]); g.fx.burst([10.4, 1.9, -3], { n: 46, up: 1.2, out: 1.6, fall: 0.8, size: 0.055, secs: 2, cols: ['#c8445a', '#e8b04a', '#e8743c', '#ffe9a8'] }); this.sips++; w.say(w.me, ['x-lb-club', 'heart'], 2.4); this.life.dean?.act({ pose: 'petted', secs: 2 }); this.round++;
    const l = store.get().loans; store.set({ loans: { ...l, club: Math.min(9999, l.club + 1) } }); w.life.bump('bookclub'); const first = store.once('lb-club'); store.earn(12, first ? 1 : 0); sfx.coin(); if (first) sfx.star(); g.later(2.6, () => { if (!this.on) return; for (const q of [w.me, ...this.pals]) { q.doll.pose = 'sit'; q.doll.give(null); } this.choose(); });
  }
  private step(dt: number): void { this.t += dt; if (!this.on) return; const s = this.stand; if (s) { this.up2 = Math.min(1, this.up2 + dt * 1.6); const k = 1 - (1 - this.up2) ** 3; const c = this.g.w.stage.canvas; s.position.set(AT.x, AT.y + (c.clientHeight > c.clientWidth ? 0 : 0.22) - (1 - k) * 0.9, AT.z); } if (this.step2 === 'picture' && this.up2 >= 1 && this.cards.length) { const n = Math.floor(this.t / 1.3) % 3; this.hud.point(this.cards[n]!.spot(260, 250 - ((this.t / 1.3) % 1) * 40)); } }
  stop(): void {
    if (!this.on) return; this.on = false; const { g } = this; const { w, p } = g; g.calm(); this.rest = []; if (this.stand) this.stand.visible = false; for (const o of this.things) g.drop(o); this.things = []; for (const q of this.pals) { q.doll.give(null); q.doll.tune = null; q.doll.pose = 'idle'; if (this.own.has(q)) this.life.home(q); else { q.stand(); q.put(this.old.get(q) ?? [10.4, -1.6], 0); } } this.pals = []; this.old.clear(); if (this.dean) { this.life.move(this.life.nap, 40); this.dean = false; } w.me.doll.give(null); w.me.doll.pose = 'idle'; w.me.stand(); if (w.place === p) w.me.put([10.4, -1.9], 0); this.hud.close(); g.end();
  }
}
