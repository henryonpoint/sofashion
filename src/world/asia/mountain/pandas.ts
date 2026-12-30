import * as THREE from 'three';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Play } from '../../play';
import { B, C, many, S, T } from '../../rides/kit';
import { dell, type P3 } from './land';

/** The pandas of the valley: three grown ones and a baby. They sit, chew, stroll, roll down the slope; the baby takes the slide. All of them together are a handful of shapes drawn many times. */
const W = '#fffdf8'; const K = '#3a3346'; const D = Math.PI / 180;
const BODY: Part[] = [S(0.4, 0.43, 0.36, 0, 0, 0, W, 14), S(0.405, 0.17, 0.355, 0, 0.45, 0.005, K, 14), S(0.1, 0.09, 0.08, 0, 0.12, -0.36, W, 7)];
const HEAD: Part[] = [S(0.33, 0.285, 0.29, 0, -0.06, 0, W, 14), S(0.145, 0.13, 0.13, 0.2, 0, 0.1, W, 9, { mir: 'x' }), S(0.115, 0.115, 0.07, 0.235, 0.37, -0.03, K, 10, { mir: 'x' }), S(0.076, 0.1, 0.035, 0.13, 0.15, 0.245, '#463e54', 8, { e: [0, 22, -20], mir: 'x' }), S(0.036, 0.04, 0.02, 0.118, 0.212, 0.272, '#17111f', 6, { mir: 'x' }), S(0.012, 0.013, 0.008, 0.108, 0.262, 0.288, '#ffffff', 4, { mir: 'x' }), S(0.15, 0.1, 0.1, 0, 0.05, 0.22, '#ffffff', 9), S(0.044, 0.03, 0.03, 0, 0.155, 0.302, K, 8), T(0.0075, [[-0.052, 0.122, 0.306], [-0.028, 0.104, 0.312], [0, 0.098, 0.31], [0.028, 0.104, 0.312], [0.052, 0.122, 0.306]], '#5a4a5e', 1), S(0.05, 0.032, 0.02, 0.235, 0.085, 0.208, '#ffc4cf', 6, { mir: 'x' })];
const ARM: Part[] = [S(0.115, 0.23, 0.12, 0, -0.4, 0, K, 9), S(0.105, 0.09, 0.115, 0, -0.45, 0.02, K, 8)];
const LEG: Part[] = [S(0.135, 0.2, 0.14, 0, -0.33, 0, K, 9), S(0.125, 0.07, 0.15, 0, -0.38, 0.03, K, 9), S(0.075, 0.022, 0.085, 0, -0.395, 0.035, '#8d7f96', 8)];
const STICK: Part[] = [C(0.026, 0.62, 0, -0.3, 0, '#8fc25a', 7), C(0.032, 0.02, 0, -0.1, 0, '#d9eaa0', 7), C(0.032, 0.02, 0, 0.12, 0, '#d9eaa0', 7), B(0.05, 0.012, 0.24, 0.05, 0.27, 0.08, '#4f9f56', { e: [-20, 30, 0] }), B(0.05, 0.012, 0.24, -0.05, 0.3, 0.05, '#6cb860', { e: [-30, -50, 0] }), B(0.05, 0.012, 0.2, 0, 0.32, -0.05, '#4f9f56', { e: [30, 10, 0] })];
const BOTTLE: Part[] = [C(0.06, 0.17, 0, -0.08, 0, '#ffffff', 10), C(0.062, 0.03, 0, 0.09, 0, '#ff8fb0', 10), S(0.028, 0.035, 0.028, 0, 0.11, 0, '#f3b27a', 7)];
const SHADE: Part[] = [S(0.5, 0.012, 0.42, 0, 0, 0, '#7ab868', 14)];
type Mood = 'sit' | 'eat' | 'walk' | 'roll' | 'hop' | 'slide' | 'back';
export interface Panda { x: number; z: number; y: number; ry: number; k: number; mood: Mood; t: number; to: [number, number] | null; from: P3; next: (() => void) | null; seed: number; food: 'stick' | 'bottle' | null; /** Tilted forward: 0 sitting, 1 on all fours. */ four: number; spin: number; wag: number }
const LOOK_OUT: P3 = [16.7, 2.03, -8.5]; const FOOT: P3 = [12.6, 0.42, -8.5];
const M = new THREE.Matrix4(); const N = new THREE.Matrix4(); const Q = new THREE.Matrix4(); const E = new THREE.Euler(); const OFF = new THREE.Matrix4().makeScale(0, 0, 0);
const put = (m: THREE.Matrix4, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): THREE.Matrix4 => m.multiply(N.makeRotationFromEuler(E.set(rx, ry, rz)).setPosition(x, y, z));
export class Pandas {
  readonly l: Panda[]; private body; private head; private arm; private leg; private stick; private bottle; private shade; private fly: { t: number; a: THREE.Vector3; q: Panda; food: 'stick' | 'bottle' }[] = []; private chew = 0; quiet = true;
  constructor(readonly g: Play) {
    const mid: P3 = [13.6, 1, -7]; const m = (p: Part[], n: number): ReturnType<typeof many> => many(g, p, n, mid, 12); this.body = m(BODY, 4); this.head = m(HEAD, 4); this.arm = m(ARM, 8); this.leg = m(LEG, 8); this.stick = m(STICK, 6); this.bottle = m(BOTTLE, 1); this.shade = m(SHADE, 4);
    const one = (x: number, z: number, ry: number, k: number, i: number): Panda => ({ x, z, y: dell(x, z), ry: ry * D, k, mood: 'sit', t: 4 + i * 3, to: null, from: [0, 0, 0], next: null, seed: i * 2.7, food: null, four: 0, spin: 0, wag: 0 }); this.l = [one(13.5, -6.2, 6, 1.2, 0), one(15.1, -7, -14, 1.28, 1), one(10.4, -7.2, 26, 1.16, 2), one(16.7, -8.5, -10, 0.66, 3)]; this.l[3]!.y = LOOK_OUT[1]; this.eat(this.l[1]!, 'stick', 26); this.eat(this.l[2]!, 'stick', 14);
  }
  get baby(): Panda { return this.l[3]!; }
  private eat(q: Panda, food: 'stick' | 'bottle', secs = 11): void { q.mood = 'eat'; q.food = food; q.t = secs; q.to = null; }
  walk(q: Panda, x: number, z: number, then?: () => void): void { q.mood = 'walk'; q.food = null; q.to = [x, z]; q.next = then ?? null; }
  private hop(q: Panda, to: P3, then: () => void): void { q.mood = 'hop'; q.t = 0; q.from = [q.x, q.y, q.z]; q.to = [to[0], to[2]]; q.wag = to[1]; q.next = then; }
  roll(q: Panda, dir: number): void { q.mood = 'roll'; q.t = 0; q.food = null; q.from = [q.x, q.y, q.z]; q.ry = dir * Math.PI / 2; q.to = [Math.max(8.8, Math.min(18.4, q.x + dir * 2.4)), Math.min(-5.6, q.z + 0.5)]; q.next = null; }
  /** One who has empty paws, or else the one who began first. */
  hungry(): Panda { const l = this.l.slice(0, 3).filter((q) => q.mood === 'sit' || q.mood === 'back'); return l[0] ?? [...this.l.slice(0, 3)].sort((a, b) => a.t - b.t)[0]!; }
  /** Bamboo or milk flies from her hand. */
  feed(from: THREE.Vector3, food: 'stick' | 'bottle'): Panda { const q = food === 'stick' ? this.hungry() : this.baby; if (!this.fly.some((f) => f.q === q)) this.fly.push({ t: 0, a: from, q, food }); return q; }
  tumble(): Panda | null { const l = this.l.slice(0, 3).filter((q) => q.mood !== 'roll' && q.mood !== 'walk'); const q = l[Math.floor(Math.random() * l.length)]; if (!q) return null; const right = q.x < 12 || (q.x < 15 && Math.random() < 0.5); this.roll(q, right ? 1 : -1); return q; }
  /** The baby climbs up, if it is not there yet, and slides down. */
  whee(): void { const q = this.baby; if (q.mood === 'walk' || q.mood === 'hop' || q.mood === 'slide' || q.mood === 'roll') return; const down = (): void => { q.mood = 'slide'; q.t = 0; q.ry = -90 * D; q.food = null; }; if (q.y > 1.6) down(); else this.up(q, down); }
  private up(q: Panda, then: () => void): void { this.walk(q, 18.7, -7.6, () => this.hop(q, LOOK_OUT, () => { q.mood = 'sit'; q.t = 9; q.ry = -10 * D; then(); })); }
  at(q: Panda, h = 1): THREE.Vector3 { return new THREE.Vector3(q.x, q.y + h * q.k, q.z); }
  /** The panda under a ray, if there is one. */
  hit(r: THREE.Ray): Panda | null { let best: Panda | null = null; let d = 0.62; for (const q of this.l) { const e = r.distanceToPoint(this.at(q, 0.55)) / q.k; if (e < d) { d = e; best = q; } } return best; }
  poke(q: Panda): void { q.wag = 1; if (q.mood === 'sit' || q.mood === 'eat') { if (q === this.baby) this.whee(); else if (Math.random() < 0.5) { q.mood = 'back'; q.t = 2.6; q.food = null; } else this.roll(q, q.x < 13 ? 1 : -1); } }
  step(dt: number, t: number): void {
    for (const f of [...this.fly]) { f.t += dt / 0.75; if (f.t >= 1) { this.fly.splice(this.fly.indexOf(f), 1); if (f.q.mood !== 'walk' && f.q.mood !== 'roll' && f.q.mood !== 'hop' && f.q.mood !== 'slide') { this.eat(f.q, f.food, 12); if (!this.quiet) { sfx.munch(); this.g.fx.burst(this.at(f.q, 1.2), { n: 8, up: 1.1, out: 0.6, cols: ['#ff8fb8', '#ffd0dd'], secs: 0.9 }); } } } }
    if (!this.quiet && (this.chew -= dt) < 0) { this.chew = 0.9 + Math.random(); if (this.l.some((q) => q.mood === 'eat')) sfx.munch(); }
    this.l.forEach((q, i) => {
      const small = i === 3; const T2 = t + q.seed; q.t -= q.mood === 'hop' || q.mood === 'roll' || q.mood === 'slide' ? 0 : dt; let pitch = 0; let lean = Math.sin(T2 * 0.9) * 0.05; let bob = 0; let arm: [number, number] = [-0.35, -0.35]; let leg: [number, number] = [-1.42, -1.42]; let nod = Math.sin(T2 * 0.7) * 0.1; let turn = Math.sin(T2 * 0.43) * 0.3; let four = 0; let tuck = 0;
      if (q.mood === 'sit') { if (q.t < 0) { q.t = 6 + Math.random() * 7; const r = Math.random(); if (small) { if (q.y < 1 && r < 0.6) this.up(q, () => {}); else if (q.y > 1.6 && r < 0.35) this.whee(); } else if (r < 0.34) this.walk(q, [13.2, 15.2, 10.6][i]! + (Math.random() - 0.5) * 1.4, -6.2 - Math.random() * 1.3, () => { q.mood = 'sit'; q.t = 7; q.ry = (Math.random() - 0.5) * 0.7; }); else if (r < 0.62) this.eat(q, 'stick', 15); else if (r < 0.74) this.roll(q, q.x < 12 ? 1 : -1); } }
      else if (q.mood === 'eat') { const c = Math.sin(T2 * 7) * 0.07; arm = [-2.05 + c, -1.9 + c]; nod = 0.12 + c * 0.6; turn *= 0.3; if (q.t < 0) { q.mood = 'sit'; q.t = 5; q.food = null; } }
      else if (q.mood === 'back') { pitch = -1.25; bob = -0.12; arm = [-1.2 + Math.sin(t * 6) * 0.35, -1.2 - Math.sin(t * 6) * 0.35]; leg = [-0.9 + Math.sin(t * 5) * 0.3, -0.9 - Math.sin(t * 5) * 0.3]; if (q.t < 0) { q.mood = 'sit'; q.t = 4; } }
      else if (q.mood === 'walk' && q.to) { four = 1; const [dx, dz] = [q.to[0] - q.x, q.to[1] - q.z]; const l = Math.hypot(dx, dz); const v = small ? 1.15 : 0.75; let e = Math.atan2(dx, dz) - q.ry; e = Math.atan2(Math.sin(e), Math.cos(e)); q.ry += e * Math.min(1, dt * 5); if (l < v * dt + 0.05) { const f = q.next; q.next = null; q.mood = 'sit'; q.t = 5; f?.(); } else { q.x += dx / l * v * dt; q.z += dz / l * v * dt; q.y += (dell(q.x, q.z) - q.y) * Math.min(1, dt * 8); } }
      else if (q.mood === 'roll' && q.to) { q.t += dt / 1.5; const k = Math.min(1, q.t); const s = k * k * (3 - 2 * k); q.x = q.from[0] + (q.to[0] - q.from[0]) * s; q.z = q.from[2] + (q.to[1] - q.from[2]) * s; q.y = dell(q.x, q.z); pitch = s * Math.PI * 2; tuck = Math.sin(k * Math.PI); bob = Math.sin(k * Math.PI * 2) ** 2 * 0.06; arm = [-1.5, -1.5]; leg = [-1.9, -1.9]; nod = 0.5 * tuck; turn = 0; if (q.t >= 1) { q.mood = 'back'; q.t = 1.8; q.ry = (Math.random() - 0.5) * 0.6; if (!this.quiet) sfx.giggle(); } }
      else if (q.mood === 'hop' && q.to) { q.t += dt / 0.9; const k = Math.min(1, q.t); q.x = q.from[0] + (q.to[0] - q.from[0]) * k; q.z = q.from[2] + (q.to[1] - q.from[2]) * k; q.y = q.from[1] + (q.wag - q.from[1]) * k + Math.sin(k * Math.PI) * 0.75; arm = [-2.4, -2.4]; leg = [-0.6, -0.6]; if (k >= 1) { q.wag = 0; const f = q.next; q.next = null; f?.(); } }
      else if (q.mood === 'slide') { q.t += dt / 1.35; const k = Math.min(1, q.t); const top = 15.45; if (k < 0.25) q.x = 16.7 + (top - 16.7) * k * 4; else { const s = ((k - 0.25) / 0.75) ** 1.5; q.x = top + (FOOT[0] - top) * s; q.y = 1.98 + (FOOT[1] - 1.98) * s; } arm = [-2.7, -2.7]; nod = -0.2; turn = 0; if (k >= 1) { q.y = dell(q.x, q.z); this.roll(q, -1); q.to = [11.1, -7.4]; if (!this.quiet) sfx.giggle(); } }
      if (q.wag > 0 && q.mood !== 'hop') { q.wag = Math.max(0, q.wag - dt); lean += Math.sin(q.wag * 16) * 0.12 * q.wag; }
      q.four += (four - q.four) * Math.min(1, dt * 5); const f = q.four; const P = pitch + f * 1.35; const w = Math.sin(t * 7 + i) * 0.45 * f; const mix = (a: number, b: number): number => a * (1 - f) + b * f; const c = 0.42; const z = mix(1, 1);
      M.makeRotationY(q.ry).scale(V.setScalar(q.k)).setPosition(q.x, q.y + (c + bob + f * 0.09 + (f > 0.5 ? Math.abs(Math.sin(t * 7 + i)) * 0.02 : 0)) * q.k, q.z); put(M, 0, 0, 0, P, 0, lean + f * Math.sin(t * 7 + i) * 0.05); const at = (x: number, y: number, dz: number, rx: number, ry = 0, rz = 0): THREE.Matrix4 => put(Q.copy(M), x, (y - c) * z, dz, rx, ry, rz);
      this.body.set(i, at(0, 0, 0, 0)); this.head.set(i, at(0, 0.74 + f * 0.04, 0.09 + f * 0.05, nod - f * 1.25 + tuck * 0.4, turn, Math.sin(T2 * 0.6) * 0.09)); for (const s of [0, 1] as const) { const e = s ? -1 : 1; this.arm.set(i * 2 + s, at(e * 0.31, 0.6, 0.1, mix(arm[s], -1.35 + e * w), 0, e * mix(q.mood === 'eat' ? -0.42 : 0.28, 0.05))); this.leg.set(i * 2 + s, at(e * 0.22, 0.18, 0.08, mix(leg[s], -1.35 - e * w), mix(e * 0.3, 0), 0)); }
      const low = small && q.mood !== 'walk' && q.mood !== 'roll' && q.z < -8.2 && q.x > 13.4 ? q.y - 0.02 : dell(q.x, q.z); this.shade.set(i, Q.makeScale(q.k, 1, q.k * (1 + f * 0.3)).setPosition(q.x, low + 0.012, q.z + 0.04)); this.stick.set(i, q.mood === 'eat' && q.food === 'stick' ? at(0.02, 0.76, 0.52, 0.2 + Math.sin(T2 * 7) * 0.05, 0, -1.05) : OFF); if (small) this.bottle.set(0, q.mood === 'eat' && q.food === 'bottle' ? at(0, 0.82, 0.55, -1.9, 0, 0) : OFF);
    });
    for (let i = 0; i < 2; i++) { const f = this.fly.filter((q) => q.food === 'stick')[i]; this.stick.set(4 + i, f ? this.arc(f) : OFF); } const b = this.fly.find((q) => q.food === 'bottle'); if (b) this.bottle.set(0, this.arc(b)); for (const o of [this.body, this.head, this.arm, this.leg, this.stick, this.bottle, this.shade]) o.done();
  }
  private arc(f: { t: number; a: THREE.Vector3; q: Panda }): THREE.Matrix4 { const b = this.at(f.q, 0.8); V.lerpVectors(f.a, b, f.t); V.y += Math.sin(f.t * Math.PI) * 0.9; return Q.makeRotationZ(f.t * 7).setPosition(V); }
}
const V = new THREE.Vector3();
