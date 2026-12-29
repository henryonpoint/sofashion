import * as THREE from 'three';
import * as snd from '../../audio/chef';
import { sfx } from '../../audio/sfx';
import { dishOf, paysOf, rail, STEPS, TICKETS, wayOf, type Ticket } from '../../game/chef';
import { starsOf } from '../../game/restaurant';
import { store } from '../../store';
import { buildBit, buildCreation, freeCreation } from '../../view/gourmet';
import { platePicture } from '../../view/gourmet/pic';
import type { Touch } from '../../view/stage';
import type { Play } from '../play';
import { served, starWaits } from '../served';
import type { World } from '../world';
import type { Brigade } from './brigade';
import { bowl, dome, form } from './forms';
import { Guests } from './guests';
import { el, pic, type ChefHud } from './hud';
import { KINDS, type Step } from './steps';
import { CLOTH, TABLE } from './studio';

/** The last tickets of this evening, so nothing comes twice in a row. */
const past: string[] = []; const DISH = new THREE.Vector3(0.2, 0.775, -4.92);
const now = (): number => starsOf(store.get().chef, store.get().free);

/** One table: pick a ticket, cook it by hand, ring the bell and watch their faces. */
export class Service {
  gone = false; step: Step | null = null; private ticket: Ticket | null = null; private way: string[] = []; private n = -1; private guests: Guests | null = null; private cloth: THREE.Object3D | null = null; private stuff: THREE.Object3D[] = []; private plate: THREE.Group | null = null; private idle = 0; private u = 0; private auto = 0; private pressed = false; private runs: { t: number; T: number; f: (k: number) => void; end?: (() => void) | undefined }[] = []; private wait: { t: number; f: () => void }[] = []; private between = false; private scene = false; private ending = false;
  constructor(private g: Play, private w: World, private hud: ChefHud, private team: Brigade, private over: (again: boolean) => void, private lesson?: string) {
    w.me.halt(); w.busy = true; w.hidePins(true); hud.show(true); if (lesson) { this.ticket = TICKETS.find((t) => t.steps.includes(lesson)) ?? TICKETS[0]!; this.way = [lesson]; this.lay(); this.next(); } else this.choose();
  }
  /** She has shown it to the end. */
  taught = false;
  private later(t: number, f: () => void): void { this.wait.push({ t, f }); } private play(T: number, f: (k: number) => void, end?: () => void): void { this.runs.push({ t: 0, T, f, end }); }

  // ---------- the rail with tickets ----------
  private choose(): void {
    const { hud } = this; const r = this.w.stage.renderer; sfx.shuffle(); const at = new THREE.Vector3(0.25, 1.3, -2.6); this.g.begin({ at, tall: 2.5, wide: 2.2, pitch: 6, yaw: 0, clear: 2.6, ease: 4 }); const box = el('ck-tickets'); for (const t of rail(now(), past)) {
      const b = el(`ck-ticket${t.special ? ' gold' : ''}`, `<span class="face">${pic(t.pic)}</span><hr><span class="mood">${t.mood.map((m) => (m === '?' ? '' : pic(m))).join('')}</span><img class="dish" alt="" src="${platePicture(r, dishOf(t), 256)}">`, 'button') as HTMLButtonElement; b.setAttribute('aria-label', `Table: ${t.id}`); b.onclick = () => this.take(t, box); box.append(b); }
    hud.put(box); hud.corner({ pic: 'x-ch-back', label: 'Back', tap: () => this.leave() }, null);
  }
  private take(t: Ticket, box: HTMLElement): void {
    if (this.ticket) return; this.ticket = t; past.push(t.id); if (past.length > 12) past.shift(); this.hud.take(box); this.way = wayOf(t); snd.ding(); this.guests = new Guests(this.g, this.w, t.who); this.later(0.15, () => this.team.yes()); this.hud.progress(this.way.map((s) => STEPS[s]!), -1); this.later(1.35, () => { this.lay(); this.next(); });
  }

  /** The velvet, with small bowls of lovely things behind and a folded napkin in front. */
  private lay(): void {
    const c = this.cloth = this.g.make(CLOTH); c.position.copy(TABLE); const sweet = this.ticket!.mood.includes('x-ch-sweet'); const fill = sweet ? ['raspberry', 'viola', 'blueberry'] : ['pearls', 'round', 'marigold']; this.bowls = [];
    fill.forEach((k, i) => { const b = bowl(27, i === 1 ? '#e6b545' : '#fdfaf3', i === 1 ? 'gold' : 'china', 0.6); b.position.set((i - 1) * 0.088, 0.006, -0.215 - (i === 1 ? 0.022 : 0)); c.add(b); this.bowls.push(b); for (let j = 0; j < 4; j++) { const o = buildBit(k, 0.2 + j * 0.19, 0.6); const a = j * 1.9; o.position.set(Math.sin(a) * 0.010, 0.012, Math.cos(a) * 0.010); o.rotation.y = a; b.add(o); this.bowls.push(o); } });
    const n = form((m) => { m.surf(4, 48, (u, v) => { const a = v * 6.2832; const q = (x: number): number => Math.sign(x) * Math.abs(x) ** 0.2; const [k, y] = ([[0, 6], [0.96, 6], [1, 4], [1, 1], [0.97, 0]] as const)[Math.round(u * 4)]!; return [q(Math.sin(a)) * 74 * k, y, q(Math.cos(a)) * 32 * k]; }, (_u, v) => (Math.abs(((v * 8) % 1) - 0.5) < 0.05 ? [0.88, 0.72, 0.42] : [0.98, 0.95, 0.90]), 'cream', true); m.tube([[-86, 9, 4], [-20, 8.5, 2], [44, 8.5, -1], [62, 9, -2]], (t) => 2 + t * 0.6, '#e6b545', 'gold', 8, 0.6); m.at(78, 9, -3, 95, () => m.ball(9, 2, 16, '#e6b545', 'gold', 14)); }); n.position.set(0, 0.006, 0.235); c.add(n); this.bowls.push(n);
  }
  private bowls: THREE.Object3D[] = [];

  // ---------- by hand ----------
  private next(): void {
    this.n++; const kind = this.way[this.n]; this.step?.end(); this.step = null; if (!kind) { if (this.lesson) { this.taught = true; this.close(false); } else void this.table(); return; } const Kind = KINDS[kind]!; this.team.away = true; const s = this.step = new Kind({ g: this.g, w: this.w, hud: this.hud, ticket: this.ticket!, at: TABLE, done: (q) => this.done(q) }).open(); this.idle = this.n ? 0.4 : 0; this.u = this.auto = 0; this.pressed = false; this.between = false; this.point(s, this.n ? 7 : 5);
    this.hud.progress(this.way.map((q) => STEPS[q]!), this.n); this.hud.corner({ pic: 'x-ch-back', label: 'Back', tap: () => this.leave() }, kind === 'bell' ? null : { pic: 'x-ch-do', label: 'Do it', cls: 'do', tap: () => { if (this.step && !this.step.over) { this.release(); this.step.auto = true; sfx.tap(); } } });
    this.w.grab = { down: (q) => { this.press(q); return true; }, drag: (q) => { if (this.pressed) this.step?.touch(q); }, up: () => this.release(), tap: () => true };
  }
  private point(s: Step, ease: number): void { const v = s.view; const { wide } = this.hud; const small = this.hud.size[1] < 460; const at = TABLE.clone(); at.y += v.up; at.z += wide ? (small ? 0.018 : 0.02) : 0.012; this.g.begin({ at, tall: wide ? v.tall * (small ? 0.76 : 0.86) : v.tall, wide: v.wide, pitch: v.pitch, yaw: 0, clear: 0.7, ease }); }
  private press(q: Touch): void { const s = this.step; if (!s || s.over || s.auto || this.between) return; this.pressed = true; this.idle = 0; s.touch(q, true); }
  private release(): void { if (!this.pressed) return; this.pressed = false; const s = this.step; if (s) { s.held = false; s.lift(); } this.idle = 0; }
  private done(s: Step): void { if (this.step !== s || this.between) return; this.between = true; this.release(); s.held = false; const bell = this.way[this.n] === 'bell'; if (!bell) { sfx.star(); } this.hud.progress(this.way.map((q) => STEPS[q]!), this.n + 1); this.later(bell ? 0.1 : 0.95, () => this.next()); }

  // ---------- what they say ----------
  private near: () => void = () => {};
  private put<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T { o.position.set(x, y, z); this.g.add(o); this.stuff.push(o); return o; }
  private say(l: string[], secs = 2, i = 0): void { const G = this.guests; if (G?.all.length) this.w.say(G.top(i), l, secs); }
  private async table(): Promise<void> {
    const { hud, w } = this; const t = this.ticket!; const G = this.guests!; hud.corner(null, null); hud.progress([], 0); w.grab = null; this.scene = true; this.team.away = true; if (this.cloth) { this.g.drop(this.cloth); this.cloth = null; }
    for (let i = 0; i < 40 && !G.ready && !this.gone; i++) await new Promise((f) => setTimeout(f, 100)); if (this.gone) return; G.show(true); w.me.doll.group.visible = false; const x = G.all.length === 1 ? -0.4 : 0.2; DISH.x = x + (G.all.length === 1 ? 0.10 : 0); const one = G.all.length === 1; const cx = DISH.x;
    const far = (ease: number): void => this.g.begin({ at: new THREE.Vector3(cx, hud.wide ? 1.16 : 1.27, -5.0), tall: hud.wide ? 1.75 : 2.3, wide: one ? 1.45 : 1.75, pitch: 10, yaw: 0, ease }); this.near = () => this.g.begin({ at: new THREE.Vector3(cx, hud.wide ? 1.11 : 1.18, -5.0), tall: hud.wide ? 1.34 : 1.6, wide: one ? 1.10 : 1.86, pitch: 15, yaw: 0, ease: 2.4 }); // past the lamps of the pass
    const nearer = this.near; this.near = () => { nearer(); this.play(1, (k) => { if (w.focus && !this.gone) w.focus.clear = 3.4 - 1.9 * k; }); }; far(3.4);
    const plate = this.plate = buildCreation(dishOf(t), {}); this.put(plate, DISH.x, DISH.y, DISH.z); plate.scale.setScalar(1.4); const lids = t.who === 'sweet' ? [1.5, 1.2, 0.92].map((k) => dome(135 * k * 1.22)) : [dome(178)]; lids.forEach((o) => this.put(o, DISH.x, DISH.y + 0.005, DISH.z)); if (t.who === 'critic') this.paper(true);
    G.set('wait'); if (t.who === 'kids') this.later(0.9, () => this.say(['x-ch-veg', '?'], 1.5)); else if (t.who === 'critic') this.later(0.8, () => this.say(['...'], 1.2)); let when = t.who === 'kids' || t.who === 'critic' ? 2.2 : 1.3;
    lids.forEach((o, i) => { this.later(when + i * 0.95, () => { snd.domeUp(); if (i < lids.length - 1) this.say(['?'], 0.8); this.play(0.9, (k) => { const e = k * k; o.position.set(DISH.x + e * 0.5 * (i % 2 ? -1 : 1), DISH.y + e * 1.5, DISH.z); o.rotation.z = -e * 0.5 * (i % 2 ? -1 : 1); }, () => { o.visible = false; }); if (i === lids.length - 1) this.g.fx.burst(DISH, { n: 34, up: 1.1, out: 0.7, fall: 0.8, secs: 1.4, size: 0.022, cols: ['#ffd673', '#fff3c4', '#ffffff'] }); }); }); when += (lids.length - 1) * 0.95;
    this.later(when + 0.2, () => this.near()); this.later(when + 0.4, () => { G.set('look'); this.say([t.who === 'kids' ? 's-star' : 's-star', '!'], 1.4); sfx.sparkle(); if (t.who === 'film') this.flashes(); if (t.who === 'party') this.candle(); if (t.who === 'critic') this.paper(false); });
    const eat = when + (t.who === 'party' ? 3.4 : t.who === 'film' ? 2.6 : 1.9); this.later(eat, () => { G.set('eat'); }); for (let i = 1; i <= 3; i++) this.later(eat + 0.45 + i * 0.62, () => { sfx.pop(); import('../../view/gourmet').then((m) => { if (!this.gone && this.plate) m.eat(this.plate, i * 0.27); }).catch(() => { /* the plate stays full */ }); });
    this.later(eat + 2.4, () => this.happy(t));
  }
  /** The critic reads tonight's newspaper. It has two holes in it. */
  private news: THREE.Group | null = null;
  private paper(up: boolean): void { if (up) { const o = this.news = form((m) => { for (const s of [-1, 1]) m.surf(10, 12, (u, v) => [s * v * 190, 250 - u * 250, -14 * Math.sin(v * 3.14159) + v * 26], (u, v) => { const eye = Math.hypot((v * 190 - 40) / 21, (250 - u * 250 - 175) / 21) < 1; if (eye) return [0.20, 0.13, 0.14]; const l = u > 0.12 && Math.floor(u * 10) % 2 === 0 && v > 0.1 && v < 0.92; return l ? [0.80, 0.77, 0.72] : [0.98, 0.96, 0.90]; }, 'crumb', false, s < 0); }); this.put(o, DISH.x - 0.10, 1.17, -5.10); o.scale.setScalar(1.25); return; } const o = this.news; if (!o) return; sfx.whoosh(); this.play(0.6, (k) => { o.position.y = 1.17 - k * 0.7; o.rotation.x = k * 1.1; }, () => { o.visible = false; }); }
  private candle(): void { const o = form((m) => { m.turned([[0, 62], [3.4, 62], [3.6, 60], [3.6, 0]], '#ff9fbb', 'cream', 12); m.at(0, 69, 0, 0, () => m.ball(3, 7.5, 3, '#ffd257', 'gold', 10)); }); this.put(o, DISH.x, DISH.y + 0.05, DISH.z); [523, 523, 587, 523, 698, 659].forEach((f, i) => this.later([0, 0.3, 0.55, 1.0, 1.45, 1.9][i]!, () => { snd.pan(f > 690 ? 4 : f > 650 ? 3 : f > 580 ? 2 : 1); })); this.later(0.3, () => this.say(['music', 'cake'], 2)); this.later(2.7, () => { sfx.whoosh(); o.visible = false; this.g.fx.burst([DISH.x, DISH.y + 0.14, DISH.z], { n: 12, up: 0.4, out: 0.1, fall: -0.1, secs: 1, size: 0.02, cols: ['#ffffff', '#dfe4e8'] }); }); }
  private flashes(): void { for (let i = 0; i < 5; i++) this.later(0.1 + i * 0.32, () => { sfx.snap(); this.g.fx.burst([-1.3 + (i * 1.13) % 2.4, 1.5 + (i % 2) * 0.25, -5.9], { n: 1, up: 0, out: 0, fall: 0, secs: 0.35, size: 0.5, cols: ['#ffffff'] }); this.g.fx.burst([-1.3 + (i * 1.13) % 2.4, 1.5 + (i % 2) * 0.25, -5.9], { n: 10, up: 0.3, out: 0.5, fall: 0.2, secs: 0.6, size: 0.02, cols: ['#ffffff', '#fff3c4'] }); }); this.later(0.4, () => this.say(['t-camera', 'x-ch-plate'], 1.6)); }
  private happy(t: Ticket): void {
    const G = this.guests!; const quiet = ['critic', 'elders', 'film', 'friends'].includes(t.who); G.set(quiet ? 'melt' : 'joy'); snd.mmm(); this.say(['yum', 's-star'], 2.2); for (let i = 0; i < 3; i++) this.later(i * 0.35, () => this.g.fx.burst([DISH.x + (i - 1) * 0.35, 1.35, -5.2], { n: 9, up: 1.0, out: 0.4, fall: 0.3, secs: 1.4, size: 0.035, cols: ['#ffd673', '#fff3c4', '#ffffff'] }));
    if (G.all.length > 1) this.later(0.9, () => this.say([t.who === 'kids' ? 'Again!' : 'Wow'], 1.7, 1));
    if (t.who === 'critic') { this.later(1.1, () => { const v = G.reveal(); if (v) { sfx.pop(); const m = form((q) => q.ball(70, 15, 11, '#b8561f', 'crust', 14)); this.put(m, v.x, v.y, v.z); this.play(0.8, (k) => { m.position.set(v.x + k * 0.25, v.y - k * k * 0.7 + k * 0.32, v.z + k * 0.2); m.rotation.z = k * 9; }, () => { m.visible = false; }); G.set('shy'); this.say(['Oops'], 1.4); } }); this.later(2.9, () => { G.set('joy'); this.say(['x-ch-guide', 'star'], 2.4); sfx.star(); }); }
    if (t.who === 'film') this.later(1.8, () => this.say(['t-camera', 's-star'], 1.8)); this.later(t.who === 'critic' ? 4.6 : 2.8, () => this.end(t));
  }
  private end(t: Ticket): void {
    if (this.ending) return; this.ending = true; const { hud } = this; served(paysOf(t)); this.w.life.bump('chefserve'); sfx.applause(); snd.yes(); const star = starWaits(); /* the party is in the dining room */ hud.ends([...(star ? [{ pic: 'star', label: 'New star', text: 'New star', cls: 'go', tap: () => { sfx.sparkle(); this.close(false); void this.w.go('comet.kitchen'); } }] : []), { pic: 'x-ch-ticket', label: 'Next table', text: 'Next table', cls: star ? '' : 'go', tap: () => { sfx.tap(); this.close(true); } }, ...(star ? [] : [{ pic: 'x-ch-ok', label: 'Done', text: 'Done', tap: () => { sfx.tap(); this.close(false); } }])]);
  }

  // ---------- every moment ----------
  tick(dt: number): void {
    if (this.gone) return; for (const q of [...this.wait]) if ((q.t -= dt) <= 0) { this.wait.splice(this.wait.indexOf(q), 1); q.f(); if (this.gone) return; } for (const r of [...this.runs]) { r.t += dt; const k = Math.min(1, r.t / r.T); r.f(k); if (k >= 1) { this.runs.splice(this.runs.indexOf(r), 1); r.end?.(); } }
    if (this.step || this.scene) this.w.me.doll.group.visible = false; this.guests?.tick(dt); const s = this.step; if (!s) return; const { hud } = this;
    if (s.auto && !s.over && !this.between) { const first = this.auto === 0; this.auto = Math.min(1, this.auto + dt / s.secs); this.follow(s, this.auto, first); if (this.auto >= 1) this.auto = 0.0001; }
    s.tick(dt); if (this.step !== s) return; if (s.over) { hud.point(null); hud.ring(null); return; } this.idle += dt;
    if (!s.auto && !this.pressed && this.idle > 1.1) { this.u = (this.u + dt / (s.secs * 1.15)) % 1; hud.point(this.spot(s, this.u), 1); } else if (!s.auto) { this.u = 0; hud.point(null); } const c = s.share > 0.02 ? this.spot(s, 0) : null; void c; hud.ring(null);
  }
  private spot(s: Step, u: number): [number, number] { const [x, y, z] = s.hint(u); return this.hud.at(new THREE.Vector3(TABLE.x + x, TABLE.y + y, TABLE.z + z)); }
  /** The step does itself: a finger that is not there follows the hint. */
  private follow(s: Step, u: number, first: boolean): void { const [x, , z] = s.hint(u); const at = this.hud.at(new THREE.Vector3(TABLE.x + x, TABLE.y + s.high, TABLE.z + z)); s.touch(at, first); if (!s.over) { s.held = true; this.hud.point(this.spot(s, u), 1); } }

  /** She may stop at any time; somebody of the team takes over with a smile. */
  leave(): void { if (this.gone || this.ending) return; sfx.tap(); const t = this.ticket; this.close(false); if (t && !this.scene && !this.lesson) this.w.say(this.w.me, ['x-ch-hat', 'thumbs'], 1.6); }
  private close(again: boolean): void { if (this.gone) return; this.free(); this.w.busy = false; this.hud.show(false); this.g.end(); this.team.away = false; this.w.me.doll.group.visible = true; this.over(again); }
  free(): void { if (this.gone) return; this.gone = true; this.step?.end(); this.step = null; this.guests?.free(); if (this.cloth) this.g.drop(this.cloth); if (this.plate) freeCreation(this.plate); for (const o of this.stuff) this.g.drop(o); this.stuff = []; this.wait = []; this.runs = []; }
}
