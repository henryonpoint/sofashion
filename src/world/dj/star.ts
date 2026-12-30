import type { Frame } from '../../view/poses';
import type { Pulse } from '../../game/club';
import { calm } from '../../view/calm';

/** What she does behind the desk. Everything follows the beat, and one thing flows into the next. */
export type Act = 'mix' | 'ear' | 'point' | 'up' | 'jump' | 'bow' | 'wave' | 'clap' | 'lift' | 'rest';
type Hand = { h: number[]; e: number[]; f: number[]; n: number[] };
const { sin, cos, max, min, PI } = Math;
const lerp = (a: number[], b: number[], k: number): void => { for (let i = 0; i < b.length; i++) a[i] = a[i] === undefined ? b[i]! : a[i]! + (b[i]! - a[i]!) * k; };
/** The hands of a DJ: one body, many moods. Sides are [her left, her right]; x points outwards on both. */
export class Star {
  act: Act = 'mix'; private left = 0; /** Which hand is on a turning record, and how far it has turned. */ scratch: 0 | 1 | null = null; turn = 0; /** The slider, -1 to 1, and whether she is moving it. */ fader = 0; private busy = 0; private last = 0; private t = 0; private arms: [Hand, Hand] = [{ h: [], e: [], f: [], n: [] }, { h: [], e: [], f: [], n: [] }]; private body = { hip: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], air: 0 }; private pulse: Pulse = { beat: 0, bar: 0, energy: 0.5, build: 0, cols: ['', '', ''] }; /** A guest dances the same, a little differently. */ constructor(private own = 0) {}
  do(a: Act, secs = 2): void { this.act = a; this.left = secs; }
  /** A short touch of the desk: pads and slider. */
  tap(): void { this.busy = 0.35; }
  step(dt: number, q: Pulse, fader: number): void { this.t += dt; this.pulse = q; if (Math.abs(fader - this.fader) > 0.004) this.busy = 0.4; this.fader = fader; this.busy = max(0, this.busy - dt); if (this.left > 0 && (this.left -= dt) <= 0) this.act = 'mix'; this.dt = dt;
    // Left alone she finds something nice to do by herself every other bar.
    if (this.act === 'mix' && this.scratch === null && q.bar !== this.last) { this.last = q.bar; if (q.bar % 4 === 1 + this.own) this.do('ear', 3.4); else if (q.bar % 8 === 6) this.do(q.energy > 0.7 ? 'up' : 'point', 1.9); } }
  private dt = 0.016;
  tune = (f: Frame): void => {
    const slow = calm() ? 0.3 : 1; const { beat, energy, build } = this.pulse; const b = beat * PI * 2; const down = (0.5 + 0.5 * cos(b)) * (0.65 + 0.35 * cos(beat * PI)); /* every second beat is the strong one: big heads never bob faster than once a second */ const half = sin(beat * PI + this.own); const amp = (0.55 + 0.45 * energy) * slow; const a = this.act; const crouch = build * build * (a === 'bow' ? 0 : 1); const hop = a === 'jump' && slow === 1 ? (beat % 2 < 1 ? 1 : 0.2) * max(0, sin((beat % 1) * PI)) : 0;
    const B = { hip: [half * 0.034 * amp, -0.012 - down * 0.030 * amp - crouch * 0.13, 0], spine: [0.10 + crouch * 0.16, -half * 0.05 * amp, -half * 0.06 * amp], chest: [0.05, -half * 0.06 * amp, 0], head: [0.03 + down * 0.17 * amp, half * 0.05, half * 0.05], air: hop * 0.13 };
    const on = (s: 0 | 1): Hand => { const spin = this.scratch === s ? sin(this.turn * PI * 2) : 0; return { h: [0.36 + spin * 0.03, 0.815, 0.40 + (this.scratch === s ? cos(this.turn * PI * 2) * 0.045 : 0)], e: [1, 0.15, -0.6], f: [0.25, -0.25, 1], n: [0, -1, -0.15] }; };
    const want: [Hand, Hand] = [on(0), on(1)]; const main = 1; if (this.busy > 0) { const side = this.scratch === 1 ? 0 : 1; want[side] = { h: [0.05 + (side ? 1 : -1) * this.fader * 0.05, 0.80, 0.42], e: [1, 0, -0.5], f: [-0.3, -0.35, 1], n: [0, -1, -0.1] }; }
    const ear: Hand = { h: [0.236, 1.235, 0.035], e: [1, -0.7, -0.15], f: [-0.25, 1, -0.05], n: [-1, -0.1, 0] };
    if (a === 'ear') { want[main] = ear; B.head = [0.10 + down * 0.14 * amp, -0.14, 0.17]; } if (a === 'lift') { want[0] = { ...ear, h: [0.27, 1.30, 0.06] }; want[1] = { ...ear, h: [0.27, 1.30, 0.06] }; B.head = [-0.04, sin(this.t * 1.4) * 0.32, 0.05]; }
    if (a === 'point') { want[main] = { h: [0.19 + half * 0.05, 1.12 + 0.05 * down, 0.36], e: [0.8, -0.8, 0], f: [0.05, 0.35, 1], n: [-0.4, -1, 0.3] }; B.spine[0] = 0.02; B.head[1] = -0.12; }
    if (a === 'up' || a === 'jump') { const w = sin(beat * PI) * 0.05; for (const i of [0, 1] as const) want[i] = { h: [0.27 + (i ? -w : w), 1.29 - 0.05 * down, 0.06], e: [1, -0.5, 0], f: [0.15, 1, 0.05], n: [-0.1, 0, 1] }; B.spine[0] = -0.03; B.head[0] = -0.10 + down * 0.08; }
    if (a === 'wave') { const w = sin(this.t * 7) * 0.10 * slow; want[main] = { h: [0.31 + w, 1.27, 0.08], e: [1, -0.5, 0], f: [w * 2, 1, 0.1], n: [0, 0, 1] }; }
    if (a === 'clap') { const c = 0.5 - 0.5 * cos(b); for (const i of [0, 1] as const) want[i] = { h: [0.045 + 0.13 * c, 1.10, 0.27], e: [1, -0.7, 0], f: [-0.1, 1, 0.3], n: [-1, 0, 0] }; }
    if (a === 'rest') for (const i of [0, 1] as const) want[i] = { h: [0.215, 0.60, 0.05], e: [0.5, 0, -1], f: [0, -1, 0.15], n: [-1, 0, 0.1] };
    if (a === 'bow') { B.hip = [0, -0.01, -0.07]; B.spine = [0.62, 0, 0]; B.chest = [0.28, 0, 0]; B.head = [0.22, 0, 0]; want[1] = { h: [0.02, 0.80, 0.17], e: [1, -0.3, 0.2], f: [-1, 0.1, 0.2], n: [0, 0, -1] }; want[0] = { h: [0.38, 0.74, -0.10], e: [0.3, -0.2, -1], f: [0.8, -0.5, -0.4], n: [0, 0.2, 1] }; }
    // Fast hands at the desk, a softer body.
    const quick = 1 - Math.exp(-this.dt * (this.scratch !== null || this.busy > 0 ? 20 : 9)); const soft = 1 - Math.exp(-this.dt * 13); for (const i of [0, 1] as const) for (const k of ['h', 'e', 'f', 'n'] as const) { lerp(this.arms[i][k], want[i][k], quick); f.arm[i][k] = [...this.arms[i][k]]; } const S = this.body; for (const k of ['hip', 'spine', 'chest', 'head'] as const) lerp(S[k], B[k], soft); S.air += (B.air - S.air) * min(1, soft * 2.4);
    f.hip = [S.hip[0]!, S.hip[1]! + S.air, S.hip[2]!]; f.lift = S.air; f.r.spine = [...S.spine]; f.r.chest = [...S.chest]; f.r.head = [...S.head]; f.leg.forEach((l, i) => { const st = max(0, i ? half : -half) * 0.022 * amp * (S.air > 0.01 ? 0 : 1); l.p = [0.045, st + S.air * 0.9, 0.01]; l.r = [S.air * 3 + st * 6, 0.12]; l.k = [0.3, 0, 1]; }); f.arm.forEach((q) => { q.lift = q.h[1]! > 1.1 ? 0.05 : 0; });
  };
}
