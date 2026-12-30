import * as THREE from 'three';
import type { Part, Vec3 } from '../../game/types';
import type { Play } from '../play';
import { B, D, many, S, T } from '../rides/kit';

/** Where the seats are; the same numbers are in tools/field.py. */
export const SEATS = { x: 1, z: -9.1, y: 0.53, up: 0.42, back: 0.75, rows: 5, cols: 18, w: 15 };
/** The seats kept free for her and her friends, in the first row. */
export const HERS: Vec3[] = [[1.0, SEATS.y, SEATS.z + 0.02], [0.2, SEATS.y, SEATS.z + 0.02], [1.8, SEATS.y, SEATS.z + 0.02]];
const BERRY = '#8e2f4f'; const CREAM = '#f7ecd8'; const GOLD = '#e8b04a'; const SEA = '#2f8f8a'; const SEA2 = '#7fd6c2';
interface Kind { hair: string; skin: string; top: string; two: string; long: boolean }
const HOME: Kind[] = [{ hair: '#6b4632', skin: '#f6c9a8', top: BERRY, two: CREAM, long: true }, { hair: '#2f2433', skin: '#8d5a3c', top: CREAM, two: BERRY, long: false }, { hair: '#e0a95c', skin: '#f3c4a4', top: GOLD, two: BERRY, long: true }];
const AWAY: Kind[] = [{ hair: '#3a2a3a', skin: '#c98a62', top: SEA, two: '#ffffff', long: true }, { hair: '#a8553a', skin: '#f6c9a8', top: SEA2, two: SEA, long: false }];
/** Somebody simple in the stands: a jumper with a stripe, no arms (those are moved apart). */
const body = (k: Kind): Part[] => [{ s: 'cyl', d: [0.13, 0.4, 0.105], p: [0, 0, 0], c: k.top, n: 6 }, { s: 'cyl', d: [0.129, 0.07, 0.124], p: [0, 0.17, 0], c: k.two, n: 6 }, S(0.235, 0.235, 0.225, 0, 0.4, 0.01, k.skin, 7), D(0.262, 0.262, 0.255, 0, 0.645, -0.012, k.hair, 7, { d: [0.262, 0.262, 0.255, 104], e: [-16, 0, 0] }), ...(k.long ? [S(0.21, 0.27, 0.12, 0, 0.27, -0.15, k.hair, 5)] : []), B(0.1, 0.1, 0.3, 0.075, -0.03, 0.14, '#5a6fae', { mir: 'x', r: 0 }), B(0.08, 0.24, 0.08, 0.075, -0.25, 0.26, '#5a6fae', { mir: 'x', r: 0 }), S(0.024, 0.032, 0.012, 0.085, 0.59, 0.219, '#3b2350', 4, { mir: 'x' }), T(0.01, [[-0.045, 0.535, 0.228], [0, 0.515, 0.234], [0.045, 0.535, 0.228]], '#a8425c', 2)];
/** Both arms up; the origin is between the shoulders. */
const arms = (c: string, skin: string): Part[] => [T(0.036, [[0.12, 0, 0], [0.24, 0.12, 0.02], [0.27, 0.28, 0.03]], c, 1, { mir: 'x', n: 5 }), S(0.05, 0.055, 0.045, 0.27, 0.27, 0.03, skin, 5, { mir: 'x' })];
const paw = (c: string): Part[] => [...arms(c, '#f0c3a0'), B(0.16, 0.2, 0.06, 0.28, 0.27, 0.03, c, { r: 0.03 }), B(0.05, 0.17, 0.055, 0.25, 0.43, 0.03, c, { r: 0.02 }), S(0.035, 0.035, 0.01, 0.28, 0.33, 0.062, GOLD, 6)];

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1);
interface Fan { x: number; y: number; z: number; kind: number; n: number; arm: number; a: number; ph: number; up: number; away: boolean; own: number }
/** The full bleachers. Everybody bobs a little; they cheer when something happens and pass a wave along. */
export class Fans {
  private l: Fan[] = []; private bodies: ReturnType<typeof many>[]; private arms: ReturnType<typeof many>[]; private home = 0; private away = 0; private front = -99; private t = 0; /** How many times the wave has gone round. */ waves = 0;
  constructor(g: Play, rnd: () => number = Math.random) {
    const kinds = [...HOME, ...AWAY]; const n = kinds.map(() => 0); const m = [0, 0, 0, 0]; const { cols, rows, w } = SEATS;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const x = SEATS.x - w / 2 + (i + 0.5 + (r % 2 ? 0.22 : -0.22)) * w / cols; if (r === 0 && Math.abs(x - 1) < 1.5) continue; if (rnd() < 0.05) continue; const away = x > 4.4 + (r % 2) * 0.3; const kind = away ? 3 + Math.floor(rnd() * 2) : Math.floor(rnd() * 3); const arm = (away ? 1 : 0) + (rnd() < 0.24 ? 2 : 0);
      this.l.push({ x, y: SEATS.y + r * SEATS.up, z: SEATS.z - r * SEATS.back, kind, n: n[kind]!++, arm, a: m[arm]!++, ph: rnd() * 6.28, up: 0, away, own: rnd() * 9 });
    }
    const mid: Vec3 = [SEATS.x, 2, SEATS.z - 1.5]; this.bodies = kinds.map((k, i) => many(g, body(k), Math.max(1, n[i]!), mid, 9)); this.arms = [arms(BERRY, '#f0c3a0'), arms(SEA, '#d9a07c'), paw(BERRY), paw(SEA)].map((p, i) => many(g, p, Math.max(1, m[i]!), mid, 9)); g.p.each((dt) => this.step(dt));
  }
  /** They jump up and clap: both sides, or only one of them. */
  cheer(secs = 2.4, who: 'all' | 'home' | 'away' = 'all'): void { if (who !== 'away') this.home = Math.max(this.home, secs); if (who !== 'home') this.away = Math.max(this.away, secs); }
  /** Starts at the left end and runs to the other. */
  wave(): void { if (this.front > SEATS.x + 9) this.front = SEATS.x - 9; else if (this.front < -90) this.front = SEATS.x - 9; }
  /** Where the wave is now, or null. */
  get at(): number | null { return this.front > -90 && this.front < SEATS.x + 9 ? this.front : null; }
  private step(dt: number): void {
    this.t += dt; const { t } = this; this.home -= dt; this.away -= dt; if (this.at !== null) { this.front += dt * 5.2; if (this.front >= SEATS.x + 9) { this.waves++; this.front = -99; } }
    for (const f of this.l) {
      const loud = Math.min(1, Math.max(0, f.away ? this.away : this.home) * 1.6); const w = Math.max(0, 1 - Math.abs(f.x - this.front) / 1.5); f.own -= dt; if (f.own < -1.4) f.own = 4 + (f.ph * 97 % 9); const alone = f.own < 0 ? 0.9 : 0; const want = Math.max(loud, w * 1.1, alone); f.up += (want - f.up) * Math.min(1, dt * 9);
      const hop = Math.abs(Math.sin(t * 6.5 + f.ph)) * 0.09 * loud + w * w * 0.3 + Math.sin(t * 2.1 + f.ph) * 0.012; const lean = Math.sin(t * 1.3 + f.ph) * 0.05 + Math.sin(t * 6.5 + f.ph) * 0.07 * loud; Q.setFromEuler(E.set(0, Math.sin(f.ph) * 0.2, lean)); M.compose(V.set(f.x, f.y + hop, f.z), Q, ONE); this.bodies[f.kind]!.set(f.n, M);
      const a = (1 - Math.min(1, f.up)) * 2.25 + Math.sin(t * 9 + f.ph) * 0.12 * f.up; Q.setFromEuler(E.set(a, Math.sin(f.ph) * 0.2, lean)); M.compose(V.set(f.x - Math.sin(lean) * 0.33, f.y + hop + 0.33, f.z + 0.02), Q, ONE); this.arms[f.arm]!.set(f.a, M);
    }
    for (const q of [...this.bodies, ...this.arms]) q.done();
  }
}
