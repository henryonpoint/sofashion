import * as THREE from 'three';
import { outline, pieces, sewn } from './trim';

/** Simpler versions of people for when they are small on the screen. Only the list of triangles is new: points, colours and bones are shared with the full version. */
const lows = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>(); const fulls = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/** What is sewn on (letters, badges, buttons) would turn into scraps in a cube, so it is made simpler by its outline, once for people near and once for people far away. Cloth right under it stays close to its true shape, or the letters would sink into it. */
const signs = new WeakMap<THREE.BufferGeometry, Map<number, { on: Uint8Array; tris: number[]; boxes: number[][] } | null>>();
function trims(g: THREE.BufferGeometry, eps: number): { on: Uint8Array; tris: number[]; boxes: number[][] } | null {
  const ix = g.index?.array; if (!ix || !g.getAttribute('colA')) return null; let m = signs.get(g); if (!m) signs.set(g, m = new Map()); const was = m.get(eps); if (was !== undefined) return was;
  const P = g.getAttribute('position'); const pos = P.array; const l = pieces(pos, ix).filter((q) => sewn(q, pos)); const on = new Uint8Array(P.count); const tris: number[] = []; for (const p of l) { for (const i of p.pts) on[i] = 1; for (const i of outline(pos, p, eps * (p.box[3] - p.box[0] > 0.2 ? 1.6 : 1))) tris.push(i); }
  const r = l.length ? { on, tris, boxes: l.map((p) => p.box) } : null; m.set(eps, r); return r;
}
/** Clothes and faces: points in the same little cube, with the same colour and facing the same way, become one. */
function merge(g: THREE.BufferGeometry, cell: number, own: ReturnType<typeof trims>): Uint32Array {
  const P = g.getAttribute('position'); const N = g.getAttribute('normal'); const C = g.getAttribute('colA') ?? g.getAttribute('tint') ?? (g.index ? null : g.getAttribute('color')); const at = new Map<string, number>(); const to = new Uint32Array(P.count);
  let s = cell; const fine = Math.min(cell, cell > 0.05 ? 0.046 : 0.034); /** Under a print, or beside its edge. */ const under = (x: number, y: number, z: number): boolean => { for (const b of own!.boxes) if (x > b[0]! - 0.03 && x < b[3]! + 0.03 && y > b[1]! - 0.03 && y < b[4]! + 0.03 && z > b[2]! - 0.03 && z < b[5]! + 0.03) return true; return false; }; const c = (v: number): number => Math.round(v / s); const hand = !!g.getAttribute('rest') && cell > 0.036; const side = (x: number, y: number, z: number): number => { const a = Math.abs(x); const b = Math.abs(y); const d = Math.abs(z); return a >= b && a >= d ? (x > 0 ? 0 : 1) : b >= d ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
  for (let i = 0; i < P.count; i++) {
    if (own) { if (own.on[i]) { to[i] = i; continue; } s = fine < cell && under(P.getX(i), P.getY(i), P.getZ(i)) ? fine : cell; } else if (hand) s = Math.abs(P.getX(i)) > 0.22 ? 0.035 : cell; const k = `${s},${c(P.getX(i))},${c(P.getY(i))},${c(P.getZ(i))},${side(N.getX(i), N.getY(i), N.getZ(i))}${C ? `,${Math.round(C.getX(i) * 6)}${Math.round(C.getY(i) * 6)}${Math.round(C.getZ(i) * 6)}` : ''}`;
    const h = at.get(k); if (h === undefined) { at.set(k, i); to[i] = i; } else to[i] = h;
  } return to;
}
/** Hair: every lock is a tube of rings. Keep one ring in `step`. */
function rings(g: THREE.BufferGeometry, step: number): Uint32Array {
  const ix = g.index!.array; const to = Uint32Array.from({ length: g.getAttribute('position').count }, (_, i) => i); let q = 0;
  const low = (k: number): number => Math.min(...ix.slice(k, k + 6)); const high = (k: number): number => Math.max(...ix.slice(k, k + 6));
  while (q < ix.length) {
    const v = low(q); const S = high(q) - v - 1; if (S < 3) break; let rows = 1; while (q < ix.length && low(q) === v + (rows - 1) * S) { q += S * 6; rows++; }
    for (let r = 1; r < rows - 1; r++) if (r % step) for (let w = 0; w < S; w++) to[v + r * S + w] = v + (r - r % step) * S + w;
  } return to;
}
function simpler(g: THREE.BufferGeometry, fine: number): THREE.BufferGeometry {
  const ix = g.index?.array ?? Uint32Array.from({ length: g.getAttribute('position').count }, (_, i) => i); const own = fine < 0.5 ? null : trims(g, fine > 1.5 ? 0.0022 : 0.0011); const to = g.getAttribute('across') ? rings(g, fine > 1.5 ? 4 : 2) : merge(g, g.getAttribute('rest') ? 0.028 * Math.max(1, fine) : 0.037 * fine, own);
  const out: number[] = own ? [...own.tris] : []; for (let i = 0; i < ix.length; i += 3) { if (own?.on[ix[i]!]) continue; const a = to[ix[i]!]!; const b = to[ix[i + 1]!]!; const d = to[ix[i + 2]!]!; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  const l = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) l.setAttribute(k, a); l.setIndex(out); l.boundingBox = g.boundingBox; l.boundingSphere = g.boundingSphere; return l;
}
/** Outdoors on a low wide screen everything is tiny: a place may ask for even simpler people while that lasts, and sets it back to 1. */
export const lod = { coarse: 1 };
/** Give everything on this body (or, above 1.5, in this part of a place) its simple or its full shape. Cheap to call every frame. `fine`: below 1 keeps more of the clothes, for people seen up close. */
export function detail(body: THREE.Object3D, full: boolean, fine = 1): void {
  const k = Math.max(fine, lod.coarse); body.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; const g = fulls.get(m.geometry) ?? m.geometry;
    if (full) { m.geometry = g; return; }
    if ((g.index?.count ?? (k > 1.5 ? g.getAttribute('position').count : 0)) < (k > 1.5 ? 1500 : 9000)) { m.geometry = g; return; }
    let l = lows.get(g); if (!l) { const all = l = new Map(); lows.set(g, all); g.addEventListener('dispose', () => { for (const q of all.values()) q.dispose(); lows.delete(g); }); }
    let q = l.get(k); if (!q) { q = simpler(g, k); l.set(k, q); fulls.set(q, g); } m.geometry = q;
  });
}
