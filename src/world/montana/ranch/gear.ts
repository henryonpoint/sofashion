import * as THREE from 'three';
import { toyMaterial } from '../../../view/material';
import { ridingHelmet } from '../../../view/horse/helmet';
import { blend, Mold, mold } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import type { P3 } from './land';

/** Life vests, helmets and paddles for the river. */
const { sin, cos, PI, abs } = Math; const M = new THREE.Matrix4(); const V = new THREE.Vector3(); const W = new THREE.Vector3(); const U = new THREE.Vector3(0, 1, 0);
/** For what people carry: snow does not settle on it. */
export const dry = toyMaterial({ town: true });
export const VEST = ['#ff7a3d', '#ffc93f', '#3fa9b8', '#e2574c', '#5a8fd0'];
/** A padded vest around her chest, measured on the standing body: soft panels, dark belts with buckles, open at the arms and the neck. */
const vest = (col: string): Mold => mold((m) => {
  m.fade = 0; const dark = '#3a4152'; const pale = blend(col, '#ffffff', 0.3);
  const R = (a: number, y: number, o: number): P3 => { const w = 0.156 + o - 0.05 * (y > 0.96 ? (y - 0.96) / 0.12 : 0) + 0.006 * sin((y - 0.72) * 42); const d = 0.142 + o - 0.03 * (y > 0.96 ? (y - 0.96) / 0.12 : 0); return [sin(a) * w, y, cos(a) * d - 0.002]; };
  const band = (a0: number, a1: number, y0: number, y1: number, o: number, c: string, n: number, rows: number): void => { for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const [a, b] = [a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n]; const [y, z] = [y0 + (y1 - y0) * j / rows, y0 + (y1 - y0) * (j + 1) / rows]; m.quad(R(a, y, o), R(b, y, o), R(b, z, o), R(a, z, o), c); } m.quad(R(a0, y0, 0), R(a0, y0, o), R(a0, y1, o), R(a0, y1, 0), c).quad(R(a1, y0, o), R(a1, y0, 0), R(a1, y1, 0), R(a1, y1, o), c); for (let i = 0; i < n; i++) { const [a, b] = [a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n]; m.quad(R(a, y1, o), R(b, y1, o), R(b, y1, -0.02), R(a, y1, -0.02), pale).quad(R(b, y0, o), R(a, y0, o), R(a, y0, -0.02), R(b, y0, -0.02), dark); } };
  band(0.07, 2.0, 0.735, 0.9, 0.05, col, 8, 3); band(-2.0, -0.07, 0.735, 0.9, 0.05, col, 8, 3); band(2.0, 2 * PI - 2.0, 0.735, 0.9, 0.048, col, 8, 3); band(0.07, 0.86, 0.9, 1.035, 0.05, pale, 4, 3); band(-0.86, -0.07, 0.9, 1.035, 0.05, pale, 4, 3); band(2.3, 2 * PI - 2.3, 0.9, 1.05, 0.048, pale, 7, 3);
  band(-0.07, 0.07, 0.735, 1.0, 0.036, dark, 1, 3); for (const y of [0.765, 0.85]) { band(-1.9, 1.9, y, y + 0.024, 0.058, dark, 12, 1); m.box(0.052, 0.036, 0.016, 0, y - 0.006, 0.206, '#f4f1ea'); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const at = (t: number, w: number): P3 => { const a = t * PI; return [s * (0.092 + w), 1.03 + 0.07 * sin(a), 0.158 * cos(a)]; }; const [t, u] = [i / 5, (i + 1) / 5]; const q: [P3, P3, P3, P3] = [at(t, -0.032), at(t, 0.032), at(u, 0.032), at(u, -0.032)]; if (s > 0) m.quad(...q, dark); else m.quad(q[1], q[0], q[3], q[2], dark); }
});
/** A paddle along y: the grip at the top, the blade down in the water. */
const paddle = (col: string): Mold => mold((m) => { m.fade = 0; m.cyl(0.017, 0.017, 1.24, 0, -1.02, 0, '#e8d3ae', 6); m.box(0.12, 0.035, 0.035, 0, 0.21, 0, '#3a4152'); m.box(0.17, 0.4, 0.022, 0, -1.4, 0, col); m.box(0.2, 0.22, 0.02, 0, -1.33, 0, col); });
/** Dresses somebody for the river and lets them paddle. `side` 1 paddles to the left, -1 to the right, 0 steers at the back. */
export class Crew {
  private vest: THREE.Mesh; readonly paddle: THREE.Mesh; /** 0 rests, 1 paddles. */ go = 0; private a = 0; phase = 0; happy = 0; private low = new THREE.Vector3(); private top = new THREE.Vector3();
  constructor(private g: Play, readonly q: Person, readonly side: -1 | 0 | 1, k: number) {
    const col = VEST[k % VEST.length]!; this.vest = g.add(new THREE.Mesh(vest(col).geometry(), dry), q.doll.group.parent ?? g.root); g.w.scene.add(this.vest); this.vest.matrixAutoUpdate = false; this.vest.frustumCulled = false; this.paddle = g.add(new THREE.Mesh(paddle(VEST[(k + 2) % VEST.length]!).geometry(), dry)); g.w.scene.add(this.paddle); this.paddle.frustumCulled = false; q.doll.helmet(ridingHelmet(VEST[(k + 1) % VEST.length]!, '#fff6ea')); q.doll.give(null);
    q.doll.tune = (f, t) => {
      const s = this.side || 1; const [lo, hi] = s > 0 ? [0, 1] : [1, 0]; const p = this.phase; const w = this.a; const c = cos(p) * w; const up = Math.max(0, -sin(p)) * w;
      f.sit = 1; f.hip = [0, -0.392, -0.03]; f.r.hips = [0.02 + c * 0.07, 0, 0]; f.r.spine = [0.1 + c * 0.1, s * c * 0.13, 0]; f.r.chest = [0.02 + c * 0.05, s * c * 0.1, 0]; f.leg.forEach((l, i) => { l.p = [0.03, 0.02, 0.27 - i * 0.03]; l.k = [0.25, 1, 0.4]; l.free = true; l.r = [0.1, 0.05]; });
      const L = f.arm[lo]!; const H = f.arm[hi]!; L.h = [0.27, 0.67 + up * 0.09, 0.2 + c * 0.13]; L.e = [0.9, -0.4, -0.5]; L.f = [-0.4, -0.3, 0.8]; L.n = [-0.2, -1, 0.1]; H.h = [0.02, 0.965 + up * 0.03, 0.27 + c * 0.05]; H.e = [1, -0.1, -0.35]; H.f = [-0.8, 0.1, 0.5]; H.n = [0, -1, 0.2];
      if (this.happy > 0) { const k = Math.min(1, this.happy * 2); H.h = [0.24, 0.965 + 0.3 * k + sin(t * 9) * 0.03, 0.1]; H.e = [0.8, 0.3, -0.4]; H.f = [0.2, 1, 0.1]; H.n = [0, 0, 1]; f.r.head = [-0.12, sin(t * 3) * 0.08, sin(t * 4) * 0.06]; }
    };
  }
  /** After the dolls have moved: the vest follows her chest, the paddle her hands. */
  step(dt: number, speed: number): void {
    const { doll } = this.q; this.happy = Math.max(0, this.happy - dt); this.a += ((this.happy > 0 ? 0 : this.go) - this.a) * Math.min(1, dt * 4); this.phase += dt * speed; doll.limb(2, this.vest.matrix); this.vest.matrixWorldNeedsUpdate = true;
    const [lo, hi] = this.side >= 0 ? [this.low, this.top] : [this.top, this.low]; doll.wrists(lo, hi); if (this.happy > 0) { const G = doll.group; G.getWorldPosition(V); W.copy(this.low).sub(V).setY(0).normalize().multiplyScalar(0.22).setY(0.33).add(this.low); } else W.copy(this.top); V.copy(W).sub(this.low).normalize(); this.paddle.quaternion.setFromUnitVectors(U, V); this.paddle.position.copy(this.low).addScaledVector(V, Math.min(0.36, Math.max(0.24, W.distanceTo(this.low)))); void abs; void M;
  }
  off(): void { this.q.doll.tune = null; this.q.doll.helmet(null); this.g.drop(this.vest); this.g.drop(this.paddle); }
}
