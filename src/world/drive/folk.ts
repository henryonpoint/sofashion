import * as THREE from 'three';
import type { Spot2 } from '../../game/types';
import { toyFolk } from '../../view/material';
import { Shadows } from '../../view/shadows';
import type { Block, Driving } from './index';
import type { Land } from './land';
import { mold, type Mold } from './mesh';

/** People and dogs along the roads: small, light and many, all women in one draw, all men in another, all dogs in a third. The shader makes them walk. */
type Build = 'her' | 'him' | 'kid' | 'dog';
const W = '#ffffff';
/** Every part says whose color it takes (1 top, 2 skin, 3 hair, 4 legs, 0 its own) and how it moves (10/20 legs, 30/40 arms, 50/60 paws). */
const part = (m: Mold, code: number, f: () => void): void => { const from = m.count; f(); for (let i = from; i < m.count; i++) m.c[i * 4 + 3] = code; };
const person = (b: Build): Mold => mold((m) => {
  const her = b === 'her'; m.fade = 0; for (const s of [1, -1]) { const L = s > 0 ? 10 : 20; part(m, L + (her ? 2 : 4), () => m.cyl(0.07, 0.085, 0.72, s * 0.09, 0.04, 0, W, 5, { cap: false })); part(m, L, () => m.ball(0.085, 0.07, 0.14, s * 0.09, 0.06, 0.04, '#fff6ec', 5)); const A = s > 0 ? 30 : 40; part(m, A + 1, () => m.cyl(0.075, 0.085, 0.28, s * 0.24, 0.86, 0, W, 5, { cap: true })); part(m, A + 2, () => { m.cyl(0.05, 0.055, 0.3, s * 0.25, 0.58, 0, W, 5, { cap: false }); m.ball(0.065, 0.07, 0.065, s * 0.25, 0.56, 0.01, W, 5); }); }
  part(m, 1, () => { m.cyl(her ? 0.17 : 0.19, her ? 0.2 : 0.22, 0.42, 0, 0.74, 0, W, 8); }); if (her) part(m, 4, () => m.cyl(0.32, 0.17, 0.42, 0, 0.42, 0, W, 9, { under: true })); else part(m, 4, () => m.cyl(0.17, 0.19, 0.12, 0, 0.66, 0, W, 8, { under: true }));
  part(m, 2, () => { m.cyl(0.06, 0.06, 0.1, 0, 1.15, 0, W, 5, { cap: false }); m.ball(0.25, 0.25, 0.24, 0, 1.43, 0, W, 10); }); part(m, 0, () => { for (const s of [1, -1]) { m.ball(0.032, 0.045, 0.02, s * 0.09, 1.42, 0.225, '#3b2a45', 5); m.ball(0.04, 0.025, 0.02, s * 0.145, 1.35, 0.2, '#ff9db0', 5); } });
  part(m, 3, () => { m.ball(0.275, 0.23, 0.27, 0, 1.52, -0.035, W, 9); if (her) { m.ball(0.2, 0.32, 0.12, 0, 1.25, -0.2, W, 7); m.ball(0.12, 0.12, 0.12, 0, 1.8, -0.05, W, 6); } else m.ball(0.22, 0.1, 0.12, 0.03, 1.66, 0.12, W, 6); });
});
const dog = (): Mold => mold((m) => { m.fade = 0; part(m, 1, () => { m.ball(0.15, 0.15, 0.3, 0, 0.42, 0, W, 8); m.ball(0.14, 0.14, 0.15, 0, 0.62, 0.3, W, 8); m.ball(0.04, 0.16, 0.05, 0, 0.62, -0.3, W, 5); }); part(m, 3, () => { for (const s of [1, -1]) m.ball(0.05, 0.12, 0.07, s * 0.13, 0.62, 0.26, W, 5); }); part(m, 0, () => { m.ball(0.085, 0.075, 0.11, 0, 0.57, 0.43, '#fff6ec', 6); m.ball(0.035, 0.03, 0.03, 0, 0.6, 0.53, '#3b2a45', 5); for (const s of [1, -1]) m.ball(0.022, 0.028, 0.02, s * 0.06, 0.67, 0.42, '#3b2a45', 5); m.cyl(0.115, 0.115, 0.05, 0, 0.5, 0.2, '#ff5f87', 7); }); for (const s of [1, -1]) for (const z of [0.18, -0.18]) part(m, (s > 0 ? 50 : 60) + 1, () => m.cyl(0.045, 0.05, 0.34, s * 0.08, 0, z, W, 5, { cap: false })); });

/** The same from further away. */
const small = (b: Build): Mold => mold((m) => { m.fade = 0; if (b === 'dog') { part(m, 1, () => { m.box(0.24, 0.24, 0.55, 0, 0.3, 0, W); m.box(0.22, 0.24, 0.3, 0, 0.5, 0.34, W); }); for (const s of [1, -1]) part(m, (s > 0 ? 50 : 60) + 1, () => { for (const z of [0.18, -0.18]) m.box(0.08, 0.32, 0.08, s * 0.08, 0, z, W, { skip: 't' }); }); return; } const her = b === 'her'; for (const s of [1, -1]) { part(m, (s > 0 ? 10 : 20) + (her ? 2 : 4), () => m.box(0.14, 0.76, 0.15, s * 0.09, 0, 0, W, { skip: 't' })); part(m, (s > 0 ? 30 : 40) + 1, () => m.box(0.12, 0.6, 0.12, s * 0.24, 0.54, 0, W)); } part(m, 1, () => m.cyl(0.19, 0.2, 0.42, 0, 0.74, 0, W, 5)); if (her) part(m, 4, () => m.cyl(0.32, 0.17, 0.42, 0, 0.42, 0, W, 6, { cap: false })); part(m, 2, () => m.ball(0.25, 0.26, 0.24, 0, 1.42, 0.01, W, 6)); part(m, 3, () => { m.ball(0.28, 0.23, 0.27, 0, 1.54, -0.05, W, 6); if (her) m.box(0.36, 0.5, 0.14, 0, 1.02, -0.2, W); }); });
/** From here on they are drawn like that. */
const NEAR = 24;
const TOP = ['#ff7fa8', '#ffd45c', '#6fc7e8', '#a88bf0', '#5fcfa8', '#ff9d6b', '#fff6ec', '#e8506a', '#4c7fe0', '#ffb3cf']; const LEGS = ['#4a5f9a', '#3c3a58', '#ffffff', '#c98ad8', '#ffcf8a', '#5a9f98', '#8a6a5a', '#ff9fb8']; const SKIN = ['#f8cfae', '#8d5a3c', '#e8b088', '#c98a62', '#6b4330', '#fbdcc4']; const HAIR = ['#4a2f33', '#2b2130', '#e8b45c', '#a8553a', '#7a4a34', '#d97f9f']; const FUR = ['#e8b070', '#fff3e0', '#8a5a44', '#b9a8b8', '#d98a4f'];
const hex = (c: string): [number, number, number] => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; };
class Batch {
  readonly o: THREE.InstancedMesh; private a: Record<string, THREE.InstancedBufferAttribute> = {}; n = 0;
  constructor(m: Mold, readonly max: number) { const g = m.geometry(); for (const k of ['cTop', 'cSkin', 'cHair', 'cLegs', 'gait']) { const q = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); this.a[k] = q; } this.o = new THREE.InstancedMesh(g, toyFolk, max); this.o.frustumCulled = false; this.o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.o.count = 0; }
  put(m: THREE.Matrix4, f: Fellow, amount: number): void { if (this.n >= this.max) return; const i = this.n++; this.o.setMatrixAt(i, m); this.a.cTop!.setXYZ(i, ...f.top); this.a.cSkin!.setXYZ(i, ...f.skin); this.a.cHair!.setXYZ(i, ...f.hair); this.a.cLegs!.setXYZ(i, ...f.legs); this.a.gait!.setXYZ(i, f.phase, amount, f.beat); }
  end(): void { this.o.count = this.n; this.o.visible = this.n > 0; this.o.instanceMatrix.needsUpdate = true; for (const q of Object.values(this.a)) q.needsUpdate = true; this.n = 0; }
}
export interface Fellow {
  build: Build; x: number; z: number; a: number; k: number; top: [number, number, number]; skin: [number, number, number]; hair: [number, number, number]; legs: [number, number, number]; phase: number; beat: number; v: number; mode: 'walk' | 'cross' | 'stand';
  /** Along the road: which node, how far to the side. */ at: number; side: number; dir: 1 | -1; dog: Fellow | null; wave: number; calm: number; /** Steps out of the way of her car. */ aside: number; /** On a country road; only a few at a time. */ lane: boolean; block: Block | null;
  /** Crossing: from one side to the other, and how far across (0 to 1). */ over: { from: Spot2; to: Spot2; t: number; wait: number } | null; up: number;
}
const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const UP = new THREE.Vector3(0, 1, 0); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const any = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
/** Everybody on foot. They stay around her car: whoever is left far behind turns up again further on. */
export class Folk {
  readonly list: Fellow[] = []; private near: Record<Build, Batch>; private far: Record<Build, Batch>; private all: Batch[]; private shade = new Shadows(); private slow = 0;
  constructor(readonly d: Driving, readonly land: Land, o: { walks: Spot2[]; people?: number }) {
    const set = (f: (b: Build) => Mold): Record<Build, Batch> => { const him = new Batch(f('him'), 40); return { her: new Batch(f('her'), 40), him, kid: him, dog: new Batch(f('dog'), 16) }; }; this.near = set((b) => (b === 'dog' ? dog() : person(b))); this.far = set(small); this.all = [this.near, this.far].flatMap((q) => [q.her, q.him, q.dog]); for (const b of this.all) d.g.add(b.o); d.g.add(this.shade.mesh);
    for (let i = 0; i < (o.people ?? 34); i++) { const f = this.make(any(['her', 'her', 'him', 'kid'] as const)); this.list.push(f); this.seat(f, 8); if (i % 4 === 0) { f.dog = this.make('dog'); } }
    for (const p of o.walks) { const n = d.roads.near(...p); const e = n.w + 1.35; const [ux, uz] = [Math.cos(n.a), -Math.sin(n.a)]; const y = n.kind === 'town' ? 0.2 : 0.1; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; const u = (i ? 0.7 : -0.7); const f = this.make(any(['her', 'him', 'kid'] as const)); f.mode = 'cross'; f.up = y; f.over = { from: [n.x + ux * e * s + Math.sin(n.a) * u, n.z + uz * e * s + Math.cos(n.a) * u], to: [n.x - ux * e * s + Math.sin(n.a) * u, n.z - uz * e * s + Math.cos(n.a) * u], t: 0, wait: 2 + Math.random() * 9 }; [f.x, f.z] = f.over.from; f.a = Math.atan2(n.x - f.x, n.z - f.z); this.list.push(f); } }
    d.onHorn(() => { for (const f of this.list) if (Math.hypot(f.x - d.s.x, f.z - d.s.z) < 22) { f.wave = 1.6 + Math.random(); f.calm = 12; } });
    d.also((dt, t) => this.step(dt, t));
  }
  /** Somebody who stays put, such as a musician. */
  stand(x: number, z: number, a: number, build: Build = 'her'): Fellow { const f = this.make(build); Object.assign(f, { mode: 'stand', x, z, a }); this.list.push(f); return f; }
  private make(build: Build): Fellow { const dog = build === 'dog'; return { build, x: 0, z: 0, a: 0, k: build === 'kid' ? 0.76 : 0.96 + Math.random() * 0.12, top: hex(any(dog ? FUR : TOP)), skin: hex(any(SKIN)), hair: hex(any(dog ? FUR : HAIR)), legs: hex(any(LEGS)), phase: Math.random() * 6, beat: dog ? 11 : 6.6, v: 1 + Math.random() * 0.45, mode: 'walk', at: 0, side: 1, dir: 1, dog: null, wave: 0, calm: Math.random() * 6, aside: 0, lane: false, block: null, over: null, up: 0 }; }
  /** Finds a new spot on a sidewalk, at least `min` metres from her. */
  private seat(f: Fellow, min: number): void { const { roads, s } = this.d; for (let i = 0; i < 14; i++) { const at = Math.floor(Math.random() * roads.nodes.length); const n = roads.nodes[at]!; const d = Math.hypot(n.x - s.x, n.z - s.z); if (d < min || d > 88 || (n.kind === 'lane' && this.list.filter((q) => q !== f && q.mode === 'walk' && q.lane && q.x < 9e4).length > 8) || (i < 8 && (n.x - s.x) * Math.sin(s.a) + (n.z - s.z) * Math.cos(s.a) < 0)) continue; f.lane = n.kind === 'lane'; f.at = at; f.side = Math.random() < 0.5 ? 1 : -1; f.dir = Math.random() < 0.5 ? 1 : -1; if (this.move(f, 0)) return; } f.x = 1e5; }
  /** One step along the sidewalk. False when there is no ground to walk on. */
  private move(f: Fellow, d: number): boolean { const { roads } = this.d; const i = Math.floor(f.at); const n = roads.nodes[i]; const q = roads.nodes[i + 1]; if (!n || !q || q.road !== n.road) return false; const len = Math.hypot(q.x - n.x, q.z - n.z) || 1; const at = f.at + d * f.dir / len; const k = Math.min(1, Math.max(0, at - i)); const o = f.side * (n.w + (n.kind === 'lane' ? 2.9 : 1.75) + f.aside); const e = roads.nodes[Math.floor(at)]; if (!e || e.road !== n.road) return false; const x = n.x + (q.x - n.x) * k + Math.cos(n.a) * o; const z = n.z + (q.z - n.z) * k - Math.sin(n.a) * o; if (this.land.road(x, z) < 1.1 || this.land.water(x, z) < 2) return false; f.at = at; f.x = x; f.z = z; f.up = n.kind === 'town' ? 0.2 : n.kind === 'coast' ? 0.12 : 0.02; f.a += Math.atan2(Math.sin(n.a + (f.dir < 0 ? Math.PI : 0) - f.a), Math.cos(n.a + (f.dir < 0 ? Math.PI : 0) - f.a)) * (d ? Math.min(1, d * 5) : 1); return true; }
  private step(dt: number, t: number): void {
    const { d } = this; const { s } = d; const cam = d.w.cam.position; d.w.cam.getWorldDirection(V); const [fx, fz] = [V.x, V.z]; const sh = this.shade; sh.begin(); const far = (this.slow = (this.slow + 1) % 20) === 0;
    for (const f of this.list) {
      const gone = Math.hypot(f.x - s.x, f.z - s.z); if (f.mode === 'walk' && gone > 96 && far) { this.seat(f, 52); continue; } if (gone > 100) { if (f.over && f.over.t > 0) { f.over.t = 0; [f.x, f.z] = f.over.from; } this.off(f); continue; } let amount = 0; if (f.mode === 'walk') { const was = f.aside; f.aside = Math.max(0, Math.min(2.6, f.aside + dt * (gone < 3.6 ? 5 : -1.2))); if (f.aside !== was && f.wave > 0) this.move(f, 0); } f.wave -= dt; f.calm -= dt; if (gone < 9 && f.calm < 0 && f.mode !== 'cross' && Math.random() < 0.6) { f.wave = 1.8; f.calm = 18; } else if (f.calm < 0) f.calm = 1.5;
      if (f.wave > 0) { const q = Math.atan2(s.x - f.x, s.z - f.z); f.a += Math.atan2(Math.sin(q - f.a), Math.cos(q - f.a)) * Math.min(1, dt * 7); amount = -1; }
      else if (f.mode === 'walk') { amount = 1; if (!this.move(f, f.v * dt)) f.dir = f.dir > 0 ? -1 : 1; }
      if (f.over && f.mode === 'cross') { const o = f.over; if (o.t <= 0) { o.wait -= dt; const v = Math.abs(s.v); if (o.wait < 0 &&  (gone > 13 + v * 1.6 || v < 0.8) && gone > 4 && !Array.from({ length: 9 }, (_, i) => i / 8).some((k) => this.touch(o.from[0] + (o.to[0] - o.from[0]) * k, o.from[1] + (o.to[1] - o.from[1]) * k, 1)) && ![...d.blocks].some((b) => b.soft && Math.hypot(b.x - (o.from[0] + o.to[0]) / 2, b.z - (o.from[1] + o.to[1]) / 2) < 16)) { o.t = 0.001; o.wait = 0; } else if (amount === 0) { const q = Math.atan2(o.to[0] - f.x, o.to[1] - f.z); f.a += Math.atan2(Math.sin(q - f.a), Math.cos(q - f.a)) * Math.min(1, dt * 5); } }
        if (o.t > 0) { const len = Math.hypot(o.to[0] - o.from[0], o.to[1] - o.from[1]); const go = o.t + dt * f.v * 1.25 / len; const spot = (k: number): Spot2 => [o.from[0] + (o.to[0] - o.from[0]) * k, o.from[1] + (o.to[1] - o.from[1]) * k];
          // Her car stands in the way: wait a moment, then turn back.
          if (this.touch(...spot(Math.min(1, go + 0.5 / len)), 0.75)) { o.wait += dt; if (o.wait > 1.2) { [o.from, o.to] = [o.to, o.from]; o.t = Math.max(0.001, 1 - o.t); o.wait = 0; } } else { o.t = go; amount = 1; }
f.a = Math.atan2(o.to[0] - o.from[0], o.to[1] - o.from[1]); const k = Math.min(1, o.t); f.x = o.from[0] + (o.to[0] - o.from[0]) * k; f.z = o.from[1] + (o.to[1] - o.from[1]) * k; if (o.t >= 1) { [o.from, o.to] = [o.to, o.from]; o.t = 0; o.wait = 7 + Math.random() * 9; } } else [f.x, f.z] = o.from; }
      const out = gone < 7 && this.touch(f.x, f.z, 0.55); if (out && f.mode !== 'walk') { f.x += out[0]; f.z += out[1]; }
      const road = this.land.road(f.x, f.z); if (gone < (f.over ? 100 : 7)) { if (!f.block) d.blocks.add(f.block = { x: f.x, z: f.z, r: 0.4 }); f.block.x = f.x; f.block.z = f.z; } else this.off(f);
      this.draw(f, amount, road < 0.1 ? 0.06 : f.up, cam, fx, fz); if (f.dog) { const g = f.dog; const [u, v] = [f.dir * f.side > 0 ? -0.62 : 0.62, 0.5]; g.x = f.x + Math.cos(f.a) * u + Math.sin(f.a) * v; g.z = f.z - Math.sin(f.a) * u + Math.cos(f.a) * v; g.a = f.a + Math.sin(t * 1.3 + g.phase) * 0.25; this.draw(g, amount > 0 ? 1 : 0.12, f.up, cam, fx, fz); }
    }
    sh.end(); for (const b of this.all) b.end();
  }
  /** The way out from her car for someone standing there, or null when there is room. */
  private touch(x: number, z: number, room: number): [number, number] | null { const { s, car } = this.d; const [l, , w] = car.size; const [fx, fz] = [Math.sin(s.a), Math.cos(s.a)]; const half = Math.max(0, l / 2 - w * 0.35); const on = Math.max(-half, Math.min(half, (x - s.x) * fx + (z - s.z) * fz)); const [dx, dz] = [x - s.x - fx * on, z - s.z - fz * on]; const q = Math.hypot(dx, dz); const deep = w / 2 + room - q; if (deep <= 0) return null; return q < 0.05 ? [fz * deep, -fx * deep] : [dx / q * deep, dz / q * deep]; }
  private off(f: Fellow): void { if (f.block) { this.d.blocks.delete(f.block); f.block = null; } }
  private draw(f: Fellow, amount: number, up: number, cam: THREE.Vector3, fx: number, fz: number): void { const [dx, dz] = [f.x - cam.x, f.z - cam.z]; const q = dx * dx + dz * dz; if (q > 78 * 78 || dx * fx + dz * fz < -1.5) return; const y = this.d.y(f.x, f.z) + up; M.compose(V.set(f.x, y, f.z), Q.setFromAxisAngle(UP, f.a), S.setScalar(f.k)); (q < NEAR * NEAR ? this.near : this.far)[f.build].put(M, f, amount); this.shade.add(f.x - 0.08, y + 0.03, f.z - 0.1, f.build === 'dog' ? 0.14 : 0.2, f.build === 'dog' ? 0.28 : 0.2, f.a, 0.14, 0.26); }
}
