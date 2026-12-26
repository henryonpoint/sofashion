import * as THREE from 'three';

/** Simpler versions of people for when they are small on the screen. Only the list of triangles is new: points, colours and bones are shared with the full version. */
const lows = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>(); const fulls = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/** Clothes and faces: points in the same little cube, with the same colour and facing the same way, become one. */
function merge(g: THREE.BufferGeometry, cell: number): Uint32Array {
  const P = g.getAttribute('position'); const N = g.getAttribute('normal'); const C = g.getAttribute('colA') ?? g.getAttribute('tint'); const at = new Map<string, number>(); const to = new Uint32Array(P.count);
  const c = (v: number): number => Math.round(v / cell); const side = (x: number, y: number, z: number): number => { const a = Math.abs(x); const b = Math.abs(y); const d = Math.abs(z); return a >= b && a >= d ? (x > 0 ? 0 : 1) : b >= d ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; };
  for (let i = 0; i < P.count; i++) {
    const k = `${c(P.getX(i))},${c(P.getY(i))},${c(P.getZ(i))},${side(N.getX(i), N.getY(i), N.getZ(i))}${C ? `,${Math.round(C.getX(i) * 6)}${Math.round(C.getY(i) * 6)}${Math.round(C.getZ(i) * 6)}` : ''}`;
    const h = at.get(k); if (h === undefined) { at.set(k, i); to[i] = i; } else to[i] = h;
  } return to;
}
/** Hair: every lock is a tube of rings. Leave out every second ring. */
function rings(g: THREE.BufferGeometry): Uint32Array {
  const ix = g.index!.array; const to = Uint32Array.from({ length: g.getAttribute('position').count }, (_, i) => i); let q = 0;
  const low = (k: number): number => Math.min(...ix.slice(k, k + 6)); const high = (k: number): number => Math.max(...ix.slice(k, k + 6));
  while (q < ix.length) {
    const v = low(q); const S = high(q) - v - 1; if (S < 3) break; let rows = 1; while (q < ix.length && low(q) === v + (rows - 1) * S) { q += S * 6; rows++; }
    for (let r = 1; r < rows - 1; r += 2) for (let w = 0; w < S; w++) to[v + r * S + w] = v + (r - 1) * S + w;
  } return to;
}
function simpler(g: THREE.BufferGeometry, fine: number): THREE.BufferGeometry {
  const ix = g.index!.array; const to = g.getAttribute('across') ? rings(g) : merge(g, g.getAttribute('rest') ? 0.028 : 0.037 * fine);
  const out: number[] = []; for (let i = 0; i < ix.length; i += 3) { const a = to[ix[i]!]!; const b = to[ix[i + 1]!]!; const d = to[ix[i + 2]!]!; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  const l = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) l.setAttribute(k, a); l.setIndex(out); l.boundingBox = g.boundingBox; l.boundingSphere = g.boundingSphere; return l;
}
/** Give everything on this body its simple or its full shape. Cheap to call every frame. `fine`: below 1 keeps more of the clothes, for people seen up close. */
export function detail(body: THREE.Object3D, full: boolean, fine = 1): void {
  body.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; const g = m.geometry; const was = fulls.get(g);
    if (full) { if (was) m.geometry = was; return; }
    if (was || (g.index?.count ?? 0) < 9000) return;
    let l = lows.get(g); if (!l) { l = simpler(g, fine); lows.set(g, l); fulls.set(l, g); const low = l; g.addEventListener('dispose', () => { low.dispose(); lows.delete(g); }); } m.geometry = l;
  });
}
