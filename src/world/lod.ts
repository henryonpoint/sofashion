import * as THREE from 'three';

/** Simpler versions of people for when they are small on the screen. Only the list of triangles is new: points, colours and bones are shared with the full version. */
const lows = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>(); const fulls = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/** Clothes are many pieces in one shape. A badge, a letter or a button is smaller than the cube and would turn into scraps: for each point of such a piece, its own finer cube and the piece it belongs to. */
function trims(g: THREE.BufferGeometry, cell: number): { of: Int32Array; size: Float32Array } | null {
  const ix = g.index?.array; if (!ix || !g.getAttribute('colA')) return null; const P = g.getAttribute('position'); const n = P.count; const f = Uint32Array.from({ length: n }, (_, i) => i); const top = (i: number): number => { while (f[i] !== i) i = f[i] = f[f[i]!]!; return i; };
  for (let i = 0; i < ix.length; i += 3) { const a = top(ix[i]!); f[top(ix[i + 1]!)] = a; f[top(ix[i + 2]!)] = a; } const box = new Map<number, number[]>();
  for (let i = 0; i < n; i++) { const k = top(i); const v = [P.getX(i), P.getY(i), P.getZ(i)]; const b = box.get(k); if (!b) box.set(k, [...v, ...v]); else for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d]!, v[d]!); b[d + 3] = Math.max(b[d + 3]!, v[d]!); } }
  const of = new Int32Array(n).fill(-1); const size = new Float32Array(n).fill(cell); for (let i = 0; i < n; i++) { const k = top(i); const b = box.get(k)!; const e = Math.max(b[3]! - b[0]!, b[4]! - b[1]!, b[5]! - b[2]!); const up = (b[1]! + b[4]!) / 2; /* shoes and hands stay as simple as they were */ if (e < 0.11 && up > 0.2 && Math.abs(b[0]! + b[3]!) < 0.44) { of[i] = k; size[i] = Math.min(cell, e / (e < 0.03 ? 3.5 : e < 0.05 ? 7 : 12) * cell / 0.037); } } return { of, size };
}
/** Clothes and faces: points in the same little cube, with the same colour and facing the same way, become one. */
function merge(g: THREE.BufferGeometry, cell: number): Uint32Array {
  const P = g.getAttribute('position'); const N = g.getAttribute('normal'); const C = g.getAttribute('colA') ?? g.getAttribute('tint') ?? (g.index ? null : g.getAttribute('color')); const at = new Map<string, number>(); const to = new Uint32Array(P.count);
  const own = trims(g, cell); let s = cell; const c = (v: number): number => Math.round(v / s); const side = (x: number, y: number, z: number): number => { const a = Math.abs(x); const b = Math.abs(y); const d = Math.abs(z); return a >= b && a >= d ? (x > 0 ? 0 : 1) : b >= d ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
  for (let i = 0; i < P.count; i++) {
    if (own) s = own.size[i]!; const k = `${own && own.of[i]! >= 0 ? `${own.of[i]}:` : ''}${c(P.getX(i))},${c(P.getY(i))},${c(P.getZ(i))},${side(N.getX(i), N.getY(i), N.getZ(i))}${C ? `,${Math.round(C.getX(i) * 6)}${Math.round(C.getY(i) * 6)}${Math.round(C.getZ(i) * 6)}` : ''}`;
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
  const ix = g.index?.array ?? Uint32Array.from({ length: g.getAttribute('position').count }, (_, i) => i); const to = g.getAttribute('across') ? rings(g, fine > 1.5 ? 4 : 2) : merge(g, g.getAttribute('rest') ? 0.028 * Math.max(1, fine) : 0.037 * fine);
  const out: number[] = []; for (let i = 0; i < ix.length; i += 3) { const a = to[ix[i]!]!; const b = to[ix[i + 1]!]!; const d = to[ix[i + 2]!]!; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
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
