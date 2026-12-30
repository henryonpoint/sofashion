import type { Look } from '../../game/look';
import { calm } from '../../view/calm';
import type { Frame } from '../../view/poses';
import type { Person } from '../person';

const { sin, cos, max, PI } = Math;
export const GRAN: Partial<Look> = { skin: 3, hair: 3, tex: 1, fringe: 0, hairCol: 21, eyeCol: 4, eye: 4, mouth: 1, shape: 2, brow: 2, blush: 1, lipCol: 3 };
/** The best dancer of the whole club is somebody's grandmother. Six moves, all on the beat. */
export class Granny {
  private move = 0; private t = 0; private left = 0; private arms = [[0.2, 0.6, 0.05], [0.2, 0.6, 0.05]]; private low = 0; private n = 0; private beat = 0; private dt = 0.016;
  next(k = 1 + (this.n++ % 6)): void { this.move = k; this.left = k === 6 ? 2 : 3.9; this.t = 0; }
  step(dt: number, q: Person, beat: number): void { this.t += dt; if (this.left > 0 && (this.left -= dt) <= 0) this.move = 0; const slow = calm(); this.beat = beat; this.dt = dt; q.ry = this.move === 6 && !slow ? this.t * 6.3 : 0.5 + sin(beat * PI / 8) * (slow ? 0.2 : 0.7); }
  tune = (f: Frame): void => {
    const b = this.beat * PI; const s = sin(b); const down = 0.5 + 0.5 * cos(b * 2); const k = calm() ? 0.3 : 1; const m = this.move; let low = 0.02 + 0.045 * down; let h: number[][]; let hip = s * 0.06; let twist = 0; let lean = 0;
    if (m === 1) { const u = s > 0 ? 0 : 1; h = [0, 1].map((i) => (i === u ? [0.32, 1.28, 0.1] : [0.17, 0.66, 0.16])); twist = s * 0.35; } // a finger to the ceiling, and the other one
    else if (m === 2) { h = [0, 1].map((i) => { const a = b * 2 + i * PI; return [0.1 + 0.03 * cos(a), 0.9 + 0.1 * sin(a), 0.27]; }); low = 0.06 + 0.1 * (0.5 + 0.5 * sin(b / 2)); } // rolling hands, down and up again
    else if (m === 3) { const q = Math.round(s); h = [0, 1].map((i) => ((i ? -q : q) > 0 ? [0.3, 1.12, 0.1] : [0.3, 0.72, 0.1])); hip = 0; twist = q * 0.3; } // the robot
    else if (m === 4) { h = [0, 1].map((i) => [0.2 + (i ? -0.1 : 0.1) * s, 0.7, s > 0 ? 0.12 : -0.1]); hip = -s * 0.1; } // arms one way, hips the other
    else if (m === 5) { h = [[0.34, 0.98, 0.2], [0.05, 0.74 + 0.05 * sin(b * 4), 0.24]]; lean = -0.16 + 0.1 * down; low = 0.07; } // a guitar that is not there
    else if (m === 6) { h = [[0.36, 1.02, 0.02], [0.36, 1.02, 0.02]]; low = 0.02; hip = 0; } // round and round
    else h = [0, 1].map((i) => [0.21, 0.8 + 0.07 * (i ? s : -s), 0.18]);
    const q = 1 - Math.exp(-this.dt * 14); this.low += (low * k - this.low) * q; h.forEach((w, i) => w.forEach((v, j) => { this.arms[i]![j]! += (v - this.arms[i]![j]!) * q; }));
    f.hip = [hip * k, -this.low, 0]; f.r.hips = [0, twist * 0.4 * k, hip * 1.4 * k]; f.r.spine = [0.05 + lean, twist * 0.4 * k, -hip * k]; f.r.chest = [0, twist * 0.4 * k, 0]; f.r.head = [0.1 * down * k, -twist * 0.3, hip];
    f.leg.forEach((l, i) => { const up = max(0, i ? s : -s) * k; l.p = [0.07, up * 0.05, 0.01]; l.k = [0.5, 0, 1]; l.r = [up * 0.4, 0.25]; });
    f.arm.forEach((a, i) => { a.h = [...this.arms[i]!]; const up = a.h[1]! > 0.95; a.e = [1, up ? -0.5 : -0.3, up ? 0 : -0.5]; a.f = up ? [0.1, 1, 0.1] : [-0.2, 0.1, 1]; a.n = up ? [-0.2, 0, 1] : [-0.8, -0.4, 0]; a.lift = up ? 0.05 : 0; });
  };
}
