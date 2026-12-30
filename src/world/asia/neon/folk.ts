import * as THREE from 'three';
import type { Season, Spot2 } from '../../../game/types';
import { toyFolk, world as light } from '../../../view/material';
import { Shadows } from '../../../view/shadows';
import { mold, type Mold } from '../../drive/mesh';
import type { Play } from '../../play';

/** Everybody who crosses when the light turns: small, light and many, each shape in one draw, everybody with colors of their own. The shader makes them walk. */
const W = '#ffffff'; type Kind = 'skirt' | 'wide' | 'him' | 'coat' | 'old' | 'pony' | 'tall';
/** Things in somebody's own color: carried, worn on the head or held up. */ type Thing = 'tote' | 'pack' | 'hat' | 'shade';
/** Which color a part takes (1 top, 2 skin, 3 hair, 4 legs, 0 its own) and how it moves (10/20 legs, 30/40 arms). */
const part = (m: Mold, code: number, f: () => void): void => { const a = m.count; f(); for (let i = a; i < m.count; i++) m.c[i * 4 + 3] = code; };
const body = (k: Kind): Mold => mold((m) => {
  m.fade = 0; const tall = k === 'tall'; const him = k === 'him' || tall; const skirt = k === 'skirt'; const coat = k === 'coat' || tall;
  for (const s of [1, -1]) {
    const L = s > 0 ? 10 : 20; const A = s > 0 ? 30 : 40; part(m, L + (skirt ? 2 : 4), () => m.cyl(skirt ? 0.052 : k === 'wide' || k === 'pony' ? 0.105 : 0.075, 0.078, 0.66, s * 0.085, 0.07, 0, W, 6, { cap: false })); if (skirt) part(m, L, () => m.cyl(0.062, 0.06, 0.16, s * 0.085, 0.07, 0, '#fff6ec', 6, { cap: false })); part(m, L, () => m.ball(0.072, 0.055, 0.125, s * 0.085, 0.052, 0.035, k === 'old' ? '#6b4b3f' : skirt ? '#3a2f45' : '#fff6ec', 6));
    part(m, A + 1, () => m.cyl(0.05, 0.062, coat ? 0.4 : 0.3, s * 0.205, coat ? 0.68 : 0.78, 0, W, 6, { cap: true })); part(m, A + 2, () => { m.cyl(0.036, 0.04, 0.2, s * 0.21, 0.6, 0.005, W, 5, { cap: false }); m.ball(0.045, 0.052, 0.045, s * 0.212, 0.575, 0.01, W, 5); });
  }
  part(m, 1, () => { m.cyl(him ? 0.145 : 0.135, 0.155, 0.2, 0, 0.72, 0, W, 9, { cap: false }); m.cyl(0.155, him ? 0.14 : 0.12, 0.16, 0, 0.92, 0, W, 9); m.ball(0.17, 0.07, 0.1, 0, 1.03, 0, W, 8); if (coat || k === 'old') m.cyl(0.22, 0.16, coat ? 0.42 : 0.2, 0, coat ? 0.36 : 0.56, 0, W, 9, { cap: false, under: true }); });
  if (skirt) part(m, 4, () => m.cyl(0.25, 0.135, 0.33, 0, 0.45, 0, W, 10, { cap: false, under: true })); else part(m, 4, () => m.cyl(0.15, 0.15, 0.12, 0, 0.63, 0, W, 8, { cap: false, under: true }));
  part(m, 2, () => { m.cyl(0.045, 0.045, 0.1, 0, 1.06, 0, W, 6, { cap: false }); m.ball(0.205, 0.2, 0.19, 0, 1.31, 0.012, W, 11); m.ball(0.02, 0.017, 0.018, 0, 1.285, 0.198, '#ffe9e0', 4); });
  part(m, 0, () => { for (const s of [1, -1]) { m.ball(0.022, 0.032, 0.014, s * 0.076, 1.315, 0.188, '#33243f', 6); m.ball(0.033, 0.018, 0.012, s * 0.12, 1.265, 0.167, '#ffa3ac', 5); } m.box(0.05, 0.011, 0.01, 0, 1.235, 0.193, '#b04a5e'); });
  // Hair: a cap over the head, open in front, a fringe, and what hangs down.
  part(m, 3, () => {
    m.ball(0.222, 0.2, 0.2, 0, 1.372, -0.03, W, 11); const front = (x: number, y: number, a: number, b: number): void => { m.ball(a, b, 0.045, x, y, 0.165, W, 6); };
    if (tall) { for (const [x, y, z] of [[-0.12, 1.47, 0.12], [0.02, 1.5, 0.14], [0.14, 1.46, 0.11], [-0.19, 1.4, 0], [0.2, 1.4, 0], [0, 1.55, -0.02], [-0.12, 1.53, -0.08], [0.13, 1.53, -0.07]] as const) m.ball(0.085, 0.075, 0.08, x, y, z, W, 5); } else if (k === 'pony') { front(0.02, 1.44, 0.15, 0.05); m.ball(0.075, 0.07, 0.075, 0, 1.52, -0.17, W, 6); m.ball(0.075, 0.2, 0.08, 0.03, 1.34, -0.28, W, 7); for (const s of [1, -1]) m.ball(0.022, 0.1, 0.03, s * 0.175, 1.33, 0.09, W, 5); } else if (him) { front(0.05, 1.445, 0.13, 0.055); front(-0.1, 1.45, 0.08, 0.045); } else if (k === 'wide') { front(0, 1.43, 0.15, 0.05); m.ball(0.225, 0.155, 0.13, 0, 1.24, -0.09, W, 9); for (const s of [1, -1]) m.ball(0.05, 0.13, 0.07, s * 0.19, 1.24, 0.03, W, 6); } else if (skirt) { front(0.07, 1.435, 0.11, 0.05); front(-0.1, 1.43, 0.08, 0.045); m.ball(0.2, 0.31, 0.1, 0, 1.12, -0.13, W, 9); for (const s of [1, -1]) m.ball(0.045, 0.19, 0.055, s * 0.19, 1.2, 0.02, W, 6); } else if (coat) { front(0.03, 1.44, 0.14, 0.05); m.ball(0.075, 0.25, 0.075, 0, 1.22, -0.25, W, 7); m.ball(0.085, 0.07, 0.07, 0, 1.45, -0.21, W, 6); } else { front(0, 1.455, 0.13, 0.045); m.ball(0.105, 0.1, 0.1, 0, 1.56, -0.08, W, 7); }
  });
  part(m, 0, () => { if (k === 'coat') m.cyl(0.125, 0.1, 0.09, 0, 1.03, 0.005, '#fff1dc', 9); if (tall) { for (const q of [1, -1]) m.box(0.075, 0.055, 0.008, q * 0.075, 1.29, 0.2, '#4a3f5e'); } });
});
const thing = (k: Thing): Mold => mold((m) => { m.fade = 0; part(m, 1, () => {
  if (k === 'tote') { m.box(0.09, 0.2, 0.22, -0.29, 0.5, 0.02, W); m.box(0.012, 0.3, 0.02, -0.27, 0.68, 0.08, W); m.box(0.012, 0.3, 0.02, -0.27, 0.68, -0.05, W); } else if (k === 'pack') { m.box(0.25, 0.3, 0.13, 0, 0.74, -0.2, W); m.box(0.17, 0.13, 0.05, 0, 0.77, -0.285, W); for (const s of [1, -1]) m.box(0.03, 0.26, 0.02, s * 0.09, 0.78, 0.115, W); } else if (k === 'hat') { m.ball(0.232, 0.15, 0.225, 0, 1.47, -0.03, W, 10); m.cyl(0.29, 0.21, 0.07, 0, 1.44, -0.02, W, 12, { cap: false, under: true }); } else { m.cyl(0.62, 0.34, 0.14, 0.1, 1.72, 0.06, W, 10, { cap: false, under: true }); m.cyl(0.34, 0.02, 0.1, 0.1, 1.86, 0.06, W, 10, { cap: false }); }
}); if (k === 'shade') { part(m, 0, () => m.cyl(0.013, 0.013, 1.0, 0.17, 0.86, 0.12, '#6b5a78', 5, { cap: false })); part(m, 2, () => m.ball(0.05, 0.055, 0.05, 0.17, 0.9, 0.12, W, 5)); } });
const TOPS = ['#fff4e6', '#ff9cb8', '#2f3558', '#f3c25c', '#8fc4ee', '#b9a2ea', '#6fbfa6', '#e8697f', '#d9cbb8', '#3a3a4c', '#ffd7e2', '#5a78c8']; const LEGS = ['#3a4468', '#26283c', '#f3e6d2', '#8c97c0', '#c9ad8f', '#6b5a78', '#c86f86', '#4f7a78']; const SKIN = ['#f8cfae', '#fbdcc4', '#f0bf98', '#d99f74', '#a8714d', '#f6c8ac', '#7a4a34']; const HAIR = ['#1f1a28', '#2f2430', '#3d2a28', '#5a3a2c', '#1f1a28', '#8a5a3c', '#2b2438', '#c98f8f', '#e0b878', '#d98fb4']; const GRAY = ['#c9c4cf', '#9a949f', '#e8e4ea'];
const BAGS = ['#ffd1df', '#7f9fe0', '#d98f5a', '#2f3558', '#fff1dc', '#e8697f', '#6fbfa6', '#8a5a44', '#b9a2ea', '#f3c25c']; const SHADES = ['#ff8fba', '#7fd0f0', '#ffe07a', '#c9a4f0', '#fff6ee', '#8fe0c4', '#ff9a7a'];
const hex = (c: string): [number, number, number] => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; }; const any = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
class Batch {
  readonly o: THREE.InstancedMesh; private a: Record<string, THREE.InstancedBufferAttribute> = {}; n = 0;
  constructor(g: Play, m: Mold, readonly max: number) { const s = g.keep(m.geometry()); for (const k of ['cTop', 'cSkin', 'cHair', 'cLegs', 'gait']) { const q = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); q.setUsage(THREE.DynamicDrawUsage); s.setAttribute(k, q); this.a[k] = q; } this.o = g.add(new THREE.InstancedMesh(s, toyFolk, max)); this.o.frustumCulled = false; this.o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.o.count = 0; }
  put(m: THREE.Matrix4, f: Walker, amount: number, col = f.top): void { if (this.n >= this.max) return; const i = this.n++; this.o.setMatrixAt(i, m); this.a.cTop!.setXYZ(i, ...col); this.a.cSkin!.setXYZ(i, ...f.skin); this.a.cHair!.setXYZ(i, ...f.hair); this.a.cLegs!.setXYZ(i, ...f.legs); this.a.gait!.setXYZ(i, f.phase, amount, f.beat); }
  end(): void { this.o.count = this.n; this.o.visible = this.n > 0; this.o.instanceMatrix.needsUpdate = true; for (const q of Object.values(this.a)) q.needsUpdate = true; this.n = 0; }
}
interface Walker { kind: Kind; /** How broad. */ b: number; has: Partial<Record<Thing, [number, number, number]>>; x: number; z: number; a: number; k: number; top: [number, number, number]; skin: [number, number, number]; hair: [number, number, number]; legs: [number, number, number]; phase: number; beat: number; v: number; gate: number; to: Spot2 | null; go: number; wave: number; moving: number; dx: number }
/** The corners of the crossing, where people gather: [x, z, how wide, how deep]. The sides are around the corner. */
export const GATES: [number, number, number, number][] = [[-2.45, -4.45, 0.55, 0.4], [2.4, -4.45, 0.55, 0.4], [-3.2, -12.0, 1.2, 0.5], [3.2, -12.0, 1.2, 0.5], [0, -12.1, 1.6, 0.4], [-6.4, -8, 0.6, 2.4], [6.4, -8, 0.6, 2.4]];
const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const UP = new THREE.Vector3(0, 1, 0); const V = new THREE.Vector3(); const S = new THREE.Vector3();
export type Light = 'wait' | 'walk';

export class Crossing {
  readonly list: Walker[] = []; private kinds: Record<Kind, Batch>; private things: Record<Thing, Batch>; private shade: Shadows; light: Light = 'wait'; /** Seconds since the light turned, and how long it stays. */ t = 5; long = 9; readonly turned: ((l: Light) => void)[] = []; private front: { x: number; z: number; t: number } | null = null; /** She keeps it green for as long as she is on it. */ hold = false; /** Everybody stays on the pavement and watches her. */ still = false;
  constructor(private g: Play, season: Season, n = 38) {
    const cold = season === 'winter'; const night = light.uNight.value > 0.5; const l: Kind[] = cold ? ['coat', 'tall', 'him', 'wide', 'coat', 'old', 'pony', 'tall'] : season === 'summer' ? ['skirt', 'wide', 'him', 'pony', 'him', 'old', 'skirt', 'pony'] : ['skirt', 'tall', 'pony', 'him', 'coat', 'wide', 'old', 'him', 'pony', 'skirt'];
    const all = (k: Kind): Batch => new Batch(g, body(k), n); this.kinds = { skirt: all('skirt'), wide: all('wide'), him: all('him'), coat: all('coat'), old: all('old'), pony: all('pony'), tall: all('tall') }; const some = (k: Thing): Batch => new Batch(g, thing(k), n); this.things = { tote: some('tote'), pack: some('pack'), hat: some('hat'), shade: some('shade') }; this.shade = new Shadows(); g.add(this.shade.mesh);
    const BASE: Record<Kind, number> = { old: 0.9, him: 1.08, tall: 1.17, skirt: 0.97, wide: 1.0, coat: 1.04, pony: 0.95 }; let last: Kind = 'old'; const own = <T,>(pal: readonly T[], i: number): T => pal[(i * 5 + Math.floor(i / pal.length)) % pal.length]!;
    for (let i = 0; i < n; i++) {
      let kind = any(l); while (kind === last) kind = any(l); last = kind; const gate = [2, 3, 4, 0, 1, 5, 6, 3, 2][i % 9]!; const has: Walker['has'] = {}; const r = Math.random(); if (r < 0.34) has.tote = hex(any(BAGS)); else if (r < 0.55) has.pack = hex(any(BAGS)); if (Math.random() < (night ? 0.24 : 0.1) && kind !== 'tall') has.shade = hex(any(SHADES)); else if (Math.random() < 0.2 && kind !== 'pony' && kind !== 'old') has.hat = hex(any(BAGS));
      const f: Walker = { kind, b: 0.93 + Math.random() * 0.17, has, x: 0, z: 0, a: 0, k: BASE[kind] * (0.94 + Math.random() * 0.12), top: hex(own(TOPS, i)), skin: hex(any(SKIN)), hair: hex(any(kind === 'old' ? GRAY : HAIR)), legs: hex(own(LEGS, i + 3)), phase: Math.random() * 6, beat: 7.2 + Math.random() * 1.6, v: 0.8 + Math.random() * 0.45, gate, to: null, go: 0, wave: 0, moving: 0, dx: 0 }; [f.x, f.z] = this.spot(gate); f.a = this.out(gate);
      this.list.push(f);
    }
    // She sees the painted crossing for a moment, then everybody comes.
    this.light = 'wait'; this.long = 8; this.t = 4.6;
    g.p.each((dt) => this.step(dt));
  }
  /** A free place there: the best of a few, so that nobody stands in a row. */
  private spot(gate: number): Spot2 { const [x, z, w, d] = GATES[gate]!; let best: Spot2 = [x, z]; let far = -1; for (let i = 0; i < 7; i++) { const q: Spot2 = [x + (Math.random() * 2 - 1) * w, z + (Math.random() * 2 - 1) * d]; let near = 9; for (const f of this.list) near = Math.min(near, Math.hypot(q[0] - (f.to?.[0] ?? f.x), q[1] - (f.to?.[1] ?? f.z))); if (near > far) { far = near; best = q; } } return best; }
  /** Facing the middle. */
  private out(gate: number): number { const [x, z] = GATES[gate]!; return Math.atan2(-x, -8 - z) + (Math.random() - 0.5) * 0.7; }
  turn(l: Light): void {
    this.light = l; this.t = 0; this.long = l === 'walk' ? 10.5 : 8; if (l === 'walk') for (const f of this.list) this.send(f, Math.random() * 3.2);
    for (const q of this.turned) q(l);
  }
  /** Off to another corner, after a moment. */
  private send(f: Walker, after: number): void { const far = f.gate < 2 ? [2, 3, 4, 2, 3] : f.gate < 5 ? [0, 1, 0, 1, 5, 6] : [0, 1, 2, 3, 4]; f.gate = any(far); f.to = this.spot(f.gate); f.go = after; }
  /** A wave that runs from here through everybody. */
  wave(x: number, z: number): void { this.front = { x, z, t: 0 }; }
  private step(dt: number): void {
    const { w } = this.g; const c = w.cam; const see = c.position.x; this.t += dt; const mine = w.me; const on = mine.z < -4.9 && mine.z > -11.2;
    if (this.still ? false : this.light === 'wait' ? this.t > this.long : this.t > this.long && !this.hold && !(on && this.t < 40)) this.turn(this.light === 'wait' ? 'walk' : 'wait');
    if (this.front) { this.front.t += dt; if (this.front.t > 3) this.front = null; }
    // Far to the side nobody of them can be seen.
    const seen = Math.abs(see) < 4 + c.aspect * 12; this.shade.begin();
    for (const f of this.list) {
      let go = 0; if (f.to) { if ((f.go -= dt) < 0) { const dx = f.to[0] - f.x; const dz = f.to[1] - f.z; const d = Math.hypot(dx, dz); if (d < 0.12) { f.to = null; if (this.hold) this.send(f, 0.4 + Math.random() * 1.8); } else { let a = Math.atan2(dx, dz);
        // Around whoever is in the way, and around her.
        let push = 0; const look = (x: number, z: number, r: number): void => { const ex = x - f.x; const ez = z - f.z; const l = Math.hypot(ex, ez); if (l > r || l < 0.01) return; const side = Math.sin(a) * ez - Math.cos(a) * ex; const ahead = Math.sin(a) * ex + Math.cos(a) * ez; if (ahead > -0.1) push += (side > 0 ? -1 : 1) * (1 - l / r) * 1.5 * -1; }; for (const q of this.list) if (q !== f) look(q.x, q.z, 0.62); look(mine.x, mine.z, this.hold || this.still ? 1.7 : 1.0); f.dx += (Math.max(-1.1, Math.min(1.1, push)) - f.dx) * Math.min(1, dt * 6); a += f.dx; const s = f.v * dt * (this.still ? 2.1 : 1); f.x += Math.sin(a) * s; f.z += Math.cos(a) * s; let turn = a - f.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); f.a += turn * Math.min(1, dt * 7); go = 1; } } } else { const [gx, gz] = GATES[f.gate]!; if (this.still && Math.abs(f.x) < 1.75 && (f.z > -5.2 || f.z < -11)) { const s = f.x < 0 || (f.x === 0 && f.phase > 3) ? -1 : 1; f.x += s * dt * 0.9; f.a += (s * 1.4 - f.a) * Math.min(1, dt * 5); go = 1; } const want = (f.wave > 0 && this.front === null) || this.still ? Math.atan2(mine.x - f.x, mine.z - f.z) : Math.atan2(-gx * 0.6, -8 - gz) + Math.sin(f.phase * 9) * 1.5; let turn = want - f.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); f.a += turn * Math.min(1, dt * 2.5); }
      f.moving += (go - f.moving) * Math.min(1, dt * 8); if (this.front) { const d = Math.hypot(f.x - this.front.x, f.z - this.front.z); if (Math.abs(d - this.front.t * 3.6) < 0.35) f.wave = 1.5; } f.wave -= dt; if (!seen) continue; const hop = f.wave > 0 ? Math.abs(Math.sin(f.wave * 6.3)) * 0.1 : 0; Q.setFromAxisAngle(UP, f.a); M.compose(V.set(f.x, hop, f.z), Q, S.set(f.k * f.b, f.k, f.k * f.b)); const m = f.wave > 0 ? -1 : f.moving * 0.85; this.kinds[f.kind].put(M, f, m); for (const k in f.has) this.things[k as Thing].put(M, f, m, f.has[k as Thing]); this.shade.add(f.x, 0.012, f.z, 0.15, 0.11, f.a, 0.11, 0.3);
    }
    for (const b of Object.values(this.kinds)) b.end(); for (const b of Object.values(this.things)) b.end(); this.shade.end();
  }
}
