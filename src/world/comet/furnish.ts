import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Part } from '../../game/types';
import { FINISHES } from '../../game/restyle';
import { buildProp } from '../../view/build';
import { paint, toyMade } from '../../view/material';
import type { Play } from '../play';

type P2 = [number, number]; const { sin, cos, PI, abs, max, min, atan2, hypot } = Math; const R = PI / 180;
export const VELVET = '#d65f7e'; export const GOLD = '#f0c26a'; export const CREAM = '#fbeee2'; export const NIGHT = '#2f3472';
const own = (g: THREE.BufferGeometry, hex: string, f: string): THREE.BufferGeometry => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); paint(q, hex); const c = q.attributes.color!; const id = f ? FINISHES.indexOf(f as (typeof FINISHES)[number]) + 1 : 0; for (let i = 0; i < c.count; i++) c.setW(i, id / 255); return q; };
/** An outline [out from the middle, up] pulled along part of a circle that is open towards +z. `bend` may move each point. */
function round(line: P2[], half: number, steps: number, bend: (r: number, y: number, a: number, k: number) => P2, caps = true): THREE.BufferGeometry {
  const pos: number[] = []; const idx: number[] = []; const m = line.length; const at = (i: number): number => -half + (2 * half * i) / steps;
  for (let i = 0; i <= steps; i++) { const a = at(i); line.forEach(([r0, y0], j) => { const [r, y] = bend(r0, y0, a, j); pos.push(-sin(a * R) * r, y, -cos(a * R) * r); }); }
  for (let i = 0; i < steps; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j; idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (!caps) return g; const list = [g.toNonIndexed()]; g.dispose();
  // Close both ends with a flat face.
  for (const [i, s] of [[0, 1], [steps, -1]] as const) { const q = line.map((_, j) => new THREE.Vector3().fromArray(pos, (i * m + j) * 3)); const c = q.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(m); const v: number[] = []; for (let j = 0; j < m - 1; j++) for (const p of s > 0 ? [c, q[j]!, q[j + 1]!] : [c, q[j + 1]!, q[j]!]) v.push(p.x, p.y, p.z); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); e.computeVertexNormals(); list.push(e); }
  const out = mergeGeometries(list)!; list.forEach((q) => q.dispose()); return out;
}
/** A round velvet seat with a tall channeled back, for a booth (`r` about 0.75) or, small, for a chair. */
export function banquette(r: number, deep: number, high: number, half: number, flutes: number, col: string, low = 0.72): THREE.BufferGeometry[] {
  const b = r + deep; const line: P2[] = [[r + 0.02, 0.12], [r - 0.01, 0.2], [r - 0.012, 0.4], [r + 0.02, 0.455], [r + 0.08, 0.475], [b - 0.1, 0.465], [b - 0.05, 0.5], [b - 0.045, 0.62], [b - 0.02, high * 0.8], [b + 0.0, high - 0.05], [b + 0.04, high], [b + 0.1, high - 0.02], [b + 0.13, high - 0.09], [b + 0.13, 0.12]];
  const fall = (a: number): number => 1 - (1 - low) * Math.pow(min(1, abs(a) / half), 3.2);
  const seat = round(line, half, flutes * 3, (x, y, a, k) => { const f = abs(cos((a + half) / (2 * half) * flutes * PI)); const yy = y > 0.5 ? 0.5 + (y - 0.5) * fall(a) : y; return [k >= 6 && k <= 10 ? x + (1 - f) * 0.0 + (f ** 3) * 0.035 : x, yy]; });
  const foot = round([[r + 0.05, 0], [r + 0.05, 0.12], [b + 0.1, 0.12], [b + 0.1, 0]], half - 2, max(8, flutes), (x, y) => [x, y]);
  // Deep shade in every channel and under the seat, and a soft light on the rolls and along the top.
  const skin = own(seat, col, 'velvet'); const q = skin.attributes.position!; const c = skin.attributes.color!; for (let i = 0; i < q.count; i++) { const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i); const a = atan2(-x, -z) / R; const d = hypot(x, z); const f = abs(sin((a + half) / (2 * half) * flutes * PI)); const back = d > b - 0.09 && y > 0.49; const k = (back ? 0.62 + 0.46 * f ** 0.6 : 0.96) * (y < 0.3 ? 0.72 : 1) * (back ? 0.86 + 0.2 * min(1, (y - 0.5) / (high - 0.5)) : 1); c.setXYZ(i, min(1, c.getX(i) * k), min(1, c.getY(i) * k), min(1, c.getZ(i) * k)); }
  return [skin, own(foot, GOLD, 'metal')];
}
/** A tablecloth that falls in soft folds, with a thin plate of gold light at the rim. */
export function cloth(r: number, top: number, hem: number, folds: number, col = CREAM): THREE.BufferGeometry[] {
  const n = folds * 6; const pos: number[] = []; const idx: number[] = []; const rows = [[0, 0], [1, 0], [1.02, 0.012], [1.03, 0.05], [1.05, 0.25], [1.08, 0.6], [1.12, 1]] as const; const m = rows.length;
  for (let i = 0; i <= n; i++) { const a = i / n * PI * 2; for (const [k, d] of rows) { const w = d ** 0.7 * 0.075 * cos(a * folds + sin(a * 3) * 0.7) * (d > 0.03 ? 1 : 0); const q = r * k + w; pos.push(sin(a) * q, top - (top - hem) * d - (d === 1 ? 0.012 * cos(a * folds) : 0), cos(a) * q); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j; idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return [own(g, col, '')];
}
/** A grand piano in ivory lacquer. The keys look towards +z; the lid opens to the left. */
export function piano(): THREE.BufferGeometry[] {
  const s = new THREE.Shape(); s.moveTo(-0.72, 0.62); s.lineTo(0.72, 0.62); s.lineTo(0.72, 0.28); s.bezierCurveTo(0.74, -0.2, 0.36, -0.22, 0.3, -0.62); s.bezierCurveTo(0.24, -1.08, -0.1, -1.22, -0.4, -1.16); s.bezierCurveTo(-0.66, -1.1, -0.72, -0.9, -0.72, -0.6); s.closePath();
  const slab = (d: number, y: number, k = 1): THREE.BufferGeometry => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }).scale(k, -k, 1).rotateX(-PI / 2).translate(0, y, 0);
  const flat = new THREE.ShapeGeometry(s, 10).scale(0.94, -0.94, 1); const ix = flat.index!; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, t); } flat.computeVertexNormals(); flat.rotateX(-PI / 2);
  const lid = slab(0.028, 0).translate(0.72, 0, 0).rotateZ(38 * R).translate(-0.72, 0.985, 0);
  const parts: Part[] = [{ s: 'box', d: [1.42, 0.03, 0.2], p: [0, 0.83, 0.52], c: '#4a2b36', r: 0 }, { s: 'box', d: [1.26, 0.022, 0.14], p: [0, 0.862, 0.6], c: '#fffdf8', r: 0 }, ...Array.from({ length: 17 }, (_, i): Part => ({ s: 'box', d: [0.034, 0.016, 0.085], p: [-0.58 + i * 0.0725, 0.884, 0.57], c: '#2b2440', r: 0 })).filter((_, i) => i % 7 !== 2 && i % 7 !== 6), { s: 'box', d: [0.09, 0.09, 0.24], p: [0.675, 0.83, 0.54], c: '#fff6ea', f: 'gloss', r: 0.015, mir: 'x' }, { s: 'box', d: [0.72, 0.24, 0.02], p: [0, 0.99, 0.2], e: [-16, 0, 0], c: '#fff6ea', f: 'gloss', r: 0.008 }, { s: 'box', d: [0.24, 0.18, 0.008], p: [0.13, 1.03, 0.216], e: [-16, 0, 0], c: '#fffdf4', r: 0, mir: 'x' }, { s: 'cyl', d: [0.016, 0.72], p: [0.38, 0.95, -0.35], e: [0, 0, 24], c: GOLD, n: 6, f: 'metal' }, ...([[-0.56, 0.4], [0.56, 0.4], [-0.2, -0.86]] as const).flatMap(([x, z]): Part[] => [{ s: 'cyl', d: [0.04, 0.62, 0.075], p: [x, 0.06, z], c: '#fff6ea', n: 10, f: 'gloss' }, { s: 'ball', d: [0.045, 0.035, 0.045], p: [x, 0, z], c: GOLD, n: 8, f: 'metal' }]), { s: 'box', d: [0.03, 0.5, 0.03], p: [0.07, 0.14, 0.3], c: GOLD, r: 0, mir: 'x', f: 'metal' }, { s: 'box', d: [0.24, 0.03, 0.12], p: [0, 0.1, 0.34], c: GOLD, r: 0, f: 'metal' }];
  return [own(slab(0.25, 0.66), '#fff6ea', 'gloss'), own(slab(0.02, 0.655, 1.012), GOLD, 'metal'), own(flat.translate(0, 0.915, 0), '#8f6230', 'gloss'), own(lid, '#fff6ea', 'gloss'), ...bake(parts)];
}
/** Turns parts into plain shapes that can be joined with the rest. Groups with their own look are left out. */
export function bake(parts: Part[], at: [number, number, number] = [0, 0, 0], ry = 0, k = 1): THREE.BufferGeometry[] {
  const o = buildProp({ parts }); const m = new THREE.Matrix4().makeRotationY(ry * R).scale(new THREE.Vector3(k, k, k)).setPosition(...at); return o.children.filter((c) => !c.userData.g).map((c) => { const g = (c as THREE.Mesh<THREE.BufferGeometry>).geometry; const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); return q.applyMatrix4(m); });
}
/** One thing for everything that stands still. */
export class Pile {
  private l: THREE.BufferGeometry[] = [];
  put(l: THREE.BufferGeometry[], x: number, z: number, ry = 0, y = 0, k = 1): this { const m = new THREE.Matrix4().makeRotationY(ry * R).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z); for (const g of l) this.l.push(g.applyMatrix4(m)); return this; }
  done(g: Play): THREE.Mesh { for (const q of this.l) for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); const all = mergeGeometries(this.l)!; for (const q of this.l) q.dispose(); this.l = []; return g.add(new THREE.Mesh(all, toyMade)); }
}

// ---------- on the table ----------
/** A napkin folded into a swan. */
export const swan = (x: number, y: number, z: number, c = '#ffd7de'): Part[] => [{ s: 'cone', d: [0.075, 0.09], p: [x, y, z], c, n: 5 }, { s: 'tube', d: [0.014], pts: [[x, y + 0.04, z + 0.03], [x, y + 0.1, z + 0.065], [x, y + 0.15, z + 0.045], [x, y + 0.155, z + 0.085]], c, n: 2 }, { s: 'cone', d: [0.05, 0.12], p: [x + 0.04, y + 0.03, z - 0.03], e: [-30, 0, -24], c, n: 4 }, { s: 'cone', d: [0.05, 0.12], p: [x - 0.04, y + 0.03, z - 0.03], e: [-30, 0, 24], c, n: 4 }];
/** Plate, cutlery and glass for one, seen from a chair behind (-z). The white plate goes away with the swan: the dish stands on the golden one. `side`: cutlery only on that side, where two places are close together. */
export const place = (withSwan: boolean, n = 32, side = 0): Part[] => [{ s: 'cyl', d: [0.141, 0.01], c: '#d9a748', n, r: 0, f: 'metal' }, ...(withSwan ? [{ s: 'cyl', d: [0.125, 0.012], p: [0, 0.008, 0], c: '#fffaf4', n, r: 0, f: 'gloss' } as Part] : []), ...[-0.185, -0.205, 0.19].filter((x) => x * side >= 0).map((x): Part => ({ s: 'box', d: [0.011, 0.006, 0.17], p: [x, 0.002, 0], c: GOLD, r: 0, f: 'metal' })), ...(withSwan ? swan(0, 0.02, 0) : [])];
/** A tall glass of lemonade with a straw, as one sees it from across the room. */
export const tumbler = (x: number, z: number, juice?: string, n = 9): Part[] => [{ s: 'cyl', d: [0.031, 0.004], p: [x, 0, z], c: GOLD, n, r: 0 }, { s: 'lathe', d: [n], p: [x, 0.004, z], pts: [[0.023, 0], [0.029, 0.118]], c: '#eaf6ff', g: 'glass' }, ...(juice ? [{ s: 'lathe', d: [n], p: [x, 0.006, z], pts: [[0.021, 0], [0.025, 0.084], [0.0001, 0.084]], c: juice, g: 'glow' } as Part, { s: 'tube', d: [0.0032], pts: [[x - 0.008, 0.06, z], [x + 0.014, 0.158, z]], c: '#ff8fa8', n: 1 } as Part] : [])];
/** A candle in cut glass with a small flower next to it. */
export const candle: Part[] = [{ s: 'cyl', d: [0.05, 0.012], c: GOLD, n: 14, f: 'metal' }, { s: 'cyl', d: [0.02, 0.07], p: [0, 0.01, 0], c: '#fff6e4', n: 9 }, { s: 'ball', d: [0.011, 0.024, 0.011], p: [0, 0.082, 0], c: '#ffdf8e', n: 6, g: 'glow' }, { s: 'lathe', d: [10], pts: [[0.036, 0.012], [0.046, 0.05], [0.04, 0.14]], c: '#ffe9d0', g: 'glass' }, ...[0, 1, 2].flatMap((i): Part[] => { const [x, z] = [Math.sin(i * 2.1) * 0.1, Math.cos(i * 2.1) * 0.1]; return [...[0, 1, 2, 3, 4].map((k): Part => ({ s: 'ball', d: [0.0155, 0.009, 0.0155], p: [x + Math.sin(k * 1.257 + i) * 0.017, 0.012, z + Math.cos(k * 1.257 + i) * 0.017], c: ['#f7a8b8', '#fff1ea', '#f0889e'][i]!, n: 7 })), { s: 'ball', d: [0.009, 0.008, 0.009], p: [x, 0.018, z], c: '#ffd873', n: 6 }, { s: 'ball', d: [0.03, 0.004, 0.013], p: [Math.sin(i * 2.1 + 0.42) * 0.112, 0.004, Math.cos(i * 2.1 + 0.42) * 0.112], e: [0, i * 100, 0], c: '#7fb08a', n: 9 }]; })];

/** Joins still things that share a look, so that they are drawn at once. */
export function fuse(g: Play, l: THREE.Group[]): THREE.Group {
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>(); for (const o of l) { o.updateMatrixWorld(true); o.traverse((m) => { if (!(m instanceof THREE.Mesh)) return; const mat = m.material as THREE.Material; const q = (m.geometry as THREE.BufferGeometry).index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrixWorld); by.set(mat, [...(by.get(mat) ?? []), q]); }); g.drop(o); }
  const out = new THREE.Group(); for (const [mat, q] of by) { const keep = Object.keys(q[0]!.attributes).filter((k) => q.every((x) => x.attributes[k])); for (const x of q) for (const k of Object.keys(x.attributes)) if (!keep.includes(k)) x.deleteAttribute(k); const m = new THREE.Mesh(mergeGeometries(q)!, mat); q.forEach((x) => x.dispose()); out.add(m); } return g.add(out);
}
