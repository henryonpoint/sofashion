import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { along, COASTER, FLUME, roll, track, type Run, type Spot, type Track, type V3 } from '../../game/rides';
import type { Part, Spot2 } from '../../game/types';
import { calm } from '../../view/calm';
import { paint, toyWater } from '../../view/material';
import type { Play } from '../play';
import type { World } from '../world';
import { B, bulb, C, CREAM, Crowd, F, GOLD, holder, HOT, join, L, LIL, many, MINT, O, ride, Ride, ROSE, round, S, shapes, SKY, sweep, T, TEAL, type Knob, type Seat, type View } from './kit';

const { sin, max, min, PI, abs, hypot } = Math;
/** A car or a boat going round on a line: the coaster and the flume are the same machine. */
abstract class Line extends Ride {
  readonly k: Track; run: Run = { s: 0, wait: 3, v: 0 }; protected cars: THREE.Object3D[] = []; protected crowd!: Crowd; protected gap = 1.75; protected lift = 0; private snd = 0; protected up = false; protected went = false; private shot = false;
  constructor(g: Play, w: World, k: Track) { super(g, w); this.k = k; }
  protected pieces: [ReturnType<typeof many>, number[]][] = [];
  protected place(): void { this.cars.forEach((o, i) => ride(o, along(this.k, this.run.s - i * this.gap), this.lift)); for (const [m, l] of this.pieces) { l.forEach((c, i) => m.set(i, this.cars[c]!.matrix)); m.done(); } this.crowd.step(); }
  begin(): void { this.run = { s: 0, wait: 1.3, v: 0 }; this.went = this.shot = false; this.up = false; this.photo = null; this.place(); }
  step(dt: number): void {
    const was = this.run.s; const home = roll(this.k, this.run, dt, 5); const { s, v } = this.run; if (home && this.on) { this.over = true; } this.place(); if (!this.on) return; const { k } = this;
    if ((this.snd -= dt) < 0) { if (s > k.lift[0] && s < k.lift[1]) { this.snd = 0.2; this.clack(); } else if (v > 3) { this.snd = 0.34; tone(90 + v * 14, 70 + v * 12, 0.3, 0.02 + v * 0.002, 'triangle'); } else this.snd = 0.3; }
    if (!this.went && s > k.lift[1] + 1) { this.went = true; sfx.whoosh(); this.both('cheer'); this.g.later(3.4, () => { if (this.on && !this.up) this.both('sit'); }); this.yell(); }
    if (!this.shot && was <= k.drop - 4 && s > k.drop - 4) { this.shot = true; this.photo = { wait: true, view: () => this.face() }; }
    // Hair flies back.
    const q = this.me.doll as unknown as { swayV: THREE.Vector2 }; q.swayV.y -= v * dt * 0.5; q.swayV.x += sin(this.t * 7) * v * dt * 0.12; this.felt(was, s);
  }
  protected abstract clack(): void; protected yell(): void { for (const f of [0, 0.12, 0.26]) tone(620 + f * 700, 980, 0.5, 0.025, 'triangle', f); } protected felt(_a: number, _b: number): void {}
  /** The camera of the ride photo, in front of the first car and turned towards her. */
  protected face(): View { const q = along(this.k, this.run.s); const a = Math.atan2(q.t[0], q.t[2]); return { at: [q.p[0] + q.u[0] * 1.1, q.p[1] + q.u[1] * 1.1, q.p[2] + q.u[2] * 1.1], tall: 1.5, fov: 48, yaw: a * 180 / PI + 16, pitch: max(-38, Math.asin(max(-0.9, min(0.9, q.t[1]))) * 143 / PI), clear: 2.2 }; }
  hands(on: boolean): void { this.up = on; this.both(on ? 'cheer' : 'sit'); if (on) { sfx.pop(); if (this.run.v > 3) this.yell(); } }
}

export class Coaster extends Line {
  readonly id = 'coaster'; exit: Spot2 = [14.1, -3.2]; mid: V3 = [18, 5, -16]; private yaw = 0; private brave = false;
  constructor(g: Play, w: World) {
    super(g, w, track(COASTER)); const { k } = this; const l: THREE.BufferGeometry[] = []; const all = [...k.spots.filter((_, i) => i % 2 === 0), k.spots[0]!];
    l.push(sweep(all, round(0.36, -0.02, 0.055, 3), true, '#ff7ba6'), sweep(all, round(-0.36, -0.02, 0.055, 3), true, '#ff7ba6'), sweep(all, round(0, -0.34, 0.11, 4), true, CREAM));
    const parts: Part[] = []; const at = (q: Spot, x: number, y: number): number[] => { const r = [q.u[1] * q.t[2] - q.u[2] * q.t[1], q.u[2] * q.t[0] - q.u[0] * q.t[2], q.u[0] * q.t[1] - q.u[1] * q.t[0]]; return [0, 1, 2].map((j) => q.p[j]! + r[j]! * x + q.u[j]! * y); };
    for (let s = 0; s < k.len; s += 0.95) { const q = along(k, s); for (const e of [-0.36, 0.36]) parts.push(T(0.03, [at(q, e, -0.04), at(q, 0, -0.32)], '#ffd1e0', 0)); }
    // Posts wherever nothing passes below them.
    for (let s = 1; s < k.len; s += 4.1) { const q = along(k, s); const [x, y, z] = at(q, 0, -0.4) as [number, number, number]; if (k.loop && s > k.loop[0] - 0.5 && s < k.loop[1] + 0.5) continue; if (y < 0.4 || k.spots.some((o) => o.p[1] < y - 0.6 && hypot(o.p[0] - x, o.p[2] - z) < 0.95)) continue; parts.push({ s: 'cyl', d: [0.12, y, 0.085], p: [x, 0, z], c: '#eadcf4', n: 6 }, C(0.26, 0.12, x, 0, z, LIL, 8)); if (y > 5) parts.push(T(0.05, [[x - 1.3, 0, z + 0.5], [x, y * 0.72, z]], '#eadcf4', 0), T(0.05, [[x + 1.3, 0, z + 0.5], [x, y * 0.72, z]], '#eadcf4', 0)); }
    const [lx, lz] = [18.2, -18.25]; for (const e of [-1, 1]) parts.push(T(0.13, [[lx + e * 3.7, 0, lz], [lx + e * 3.05, 4, lz], [lx + e * 0.9, 7.15, lz]], '#eadcf4', 4)); parts.push(T(0.1, [[lx - 0.95, 7.1, lz], [lx + 0.95, 7.1, lz]], '#eadcf4', 1));
    parts.push(F('star', 1.1, 1.1, 0.12, 5.7, 12.9, -21.4, GOLD, 2), T(0.05, [[7.2, 10.7, -21.3], [6.0, 11.2, -21.4], [5.7, 12.5, -21.4]], CREAM, 0));
    l.push(...shapes(parts)); join(g, l);
    // Lights along the whole line, the best part of the evening.
    g.make([...Array.from({ length: 74 }, (_, i): Part => { const q = along(k, i / 74 * k.len); const [x, y, z] = at(q, i % 2 ? 0.46 : -0.46, -0.05); return bulb(x!, y! + 0.06, z!, i % 3 ? '#ffe2a0' : '#ffb3d0', 0.075); })]);
    const car = (c: string, c2: string): Part[] => [B(1.26, 0.1, 1.5, 0, -0.06, 0, c2), B(0.1, 0.62, 1.5, 0.6, 0, 0, c, { mir: 'x', r: 0.04 }), B(1.3, 0.66, 0.12, 0, 0, 0.72, c, { r: 0.05 }), B(1.3, 0.9, 0.14, 0, 0, -0.68, c, { r: 0.06 }), B(1.06, 0.36, 0.5, 0, 0.02, -0.42, c2), B(1.0, 0.44, 0.1, 0, 0.42, -0.57, ROSE, { r: 0.04 }), B(1.32, 0.05, 0.16, 0, 0.88, -0.68, GOLD), T(0.03, [[-0.56, 0.62, 0.36], [-0.5, 0.72, 0.26], [0.5, 0.72, 0.26], [0.56, 0.62, 0.36]], GOLD, 3), C(0.1, 0.08, 0.36, -0.1, 0.5, TEAL, 8, { e: [0, 0, 90], mir: 'x' }), C(0.1, 0.08, 0.36, -0.1, -0.5, TEAL, 8, { e: [0, 0, 90], mir: 'x' }), F('star', 0.34, 0.34, 0.03, 0.665, 0.32, 0.05, CREAM, 2, { e: [0, 90, 0], mir: 'x' })];
    const nose: Part[] = [S(0.62, 0.3, 0.55, 0, -0.02, 0.8, HOT, 10), F('star', 0.36, 0.36, 0.06, 0, 0.36, 1.27, GOLD, 2, { e: [-16, 0, 0] }), bulb(0.38, 0.28, 1.2, '#fff3c4', 0.08), bulb(-0.38, 0.28, 1.2, '#fff3c4', 0.08)];
    this.lift = 0.2; this.cars = [0, 1, 2].map(() => holder(g)); this.pieces = [[many(g, car(HOT, '#b8336a'), 2, this.mid, 15), [0, 2]], [many(g, car('#8f7be8', '#5b459c'), 1, this.mid, 15), [1]], [many(g, nose, 1, this.mid, 15), [0]]];
    this.seats = this.cars.flatMap((on): Seat[] => [0.29, -0.29].map((x) => ({ on, p: [x, 0.42, -0.34], ry: 0, who: null }))); this.crowd = new Crowd(g, this.seats, this.mid, 15); this.place();
  }
  protected clack(): void { tone(210, 160, 0.05, 0.05, 'square'); }
  begin(): void { super.begin(); this.yaw = 56; this.brave = false; }
  /** A secret: hands up all the way round the loop. */
  protected felt(a: number, b: number): void { const [p, q] = this.k.loop!; if (a <= p && b > p) this.brave = true; if (!this.up) this.brave = false; if (this.brave && b > q) { this.brave = false; const e = along(this.k, b).p; this.g.fx.secret('funpark-loop', [e[0], e[1] + 1.4, e[2]]); } }
  knobs(): Knob[] { return [{ pic: 'fp-hands', label: 'Hands up', big: true, hold: (on) => this.hands(on) }, { pic: 'fp-view', label: 'View', tap: () => { sfx.tap(); this.want = ((this.want + 1) % 3) as 0 | 1 | 2; } }]; }
  view(dt: number, tall: boolean): View {
    const { k } = this; const { s, v } = this.run; const q = along(k, s - 0.4); const at: V3 = [q.p[0] + q.u[0] * 0.8, q.p[1] + q.u[1] * 0.8, q.p[2] + q.u[2] * 0.8]; const loop = k.loop!; const inLoop = s > loop[0] - 4 && s < loop[1] + 2.5; const soft = calm();
    // Less movement: she stays small in a wide picture that hardly moves.
    if (soft && this.want === 0 && (s > 4 || this.went)) return { at: [17.5 + (at[0] - 17.5) * 0.6, 5 + (at[1] - 5) * 0.4, -17 + (at[2] + 17) * 0.3], tall: tall ? 13 : 9.5, wide: 9, pitch: 12, ease: 2, clear: 9 };
    // Auto: from outside while it climbs and in the loop, beside her on the way down.
    if (s > 4 && s < k.lift[0] - 1 && this.want === 0) { this.yaw += (16 - this.yaw) * min(1, dt * 2); return { at, tall: tall ? 6.4 : 5, wide: 4, yaw: this.yaw, pitch: 30, ease: 5, clear: 6.5 }; }
    const mode = this.want === 0 ? (s < 6 ? 1 : s < k.lift[1] - 6 ? 2 : inLoop || soft ? 2 : 1) : this.want; const wide = mode === 2;
    if (wide) { this.yaw += (0 - this.yaw) * min(1, dt * 2); return inLoop ? { at: [18.2, 4, -18.2], tall: tall ? 9.6 : 8.4, wide: 6.6, pitch: 13, yaw: this.yaw, ease: 3.2, clear: 9 } : { at, tall: tall ? 7.4 : 5.6, wide: 4.6, pitch: 6, yaw: this.yaw * 0.5, ease: 6, clear: 5.4 }; }
    // Close by: three quarters from the front, on the side we can see. The turn follows slowly, so nothing spins.
    const a = Math.atan2(q.t[0], q.t[2]) * 180 / PI; const goal = max(-62, min(62, abs(a) > 90 ? Math.sign(a) * (180 - abs(a)) * 0.6 : a * 0.75)); this.yaw += (goal - this.yaw) * min(1, dt * (soft ? 0.8 : 1.7)); return { at, tall: (tall ? 3.5 : 2.9) + min(1.2, v * 0.1), yaw: this.yaw, pitch: 13, fov: 26 + (soft ? 0 : min(14, v * 1.6)), ease: 11, clear: s < 5 || s > k.len - 8 ? 2.6 : 6 };
  }
}

export class Flume extends Line {
  readonly id = 'flume'; exit: Spot2 = [-14.05, -2.4]; mid: V3 = [-14, 3, -15]; private yaw = 0; private wet = 0; private rip = 0; private wave: THREE.Mesh;
  constructor(g: Play, w: World) {
    super(g, w, track(FLUME)); const { k } = this; const n = k.spots.length; const end = k.spots.findIndex((q, i) => i > n * 0.4 && q.p[1] < 0.47); const dry = k.spots.slice(3, end - 2); const l = dry.filter((_, i) => i % 3 === 0);
    const box = (x: number, y: number, a: number, b: number): [number, number][] => [[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]]; const wood = '#d99a78';
    const parts: Part[] = []; for (let s = k.lift[0] + 2; s < k.drop + 9; s += 2.1) { const { p, u } = along(k, s); const y = p[1] - 0.3 * u[1]; if (y > 0.6) for (const x of [-0.55, 0.55]) parts.push({ s: 'cyl', d: [0.085, y, 0.07], p: [p[0] + (abs(p[2] + 23.5) < 0.8 ? 0 : x), 0, p[2] + (abs(p[2] + 23.5) < 0.8 ? x : 0)], c: '#b9825f', n: 5 }); }
    for (let i = 0; i < 5; i++) { const q = along(k, k.lift[1] + 1.2 + i * 1.75); const x: V3 = [q.u[1] * q.t[2] - q.u[2] * q.t[1], q.u[2] * q.t[0] - q.u[0] * q.t[2], q.u[0] * q.t[1] - q.u[1] * q.t[0]]; const e = (a: number, y: number): number[] => [0, 1, 2].map((j) => q.p[j]! + x[j]! * a + q.u[j]! * y); parts.push(T(0.05, [e(-0.72, 0.2), e(-0.72, 1.7), e(0, 2.25), e(0.72, 1.7), e(0.72, 0.2)], [HOT, GOLD, SKY, LIL, MINT][i]!, 4)); }
    parts.push(B(1.5, 0.3, 3.4, -17.95, 0.1, -9.6, wood), B(1.6, 0.06, 3.5, -17.95, 0.4, -9.6, CREAM)); join(g, [sweep(l, [[-0.57, 0.02], [0.57, 0.02]], false, '#7fdcf2'), sweep(l, box(0.62, 0.02, 0.06, 0.24), true, '#e8b08c'), sweep(l, box(-0.62, 0.02, 0.06, 0.24), true, '#e8b08c'), sweep(l, box(0, -0.2, 0.6, 0.05), true, wood), ...shapes(parts)]);
    const pool = g.add(new THREE.Mesh(paint(new THREE.PlaneGeometry(6.6, 7.6).rotateX(-PI / 2), '#7fdcf2'), toyWater)); pool.position.set(-14.05, 0.3, -9.7);
    g.make(Array.from({ length: 26 }, (_, i): Part => { const q = along(k, k.lift[0] + 1 + i * 0.95); return bulb(q.p[0] + (i % 2 ? 0.68 : -0.68) * abs(q.t[2]) + (q.p[2] < -23.3 ? 0.3 : 0), q.p[1] + 0.36, q.p[2], i % 2 ? '#ffe2a0' : '#bdeeff', 0.07); }));
    this.wave = g.make([S(0.7, 0.34, 0.16, 0, -0.1, 0.1, '#ffffff', 10), S(0.5, 0.46, 0.2, 0.75, -0.12, -0.2, '#e6fbff', 9, { mir: 'x' }), S(0.4, 0.6, 0.2, 1.15, -0.12, -0.7, '#cdf3ff', 9, { mir: 'x' })]) as unknown as THREE.Mesh; this.wave.visible = false;
    const log = '#c98a5e'; const boat: Part[] = [L([[0.001, -0.16], [0.3, -0.14], [0.5, -0.02], [0.56, 0.16], [0.6, 0.42], [0.52, 0.44], [0.46, 0.14], [0.001, 0.1]], log, 12, { sc: [1, 1, 1.95] }), O(0.56, 0.05, 0, 0.44, 0, '#e8b07e', 12, { e: [90, 0, 0], sc: [1, 1.95, 1] }), B(0.8, 0.26, 0.34, 0, 0.1, 0.1, '#e8b07e'), B(0.5, 0.26, 0.22, 0, 0.1, -0.66, '#e8b07e'), S(0.24, 0.24, 0.12, 0, 0.12, 1.1, '#f6d2a6', 7), O(0.13, 0.02, 0, 0.36, 1.21, log, 8), F('leaf', 0.16, 0.26, 0.03, 0.12, 0.62, 1.02, '#8fdc8a', 3, { e: [0, 0, -30] }), T(0.028, [[-0.46, 0.5, 0.52], [-0.4, 0.62, 0.44], [0.4, 0.62, 0.44], [0.46, 0.5, 0.52]], GOLD, 3)];
    this.gap = 11.5; this.cars = [0, 1, 2].map(() => holder(g)); this.pieces = [[many(g, boat, 3, this.mid, 12), [0, 1, 2]]]; this.seats = this.cars.flatMap((on): Seat[] => [0.12, -0.7].map((z) => ({ on, p: [0, 0.38, z], ry: 0, who: null }))); this.crowd = new Crowd(g, this.seats, this.mid, 12, 2); this.place();
  }
  protected clack(): void { tone(300, 220, 0.06, 0.045, 'triangle'); }
  begin(): void { super.begin(); this.yaw = 46; this.wet = 0; }
  step(dt: number, t = 0): void { super.step(dt); if (!this.on) this.cars.forEach((_, i) => this.felt(this.run.s - i * this.gap - this.run.v * dt, this.run.s - i * this.gap)); if (this.rip > 0) { this.rip -= dt; const k = 1 - this.rip / 0.9; this.wave.visible = this.rip > 0; this.wave.scale.set(0.8 + k * 0.9, max(0.05, sin(min(1, k * 1.15) * PI) * 1.5), 0.8 + k); } if (this.on && this.wet > 0 && (this.wet -= dt) < 0) this.both('sit'); void t; }
  /** The bottom of the hill: a wall of water, and everybody laughs. */
  protected felt(a: number, b: number): void {
    const s = this.k.drop + 5.2; const L = this.k.len; const x = ((b % L) + L) % L; if (!(x > s && x - (b - a) <= s)) return; const q = along(this.k, x); this.rip = 0.9; this.wave.position.set(q.p[0], 0.42, q.p[2] + 0.9); if (this.on || abs(this.w.me.x - q.p[0]) < 9) { sfx.splash(); }
    for (const e of [-1, 1]) this.g.fx.burst([q.p[0] + e * 0.7, 0.5, q.p[2] + 0.5], { n: this.on ? 46 : 20, up: 5.2, out: 1.7, cols: ['#ffffff', '#e2fbff', '#a8ecff'], size: 0.15, secs: 1.3, fall: 7 }); if (this.on) { this.wet = 2.6; this.both('laugh'); sfx.giggle(); this.say(['fp-splash', 'heart']); }
  }
  private splash(): void { const q = along(this.k, this.run.s); const e = this.t % 2 < 1 ? -1 : 1; sfx.splash(); this.g.fx.burst([q.p[0] + e * 0.6, q.p[1] + 0.35, q.p[2]], { n: 16, up: 2.4, out: 0.8, cols: ['#ffffff', '#bff2ff'], size: 0.09, secs: 0.8 }); this.wet = 1.4; this.me.doll.pose = 'wave'; if (this.pal) this.pal.doll.pose = 'laugh'; }
  knobs(): Knob[] { return [{ pic: 'fp-splash', label: 'Splash', big: true, tap: () => this.splash() }, { pic: 'fp-hands', label: 'Hands up', hold: (on) => this.hands(on) }]; }
  protected face(): View { const q = along(this.k, this.run.s); return { at: [q.p[0], q.p[1] + 0.95, q.p[2]], tall: 2.7, yaw: 14, pitch: 4, clear: 1.7 }; }
  view(dt: number, tall: boolean): View {
    const { k } = this; const { s } = this.run; const q = along(k, s); const at: V3 = [q.p[0], q.p[1] + 0.8, q.p[2]]; const down = s > k.lift[1] + 3.5 && s < k.drop + 9; const goal = down ? 14 : s < k.lift[0] ? 46 : s < k.lift[1] ? 38 : 8; this.yaw += (goal - this.yaw) * min(1, dt * 1.4);
    if (calm()) return { at: [at[0], at[1] * 0.8 + 0.8, at[2]], tall: tall ? 6.4 : 5, wide: 3.6, yaw: 16, pitch: 10, ease: 3, clear: 5 };
    return down ? { at: [q.p[0] - 0.2, q.p[1] * 0.75 + 1.1, q.p[2]], tall: tall ? 6.2 : 4.9, wide: 3.6, yaw: this.yaw, pitch: 5, ease: 6, clear: 9 } : { at, tall: tall ? 3.9 : 3.2, yaw: this.yaw, pitch: s < k.lift[1] && s > 3 ? 10 : 15, ease: 6, clear: 3.6 };
  }
}
