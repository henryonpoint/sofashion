import * as THREE from 'three';
import type { Rig } from './wear';

/** The guys share every body part and all clothes with the girls. This bends the finished shape: wider shoulders, a flat chest, a straight waist, narrower hips, a stronger neck. Heights are those of the grown figure in rig.json. */
const ss = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SX = 0.12; const SY = 1.03; const AX = 0.64279; const AY = -0.76604;
/** How much wider he is at each height. */
const WIDE: [number, number][] = [[0, 1], [0.45, 1], [0.6, 0.98], [0.7, 1.06], [0.8, 1.19], [0.9, 1.2], [1.0, 1.23], [1.06, 1.24], [1.1, 1.24], [1.2, 1.2]];
const wide = (y: number): number => { let i = 1; while (i < WIDE.length - 1 && WIDE[i]![0] < y) i++; const [a, p] = WIDE[i - 1]!; const [b, q] = WIDE[i]!; return p + (q - p) * ss(a, b, y); };
/** How far his arms move out. */
export const OUT = SX * (wide(SY) - 1);
/** Everything about him is a little taller, but his head is not bigger. */
export const TALL = 1.085; const HEAD = 0.895; const C = [0, 1.361, 0.004]; const LOWER = -0.016;

function warp(x0: number, y: number, z: number, o: number[]): void {
  const sg = x0 < 0 ? -1 : 1; const x = Math.abs(x0); const mid = 0.115 + 0.42 * Math.max(0, SY - y); const arm = ss(mid - 0.03, mid + 0.035, x) * ss(0.56, 0.64, y);
  const bx = x * wide(y); let bz = z;
  // chest: what stands out in front goes, the ribs get a little deeper all over
  const chest = Math.exp(-(((y - 0.92) / 0.062) ** 2)) * ss(0.02, 0.07, z) * ss(0.12, 0.06, x); bz -= chest * 0.022; bz *= 1 + 0.10 * ss(0.7, 0.85, y) * ss(1.08, 1.0, y);
  bz += 0.012 * ss(-0.03, -0.07, z) * Math.exp(-(((y - 0.62) / 0.06) ** 2)) * (1 - arm); // a flatter seat
  const neck = ss(1.04, 1.075, y) * ss(0.12, 0.08, x); bz = bz * (1 - neck) + (-0.018 + (z + 0.018) * 1.2) * neck;
  // arms move out as they are, and get a little stronger
  const s = (x - SX) * AX + (y - SY) * AY; const px = x - SX - AX * s; const py = y - SY - AY * s; const k = 0.14 * ss(-0.02, 0.06, s) * (1 - 0.45 * ss(0.33, 0.38, s));
  const r = Math.hypot(px, py, z + 0.006); const q = arm * (r > 0.046 ? (0.046 + (r - 0.046) * 0.5) / r - 1 : 0); // wide sleeves hang closer
  o[0] = sg * (bx * (1 - arm) + (x + OUT + px * (k + q)) * arm); o[1] = y + py * (k + q) * arm; o[2] = bz * (1 - arm) + (z + (z + 0.006) * (k + q)) * arm;
}
/** Bends a sewn outfit, body and all, in its resting pose. */
export function manly(g: THREE.BufferGeometry): void {
  const P = g.getAttribute('position').array as Float32Array; const N = g.getAttribute('normal').array as Int8Array; const o = [0, 0, 0]; const a = [0, 0, 0]; const e = 0.002; const J = new THREE.Matrix3(); const n = new THREE.Vector3(); const c = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const S = g.getAttribute('si').array; const W = g.getAttribute('sw').array;
  for (let i = 0, v = 0; i < P.length; i += 3, v += 4) {
    let on = 0; for (let k = 0; k < 4; k++) if (S[v + k] === 4) on += W[v + k]!;
    if (on > 200) { for (let k = 0; k < 3; k++) P[i + k] = C[k]! + (k === 1 ? LOWER : 0) + (P[i + k]! - C[k]!) * HEAD; continue; } // hats and glasses go with his head
    const p = [P[i]!, P[i + 1]!, P[i + 2]!] as const; warp(...p, o);
    for (let k = 0; k < 3; k++) { warp(p[0] + (k === 0 ? (p[0] < 0 ? -e : e) : 0), p[1] + (k === 1 ? e : 0), p[2] + (k === 2 ? e : 0), a); const f = k === 0 && p[0] < 0 ? -e : e; for (let r = 0; r < 3; r++) c[k * 3 + r] = (a[r]! - o[r]!) / f; }
    J.fromArray(c).invert().transpose(); n.set(N[v]!, N[v + 1]!, N[v + 2]!).applyMatrix3(J).normalize(); N[v] = n.x * 127; N[v + 1] = n.y * 127; N[v + 2] = n.z * 127; P[i] = o[0]!; P[i + 1] = o[1]!; P[i + 2] = o[2]!;
  }
}
let his: Rig | null = null;
export function guyRig(r: Rig): Rig {
  if (his) return his; const joints = { ...r.joints }; for (const k of ['upper', 'fore', 'hand']) { const [x, y, z] = joints[k]!; joints[k] = [x! + OUT, y!, z!]; } const c = joints.clav!; joints.clav = [c[0]! * 1.2, c[1]!, c[2]!];
  return (his = { ...r, joints, scale: r.scale * HEAD, out: OUT * 0.2, center: [C[0]!, C[1]! + LOWER, C[2]!] });
}
