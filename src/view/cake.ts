import * as THREE from 'three';
import { FROSTS, SPONGES, type Cake, type CakeShape, type PipeId, type TopId, type Topping } from '../game/cake';
import type { Part, Vec3 } from '../game/types';
import { outline } from './shapes';

/** Cakes are about 62 cm across and drawn with plain parts, so one can also be carried or put on a shelf. */
const R = 0.31; const H = [0, 0.1, 0.125, 0.225, 0.262] as const; export const TALL = H[4];
/** Points along the edge, evenly spaced, with the way the edge faces. */
function edge(shape: CakeShape, n: number): { x: number; z: number; nx: number; nz: number }[] {
  let pts: THREE.Vector2[];
  if (shape === 'round') pts = Array.from({ length: n }, (_, i) => new THREE.Vector2(Math.cos(i / n * 6.2832) * R, Math.sin(i / n * 6.2832) * R));
  else if (shape === 'square') { const s = new THREE.Shape(); const a = R * 0.92; const r = 0.05; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.absarc(a - r, -a + r, r, -Math.PI / 2, 0, false); s.lineTo(a, a - r); s.absarc(a - r, a - r, r, 0, Math.PI / 2, false); s.lineTo(-a + r, a); s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-a, -a + r); s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5, false); pts = s.getSpacedPoints(n).slice(0, n); }
  else pts = outline(shape).getSpacedPoints(n).slice(0, n).map((p) => p.multiplyScalar(R * 2.12)).map((p) => new THREE.Vector2(p.x, -p.y)); // the drawing's top points away from us
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]!; return s + p.x * q.y - q.x * p.y; }, 0); const f = area > 0 ? 1 : -1;
  return pts.map((p, i) => { const a = pts[(i + n - 1) % n]!; const b = pts[(i + 1) % n]!; const t = b.clone().sub(a).normalize(); return { x: p.x, z: p.y, nx: t.y * f, nz: -t.x * f }; });
}
function slab(shape: CakeShape, y: number, h: number, c: string, k = 1, r = 0.02): Part {
  if (shape === 'round') return { s: 'cyl', d: [R * k, h], p: [0, y, 0], c, r, n: 40 };
  if (shape === 'square') return { s: 'box', d: [R * 1.84 * k, h, R * 1.84 * k], p: [0, y, 0], c, r: Math.min(r * 1.6, h * 0.45) };
  return { s: 'flat', d: [R * 2.12 * k * 0.97, R * 2.12 * k * 0.97, h], p: [0, y + h / 2, 0], e: [-90, 0, 0], shape, c };
}
const drop = (i: number): number => 0.05 + ((i * 7919) % 11) / 11 * 0.075;
export const spongeParts = (c: Cake): Part[] => [slab(c.shape, H[0], H[1], SPONGES[c.sponge]!), slab(c.shape, H[1], H[2] - H[1], '#fff6ea', 1.015, 0.01), slab(c.shape, H[2], H[3] - H[2], SPONGES[c.sponge]!)];
export function frostParts(c: Cake): Part[] {
  const col = FROSTS[c.frost]; if (!col) return []; const n = c.shape === 'round' ? 26 : 30;
  return [slab(c.shape, H[3] - 0.012, H[4] - H[3] + 0.012, col, 1.035), ...edge(c.shape, n).map((q, i): Part => { const l = drop(i); return { s: 'cap', d: [0.028, l + 0.05], p: [q.x + q.nx * 0.002, H[4] - 0.028 - l - 0.03, q.z + q.nz * 0.002], c: col, n: 8 }; })];
}
export function pipeParts(c: Cake): Part[] {
  if (c.pipe === 'none') return []; const col = FROSTS[c.pipeCol]!; const out: Part[] = [];
  const row = (kind: PipeId, y: number, off: number, n: number, k: number): void => {
    for (const [i, q] of edge(c.shape, n).entries()) {
      const x = q.x + q.nx * off; const z = q.z + q.nz * off;
      if (kind === 'kiss') out.push({ s: 'ball', d: [0.034 * k, 0.018 * k, 0.034 * k], p: [x, y - 0.004, z], c: col, n: 10 }, { s: 'ball', d: [0.025 * k, 0.015 * k, 0.025 * k], p: [x, y + 0.017 * k, z], c: col, n: 9 }, { s: 'cone', d: [0.017 * k, 0.036 * k], p: [x, y + 0.034 * k, z], c: col, n: 8 });
      else if (kind === 'pearl') out.push({ s: 'ball', d: [0.0165 * k], p: [x, y - 0.004, z], c: col, n: 9 });
      else if (kind === 'shell') out.push({ s: 'ball', d: [0.022 * k, 0.02 * k, 0.036 * k], p: [x, y - 0.004, z], e: [0, Math.atan2(-q.nz, q.nx) * 57.3 + 14, 0], c: col, n: 10 });
      else if (kind === 'rose') out.push({ s: 'torus', d: [0.024 * k, 0.012 * k], p: [x, y + 0.01, z], e: [90, 0, 0], c: col, n: 14 }, { s: 'torus', d: [0.012 * k, 0.01 * k], p: [x, y + 0.02, z], e: [90, 0, 0], c: col, n: 10 });
      if (kind === 'ruffle' && i === 0) { const m = n * 2; out.push({ s: 'tube', d: [0.0145 * k, 1], pts: edge(c.shape, m).map((e, j) => { const o = off + (j % 2 ? 0.017 : -0.012); return [e.x + e.nx * o, y + (j % 2 ? 0.004 : 0.014), e.z + e.nz * o]; }), c: col, n: 1 }); }
    }
  };
  const many = { none: 0, kiss: 15, pearl: 38, shell: 24, ruffle: 26, rose: 13 }[c.pipe]; row(c.pipe, H[4], -0.032, many, 1); row(c.pipe === 'rose' || c.pipe === 'kiss' ? 'pearl' : c.pipe, 0, 0.012, c.pipe === 'rose' || c.pipe === 'kiss' ? 30 : many + 4, 1.15); return out;
}
const COLS = ['#ff5a92', '#ffd95e', '#8fd3ff', '#9be8cc', '#c58bff', '#ff9d4d'];
/** One topping standing at the origin. */
function plain(id: TopId, seed: number): Part[] {
  const c = COLS[seed % 6]!; const ball = (a: number, b: number, z: number, p: Vec3, col: string, n = 10): Part => ({ s: 'ball', d: [a, b, z], p, c: col, n });
  if (id === 'strawberry') return [{ s: 'cone', d: [0.032, 0.05], p: [0, 0.004, 0], c: '#f23d55', n: 12 }, ball(0.034, 0.017, 0.034, [0, -0.008, 0], '#f23d55', 12), ...[0, 1, 2, 3, 4, 5].map((i): Part => ball(0.0035, 0.0045, 0.0035, [Math.sin(i * 1.05 + 0.3) * (i % 2 ? 0.022 : 0.03), i % 2 ? 0.022 : 0.006, Math.cos(i * 1.05 + 0.3) * (i % 2 ? 0.022 : 0.03)], '#ffe7a0', 5))];
  if (id === 'cherry') return [ball(0.03, 0.029, 0.03, [0, -0.004, 0], '#e0243f', 12), ball(0.007, 0.007, 0.004, [-0.01, 0.034, 0.02], '#ffd0d8', 6), { s: 'tube', d: [0.0038], pts: [[0, 0.05, 0], [0.008, 0.075, 0], [0.026, 0.096, 0]], c: '#4f9a4a', n: 3 }];
  if (id === 'blueberry') return [[0, 0], [0.034, 0.012], [0.012, -0.032]].flatMap(([x, z], i): Part[] => [ball(0.021, 0.02, 0.021, [x!, -0.003, z!], ['#5668d8', '#4757c4', '#6a7be6'][i]!, 10), ball(0.008, 0.004, 0.008, [x!, 0.033, z!], '#35409a', 6)]);
  if (id === 'sprinkles') return Array.from({ length: 9 }, (_, i): Part => { const a = i * 2.4 + seed; const r = 0.014 + Math.sqrt(i) * 0.021; return { s: 'cap', d: [0.0048, 0.024], p: [Math.sin(a) * r, -0.0075, Math.cos(a) * r], e: [90, a * 140, 0], c: COLS[(i + seed) % 6]!, n: 5 }; });
  if (id === 'heart') return [{ s: 'flat', d: [0.062, 0.058, 0.024], p: [0, 0.03, 0], shape: 'heart', c: seed % 2 ? '#ff5a92' : '#ff2e63', n: 6 }];
  if (id === 'star') return [{ s: 'flat', d: [0.07, 0.07, 0.022], p: [0, 0.031, 0], shape: 'star', c: seed % 2 ? '#ffc72e' : '#ffd95e', n: 2 }];
  if (id === 'macaron') return [ball(0.036, 0.016, 0.036, [0, -0.004, 0], c, 14), { s: 'cyl', d: [0.032, 0.011], p: [0, 0.017, 0], c: '#fff6ea', n: 14 }, ball(0.036, 0.016, 0.036, [0, 0.022, 0], c, 14)];
  if (id === 'flower') return [...[0, 1, 2, 3, 4].map((i): Part => ball(0.016, 0.008, 0.016, [Math.sin(i * 1.2566) * 0.021, 0.001, Math.cos(i * 1.2566) * 0.021], ['#ffffff', '#ff9ec4', '#cdb1ff'][seed % 3]!, 8)), ball(0.012, 0.009, 0.012, [0, 0.004, 0], '#ffc72e', 8)];
  if (id === 'candle') return [{ s: 'cyl', d: [0.0085, 0.1], p: [0, -0.005, 0], c, n: 8 }, ...[0.02, 0.05, 0.08].map((y): Part => ({ s: 'cyl', d: [0.0092, 0.009], p: [0, y, 0], c: '#fffaf6', n: 8 })), ball(0.0105, 0.019, 0.0105, [0, 0.1, 0], '#ffb52e', 8), ball(0.006, 0.01, 0.008, [0, 0.102, 0.005], '#fff3c4', 6)];
  if (id === 'choc') return [{ s: 'box', d: [0.062, 0.07, 0.015], p: [0, -0.012, 0], e: [-14, 0, 6], c: '#6b3b2c', r: 0.004 }, ...[[-0.014, 0.012], [0.014, 0.012], [-0.014, 0.038], [0.014, 0.038]].map(([x, y]): Part => ({ s: 'box', d: [0.021, 0.019, 0.016], p: [x!, y! - 0.006, 0.002], e: [-14, 0, 6], c: '#8a5240', r: 0.003 }))];
  if (id === 'lemon') return [{ s: 'cyl', d: [0.037, 0.011], p: [0, 0.018, 0], e: [68, 0, 0], c: '#ffcf33', n: 18 }, { s: 'cyl', d: [0.031, 0.0125], p: [0, 0.018, 0], e: [68, 0, 0], c: '#fff6c4', n: 18 }, ...[0, 60, 120].map((z): Part => ({ s: 'box', d: [0.054, 0.0045, 0.0045], p: [0, 0.028, 0.0065], e: [-22, 0, z], c: '#ffcf33', r: 0 }))];
  return [{ s: 'flat', d: [0.09, 0.066, 0.024], p: [0, 0.03, 0], shape: 'bow', c: ['#ff5a92', '#8fd3ff', '#cdb1ff', '#ffb52e'][seed % 4]!, n: 5 }, ball(0.012, 0.012, 0.014, [0, 0.018, 0], '#fff6fa', 8)];
}
/** Things that lie flat look right standing up on top, and stuck on with their face outwards on the side. */
const FACE = new Set<TopId>(['heart', 'star', 'bow', 'lemon', 'choc']);
const BIG = 1.28; const D = Math.PI / 180; const UP = new THREE.Vector3(0, 1, 0);
/** A topping where she put it. */
export function topParts(t: Topping): Part[] {
  const side = t.n[1] < 0.5; const yaw = Math.atan2(t.n[0], t.n[2]); const q = new THREE.Quaternion(); const lift = new THREE.Vector3();
  if (side && FACE.has(t.id)) { q.setFromAxisAngle(UP, yaw); lift.set(0, -0.03, 0.008).applyQuaternion(q); } else if (side) q.setFromAxisAngle(UP, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); else q.setFromAxisAngle(UP, FACE.has(t.id) ? ((t.seed % 7) - 3) * 0.12 : t.seed);
  return plain(t.id, t.seed).map((p): Part => ({ ...p, d: p.d.map((v, i) => (p.s === 'tube' && i ? v : v * BIG)), ...(p.p ? { p: p.p.map((v) => v * BIG) as Vec3 } : {}), ...(p.pts ? { pts: p.pts.map((q) => q.map((v) => v * BIG)) } : {}) })).map((p) => {
    const mid = p.s === 'box' || p.s === 'cyl' || p.s === 'cone' || p.s === 'cap' ? p.d[1]! / 2 : p.s === 'ball' ? p.d[1] ?? p.d[0]! : 0; const at = new THREE.Vector3(...(p.p ?? [0, 0, 0])); at.y += mid; at.applyQuaternion(q).add(lift); at.x += t.at[0]; at.y += t.at[1] - mid; at.z += t.at[2];
    const e = new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((p.e?.[0] ?? 0) * D, (p.e?.[1] ?? 0) * D, (p.e?.[2] ?? 0) * D, 'YXZ'))), 'YXZ'); return { ...p, p: at.toArray() as Vec3, e: [e.x / D, e.y / D, e.z / D] as Vec3 };
  });
}
export const PLATE: Part[] = [{ s: 'cyl', d: [0.37, 0.018], p: [0, -0.018, 0], c: '#ffffff', r: 0.008, n: 32 }, { s: 'torus', d: [0.365, 0.009], p: [0, -0.006, 0], e: [90, 0, 0], c: 'gold', n: 36 }];
/** The whole cake on its plate. */
export const cakeParts = (c: Cake): Part[] => [...PLATE, ...spongeParts(c), ...frostParts(c), ...pipeParts(c), ...c.tops.flatMap(topParts)];
