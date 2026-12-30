import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { BOOKS, borrow, CARDS, giveBack, MAX_LOANS, thingOf } from '../../game/loans';
import { takeOut } from '../../game/pieces';
import { store } from '../../store';
import { standHome } from '../parcel';
import type { Play } from '../play';
import { B, C, S } from '../rides/kit';
import type { Hud } from './hud';
import type { Life } from './life';
import { box, dot, ease, line, pic, pics, rnd, Sheet, spring, word, type P2 } from './pages';

/** Taking picture books home, with her own card and a stamp by hand, and bringing them back through the brass slot. No dates, no fines: nothing is ever late. */
const DESK = new THREE.Vector3(-7.4, 1.022, -1.18); const SLOT: [number, number, number] = [-5.15, 0, -1.35]; const icon = (id: string): string => `x-lb-b${BOOKS.findIndex((b) => b.id === id)}`; const cover = (id: string): string => BOOKS.find((b) => b.id === id)!.c;
/** Where each book has its stamp on the card. */
const cell = (n: number): P2 => [286 + (n % 5) * 88, 156 + Math.floor(n / 5) * 106];
const closed = (id: string): Parameters<Play['make']>[0] => [B(0.2, 0.034, 0.25, 0, 0, 0, cover(id), { r: 0.004 }), B(0.194, 0.022, 0.242, 0.005, 0.006, 0.002, '#fff6e2'), B(0.012, 0.0352, 0.25, -0.085, 0, 0, '#e8b04a')];

export class Counter {
  on = false; private doing: 'pick' | 'card' | 'stamp' | 'done' = 'pick'; private picked: string[] = []; private took: string[] = []; private card: Sheet | null = null; private stamp: THREE.Group; private hit = -1; private t = 0; private i = 0; private pile: THREE.Object3D[] = []; private face: HTMLImageElement | null = null; private wet = 0;
  constructor(private g: Play, private hud: Hud, private life: Life) { this.stamp = g.make([C(0.034, 0.022, 0, 0, 0, '#8e2f4f', 16), C(0.029, 0.02, 0, 0.022, 0, '#e2ab4e', 16), C(0.013, 0.05, 0, 0.04, 0, '#a8693a', 10), S(0.027, 0.027, 0.027, 0, 0.105, 0, '#a8693a', 14)]); this.stamp.visible = false; g.p.each((dt) => this.step(dt)); }
  private up(): boolean { const c = this.g.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  start(): void {
    if (this.on) return; this.on = true; this.doing = 'pick'; this.picked = []; this.took = []; const { g } = this; const { w } = g; const u = this.up(); w.me.put([-8.05, -0.35], 200); const lib = this.life.librarian; lib?.face(w.me.x, w.me.z); if (lib) { w.say(lib, ['x-lb-open', 'heart'], 2); lib.act('wave', 1.6); }
    g.begin({ at: new THREE.Vector3(-7.5, u ? 0.98 : 0.85, -1.3), tall: u ? 4.1 : 3.1, wide: 2.3, pitch: 8, ease: 4, clear: 6 }); this.hud.open(() => this.stop()); this.shelf(); let far = 0; w.grab = { down: () => { far = 0; return true; }, drag: (_t, _x, dy) => { far += dy; if (far > 22) { far = 0; this.thump(); } }, up: () => { /* nothing */ }, tap: () => { this.thump(); return true; } };
    const { pic: p } = store.me; if (p && !this.face) { const im = new Image(); im.onload = () => { this.face = im; if (this.card && this.on) this.draw(); }; im.src = p; }
  }
  private room(): number { return MAX_LOANS - store.get().loans.out.length; }
  private shelf(): void {
    const { out } = store.get().loans; const n = this.picked.length; this.hud.say('x-lb-mycard', !this.room() ? 'Four at home' : n ? `${n} to go` : 'Pick your books');
    this.hud.shelf(BOOKS.map((b) => ({ pic: icon(b.id), label: b.name, on: this.picked.includes(b.id), ...(out.includes(b.id) ? { off: 'x-lb-home' } : {}), tap: () => this.pick(b.id) }))); this.hud.keys(n ? [{ pic: 'x-lb-stamp', label: 'Borrow', on: true, tap: () => this.sign() }] : []);
  }
  private pick(id: string): void { if (this.doing !== 'pick') return; const { w } = this.g; if (store.get().loans.out.includes(id)) { w.say(w.me, [icon(id), 'home'], 1.6); return; } if (this.picked.includes(id)) this.picked = this.picked.filter((q) => q !== id); else if (this.picked.length >= this.room()) { w.say(w.me, ['x-lb-back', 'laugh'], 1.8); sfx.giggle(); return; } else { this.picked.push(id); sfx.pick(); w.say(w.me, [icon(id), 'heart'], 1.2); } this.shelf(); }
  /** Over to the desk. The very first time she chooses her own card. */
  private sign(): void {
    if (this.doing !== 'pick' || !this.picked.length) return; this.doing = 'card'; const { g } = this; const { w } = g; this.hud.put(null); this.hud.keys([]); this.hud.say(null); this.hud.point(null); void pics(['co-leaf', ...BOOKS.map((b) => icon(b.id))]).then(() => w.blink(() => {
      if (!this.on) return; w.me.put([-7.4, 0.5], 180); this.card ??= new Sheet(g, 700, 470, 0.5, undefined, { cut: true }); const s = this.card; s.mesh.visible = true; s.mesh.rotation.x = -Math.PI / 2; s.mesh.position.set(DESK.x, DESK.y + 0.006, DESK.z + 0.03);
      this.picked.forEach((id, k) => { const o = g.make(closed(id)); o.position.set(DESK.x - 0.13, DESK.y + k * 0.035, DESK.z - 0.27); o.rotation.y = (rnd(k + 3) - 0.5) * 0.4; this.pile.push(o); }); const u = this.up(); w.focus = { at: new THREE.Vector3(DESK.x, DESK.y + (u ? 0.04 : 0.02), DESK.z - 0.03), tall: u ? 1.2 : 0.62, wide: 0.58, pitch: 58, ease: 1e7, clear: 1.2 }; this.i = 0; this.draw();
      if (store.get().loans.card >= 0) { this.ready(); return; } this.hud.say('x-lb-mycard', 'Choose your card'); this.hud.keys(CARDS.map((_, k) => ({ pic: `x-lb-c${k}`, label: ['Berry', 'Forest', 'Night blue', 'Amber'][k]!, tap: () => { if (this.doing !== 'card' || store.get().loans.card >= 0) return; store.set({ loans: { ...store.get().loans, card: k } }); this.draw(); sfx.sparkle(); g.fx.burst([DESK.x, DESK.y + 0.05, DESK.z], { n: 30, up: 0.5, out: 0.7, fall: 0.5, size: 0.02, cols: [CARDS[k]!, '#e8b04a', '#fff'] }); this.hud.keys([]); this.hud.say(null); g.later(0.7, () => { if (this.on) this.ready(); }); } })));
    }));
  }
  private ready(): void { this.doing = 'stamp'; this.hit = -1; this.stamp.visible = true; this.hud.say('x-lb-stamp', 'Stamp it'); this.hud.can(() => this.thump()); }
  /** Her library card. Her name is only read from this device; it is never kept with the card. */
  private draw(): void {
    const { x } = this.card!; const l = store.get().loans; const c = CARDS[Math.max(0, l.card)]!; x.clearRect(0, 0, 700, 470); box(x, '#fdf3df', 0, 0, 700, 470, 34); x.save(); x.beginPath(); x.roundRect(0, 0, 700, 470, 34); x.clip(); for (let i = 0; i < 90; i++) { x.globalAlpha = 0.04; dot(x, i % 2 ? '#c9a06a' : '#fff', rnd(i) * 700, rnd(i + 90) * 470, 10 + rnd(i + 40) * 50); } x.globalAlpha = 1; box(x, c, 0, 0, 700, 88); box(x, '#e8b04a', 0, 88, 700, 7); x.restore(); pic(x, 'co-leaf', 52, 45, 58); word(x, 'Maple Hill Library', 366, 48, 44, '#fff6e2');
    dot(x, c, 122, 210, 82); dot(x, '#fbe3d2', 122, 210, 75); x.save(); x.beginPath(); x.arc(122, 210, 75, 0, 7); x.clip(); if (this.face) { const im = this.face; const k = 150 / Math.min(im.width, im.height); x.drawImage(im, 122 - im.width * k / 2, 135, im.width * k, im.height * k); } else pic(x, 'co-leaf', 122, 210, 104); x.restore(); const { name } = store.me; if (name) word(x, name, 122, 326, Math.min(40, 330 / Math.max(5, name.length)), '#5f3a34'); line(x, '#d8b98a', 4, [[48, 356], [196, 356]]); word(x, 'Reader', 122, 388, 26, '#a8785a'); pic(x, 'heart', 122, 428, 34);
    BOOKS.forEach((b, n) => { const [u, v] = cell(n); const done = l.read.includes(b.id); const next = this.picked[this.i] === b.id && this.doing !== 'done'; x.setLineDash(done && !next ? [] : [7, 8]); x.strokeStyle = next ? c : '#d8b98a'; x.lineWidth = next ? 6 : 3.5; x.beginPath(); x.arc(u, v, 39, 0, 7); x.stroke(); x.setLineDash([]); if (done && !(next && !this.took.includes(b.id))) this.mark(b.id, n, this.took.includes(b.id) && this.took.at(-1) === b.id ? this.wet : 1); else if (next) pic(x, icon(b.id), u, v, 50, 0, 0.35); }); this.card!.done();
  }
  private mark(id: string, n: number, k: number): void { const { x } = this.card!; const [u, v] = cell(n); x.save(); x.translate(u, v); x.rotate((rnd(n) - 0.5) * 0.5); x.globalAlpha = 0.95 * k; x.strokeStyle = '#8e2f4f'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 38, 0, 7); x.stroke(); pic(x, icon(id), 0, 0, 56); x.restore(); }
  /** The best sound in the building. Every stamp is a book of hers from now on, also when she leaves in the middle. */
  private thump(): void {
    if (this.doing !== 'stamp' || this.hit >= 0) return; const id = this.picked[this.i]; if (!id) return; this.hit = 0; this.hud.point(null); this.hud.can(null); sfx.whoosh();
    this.g.later(0.13, () => { if (!this.on || this.doing !== 'stamp') return; const { g } = this; tone(120, 42, 0.32, 0.34, 'triangle'); tone(70, 36, 0.4, 0.3); sfx.drop(); store.set({ loans: borrow(store.get().loans, [id]) }); this.took.push(id); this.wet = 1; this.draw(); const f = g.w.focus; if (f) { const { tall } = f; f.ease = 26; f.tall = tall * 0.94; g.later(0.1, () => { if (g.w.focus === f) { f.tall = tall; f.ease = 7; } }); } g.fx.burst(this.card!.spot(...cell(BOOKS.findIndex((b) => b.id === id))), { n: 20, up: 0.4, out: 0.4, fall: 0.6, size: 0.016, secs: 0.8, cols: ['#8e2f4f', '#e8b04a', '#ffe9a8', '#fff'] }); });
    this.g.later(0.85, () => { if (!this.on || this.doing !== 'stamp') return; this.i++; if (this.i < this.picked.length) { this.hit = -1; this.draw(); this.hud.can(() => this.thump()); } else this.hug(); });
  }
  /** A stack in her arms, and off they go. */
  private hug(): void {
    this.doing = 'done'; this.hud.say(null); this.hud.can(null); const { g } = this; const { w } = g; const l = this.took; this.g.later(0.5, () => { if (!this.on) return; void w.blink(() => { if (!this.on) return; this.clear(); const u = this.up(); w.me.put([-7.4, -0.3], 0); w.me.doll.give(g.make(l.flatMap((id, k) => [B(0.2, 0.034, 0.25, 0, -0.03 + k * 0.036, 0.05, cover(id), { r: 0.004 }), B(0.194, 0.022, 0.244, 0.005, -0.024 + k * 0.036, 0.052, '#fff6e2')]), null)); w.me.doll.pose = 'hold'; const lib = this.life.librarian; lib?.face(w.me.x, w.me.z); w.focus = { at: new THREE.Vector3(-7.4, u ? 1.05 : 0.98, -0.6), tall: u ? 3.1 : 2.1, wide: 1.7, pitch: 7, ease: 1e7, clear: 3 }; w.say(w.me, [icon(l[0]!), 'heart'], 2.2); if (lib) { lib.act('wave', 2); g.later(0.8, () => { if (this.on) w.say(lib, ['x-lb-open', 'laugh'], 1.8); }); } sfx.sparkle(); g.fx.burst([-7.4, 1.5, -0.2], { n: 34, up: 1.1, out: 1, fall: 0.8, size: 0.05, secs: 1.6 }); if (store.once('lb-card')) { store.earn(0, 1); sfx.star(); } }); }); g.later(3.6, () => this.stop());
  }
  private clear(): void { for (const o of this.pile) this.g.drop(o); this.pile = []; if (this.card) this.card.mesh.visible = false; this.stamp.visible = false; }
  stop(): void { if (!this.on) return; this.on = false; const { w } = this.g; this.g.calm(); this.clear(); w.me.doll.give(null); w.me.put([-7.9, -0.3], 0); this.hud.close(); this.g.end(); if (this.took.length) { const l = this.took; w.life.bump('borrowed'); w.life.ui.toast([icon(l[0]!), 'x-lb-home'], 0, 0); void standHome(l.map(thingOf)).catch(() => { /* she finds them in Decorate */ }); } }
  private step(dt: number): void {
    this.t += dt; if (!this.on || this.doing !== 'stamp') return; if (this.hit >= 0) this.hit += dt; const id = this.picked[this.i]; if (!id) return; const q = this.card!.spot(...cell(BOOKS.findIndex((b) => b.id === id))); const h = this.hit < 0 ? 0.055 + Math.sin(this.t * 2.6) * 0.008 : this.hit < 0.13 ? 0.055 * (1 - (this.hit / 0.13) ** 2) + 0.003 : this.hit < 0.34 ? 0.003 : 0.003 + Math.min(0.12, (this.hit - 0.34) * 0.5); q.y += h; if (this.hit < 0) this.stamp.position.lerp(q, 1 - Math.exp(-dt * 12)); else this.stamp.position.copy(q);
    if (this.stamp.position.distanceTo(q) > 1) this.stamp.position.copy(q); this.hud.point(this.hit < 0 && this.t % 60 > 0 ? q.clone().setY(q.y + 0.03 - ((this.t * 0.7) % 1) * 0.06) : null);
  }
}

/** The way of a book behind the glass: down two boards and onto the cushion. x, y, turn, and when. */
const WAY: [number, number, number, number][] = [[0, 1.2, 0, 0], [-0.1, 1.0, -0.1, 0.16], [-0.2, 0.822, -0.19, 0.3], [0.17, 0.752, -0.19, 0.62], [0.29, 0.66, 0, 0.72], [0.2, 0.592, 0.19, 0.84], [-0.17, 0.522, 0.19, 1.16], [-0.29, 0.44, 0, 1.26], [-0.1, 0.3, 0, 1.4]];
export class Returns {
  on = false; private doing: 'pick' | 'hold' | 'fall' = 'pick'; private id = ''; private book: THREE.Group | null = null; private k = 0; private t = 0; private down: THREE.Object3D[] = []; private flap: THREE.Object3D; private open = 0; private swing = 0; private paw: THREE.Group; private pat = 9; private gave = 0; private step2 = 0;
  constructor(private g: Play, private hud: Hud, private life: Life) { this.flap = g.p.built.props.get('flap')!; this.paw = g.make([S(0.052, 0.036, 0.04, 0.06, 0, 0, '#f59a45', 14), S(0.1, 0.03, 0.034, -0.04, 0, 0, '#f59a45', 12), ...[-1, 0, 1].map((s) => S(0.014, 0.014, 0.012, 0.1, 0.004 - Math.abs(s) * 0.004, s * 0.018, '#fff0dc', 8)), ...[0, 1].map((i) => B(0.012, 0.062, 0.07, -0.05 - i * 0.04, -0.031, 0, '#d9782c', { r: 0.01 }))]); this.paw.visible = false; g.p.each((dt) => this.step(dt)); }
  start(): void {
    if (this.on) return; this.on = true; this.gave = 0; this.doing = 'pick'; const { w } = this.g; const c = w.stage.canvas; const u = c.clientHeight > c.clientWidth; w.me.put([-4.5, -0.8], 290); this.g.begin({ at: new THREE.Vector3(SLOT[0] + (u ? 0.2 : 0.1), u ? 0.72 : 0.62, SLOT[2]), tall: u ? 2.6 : 2.05, wide: 1.55, pitch: 9, ease: 4, clear: 3 }); this.hud.open(() => this.stop());
    let far = 0; w.grab = { down: () => { far = 0; return true; }, drag: (_t, _x, dy) => { far += dy; if (far > 18) { far = 0; this.push(); } }, up: () => { /* nothing */ }, tap: () => { if (this.doing === 'hold') this.push(); else if (this.doing === 'pick') this.wave(); return true; } }; this.shelf(); if (!store.get().loans.out.length) { this.hud.say('x-lb-back', 'Nothing to return'); this.wave(); }
  }
  /** Somebody lives in there. */
  private wave(): void { if (this.pat < 1.3) return; this.pat = 0; this.swing = 1; tone(520, 300, 0.12, 0.05, 'triangle'); if (Math.random() < 0.5) sfx.meow(); else sfx.purr(); }
  private shelf(): void { const { out } = store.get().loans; this.hud.can(null); this.hud.point(null); if (out.length) this.hud.say('x-lb-back', 'Which one?'); this.hud.shelf(out.map((id) => ({ pic: icon(id), label: BOOKS.find((b) => b.id === id)!.name, tap: () => this.take(id) }))); }
  private take(id: string): void { if (this.doing !== 'pick' || !store.get().loans.out.includes(id)) return; this.doing = 'hold'; this.id = id; this.hud.put(null); sfx.pick(); const o = this.g.make(closed(id)); this.book = o; o.position.set(SLOT[0], 1.75, SLOT[2] + 0.42); this.t = 0; this.hud.say('x-lb-back', 'Push it in'); this.hud.can(() => this.push()); }
  private push(): void { if (this.doing !== 'hold' || this.t < 0.25) return; this.doing = 'fall'; this.k = -0.35; this.step2 = 0; this.hud.say(null); this.hud.can(null); this.hud.point(null); sfx.whoosh(); }
  private landed(): void {
    const { g, id } = this; const { w } = g; this.down.push(this.book!); this.book = null; this.gave++; store.set({ loans: giveBack(store.get().loans, id), rooms: takeOut(store.get().rooms, thingOf(id)) }); w.life.bump('returned'); sfx.ding(); [0, 0.09, 0.18].forEach((d, i) => tone([784, 988, 1319][i]!, [784, 988, 1319][i]!, 0.5, 0.05, 'sine', d)); this.pat = 0;
    g.fx.burst([SLOT[0], 1.5, SLOT[2] + 0.2], { n: 26, up: 1, out: 0.8, fall: 0.7, size: 0.05, secs: 1.6, cols: ['#c8445a', '#e8b04a', '#e8743c', '#ffe9a8'] }); w.me.doll.pose = 'cheer'; w.say(w.me, [icon(id), ['thumbs', 'heart', 'star'][this.gave % 3]!], 1.7); const lib = this.life.librarian; if (lib) { lib.face(SLOT[0], 0); lib.act('wave', 1.6); } if (store.once('lb-back')) { store.earn(0, 1); sfx.star(); }
    g.later(1.5, () => { if (!this.on) return; w.me.doll.pose = 'idle'; if (store.get().loans.out.length) { this.doing = 'pick'; this.shelf(); } else { this.hud.say('heart', 'Thank you'); g.later(1.6, () => this.stop()); } });
  }
  private step(dt: number): void {
    this.t += dt; const e = this.book; const want = this.doing === 'fall' && this.k < 0.1 ? 1 : this.swing > 0 ? Math.abs(Math.sin(this.swing * 9)) * this.swing * 0.6 : 0; this.swing = Math.max(0, this.swing - dt * 1.1); this.open += (want - this.open) * Math.min(1, dt * 14); this.flap.rotation.x = -this.open * 1.25;
    if (this.pat < 1.6 || this.paw.visible) { this.pat += dt; const k = Math.min(1, this.pat / 1.3); this.paw.visible = this.pat < 1.3; const o = ease(Math.min(1, k * 4)) * (1 - ease((k - 0.75) * 4)); this.paw.position.set(SLOT[0] - 0.5 + o * 0.3, 0.33 + this.down.length * 0.036 + Math.max(0, Math.sin(this.pat * 12)) * 0.05 * o, SLOT[2] + 0.16); this.paw.rotation.z = -0.25 + Math.sin(this.pat * 12) * 0.15; }
    if (!this.on || !e) return; const [X, , Z] = SLOT;
    if (this.doing === 'hold') { const k = spring(Math.min(1, this.t / 0.5)); e.position.set(X, 1.75 - k * 0.42 + Math.sin(this.t * 2.4) * 0.014, Z + 0.46); e.rotation.set(0.95, 0, Math.sin(this.t * 1.6) * 0.04); this.hud.point(this.t > 1.2 ? new THREE.Vector3(X + 0.06, 1.42 - ((this.t * 0.7) % 1) * 0.22, Z + 0.5) : null); return; }
    this.k += dt * 0.95; if (this.k < 0) { const k = ease((this.k + 0.35) / 0.35); e.position.set(X, 1.33 - k * 0.17, Z + 0.46 - k * 0.42); e.rotation.set(0.95 - k * 0.95, 0, 0); e.scale.set(1, 1, 1 - k * 0.15); return; }
    const i = WAY.findIndex((q) => q[3] > this.k); if (i < 0) { e.position.set(X + (this.gave % 2 ? 0.03 : -0.02), 0.28 + this.down.length * 0.036, Z + 0.02); e.rotation.set(0, (rnd(this.gave + 2) - 0.5) * 0.7, 0); this.doing = 'pick'; this.landed(); this.doing = 'fall'; return; }
    const a = WAY[Math.max(0, i - 1)]!; const b = WAY[i]!; const f = (this.k - a[3]) / Math.max(0.01, b[3] - a[3]); e.position.set(X + a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Z + 0.03); e.rotation.set(0, 0, a[2] + (b[2] - a[2]) * f); if (i !== this.step2) { this.step2 = i; if (i === 3 || i === 6) { tone(260, 200, 0.12, 0.08, 'triangle'); sfx.shuffle(); } }
  }
  stop(): void { if (!this.on) return; this.on = false; const { w } = this.g; this.g.calm(); for (const o of this.down) this.g.drop(o); this.down = []; this.g.drop(this.book); this.book = null; w.me.doll.pose = 'idle'; w.me.put([-5.15, -0.35], 0); this.hud.close(); this.g.end(); if (this.gave) w.life.ui.toast(['x-lb-back', 'heart'], 0, 0); }
}
