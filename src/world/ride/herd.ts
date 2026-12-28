import * as THREE from 'three';
import { turnTo } from '../../game/riding';
import type { Spot2 } from '../../game/types';
import { toyTown } from '../../view/material';
import type { Play } from '../play';
import type { Country } from './map';
import type { Beast } from './pieces';
import type { Eye, Shade } from './woods';

const M = new THREE.Matrix4(); const N = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
export interface Animal { x: number; z: number; a: number; v: number; k: number; /** Where it stays about. */ home: Spot2; r: number; /** Head: 0 up, 1 down in the grass. */ down: number; to: Spot2 | null; wait: number; step: number; look: number; turn: number; hop: number; /** Runs off for this long. */ away: number }
/** Animals that graze, wander a little, and lift their heads when somebody comes. Three draws for all of one kind. */
export class Herd {
  readonly l: Animal[] = []; private o: THREE.InstancedMesh[]; private max: number;
  constructor(g: Play, private c: Country, private b: Beast, l: readonly { at: Spot2; r: number; k?: number }[], private speed: number, /** How close somebody may come before it steps aside, and before it looks. */ private near: number, private notice: number, private shadow = 0.36) {
    this.max = l.length; l.forEach(({ at, r, k = 1 }, i) => { const a = i * 2.4; this.l.push({ x: at[0] + Math.sin(a) * r * 0.6, z: at[1] + Math.cos(a) * r * 0.6, a: i * 1.7, v: 0, k, home: at, r, down: i % 3 ? 1 : 0, to: null, wait: 2 + i * 1.3, step: 0, look: 0, turn: 0, hop: 0, away: 0 }); });
    this.o = [b.body, b.head, b.leg].map((m, i) => { const o = new THREE.InstancedMesh(m.geometry(), toyTown, this.max * (i === 2 ? 4 : 1)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return g.add(o); });
  }
  step(dt: number, t: number, who: { x: number; z: number; v: number }, eye: Eye, shade: Shade): void {
    let n = 0; const { b, c } = this; this.l.forEach((q, i) => {
      const [dx, dz] = [who.x - q.x, who.z - q.z]; const d = Math.hypot(dx, dz); q.wait -= dt; q.away = Math.max(0, q.away - dt); const seen = d < this.notice;
      if (d < this.near && who.v > 0.2 && !q.away) { const a = Math.atan2(-dx, -dz) + (i % 2 ? 0.6 : -0.6); q.to = [q.x + Math.sin(a) * (this.near + 1.5), q.z + Math.cos(a) * (this.near + 1.5)]; q.away = 1.2; }
      else if (!q.to && q.wait < 0) { q.wait = 5 + Math.random() * 9; if (Math.random() < 0.55) { const a = Math.random() * 6.28; const e = q.r * Math.sqrt(Math.random()); q.to = [q.home[0] + Math.sin(a) * e, q.home[1] + Math.cos(a) * e]; } }
      if (q.to && this.c.water(...q.to) < 0.8) q.to = null; let want = 0; if (q.to) { const [ax, az] = [q.to[0] - q.x, q.to[1] - q.z]; if (Math.hypot(ax, az) < 0.4) q.to = null; else { const e = turnTo(q.a, Math.atan2(ax, az)); q.a += Math.max(-3 * dt, Math.min(3 * dt, e)); want = Math.abs(e) < 1 ? this.speed * (q.away ? 2.6 : 1) : 0.1; } }
      q.v += (want - q.v) * (1 - Math.exp(-dt * 4)); q.x += Math.sin(q.a) * q.v * dt; q.z += Math.cos(q.a) * q.v * dt; q.step += q.v * dt / (0.62 * q.k);
      // They never stand in each other, in her horse, or in a tree.
      const push = (x: number, z: number, r: number): void => { const [ux, uz] = [q.x - x, q.z - z]; const e = Math.hypot(ux, uz) || 1; if (e < r) { q.x += ux / e * (r - e); q.z += uz / e * (r - e); } }; if (d < 2) push(who.x, who.z, 1.15); for (const o of this.l) if (o !== q) push(o.x, o.z, 0.95); if (q.v > 0.05) for (const o of c.trunks) if (Math.abs(o.x - q.x) < 3 && Math.abs(o.z - q.z) < 3) push(o.x, o.z, o.r + 0.4);
      const down = seen || q.to || q.wait < 1.2 ? 0 : 1; q.down += (down - q.down) * (1 - Math.exp(-dt * 2.6)); const yaw = seen && !q.to ? Math.max(-1.1, Math.min(1.1, turnTo(q.a, Math.atan2(dx, dz)))) : Math.sin(t * 0.4 + i * 2) * 0.12; q.look += (yaw - q.look) * (1 - Math.exp(-dt * 3));
      if (eye.sees(q.x, q.z, 1, 105) < 0) return; const y = c.y(q.x, q.z); const f = 0.3 * q.k; const tip = Math.atan2(c.y(q.x - Math.sin(q.a) * f, q.z - Math.cos(q.a) * f) - c.y(q.x + Math.sin(q.a) * f, q.z + Math.cos(q.a) * f), f * 2); const run = Math.min(1, q.v / 3); const bob = Math.abs(Math.sin(q.step * 6.283)) * (0.012 + 0.10 * run) * Math.min(1, q.v);
      M.compose(V.set(q.x, y + bob, q.z), Q.setFromEuler(E.set(tip + run * 0.16 * Math.sin(q.step * 6.283), q.a, 0, 'YXZ')), S.setScalar(q.k)); this.o[0]!.setMatrixAt(n, M);
      const nod = q.down * b.down + (1 - q.down) * Math.sin(t * 0.9 + i) * 0.03 + q.down * Math.sin(t * 5 + i) * 0.04; N.compose(V.set(...b.neck), Q.setFromEuler(E.set(nod, q.look * (1 - q.down * 0.6), 0, 'YXZ')), S.setScalar(1)); this.o[1]!.setMatrixAt(n, N.premultiply(M));
      b.hips.forEach(([x, z], j) => { const p = q.step * 6.283 + (run > 0.4 ? (z > 0 ? 0 : 2.4) + (x > 0 ? 0.4 : 0) : (j === 0 || j === 3 ? 0 : Math.PI)); N.compose(V.set(x, b.hip, z), Q.setFromEuler(E.set(Math.sin(p) * Math.min(1, q.v * 1.6) * (0.42 + run * 0.35), 0, 0)), S.setScalar(1)); this.o[2]!.setMatrixAt(n * 4 + j, N.premultiply(M)); });
      n++; shade.add(q.x, q.z, this.shadow * q.k, this.shadow * 1.5 * q.k, q.a);
    });
    this.o.forEach((o, i) => { o.count = n * (i === 2 ? 4 : 1); o.visible = n > 0; o.instanceMatrix.needsUpdate = true; });
  }
  /** The one closest to a spot, and how far it is. */
  closest(x: number, z: number): [Animal, number] { const q = this.l.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)); return [q, Math.hypot(q.x - x, q.z - z)]; }
  /** The one a tap means. */
  hit(ray: THREE.Ray, up: number): Animal | null { return this.l.find((q) => ray.distanceSqToPoint(V.set(q.x, this.c.y(q.x, q.z) + up * q.k, q.z)) < 0.36) ?? null; }
}
