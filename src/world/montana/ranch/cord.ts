import * as THREE from 'three';
import type { Play } from '../../play';
import { dry } from './gear';

/** A thin round thing that changes its shape all the time: a rod that bends, a line in the air. */
export class Cord {
  readonly pts: THREE.Vector3[]; readonly o: THREE.Mesh; private pos: THREE.BufferAttribute; private nor: THREE.BufferAttribute;
  constructor(g: Play, readonly n: number, readonly r: (u: number) => number, col: (u: number) => string, readonly sides = 5) {
    this.pts = Array.from({ length: n }, () => new THREE.Vector3()); const q = new THREE.BufferGeometry(); const N = n * sides; this.pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array(N * 3), 3); const c = new Float32Array(N * 4); const t = new THREE.Color();
    for (let i = 0; i < n; i++) { t.set(col(i / (n - 1))); for (let k = 0; k < sides; k++) c.set([t.r, t.g, t.b, 0], (i * sides + k) * 4); } const I: number[] = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const [a, b] = [i * sides + k, i * sides + (k + 1) % sides]; I.push(a, b, a + sides, b, b + sides, a + sides); }
    q.setAttribute('position', this.pos.setUsage(THREE.DynamicDrawUsage)); q.setAttribute('normal', this.nor.setUsage(THREE.DynamicDrawUsage)); q.setAttribute('color', new THREE.BufferAttribute(c, 4)); q.setIndex(I); this.o = g.add(new THREE.Mesh(q, dry)); this.o.frustumCulled = false;
  }
  private d = new THREE.Vector3(); private u = new THREE.Vector3(); private v = new THREE.Vector3();
  draw(): void {
    const { pts: l, n, sides, d, u, v } = this; for (let i = 0; i < n; i++) { d.copy(l[Math.min(n - 1, i + 1)]!).sub(l[Math.max(0, i - 1)]!).normalize(); if (!Number.isFinite(d.x) || d.lengthSq() < 0.5) d.set(0, 1, 0); u.set(Math.abs(d.y) > 0.92 ? 1 : 0, Math.abs(d.y) > 0.92 ? 0 : 1, 0).cross(d).normalize(); v.copy(d).cross(u); const r = this.r(i / (n - 1)); for (let k = 0; k < sides; k++) { const a = -k / sides * 6.2832; const [c, s] = [Math.cos(a), Math.sin(a)]; const [x, y, z] = [u.x * c + v.x * s, u.y * c + v.y * s, u.z * c + v.z * s]; const o = i * sides + k; this.pos.setXYZ(o, l[i]!.x + x * r, l[i]!.y + y * r, l[i]!.z + z * r); this.nor.setXYZ(o, x, y, z); } }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
}
/** A line that swings freely from one end. `end` pulls its other end somewhere, more or less. */
export class Swing {
  private old: THREE.Vector3[]; private rest = 0; constructor(readonly c: Cord) { this.old = c.pts.map((p) => p.clone()); }
  lay(a: THREE.Vector3, b: THREE.Vector3): void { this.c.pts.forEach((p, i) => { p.lerpVectors(a, b, i / (this.c.n - 1)); this.old[i]!.copy(p); }); }
  push(v: THREE.Vector3, k: (u: number) => number): void { this.old.forEach((p, i) => p.addScaledVector(v, -k(i / (this.c.n - 1)))); }
  step(dt: number, from: THREE.Vector3, len: number, end: THREE.Vector3 | null, pull: number, floor: number, fall = 3.4): void {
    this.rest += Math.min(dt, 0.1); const l = this.c.pts; const n = l.length; const seg = len / (n - 1); const h = 1 / 60; let go = 0; const D = new THREE.Vector3();
    while (this.rest >= h && go++ < 6) {
      this.rest -= h; for (let i = 1; i < n; i++) { const p = l[i]!; const o = this.old[i]!; D.copy(p).sub(o).multiplyScalar(0.985); o.copy(p); p.add(D); p.y -= fall * h * h; } l[0]!.copy(from); this.old[0]!.copy(from); if (end) l[n - 1]!.lerp(end, pull);
      for (let e = 0; e < 14; e++) for (let i = 0; i < n - 1; i++) { const [a, b] = [l[i]!, l[i + 1]!]; D.copy(b).sub(a); const m = D.length() || 1e-6; if (m <= seg) continue; const k = (m - seg) / m; const last = end !== null && pull >= 1 && i + 1 === n - 1; if (i === 0) b.addScaledVector(D, last ? 0 : -k); else if (last) a.addScaledVector(D, k); else { a.addScaledVector(D, k / 2); b.addScaledVector(D, -k / 2); } }
      for (let i = 1; i < n; i++) if (l[i]!.y < floor) l[i]!.y = floor;
    }
  }
}
