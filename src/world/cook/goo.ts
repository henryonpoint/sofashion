import * as THREE from 'three';
import { toyMade } from '../../view/material';

const SHINE = 11; const DULL = 0; const c1 = new THREE.Color(); const c2 = new THREE.Color();
const bump = (k: number): number => { const s = Math.sin(k * 12.9898) * 43758.5453; return s - Math.floor(s); };
export interface GooOptions { /** Cells each way. */ n?: number; /** Only shown where it has been put. */ mask?: boolean; /** 0 runs like water, 1 keeps every mark. */ thick?: number; dull?: boolean; square?: boolean; /** Lumpy, with a soft uneven edge, like rice. */ rough?: boolean }
/**
 * Something wet: a round (or square) surface that her spoon really moves. Colors swirl into each other, waves run out, thick things keep their marks.
 * One mesh of its own, around its middle, y = 0 is the still surface.
 */
export class Goo {
  readonly mesh: THREE.Mesh; readonly n: number; readonly h: Float32Array; readonly m: Float32Array; private v: Float32Array; private c: Float32Array; private c0: Float32Array; private ux: Float32Array; private uz: Float32Array; private px: Float32Array; private inside: Uint8Array;
  thick: number; private busy = 1; private dirty = true; spin = 0; /** The bottom is this far below the surface; it never shows through. */ low = 1; private pos: THREE.BufferAttribute; private nor: THREE.BufferAttribute; private col: THREE.BufferAttribute; finish: number; private lim: Float32Array | null = null;
  constructor(readonly R: number, col: string, readonly o: GooOptions = {}) {
    const n = this.n = o.n ?? 34; this.thick = o.thick ?? 0; this.finish = o.dull ? DULL : SHINE; const N = n * n; this.h = new Float32Array(N); this.v = new Float32Array(N); this.m = new Float32Array(N).fill(o.mask ? 0 : 1); this.c = new Float32Array(N * 3); this.c0 = new Float32Array(N * 3); this.ux = new Float32Array(N); this.uz = new Float32Array(N); this.px = new Float32Array(N * 2); this.inside = new Uint8Array(N);
    c1.set(col); const idx: number[] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; let u = i / (n - 1) * 2 - 1; let w = j / (n - 1) * 2 - 1; const d = Math.hypot(u, w); if (!o.square && d > 1) { u /= d; w /= d; } this.inside[k] = o.square || d <= 1.04 ? 1 : 0; this.px[k * 2] = u * R; this.px[k * 2 + 1] = w * R; this.c.set([c1.r, c1.g, c1.b], k * 3); if (i < n - 1 && j < n - 1) idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
    const g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array(N * 3), 3); this.col = new THREE.BufferAttribute(new Uint8Array(N * 4), 4, true); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('color', this.col); g.setIndex(idx);
    if (o.rough) { this.lim = new Float32Array(N); for (let k = 0; k < N; k++) { const e = R - Math.max(Math.abs(this.px[k * 2]!), Math.abs(this.px[k * 2 + 1]!)); const x = this.px[k * 2]! * 60; const z = this.px[k * 2 + 1]! * 60; const w = Math.sin(x * 1.3 + z * 0.4) * Math.sin(z * 1.1 - x * 0.3) * 0.5 + 0.5; this.lim[k] = Math.min(1, Math.max(0, (e - R * (0.02 + 0.1 * w)) / (R * 0.06))); } }
    this.mesh = new THREE.Mesh(g, toyMade); this.mesh.frustumCulled = false; this.write();
  }
  private each(x: number, z: number, r: number, f: (k: number, w: number, dx: number, dz: number) => void): void {
    const n = this.n; const s = (n - 1) / 2 / this.R; const q = Math.ceil(r * 1.6 * s); const ci = Math.round((x + this.R) * s); const cj = Math.round((z + this.R) * s);
    for (let j = Math.max(0, cj - q); j <= Math.min(n - 1, cj + q); j++) for (let i = Math.max(0, ci - q); i <= Math.min(n - 1, ci + q); i++) { const k = j * n + i; if (!this.inside[k]) continue; const dx = i / s - this.R - x; const dz = j / s - this.R - z; const w = Math.exp(-(dx * dx + dz * dz) / (r * r) * 1.6); if (w > 0.02) f(k, w, dx, dz); }
  }
  /** Drop some color in, with a little hill where it lands. */
  splat(x: number, z: number, r: number, col: string, up = 0, k = 1): void { c1.set(col); const C = this.c; this.each(x, z, r, (i, w) => { const a = Math.min(1, w * 1.7) * k; C[i * 3]! += (c1.r - C[i * 3]!) * a; C[i * 3 + 1]! += (c1.g - C[i * 3 + 1]!) * a; C[i * 3 + 2]! += (c1.b - C[i * 3 + 2]!) * a; this.h[i]! += up * w; }); this.busy = 1; }
  /** Put it here: for sauce on dough and batter in a pan. */
  lay(x: number, z: number, r: number, col?: string): void { if (col) this.splat(x, z, r * 0.8, col, 0, 0.7); this.each(x, z, r, (i, w) => { this.m[i] = Math.min(this.lim?.[i] ?? 1, this.m[i]! + w * 0.9); }); this.busy = 1; }
  /** A spoon at x,z moving by dx,dz. */
  push(x: number, z: number, dx: number, dz: number, r: number, dt: number, deep = 0.004): void {
    const len = Math.hypot(dx, dz); const f = Math.min(1.1 / Math.max(1e-4, len / Math.max(dt, 0.008)), 1) / Math.max(dt, 0.008); this.each(x, z, r, (i, w, ox, oz) => { this.ux[i]! += (dx * f - this.ux[i]!) * w * 0.8; this.uz[i]! += (dz * f - this.uz[i]!) * w * 0.8; const front = len > 1e-5 ? (ox * dx + oz * dz) / len / r : 0; const to = (-deep + front * deep * 1.6) * w; if (this.thick > 0.5) this.h[i]! += (to - this.h[i]!) * w * 0.7; else this.v[i]! += to * 14; });
    if (len > 1e-5) this.spin += ((x * dz - z * dx) / (this.R * this.R) / Math.max(dt, 0.008) * 0.5 - this.spin) * Math.min(1, len * 6); this.busy = 1;
  }
  /** A ring runs out from here, as from a bubble or a drop. */
  drip(x: number, z: number, k = 0.006): void { this.each(x, z, this.R * 0.16, (i, w) => { this.v[i]! -= k * w * 26; }); this.busy = 1; }
  /** Everything comes closer to one color. */
  pull(col: string, a: number): void { c2.set(col); const C = this.c; for (let i = 0; i < C.length; i += 3) { C[i]! += (c2.r - C[i]!) * a; C[i + 1]! += (c2.g - C[i + 1]!) * a; C[i + 2]! += (c2.b - C[i + 2]!) * a; } this.busy = Math.max(this.busy, 0.3); }
  /** Ridges left by a masher. */
  each2(x: number, z: number, r: number): void { this.each(x, z, r, (i, w, dx) => { this.h[i]! += (Math.cos(dx * 340) * 0.0024 - this.h[i]!) * w; }); this.busy = 1; }
  /** How much of it is covered, 0 to 1. */
  cover(): number { let a = 0; let b = 0; for (let i = 0; i < this.m.length; i++) if (this.inside[i] && (this.lim?.[i] ?? 1) > 0.5) { b++; if (this.m[i]! > 0.5) a++; } return a / b; }
  fill(k: number): void { for (let i = 0; i < this.m.length; i++) this.m[i] = Math.max(this.m[i]!, Math.min(k, this.lim?.[i] ?? 1)); this.busy = 1; }
  /** Its height at a point. */
  at(x: number, z: number): number { const s = (this.n - 1) / 2 / this.R; const i = Math.min(this.n - 1, Math.max(0, Math.round((x + this.R) * s))); const j = Math.min(this.n - 1, Math.max(0, Math.round((z + this.R) * s))); return this.h[j * this.n + i]!; }
  covered(x: number, z: number): boolean { const s = (this.n - 1) / 2 / this.R; const i = Math.min(this.n - 1, Math.max(0, Math.round((x + this.R) * s))); const j = Math.min(this.n - 1, Math.max(0, Math.round((z + this.R) * s))); return this.m[j * this.n + i]! > 0.5; }
  get color(): string { let r = 0; let g = 0; let b = 0; let n = 0; for (let i = 0; i < this.inside.length; i++) if (this.inside[i] && this.m[i]! > 0.4) { n++; r += this.c[i * 3]!; g += this.c[i * 3 + 1]!; b += this.c[i * 3 + 2]!; } n ||= 1; return `#${c1.setRGB(r / n, g / n, b / n).getHexString()}`; }
  step(dt: number): void {
    if (this.busy <= 0.002 && Math.abs(this.spin) < 0.02) { if (this.dirty) this.write(); this.dirty = false; return; } this.dirty = true; this.busy *= Math.exp(-dt * 0.9); const { n, c, c0, ux, uz, h, v } = this; const s = (n - 1) / 2 / this.R; const N = n * n; dt = Math.min(dt, 0.033);
    // Colors move along with the stirring.
    c0.set(c); const damp = Math.exp(-dt * (2.6 + this.thick * 4)); this.spin *= Math.exp(-dt * (0.9 + this.thick * 5)); const w0 = this.spin;
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const k = j * n + i; if (!this.inside[k]) continue; const x = i / s - this.R; const z = j / s - this.R; const fall = 1 - Math.min(1, (x * x + z * z) / (this.R * this.R)); const u = ux[k]! - z * w0 * fall; const w = uz[k]! + x * w0 * fall; ux[k]! *= damp; uz[k]! *= damp; if (Math.abs(u) + Math.abs(w) < 0.004) continue;
      const a = Math.min(n - 1.001, Math.max(0, i - u * dt * s)); const b = Math.min(n - 1.001, Math.max(0, j - w * dt * s)); const i0 = Math.floor(a); const j0 = Math.floor(b); const fa = a - i0; const fb = b - j0; const k0 = (j0 * n + i0) * 3; const k1 = k0 + 3; const k2 = k0 + n * 3; const k3 = k2 + 3; const A = (1 - fa) * (1 - fb); const B = fa * (1 - fb); const C = (1 - fa) * fb; const D = fa * fb;
      for (let q = 0; q < 3; q++) c[k * 3 + q] = c0[k0 + q]! * A + c0[k1 + q]! * B + c0[k2 + q]! * C + c0[k3 + q]! * D;
    }
    if (this.thick <= 0.5) { const pull = 260 * dt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (!this.inside[k]) continue; const a = (h[j * n + Math.max(0, i - 1)]! + h[j * n + Math.min(n - 1, i + 1)]! + h[Math.max(0, j - 1) * n + i]! + h[Math.min(n - 1, j + 1) * n + i]!) / 4; v[k]! += (a - h[k]!) * pull; } const d = Math.exp(-dt * 3.2); const lim = this.R * 0.12; for (let k = 0; k < N; k++) { v[k]! *= d; h[k] = Math.max(-Math.min(lim, this.low), Math.min(lim, h[k]! + v[k]! * dt * 6)); h[k]! *= 1 - dt * 1.2; } }
    else { const d = 1 - dt * (1 - this.thick) * 3; if (d < 1) for (let k = 0; k < N; k++) h[k]! *= d; }
    this.write();
  }
  private write(): void {
    const { n, h, m, px, c } = this; const P = this.pos.array as Float32Array; const Q = this.nor.array as Float32Array; const C = this.col.array as Uint8Array; const mask = !!this.o.mask; const cell = 2 * this.R / (n - 1); const y = (i: number, j: number): number => { const k = Math.min(n - 1, Math.max(0, j)) * n + Math.min(n - 1, Math.max(0, i)); return mask ? h[k]! * m[k]! + Math.min(0.006, (m[k]! - 0.5) * (m[k]! < 0.3 ? 0.06 : 0.024)) + (this.lim ? bump(k) * m[k]! * 0.0022 : 0) : h[k]!; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; P[k * 3] = px[k * 2]!; P[k * 3 + 1] = y(i, j); P[k * 3 + 2] = px[k * 2 + 1]!; const nx = y(i - 1, j) - y(i + 1, j); const nz = y(i, j - 1) - y(i, j + 1); const l = 1 / Math.hypot(nx, 2 * cell, nz); Q[k * 3] = nx * l; Q[k * 3 + 1] = 2 * cell * l; Q[k * 3 + 2] = nz * l; const f = Math.max(0.86, Math.min(1.06, 1 + h[k]! * 6)) * (this.lim ? 0.93 + bump(k) * 0.07 : 1) * 255; C[k * 4] = Math.min(255, c[k * 3]! * f); C[k * 4 + 1] = Math.min(255, c[k * 3 + 1]! * f); C[k * 4 + 2] = Math.min(255, c[k * 3 + 2]! * f); C[k * 4 + 3] = this.finish; }
    this.pos.needsUpdate = this.nor.needsUpdate = this.col.needsUpdate = true;
  }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
