import * as THREE from 'three';
import type { Part } from '../../game/types';
import { toyMade } from '../../view/material';
import { buildParts } from '../../view/shapes';

/** One piece among many: where its middle is, how fast it moves and how it lies. */
export interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; q: THREE.Quaternion; w: THREE.Vector3; s: number; still: boolean; /** Lies this much higher than the ground, on top of others. */ up?: number; /** Runs once when it touches down. */ hit?: ((b: Bit) => void) | undefined }
const M = new THREE.Matrix4(); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const Q = new THREE.Quaternion(); const C = new THREE.Color(); const UP = new THREE.Vector3(0, 1, 0);
export const G = 6.5;
/** All shapes of some parts as one, in one material. */
export function solid(parts: Part[], shade = false): THREE.BufferGeometry {
  const l = [...buildParts(parts, [], shade).values()]; if (l.length === 1) return l[0]!; const n = l.reduce((a, g) => a + g.attributes.position!.count, 0); const out = new THREE.BufferGeometry();
  for (const [k, w, T] of [['position', 3, Float32Array], ['normal', 3, Float32Array], ['color', 4, Uint8Array]] as const) { const a = new T(n * w); let o = 0; for (const g of l) { a.set(g.attributes[k]!.array as Float32Array, o); o += g.attributes[k]!.array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, w, k === 'color')); } for (const g of l) g.dispose(); return out;
}
/** The usual color of a shape. */
export function meanColor(g: THREE.BufferGeometry): string { const a = g.attributes.color!.array; let r = 0; let q = 0; let b = 0; const n = a.length / 4; for (let i = 0; i < a.length; i += 4) { r += a[i]!; q += a[i + 1]!; b += a[i + 2]!; } return `#${C.setRGB(r / n / 255, q / n / 255, b / n / 255).getHexString()}`; }

/** Many equal pieces drawn at once. They fall, bounce, get pushed about and slowly take on the color of the pan. */
export class Bits {
  readonly mesh: THREE.InstancedMesh; readonly list: Bit[] = []; /** Half its height, and how wide it is. */ readonly hy: number; readonly r: number; private raw: Uint8Array; private hot: { p: Float32Array; c: Uint8Array } | null = null; private p0: Float32Array; k = 0; private tint: [string, number] | null = null;
  constructor(readonly id: string, parts: Part[], readonly cap = 40, cooked?: Part[], public scale = 1) {
    const g = solid(parts); g.computeBoundingBox(); const b = g.boundingBox!; const mid = b.getCenter(new THREE.Vector3()); this.hy = (b.max.y - b.min.y) / 2; this.r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; g.translate(-mid.x, -mid.y, -mid.z); this.raw = Uint8Array.from(g.attributes.color!.array); this.p0 = Float32Array.from(g.attributes.position!.array);
    if (cooked) { const h = solid(cooked); if (h.attributes.position!.count === g.attributes.position!.count) { h.translate(-mid.x, -mid.y, -mid.z); this.hot = { p: Float32Array.from(h.attributes.position!.array), c: Uint8Array.from(h.attributes.color!.array) }; } h.dispose(); }
    this.mesh = new THREE.InstancedMesh(g, toyMade, cap); this.mesh.count = 0; this.mesh.frustumCulled = false;
  }
  add(x: number, y: number, z: number, s = 1, flat = false): Bit | null {
    if (this.list.length >= this.cap) return null; const q = new THREE.Quaternion().setFromAxisAngle(UP, Math.random() * 6.283); if (!flat) q.multiply(Q.setFromAxisAngle(V.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(), Math.random() * 0.6)); const b: Bit = { x, y, z, vx: 0, vy: 0, vz: 0, q, w: new THREE.Vector3(), s: s * this.scale, still: false }; this.list.push(b); this.mesh.count = this.list.length; return b;
  }
  /** 0 raw to 1 cooked, and on the way to a sauce color. */
  look(k: number, col?: string, much = 0): void {
    if (Math.abs(k - this.k) < 0.02 && this.tint?.[0] === col && Math.abs((this.tint?.[1] ?? 0) - much) < 0.03) return; this.k = k; this.tint = col ? [col, much] : null; const g = this.mesh.geometry; const a = g.attributes.color!.array as Uint8Array; const { raw, hot } = this; C.set(col ?? '#ffffff'); const T = [C.r * 255, C.g * 255, C.b * 255];
    for (let i = 0; i < a.length; i++) { if (i % 4 === 3) continue; let v = raw[i]!; if (hot) v += (hot.c[i]! - v) * k; if (much) v += (T[i % 4]! - v) * much; a[i] = v; } g.attributes.color!.needsUpdate = true;
    if (hot) { const p = g.attributes.position!.array as Float32Array; for (let i = 0; i < p.length; i++) p[i] = this.p0[i]! + (hot.p[i]! - this.p0[i]!) * k; g.attributes.position!.needsUpdate = true; }
  }
  /** Send one to a point so that it lands there. */
  throwTo(b: Bit, x: number, y: number, z: number, T = 0.45): void { b.vx = (x - b.x) / T; b.vz = (z - b.z) / T; b.vy = (y - b.y) / T + 0.5 * G * T; b.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(9); b.still = false; }
  /** `floor` is the height of the ground, `R` how far from the middle they can get. */
  step(dt: number, floor: (x: number, z: number) => number, R = Infinity, drag = 7): void {
    let moved = false; const l = this.list;
    for (const b of l) {
      if (b.still) continue; moved = true; b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const f = floor(b.x, b.z) + this.hy * b.s + (b.up ?? 0);
      if (b.w.lengthSq() > 0.01) { const a = b.w.length() * dt; b.q.premultiply(Q.setFromAxisAngle(V.copy(b.w).normalize(), a)); }
      if (b.y <= f) { b.y = f; if (b.vy < -0.5) b.vy *= -0.22; else b.vy = 0; const d = Math.exp(-dt * drag); b.vx *= d; b.vz *= d; b.w.multiplyScalar(Math.exp(-dt * 14)); level(b.q, dt); if (b.hit) { const h = b.hit; b.hit = undefined; h(b); } if (!b.vy && b.vx * b.vx + b.vz * b.vz < 2e-5) { b.still = true; b.vx = b.vz = 0; } }
      const d = Math.hypot(b.x, b.z); const lim = R - this.r * b.s * 0.7; if (d > lim && b.y < f + 0.05) { b.x *= lim / d; b.z *= lim / d; const n = (b.vx * b.x + b.vz * b.z) / (lim * lim); if (n > 0) { b.vx -= b.x * n * 1.4; b.vz -= b.z * n * 1.4; } }
    }
    if (moved || this.fresh) { this.fresh = false; this.write(); }
  }
  private fresh = true;
  /** They make room for each other. */
  part(dt: number, k = 1): void { const l = this.list; const r = this.r * 1.5 * this.scale; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i]!; const b = l[j]!; const dx = a.x - b.x; const dz = a.z - b.z; const d = dx * dx + dz * dz; if (d > r * r || Math.abs(a.y - b.y) > r) continue; const e = Math.sqrt(d) || 1e-3; const f = (r - e) / r * dt * 1.6 * k; a.vx += dx / e * f; a.vz += dz / e * f; b.vx -= dx / e * f; b.vz -= dz / e * f; if (f > 0.004) a.still = b.still = false; } }
  write(): void { const m = this.mesh; this.list.forEach((b, i) => m.setMatrixAt(i, M.compose(V.set(b.x, b.y, b.z), b.q, S.setScalar(b.s)))); m.count = this.list.length; m.instanceMatrix.needsUpdate = true; }
  /** Same places, seen from another group. */
  moveTo(to: THREE.Object3D): void { const from = this.mesh.parent; to.updateWorldMatrix(true, false); if (from) { from.updateWorldMatrix(true, false); M.copy(to.matrixWorld).invert().multiply(from.matrixWorld); for (const b of this.list) { V.set(b.x, b.y, b.z).applyMatrix4(M); b.x = V.x; b.y = V.y; b.z = V.z; } } to.add(this.mesh); this.write(); }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
const E = new THREE.Vector3(); const T = new THREE.Quaternion();
/** Lie down again after tumbling, whichever side is up. */
function level(q: THREE.Quaternion, dt: number): void { E.set(0, 1, 0).applyQuaternion(q); T.setFromUnitVectors(E, S.set(0, E.y >= 0 ? 1 : -1, 0)); Q.identity().slerp(T, Math.min(1, dt * 12)); q.premultiply(Q); }
