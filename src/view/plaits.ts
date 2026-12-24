import * as THREE from 'three';
import type { HairPart } from './girl';

/** Slim braids are three fine strands each. From across a room one beaded strand looks the same and costs a tenth, so swap them. Returns the rest of the hair and the finished beads. */
export function beads(p: HairPart): { rest: HairPart; beads: HairPart | null } {
  const g = p.geo; const names = ['position', 'normal', 'tan', 'data', 'across', 'who'] as const; const src = names.map((n) => g.getAttribute(n));
  const start: number[] = []; let v = 0; for (const [r, s] of p.locks) { start.push(v); v += r * s; }
  const braid = new Set<number>(); for (let i = 0; i + 2 < p.locks.length; i++) { const [r, s] = p.locks[i]!; if (s === 5 && r >= 28 && p.locks[i + 1]![0] === r && p.locks[i + 2]![0] === r && p.locks[i + 1]![1] === 5 && p.locks[i + 2]![1] === 5) { for (const k of [0, 1, 2]) braid.add(i + k); i += 2; } }
  if (!braid.size) return { rest: p, beads: null };
  const P = src[0]!.array; const D = src[3]!.array; const W = src[5]!.array; const pos: number[] = []; const nrm: number[] = []; const tan: number[] = []; const data: number[] = []; const across: number[] = []; const who: number[] = []; const ix: number[] = []; const locks: HairPart['locks'] = [];
  const S = 4; const c = new THREE.Vector3(); const t = new THREE.Vector3(); const x = new THREE.Vector3(); const y = new THREE.Vector3(); const o = new THREE.Vector3();
  const all = [...braid]; for (let b = 0; b < all.length; b += 3) {
    const r = p.locks[all[b]!]![0]; const mid = Array.from({ length: r }, (_, i) => { const m = new THREE.Vector3(); for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const q = (start[all[b + k]!]! + i * 5 + j) * 3; m.x += P[q]! / 15; m.y += P[q + 1]! / 15; m.z += P[q + 2]! / 15; } return m; });
    const wide = mid.map((m, i) => { let w = 0; for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const q = (start[all[b + k]!]! + i * 5 + j) * 3; w = Math.max(w, Math.hypot(P[q]! - m.x, P[q + 1]! - m.y, P[q + 2]! - m.z)); } return w; }).map((_, i, a) => { let w = 0; let n = 0; for (let e = Math.max(0, i - 3); e <= Math.min(r - 1, i + 3); e++) { w += a[e]!; n++; } return w / n; });
    const bumps = r >= 50 ? 12 : 5; const R = bumps * 2 + 1; const v0 = pos.length / 3;
    for (let i = 0; i < R; i++) {
      const f = i / (R - 1) * (r - 1); const a = Math.floor(f); const e = Math.min(r - 1, a + 1); c.copy(mid[a]!).lerp(mid[e]!, f - a); t.copy(mid[Math.min(r - 1, a + 2)]!).sub(mid[Math.max(0, a - 2)]!).normalize();
      y.set(c.x, c.y * 0.25 + 0.02, c.z).addScaledVector(t, -y.dot(t)).normalize(); y.addScaledVector(t, -y.dot(t)).normalize(); x.crossVectors(t, y); const fat = i % 2 ? 1.02 : 0.56; const w = wide[a]! * fat; const v = (start[all[b]!]! + a * 5);
      for (let j = 0; j < S; j++) {
        const h = j / S * Math.PI * 2; o.copy(x).multiplyScalar(Math.cos(h)).addScaledVector(y, Math.sin(h)); pos.push(c.x + o.x * w, c.y + o.y * w, c.z + o.z * w); nrm.push(o.x, o.y, o.z); tan.push(t.x, t.y, t.z); across.push(Math.cos(h) * 0.7);
        let ao = 0; let sh = 0; for (let k = 0; k < 3; k++) for (let q = 0; q < 5; q++) { const z = (start[all[b + k]!]! + a * 5 + q) * 4; ao = Math.max(ao, D[z + 2]!); sh = Math.max(sh, D[z + 3]!); }
        data.push(D[v * 4]!, D[v * 4 + 1]!, ao * (i % 2 ? 1 : 0.5), sh); who.push(W[v * 2]!, W[v * 2 + 1]!);
        if (i < R - 1) { const A = v0 + i * S + j; const B = v0 + i * S + (j + 1) % S; ix.push(A, B, A + S, B, B + S, A + S); }
      }
    }
    locks.push([R, S, 0]);
  }
  const make = (arrays: number[][]): THREE.BufferGeometry => { const n = new THREE.BufferGeometry(); arrays.forEach((a, i) => { const q = src[i]!; n.setAttribute(names[i]!, new THREE.BufferAttribute(new (q.array.constructor as new (a: number[]) => Float32Array | Uint8Array)(a), q.itemSize, q.normalized)); }); return n; };
  const bg = make([pos, nrm, tan, data, across, who]); bg.setIndex(ix);
  // x, y and t turn the same way for every braid, so one check settles which side faces out.
  { const [A, B, C] = [ix[0]!, ix[1]!, ix[2]!].map((i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]; if (B.sub(A).cross(C.sub(A)).dot(o.set(nrm[0]! + nrm[3]!, nrm[1]! + nrm[4]!, nrm[2]! + nrm[5]!)) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1]!, ix[i]!]; bg.setIndex(ix); } }
  // what is left over
  const old: number[][] = names.map(() => []); const oi: number[] = []; const left: HairPart['locks'] = []; const I = g.index!.array; let i0 = 0; let n = 0;
  p.locks.forEach((l, k) => { const nv = l[0] * l[1]; const ni = (l[0] - 1) * l[1] * 6; if (!braid.has(k)) { const s = start[k]!; src.forEach((q, m) => { for (let e = s * q.itemSize; e < (s + nv) * q.itemSize; e++) old[m]!.push(q.array[e]!); }); for (let e = i0; e < i0 + ni; e++) oi.push(I[e]! - s + n); n += nv; left.push(l); } i0 += ni; });
  const rg = make(old); rg.setIndex(oi); return { rest: { ...p, geo: rg, locks: left }, beads: { ...p, geo: bg, locks } };
}
/** Two sets of hair as one mesh. */
export function join(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(); const n = a.getAttribute('position').count;
  for (const k of Object.keys(a.attributes)) { const p = a.getAttribute(k); const q = b.getAttribute(k); const out = new (p.array.constructor as new (n: number) => Float32Array)(p.array.length + q.array.length); out.set(p.array); out.set(q.array, p.array.length); g.setAttribute(k, new THREE.BufferAttribute(out, p.itemSize, p.normalized)); }
  g.setIndex([...a.index!.array, ...Array.from(b.index!.array, (i) => i + n)]); return g;
}
