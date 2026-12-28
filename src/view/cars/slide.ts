// Sliding side doors: cut out of the finished car, so a closed door costs nothing at all.
import * as THREE from 'three';
import { Mesher, type Body, type P2 } from './mesh';
import { M } from './shader';

/** A door in both sides: rear and front edge, bottom, belt and top; how the edges lean above the belt (z at the top); the inner wall; how far it slides back and steps out. */
export interface Slider { z: P2; y: [low: number, belt: number, top: number]; lean: P2; wall: number; back: number; out: number }
type V = number[]; type Plane = (v: V) => number;
/** Cuts a shape along the door: what stays, and the doors on her side (+x) and the other. */
function cut(g: THREE.BufferGeometry, d: Slider): [stay: V[], left: V[], right: V[]] {
  const [z0, z1] = d.z; const [y0, yb, y1] = d.y; const k0 = (d.lean[0] - z0) / (y1 - yb); const k1 = (d.lean[1] - z1) / (y1 - yb);
  const low: Plane[] = [(v) => v[1]! - y0, (v) => yb - v[1]!, (v) => v[2]! - z0, (v) => z1 - v[2]!]; const high: Plane[] = [(v) => v[1]! - yb, (v) => y1 - v[1]!, (v) => v[2]! - z0 - k0 * (v[1]! - yb), (v) => z1 + k1 * (v[1]! - yb) - v[2]!];
  const [p, n, c] = [g.attributes.position!, g.attributes.normal!, g.attributes.color!]; const out: [V[], V[], V[]] = [[], [], []]; const fan = (to: V[], q: V[]): void => { for (let i = 1; i < q.length - 1; i++) to.push(q[0]!, q[i]!, q[i + 1]!); };
  const part = (q: V[], f: Plane): [V[], V[]] => { const a: V[] = []; const b: V[] = []; q.forEach((v, i) => { const w = q[(i + 1) % q.length]!; const [s, t] = [f(v), f(w)]; (s >= 0 ? a : b).push(v); if (s >= 0 !== t >= 0) { const m = v.map((x, j) => x + (w[j]! - x) * s / (s - t)); a.push(m); b.push(m); } }); return [a, b]; };
  for (let i = 0; i < p.count; i += 3) {
    const q = [0, 1, 2].map((j): V => { const k = i + j; return [p.getX(k), p.getY(k), p.getZ(k), n.getX(k), n.getY(k), n.getZ(k), c.getX(k), c.getY(k), c.getZ(k), c.getW(k)]; }); const side = q[0]![0]! > 0 ? 1 : 2;
    if (!q.every((v) => Math.abs(v[0]!) > (v[1]! > yb ? d.wall - 0.14 : d.wall - 0.05) && v[0]! > 0 === (side === 1))) { out[0].push(...q); continue; }
    let rest = [q]; for (const piece of [low, high]) { const next: V[][] = []; for (let r of rest) { for (const f of piece) { if (r.length < 3) break; const [a, b] = part(r, f); if (b.length > 2) next.push(b); r = a; } if (r.length > 2) fan(out[side], r); } rest = next; } for (const r of rest) fan(out[0], r);
  } return out;
}
function sew(l: V[], extra?: Mesher): THREE.BufferGeometry {
  if (extra) { const e = extra.done(); const [p, n, c] = [e.attributes.position!, e.attributes.normal!, e.attributes.color!]; for (let k = 0; k < p.count; k++) l.push([p.getX(k), p.getY(k), p.getZ(k), n.getX(k), n.getY(k), n.getZ(k), c.getX(k), c.getY(k), c.getZ(k), c.getW(k)]); e.dispose(); }
  const g = new THREE.BufferGeometry(); const P = new Float32Array(l.length * 3); const N = new Int8Array(l.length * 3); const C = new Uint8Array(l.length * 4); l.forEach((v, i) => { for (let j = 0; j < 3; j++) { P[i * 3 + j] = v[j]!; N[i * 3 + j] = Math.round(v[3 + j]! * 127); } for (let j = 0; j < 4; j++) C[i * 4 + j] = Math.round(v[6 + j]! * 255); });
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.computeBoundingSphere(); return g;
}
/** The car with two holes, and its two doors, each with their windows. Edges get a closed rim. */
export function sliders(shell: THREE.BufferGeometry, glass: THREE.BufferGeometry, b: Body, d: Slider): Record<string, THREE.BufferGeometry> {
  const rim = (m: Mesher, s: 1 | -1): void => { const [y0, yb] = d.y; const ys = [0, 0.25, 0.5, 0.75, 1].map((k) => y0 + (yb - 0.02 - y0) * k); for (const z of d.z) m.grid(ys.map((y) => [[s * b.x(z, y), y, z], [s * d.wall, y, z]]), { id: M.second, c: 1, from: [0, 0.7, (d.z[0] + d.z[1]) / 2] }); m.grid([0, 0.33, 0.67, 1].map((k) => { const z = d.z[0] + (d.z[1] - d.z[0]) * k; return [[s * b.x(z, y0), y0, z], [s * d.wall, y0, z]]; }), { id: M.second, c: 1, from: [0, -1, 0] }); };
  const [a, l, r] = cut(shell, d); const [ga, gl, gr] = cut(glass, d); const both = new Mesher(); rim(both, 1); rim(both, -1); const one = new Mesher(); rim(one, 1); const two = new Mesher(); rim(two, -1);
  return { shell: sew(a, both), glass: sew(ga), left: sew(l, one), leftGlass: sew(gl), right: sew(r, two), rightGlass: sew(gr) };
}
