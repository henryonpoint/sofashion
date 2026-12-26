import * as THREE from 'three';
import { lean, PAPERS, RIBBONS, stem, type Bouquet, type Stem } from '../game/bouquet';
import type { Part, Vec3 } from '../game/types';

const D = Math.PI / 180; const LEAF = '#4f9a5f';
const ball = (a: number, b: number, c: number, x: number, y: number, z: number, col: string, n = 7, e?: Vec3): Part => ({ s: 'ball', d: [a, b, c], p: [x, y, z], c: col, n, ...(e ? { e } : {}) });
/** One bloom, its middle near 0,0,0, looking up. */
export function bloom(s: Stem): Part[] {
  const { c, c2 } = s; const around = (n: number, f: (a: number, i: number) => Part): Part[] => Array.from({ length: n }, (_, i) => f((i / n) * 6.283, i));
  switch (s.kind) {
    case 'rose': return [ball(0.052, 0.048, 0.052, 0, -0.045, 0, c, 9), ball(0.042, 0.03, 0.042, 0.006, 0.002, 0.004, c2, 8), ball(0.026, 0.022, 0.026, -0.004, 0.034, 0, c, 7), ...around(3, (a) => ball(0.034, 0.012, 0.03, Math.sin(a) * 0.045, -0.05, Math.cos(a) * 0.045, c, 6, [0, a / D, 24]))];
    case 'tulip': return [ball(0.042, 0.056, 0.042, 0, -0.05, 0, c, 8), ...around(3, (a) => ball(0.026, 0.045, 0.016, Math.sin(a) * 0.024, -0.02, Math.cos(a) * 0.024, c2, 6, [12, a / D, 0]))];
    case 'daisy': return [{ s: 'flat', d: [0.15, 0.15, 0.014], c, shape: 'flower', n: 1, e: [-90, 0, 0] }, { s: 'flat', d: [0.13, 0.13, 0.014], p: [0, 0.008, 0], c, shape: 'flower', n: 1, e: [-90, 36, 0] }, ball(0.026, 0.016, 0.026, 0, 0.006, 0, c2, 8)];
    case 'sun': return [...around(11, (a) => ball(0.018, 0.006, 0.05, Math.sin(a) * 0.07, 0.0, Math.cos(a) * 0.07, c, 5, [0, a / D, 0])), ball(0.05, 0.022, 0.05, 0, -0.012, 0, c2, 10), ball(0.03, 0.016, 0.03, 0, 0.012, 0, '#8a5a34', 7)];
    case 'peony': return [ball(0.066, 0.05, 0.066, 0, -0.045, 0, c, 9), ...around(5, (a) => ball(0.034, 0.03, 0.034, Math.sin(a) * 0.036, -0.012, Math.cos(a) * 0.036, c, 6)), ball(0.032, 0.026, 0.032, 0, 0.012, 0, c2, 7)];
    case 'spike': return Array.from({ length: 6 }, (_, i) => ball(0.03 - i * 0.0032, 0.022, 0.03 - i * 0.0032, 0, -0.08 + i * 0.03, 0, i % 2 ? c2 : c, 6));
    case 'lily': return [...around(6, (a) => ball(0.026, 0.007, 0.058, Math.sin(a) * 0.05, -0.012, Math.cos(a) * 0.05, c, 6, [-26, a / D, 0])), ball(0.012, 0.03, 0.012, 0.01, 0.0, 0, c2, 5), ball(0.012, 0.03, 0.012, -0.012, 0.0, 0.008, c2, 5)];
    case 'berry': return [[0, 0.01, 0], [0.035, -0.02, 0.01], [-0.03, -0.015, 0.02], [0.005, -0.04, -0.035], [-0.012, -0.055, 0.035], [0.03, -0.065, -0.02]].map(([x, y, z], i) => ball(0.021, 0.021, 0.021, x!, y!, z!, i % 3 ? c : c2, 6));
    case 'mist': return Array.from({ length: 11 }, (_, i) => { const a = i * 2.4; const r = 0.018 * Math.sqrt(i) * 1.5; return ball(0.012, 0.012, 0.012, Math.sin(a) * r, 0.02 - r * 0.6, Math.cos(a) * r, c, 5); });
    case 'gum': return Array.from({ length: 8 }, (_, i) => ball(0.026, 0.006, 0.022, (i % 2 ? 0.026 : -0.026), -0.1 + i * 0.022, (i % 3 - 1) * 0.012, i % 2 ? c2 : c, 6, [20, 0, i % 2 ? 24 : -24]));
    case 'fern': return Array.from({ length: 12 }, (_, i) => { const k = 1 - i / 14; return ball(0.034 * k, 0.005, 0.011, (i % 2 ? 0.032 : -0.032) * k, -0.12 + i * 0.014, 0, i % 4 > 1 ? c2 : c, 5, [0, 0, i % 2 ? 26 : -26]); });
    default: return Array.from({ length: 4 }, (_, i): Part => ({ s: 'cone', d: [0.042 - i * 0.007, 0.05], p: [0, -0.12 + i * 0.03, 0], c, n: 7 }));
  }
}
const q = new THREE.Quaternion(); const e = new THREE.Euler(0, 0, 0, 'YXZ'); const v = new THREE.Vector3();
/** The same parts, turned and moved. Solids are written down from their base but turn around their middle (see buildParts). */
export function turned(parts: Part[], by: THREE.Quaternion, at: THREE.Vector3): Part[] {
  const go = (p: readonly number[], mid = 0): Vec3 => { v.set(p[0]!, p[1]! + mid, p[2]!).applyQuaternion(by).add(at); v.y -= mid; return v.toArray() as Vec3; };
  return parts.map((p) => {
    if (p.pts && p.s === 'tube') return { ...p, pts: p.pts.map((x) => go(x)) }; const mid = p.s === 'ball' ? p.d[1] ?? p.d[0]! : p.s === 'box' || p.s === 'cyl' || p.s === 'cone' || p.s === 'cap' ? p.d[1]! / 2 : 0;
    const [a, b, c] = p.e ?? [0, 0, 0]; e.setFromQuaternion(q.setFromEuler(e.set(a * D, b * D, c * D, 'YXZ')).premultiply(by), 'YXZ'); return { ...p, p: go(p.p ?? [0, 0, 0], mid), e: [e.x / D, e.y / D, e.z / D] };
  });
}
/** All stems cross here; below it is the handle. */
export const TIE = 0.17; const REACH = 0.27;
export function stemParts(id: string, i: number): Part[] {
  const s = stem(id); const { a, t } = lean(i); const up = new THREE.Vector3(Math.sin(a) * Math.sin(t * D), Math.cos(t * D), Math.cos(a) * Math.sin(t * D)); const by = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); const far = REACH + (s.kind === 'spike' || s.green ? 0.035 : 0) - (i % 3) * 0.012; const at = up.clone().multiplyScalar(far).add(new THREE.Vector3(0, TIE, 0));
  const low = up.clone().multiplyScalar(-0.1).setY(-TIE).add(new THREE.Vector3(0, TIE, 0)); return [...turned(bloom(s), by, at), { s: 'tube', d: [0.0055], c: LEAF, n: 1, pts: [low.toArray(), [0, TIE, 0], at.toArray()] }, ...(s.green ? [] : turned([ball(0.012, 0.05, 0.004, 0.018, 0, 0, LEAF, 5, [0, 0, -30])], by, up.clone().multiplyScalar(far * 0.62).setY(up.y * far * 0.62 + TIE)))];
}
export const paperParts = (i: number): Part[] => { const p = PAPERS[i]!; return [{ s: 'lathe', d: [9], c: p.c, pts: [[0.04, 0.03], [0.036, TIE - 0.02], [0.05, TIE + 0.02], [0.17, TIE + 0.17], [0.215, TIE + 0.2], [0.165, TIE + 0.155], [0.02, TIE + 0.02]] }, { s: 'lathe', d: [7], c: p.c2, e: [0, 24, 0], pts: [[0.05, TIE + 0.03], [0.185, TIE + 0.215], [0.225, TIE + 0.235], [0.175, TIE + 0.18], [0.03, TIE + 0.03]] }]; };
export const ribbonParts = (i: number): Part[] => { const { c } = RIBBONS[i]!; return [{ s: 'torus', d: [0.042, 0.013], p: [0, TIE, 0], e: [90, 0, 0], c, n: 14 }, { s: 'flat', d: [0.17, 0.12, 0.022], p: [0, TIE + 0.005, 0.062], shape: 'bow', c, n: 4 }, ball(0.018, 0.018, 0.014, 0, TIE - 0.012, 0.075, c, 7), { s: 'box', d: [0.024, 0.11, 0.006], p: [-0.028, TIE - 0.115, 0.062], e: [0, 0, -14], c, r: 0 }, { s: 'box', d: [0.024, 0.09, 0.006], p: [0.028, TIE - 0.095, 0.062], e: [0, 0, 14], c, r: 0 }]; };
/** The whole bouquet in one piece, to carry or to stand somewhere. */
export const bouquetParts = (b: Bouquet): Part[] => [...b.stems.flatMap(stemParts), ...(b.paper < 0 ? [] : paperParts(b.paper)), ...(b.ribbon < 0 ? [] : ribbonParts(b.ribbon))];
