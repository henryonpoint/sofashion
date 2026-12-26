import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { bellRings, light, PEGS, pour, racePrize, ringPrize, rival, stir, strike, strikePrize, target, toss, type Size, type V3 } from '../../game/rides';
import type { Part, Spot2 } from '../../game/types';
import type { Touch } from '../../view/stage';
import type { Play } from '../play';
import type { World } from '../world';
import { B, C, CREAM, F, GOLD, HOT, LIL, MINT, O, S, SKY, T, TEAL, type Hud, type Knob, type View } from './kit';

const { sin, min, max, PI, abs } = Math;
/** A fair game or a stand: she does it herself with a finger, and it always ends well. */
export abstract class Fair {
  abstract readonly id: string; abstract stand: Spot2; face = 180; abstract back: Spot2; over = false; t = 0; prize: Size | null = null;
  constructor(readonly g: Play, readonly w: World, readonly hud: Hud) {}
  abstract begin(): void; abstract step(dt: number): void; abstract view(tall: boolean): View; knobs(): Knob[] { return []; } down(_p: Touch): void {} drag(_p: Touch, _dx: number, _dy: number): void {} up(): void {} end(): void {}
  protected done(prize: Size | null, wait = 1.3): void { this.prize = prize; this.g.later(wait, () => { this.over = true; }); }
}

export class Rings extends Fair {
  readonly id = 'rings'; stand: Spot2 = [8.6, -3.0]; back: Spot2 = [8.6, -2.7]; private at: V3 = [8.6, 1.02, -4.75]; private box: THREE.Group; private hoops: THREE.Group[] = []; private live: { o: THREE.Group; from: V3; to: ReturnType<typeof toss>; t: number } | null = null; private pegs: number[] = []; private start: { x: number; y: number } | null = null; private pull: [number, number] = [0, 0]; private next: THREE.Group | null = null;
  constructor(g: Play, w: World, hud: Hud) { super(g, w, hud); const [x, y, z] = this.at; this.box = g.make([B(2.3, 0.08, 1.3, 0, -0.06, -0.46, '#f2c9a0', { r: 0.03 }), ...PEGS.flatMap(([a, b, r]): Part[] => [C(0.075, 0.03, a, 0.02, b, [SKY, GOLD, HOT][r]!, 12), C(0.032, 0.26, a, 0.02, b, CREAM, 8), S(0.05, 0.05, 0.05, a, 0.26, b, [SKY, GOLD, HOT][r]!, 8)])]); this.box.position.set(x, y, z); }
  private hoop(): THREE.Group { const o = this.g.make([O(0.115, 0.02, 0, 0, 0, [HOT, SKY, GOLD, LIL, MINT][this.pegs.length % 5]!, 20, { e: [90, 0, 0] })]); this.hoops.push(o); return o; }
  begin(): void { this.w.me.doll.group.visible = false; this.pegs = []; this.next = this.hoop(); this.hud.count([0, 0, 0, 0, 0], 'fp-ring'); }
  down(p: Touch): void { if (this.next && !this.live) this.start = { x: p.x, y: p.y }; }
  drag(p: Touch): void { if (this.start) this.pull = [p.x - this.start.x, p.y - this.start.y]; }
  up(): void { if (!this.start) return; const [dx, dy] = this.pull; this.start = null; this.pull = [0, 0]; const o = this.next; if (!o || dy > -14) return; this.next = null; const to = toss(0, dx, dy); this.live = { o, from: [o.position.x, o.position.y, o.position.z], to, t: 0 }; sfx.whoosh(); }
  step(dt: number): void {
    const [x, y, z] = this.at; if (this.next) this.next.position.set(x + max(-0.7, min(0.7, this.pull[0] * 0.003)), y + 0.12 + sin(this.t * 3) * 0.015 - max(-0.1, min(0.1, this.pull[1] * 0.0008)), z + 0.52 + min(0.1, max(-0.1, this.pull[1] * 0.0012))); const q = this.live; if (!q) return;
    const k = min(1, (q.t += dt) / q.to.T); const [a, b, c] = q.from; const on = q.to.peg >= 0; q.o.position.set(a + (x + q.to.x - a) * k, b + (y + 0.05 - b) * k + sin(k * PI) * 0.75, c + (z + q.to.z - c) * k); q.o.rotation.set(sin(k * PI) * 0.5, k * 9, 0); if (k < 1) return;
    this.live = null; this.pegs.push(q.to.peg); this.hud.count([0, 1, 2, 3, 4].map((i) => (i >= this.pegs.length ? 0 : this.pegs[i]! >= 0 ? 1 : -1)), 'fp-ring'); if (on) { const r = PEGS[q.to.peg]![2]; [784, 988, 1319].slice(0, r + 1).forEach((f, i) => tone(f, f, 0.4, 0.07, 'sine', i * 0.07)); this.g.fx.burst([x + q.to.x, y + 0.3, z + q.to.z], { n: 12 + r * 6, up: 1.6, out: 0.8, size: 0.05 }); } else { q.o.rotation.x = 0.08; tone(330, 250, 0.12, 0.06, 'triangle'); } if (this.pegs.length < 5) this.next = this.hoop(); else this.done(ringPrize(this.pegs));
  }
  end(): void { this.w.me.doll.group.visible = true; for (const o of this.hoops) this.g.drop(o); this.hoops = []; this.live = null; this.next = null; }
  view(tall: boolean): View { return { at: [8.6, tall ? 0.72 : 1.0, -4.9], tall: tall ? 3.3 : 2.5, wide: 1.95, pitch: 32, clear: 1.45 }; }
}

export class Striker extends Fair {
  readonly id = 'strike'; stand: Spot2 = [12.25, -3.55]; face = -110; back: Spot2 = [11.9, -2.8]; private puck: THREE.Group; private lamp: THREE.Group; private hammer: THREE.Group; private h = 0; private goal = 0; private fly = -1; private tries: number[] = []; private best = 0; private hit = 0;
  constructor(g: Play, w: World, hud: Hud) { super(g, w, hud); this.puck = g.make([S(0.11, 0.07, 0.07, 0, -0.07, 0, HOT, 10), O(0.11, 0.02, 0, 0, 0.02, GOLD, 14)]); this.puck.position.set(11.4, 0.55, -4.44); this.lamp = g.make([S(0.12, 0.05, 0.05, 0, -0.05, 0, '#fff3a8', 9, { g: 'glow' }), { s: 'halo', d: [0.35, 0.35], p: [0, 0, 0.05], c: '#ffd95e', n: 14, g: 'halo' }]); this.lamp.visible = false; this.hammer = g.make([C(0.022, 0.75, 0, -0.12, 0, '#a86a45', 7), C(0.11, 0.32, -0.16, 0.66, 0, HOT, 14, { e: [0, 0, 90], p: [0.16, 0.66, 0] }), O(0.112, 0.015, 0.12, 0.66, 0, GOLD, 14, { e: [0, 90, 0] }), O(0.112, 0.015, -0.12, 0.66, 0, GOLD, 14, { e: [0, 90, 0] })], null); }
  begin(): void { this.tries = []; this.best = 0; this.fly = -1; this.h = 0; this.w.me.doll.give(this.hammer); this.w.me.doll.pose = 'hold'; this.lamp.visible = true; this.hud.count([0, 0, 0]); }
  private get at(): number { return light(this.t); }
  private swing(): void { if (this.fly >= 0 || this.tries.length > 2) return; this.goal = strike(this.at); this.fly = 0; this.hit = 0.32; this.w.me.doll.pose = 'cheer'; sfx.whoosh(); }
  down(): void { this.swing(); }
  step(dt: number): void {
    const free = this.fly < 0 && this.tries.length < 3; this.lamp.visible = free; if (free) this.lamp.position.set(11.4, 0.6 + this.at * 3.4, -4.4);
    if (this.fly >= 0) { if (this.hit > 0) { this.hit -= dt; if (this.hit <= 0) { this.w.me.doll.pose = 'work'; tone(120, 60, 0.25, 0.16, 'triangle'); sfx.pop(); this.g.fx.burst([11.4, 0.4, -4], { n: 14, up: 1.6, out: 1.4, cols: [GOLD, CREAM] }); } } else { const was = this.h; this.fly += dt; const u = this.fly; const T = 0.5 + this.goal * 0.35; this.h = max(0, u < T ? this.goal * (1 - (1 - u / T) ** 2) : this.goal * (1 - ((u - T) / 0.8) ** 2)); if (Math.floor(was * 9) !== Math.floor(this.h * 9) && u < T) tone(400 + this.h * 900, 420 + this.h * 900, 0.08, 0.05);
      if (u - dt < T && u >= T) { this.best = max(this.best, this.goal); if (bellRings(this.goal)) { for (const [f, w] of [[1568, 0], [2093, 0.05], [1568, 0.22], [2093, 0.27]] as const) tone(f, f, 0.9, 0.08, 'sine', w); this.g.fx.burst([11.4, 4.7, -4.2], { n: 44, up: 3, out: 2.4, size: 0.12 }); sfx.star(); } else sfx.shuffle(); } if (u > T + 0.8) { this.h = 0; this.fly = -1; this.tries.push(this.goal > 0.62 ? 1 : -1); this.hud.count([0, 1, 2].map((i) => this.tries[i] ?? 0)); this.w.me.doll.pose = this.tries.length > 2 ? 'cheer' : 'hold'; if (this.tries.length > 2) this.done(strikePrize(this.best), 0.8); } } }
    this.puck.position.y = 0.55 + this.h * 3.55;
  }
  knobs(): Knob[] { return [{ pic: 'fp-hammer', label: 'Swing', big: true, lit: () => this.fly < 0 && this.at > 0.86, tap: () => this.swing() }]; }
  end(): void { this.w.me.doll.give(null); this.lamp.visible = false; this.puck.position.y = 0.55; }
  view(tall: boolean): View { return { at: [11.75, tall ? 3.05 : 2.35, -4], tall: tall ? 7.6 : 5.7, wide: 2.9, pitch: 3, clear: 4 }; }
}

export class Race extends Fair {
  readonly id = 'race'; stand: Spot2 = [16.0, -3.3]; back: Spot2 = [16.9, -2.7]; private boats: THREE.Group[]; private goal: THREE.Group; private jet: THREE.Mesh; private aim = 0; private fill = 0; private on = false; private place = -1; private snd = 0; private ends = false;
  constructor(g: Play, w: World, hud: Hud) {
    super(g, w, hud); const col = [HOT, GOLD, '#8f7be8']; g.make([-1, 0, 1].flatMap((i): Part[] => [B(0.5, 1.5, 0.05, i * 0.86, 0, 0, '#3f6aa8', { r: 0.02 }), B(0.42, 1.42, 0.03, i * 0.86, 0.04, 0.02, '#bfeaf7'), F('star', 0.24, 0.24, 0.04, i * 0.86, 1.56, 0.02, GOLD, 2)])).position.set(16.9, 1.05, -5.7);
    this.boats = [0, -1, 1].map((i, k) => { const o = g.make([{ s: 'flat', d: [0.34, 0.2, 0.08], p: [0, 0, 0], e: [0, 0, 180], shape: 'half', c: col[k]!, n: 5 }, { s: 'flat', d: [0.2, 0.26, 0.04], p: [0.02, 0.18, 0], shape: 'sail', c: CREAM, n: 3 }, C(0.012, 0.34, -0.08, 0, 0, '#a86a45', 5), F('heart', 0.08, 0.08, 0.03, 0, -0.045, 0.05, CREAM, 3)]); o.position.set(16.9 + i * 0.86, 1.2, -5.62); return o; });
    this.goal = g.make([C(0.21, 0.04, 0, 0, 0, HOT, 22, { p: [0, 0, 0], e: [90, 0, 0] }), C(0.15, 0.05, 0, 0, 0, CREAM, 20, { e: [90, 0, 0] }), C(0.085, 0.06, 0, 0, 0, HOT, 16, { e: [90, 0, 0] }), S(0.1, 0.07, 0.03, 0.2, -0.05, 0.02, SKY, 8, { mir: 'x' })]); this.goal.position.set(16.9, 1.22, -5.35);
    this.jet = g.make([C(0.022, 1, 0, 0, 0, '#d9f7ff', 7)]) as unknown as THREE.Mesh; this.jet.visible = false; g.make([-1, 0, 1].flatMap((i): Part[] => [C(0.05, 0.3, i * 0.86, 1.02, -4.05, TEAL, 9, { e: [-60, 0, 0] }), S(0.07, 0.07, 0.07, i * 0.86, 1.0, -4.0, GOLD, 8)])).position.set(16.9, 0, 0);
  }
  begin(): void { this.fill = 0; this.aim = 0; this.on = false; this.place = -1; this.ends = false; this.hud.meter(0); this.w.me.doll.pose = 'work'; }
  private point(p: Touch): void { const f = this.w.aim(p).ray; const k = (-5.35 - f.origin.z) / f.direction.z; this.aim = max(-1.15, min(1.15, (f.origin.x + f.direction.x * k - 16.9))); }
  down(p: Touch): void { this.on = true; this.point(p); } drag(p: Touch): void { this.point(p); } up(): void { this.on = false; }
  step(dt: number): void {
    const x = target(this.t); this.goal.position.x = 16.9 + x; this.goal.rotation.z = sin(this.t * 2) * 0.12; const run = !this.ends && this.t > 1; this.jet.visible = this.on && run; const from = new THREE.Vector3(16.9, 1.2, -4.12); const to = new THREE.Vector3(16.9 + this.aim, 1.22, -5.32); if (this.jet.visible) { this.jet.position.copy(from); const d = to.clone().sub(from); this.jet.scale.set(1 + sin(this.t * 40) * 0.15, d.length(), 1); this.jet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    if (run && this.on) { this.fill += pour(this.aim, this.t, dt); const good = abs(this.aim - x) < 0.32; if ((this.snd -= dt) < 0) { this.snd = 0.12; this.g.fx.burst(to, { n: good ? 6 : 3, up: 1.3, out: 0.8, cols: ['#ffffff', '#bff2ff', ...(good ? [GOLD] : [])], size: 0.05, secs: 0.5 }); tone(good ? 700 + this.fill * 700 : 320, good ? 760 + this.fill * 700 : 300, 0.1, 0.022); } } else if (run) this.fill += dt * 0.012;
    const t = max(0, this.t - 1); const l = [min(1, this.fill), rival(0, t), rival(1, t)]; if (!this.ends) this.boats.forEach((o, i) => { o.position.y = 1.2 + l[i]! * 1.2 + sin(this.t * 3 + i) * 0.012; o.rotation.z = sin(this.t * 2.4 + i * 2) * 0.09; }); this.hud.meter(this.fill); if (this.ends || this.fill < 1) return;
    this.ends = true; this.jet.visible = false; this.place = l.slice(1).filter((q) => q >= 0.969).length; sfx.applause(); this.g.fx.burst([16.9, 2.5, -5.4], { n: 40, up: 2.4, out: 1.6, size: 0.08 }); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.4, 0.07, 'sine', i * 0.1)); this.w.me.doll.pose = 'cheer'; this.done(racePrize(this.place));
  }
  end(): void { this.jet.visible = false; this.boats.forEach((o) => { o.position.y = 1.2; }); }
  view(tall: boolean): View { return { at: [16.9, tall ? 2.1 : 1.72, -5.2], tall: tall ? 3.9 : 2.75, wide: 2.55, pitch: 7, clear: 1.25 }; }
}

// ---------- stands: made by her own hand ----------
export interface Treat { parts: Part[]; secs: number }
const FLOSS = ['#ffb3d4', '#a9e2f7', '#e0c2ff'];
const puffs = (c: string): Part[] => [C(0.014, 0.34, 0, -0.16, 0, CREAM, 6), S(0.12, 0.13, 0.12, 0, 0.12, 0, c, 11), S(0.09, 0.09, 0.09, 0.07, 0.24, 0.01, c, 9), S(0.095, 0.09, 0.09, -0.065, 0.25, 0, c, 9), S(0.08, 0.08, 0.08, 0, 0.32, 0.02, c, 9)];
const CORN: Part[] = [{ s: 'cyl', d: [0.062, 0.17, 0.088], p: [0, -0.04, 0], c: '#fffaf0', n: 14 }, ...[0, 1, 2, 3, 4, 5].map((i): Part => { const a = i / 6 * 6.283; return T(0.016, [[sin(a) * 0.064, -0.035, Math.cos(a) * 0.064], [sin(a) * 0.088, 0.125, Math.cos(a) * 0.088]], '#e8395f', 1); }), ...Array.from({ length: 14 }, (_, i): Part => { const a = i * 2.4; const r = 0.018 * Math.sqrt(i) * 1.15; return S(0.027, 0.024, 0.027, sin(a) * r, 0.13 - r * 0.35 + (i < 4 ? 0.025 : 0), Math.cos(a) * r, i % 3 ? '#fff8e4' : '#ffe9a0', 6); })];
const lemon = (k: number): Part[] => [C(0.055, 0.15, 0, -0.05, 0, ['#ffe66a', '#ffa9c4'][k]!, 14), C(0.06, 0.012, 0, 0.1, 0, CREAM, 14), C(0.008, 0.17, 0.015, 0.06, 0, HOT, 6, { e: [0, 0, -12] }), C(0.045, 0.012, -0.045, 0.1, 0.02, '#ffe04a', 12, { e: [90, 30, 0] })];
export class Stand extends Fair {
  stand: Spot2; face = 0; back: Spot2; private k = 0; private last: number | null = null; private held = false; private col = 0; private show: THREE.Group | null = null; private snd = 0; private fin = false; treat: Treat | null = null; private mid: V3; private spin = 0;
  constructor(g: Play, w: World, hud: Hud, readonly id: 'floss' | 'corn' | 'lemon', at: Spot2) { super(g, w, hud); this.stand = [at[0], at[1] - 0.72]; this.back = [at[0], at[1] + 1.25]; this.mid = [at[0], 1.16, at[1]]; }
  private get parts(): Part[] { return this.id === 'floss' ? puffs(FLOSS[this.col]!) : this.id === 'corn' ? CORN : lemon(this.col % 2); }
  private build(): void { this.g.drop(this.show); this.show = this.g.make(this.parts); this.show.position.set(this.mid[0] + (this.id === 'lemon' ? -0.07 : 0), this.mid[1] + (this.id === 'floss' ? 0.14 : this.id === 'corn' ? -0.1 : -0.06), this.mid[2] + (this.id === 'floss' ? 0.05 : 0.52)); if (this.id !== 'floss') this.show.position.y = 1.07; }
  begin(): void { this.k = 0; this.last = null; this.held = false; this.fin = false; this.build(); this.hud.meter(0); this.w.me.doll.pose = 'work'; this.size(); }
  private size(): void { const o = this.show; if (!o) return; const k = this.k; if (this.id === 'floss') o.scale.setScalar(0.45 + k * 0.85); else o.scale.setScalar(1.55); }
  down(p: Touch): void { this.held = true; this.last = null; this.drag(p); }
  drag(p: Touch): void { if (this.id !== 'floss') return; const c = this.w.stage.canvas; const v = this.show!.position.clone().setY(this.show!.position.y + 0.1).project(this.w.cam); const [a, more] = stir(this.last, p.x - (v.x + 1) / 2 * c.clientWidth, p.y - (1 - v.y) / 2 * c.clientHeight); this.last = a; this.add(more * 0.028); this.spin += more * 1.2; }
  up(): void { this.held = false; this.last = null; }
  private add(d: number): void { if (this.fin || d <= 0) return; this.k = min(1, this.k + d); this.size(); this.hud.meter(this.k); if (this.k >= 1) { this.fin = true; sfx.sparkle(); this.g.fx.burst(this.show!.position.clone().setY(1.4), { n: 18, up: 1.6, out: 0.9, size: 0.06 }); this.w.me.doll.pose = 'cheer'; this.treat = { parts: this.parts, secs: 45 }; this.done(null, 0.9); } }
  step(dt: number): void {
    this.snd -= dt; const o = this.show!; const top = o.position.clone(); if (this.held && !this.fin) {
      if (this.id === 'corn') { this.add(dt * 0.36); if (this.snd < 0) { this.snd = 0.07; tone(500 + Math.random() * 500, 300, 0.05, 0.05, 'triangle'); this.g.fx.burst(top.setY(1.72), { n: 2, up: 1.1, out: 0.35, fall: 6, cols: ['#fff8e4', '#ffe9a0'], size: 0.055, secs: 0.6 }); } }
      if (this.id === 'lemon') { this.add(dt * 0.34); if (this.snd < 0) { this.snd = 0.09; tone(420 + this.k * 420, 470 + this.k * 420, 0.1, 0.03); this.g.fx.burst(top.setY(1.62), { n: 4, up: 0.05, out: 0.05, fall: 5, cols: [['#ffe66a', '#ffa9c4'][this.col % 2]!], size: 0.05, secs: 0.35 }); } }
      if (this.id === 'floss' && this.snd < 0 && this.last !== null) { this.snd = 0.16; tone(520 + this.k * 500, 560 + this.k * 500, 0.14, 0.02); this.g.fx.burst([o.position.x, 1.24, o.position.z], { n: 3, up: 0.7, out: 0.35, fall: 0.4, cols: [FLOSS[this.col]!, '#ffffff'], size: 0.05, secs: 0.8 }); }
    } if (this.id === 'floss') { o.rotation.y = this.spin; o.rotation.z = sin(this.spin) * 0.1; }
  }
  knobs(): Knob[] { const c = { pic: 'fp-dye', label: 'Color', tap: () => { sfx.pop(); this.col = (this.col + 1) % 3; this.build(); this.size(); } }; return this.id === 'floss' ? [c, { pic: 'fp-twirl', label: 'Spin', big: true, hold: (on) => { this.held = on; if (on) { const go = (): void => { if (!this.held || this.fin) return; this.last = 0; this.add(0.018); this.spin += 0.5; this.g.later(0.05, go); }; go(); } } }] : [...(this.id === 'lemon' ? [c] : []), { pic: this.id === 'corn' ? 't-popcorn' : 's-sip-lemon', label: this.id === 'corn' ? 'Fill' : 'Pour', big: true, hold: (on) => { this.held = on; } }]; }
  end(): void { this.g.drop(this.show); this.show = null; }
  view(tall: boolean): View { return { at: [this.mid[0], 1.42, this.mid[2] + 0.2], tall: tall ? 3.1 : 2.3, wide: 1.6, pitch: 8, clear: 3 }; }
}
