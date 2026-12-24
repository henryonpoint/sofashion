import * as THREE from 'three';
import type { Part } from '../game/types';

const sgn = (v: number, e: number): number => Math.sign(v) * Math.abs(v) ** e;
/**
 * A stuffed cushion, `d` [width, height, depth, lumps], standing on its bottom-centre. `r` is how square it is from above (2 round, 8 square),
 * `flare` how plump from the side (2 a pillow that is thin at its edge, 4 a thick block), `n` the number of steps along each side. With `tip` 1 it stands on its edge, like a back cushion: plump towards the front. Its lower rim is painted darker, so cushions side by side show a soft seam.
 */
export function puff(p: Part): THREE.BufferGeometry {
  const up = p.tip === 1; const [w = 0.5, h0 = 0.2, d0 = 0.5, lump = 0] = p.d; const [h, d] = up ? [d0, h0] : [h0, d0]; const n = p.n ?? 8; const P = p.r ?? 5; const Q = p.flare ?? 2.6; const at = new Map<number, number>(); const pos: number[] = []; const dark: number[] = []; const idx: number[] = []; const N = n + 1; const seed = (p.p?.[0] ?? 0) * 7.3 + (p.p?.[2] ?? 0) * 3.1;
  // Points of a cube, closer together near its edges where a cushion bends most.
  const step = Array.from({ length: N }, (_, i) => sgn(Math.sin((i / n * 2 - 1) * Math.PI / 2), 0.92));
  const add = (i: number, j: number, k: number): number => {
    const key = (i * N + j) * N + k; const old = at.get(key); if (old !== undefined) return old; const x = step[i]!; const y = step[j]!; const z = step[k]!; const f = 1 / ((Math.abs(x) ** P + Math.abs(z) ** P) ** (Q / P) + Math.abs(y) ** Q) ** (1 / Q); let X = x * f * w / 2; let Y = y * f * h / 2; let Z = z * f * d / 2;
    if (lump) { const a = Math.sin(X * 9 + seed) * Math.cos(Z * 8 + seed * 1.7) + 0.6 * Math.sin(X * 17 + Z * 13 + seed * 2.3) + 0.5 * Math.sin(Y * 14 + X * 6 + seed); const L = Math.hypot(X / w, Y / h, Z / d) || 1; X += X / w / L * a * lump * 0.6; Y += Y / h / L * a * lump; Z += Z / d / L * a * lump * 0.6; }
    at.set(key, pos.length / 3); const q = Math.min(1, Math.max(0, ((y * f + 1) / 2 - 0.08) / 0.7)); dark.push(0.78 + 0.22 * q * q * (3 - 2 * q)); if (up) pos.push(X, h0 / 2 - Z, Y); else pos.push(X, Y + h / 2, Z); return pos.length / 3 - 1;
  };
  const face = (f: (a: number, b: number) => number, flip: boolean): void => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const q = [f(a, b), f(a + 1, b), f(a + 1, b + 1), f(a, b + 1)] as const; if (flip) idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); else idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); } };
  face((a, b) => add(a, b, n), false); face((a, b) => add(a, b, 0), true); face((a, b) => add(n, a, b), false); face((a, b) => add(0, a, b), true); face((a, b) => add(a, n, b), true); face((a, b) => add(a, 0, b), false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(dark, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** The line of an arch from its left foot to its right one, middle of the foot at 0,0. `rise` is how high the curve is. */
export function archPath(s: THREE.Path, w: number, h: number, rise = w / 2, foot = 0): void { const x = w / 2; s.moveTo(-x, foot); s.lineTo(-x, h - rise); s.absellipse(0, h - rise, x, rise, Math.PI, 0, true); s.lineTo(x, foot); s.lineTo(-x, foot); }
/** A board with an arched top, `d` [width, height, depth, frame]. With a frame it is only the rim, that wide. `flare` makes the arch flatter (1 is a half circle). */
export function arch(p: Part): THREE.BufferGeometry {
  const [w = 1, h = 2, d = 0.04, t = 0] = p.d; const rise = Math.min(h, w / 2 * (p.flare ?? 1)); const s = new THREE.Shape(); archPath(s, w, h, rise); if (t) { const q = new THREE.Path(); archPath(q, w - t * 2, h - t, Math.max(0.01, rise - t), t); s.holes.push(q); }
  const b = Math.min(p.r ?? 0.006, d / 2.5); const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 1, curveSegments: p.n ?? 14 }); return g.translate(0, 0, -d / 2 + b);
}
/**
 * A cloth laid over something: `pts` is the way it falls, `d` [width, thickness, ripples]. It is as wide as d[0] across that way, level.
 * Its ends hang in soft folds.
 */
export function drape(p: Part): THREE.BufferGeometry {
  const [w = 0.5, t = 0.012, rip = 0.012] = p.d; const c = new THREE.CatmullRomCurve3((p.pts ?? []).map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'); const L = p.n ?? Math.max(8, (p.pts?.length ?? 2) * 4); const A = 9; const pos: number[] = []; const idx: number[] = [];
  const a = c.getPoint(0); const b = c.getPoint(1); const m = c.getPoint(0.5); const flat = new THREE.Vector3(b.x - a.x, 0, b.z - a.z); if (flat.lengthSq() < 1e-4) flat.set(m.x - a.x, 0, m.z - a.z); if (flat.lengthSq() < 1e-6) flat.set(1, 0, 0); const side = new THREE.Vector3(-flat.z, 0, flat.x).normalize(); const up = new THREE.Vector3();
  for (const s of [1, -1]) for (let i = 0; i <= L; i++) { const q = c.getPoint(i / L); const T = c.getTangent(i / L); up.crossVectors(T, side).normalize().multiplyScalar(-1); const free = Math.abs(T.y); for (let j = 0; j <= A; j++) { const u = j / A * 2 - 1; const fold = Math.sin(u * 9 + i * 0.24) * rip * (0.35 + free) + Math.sin(u * 4.3 + 1 + i * 0.1) * rip * 0.6; const o = (s > 0 ? t : 0) * (Math.abs(u) > 0.99 || i === 0 || i === L ? 0.3 : 1) + fold; const k = u * w / 2 * (1 - 0.05 * free * (0.5 + 0.5 * Math.sin(i * 0.7))); pos.push(q.x + side.x * k + up.x * o, q.y + up.y * o, q.z + side.z * k + up.z * o); } }
  const N = (L + 1) * (A + 1); for (let i = 0; i < L; i++) for (let j = 0; j < A; j++) { const q = i * (A + 1) + j; const r = q + A + 1; idx.push(q, r, q + 1, q + 1, r, r + 1); const e = q + N; const f = r + N; idx.push(e, e + 1, f, e + 1, f + 1, f); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
