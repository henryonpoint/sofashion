import * as THREE from 'three';

/** Cuts a painted shape in two at x, and closes both halves with the color of its inside. Positions, normals and colors only. */
export function cutAt(g: THREE.BufferGeometry, x: number, inside: string): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const P = g.attributes.position!.array; const N = g.attributes.normal!.array; const C = g.attributes.color!.array; type V = { p: number[]; n: number[]; c: number[] }; const L: V[] = []; const R: V[] = []; const rim: [number, number, number, number][] = [];
  const at = (i: number): V => ({ p: [P[i * 3]!, P[i * 3 + 1]!, P[i * 3 + 2]!], n: [N[i * 3]!, N[i * 3 + 1]!, N[i * 3 + 2]!], c: [C[i * 4]!, C[i * 4 + 1]!, C[i * 4 + 2]!, C[i * 4 + 3]!] }); const mid = (a: V, b: V): V => { const t = (x - a.p[0]!) / (b.p[0]! - a.p[0]!); const m = (u: number[], v: number[]): number[] => u.map((q, i) => q + (v[i]! - q) * t); return { p: [x, ...m(a.p, b.p).slice(1)], n: m(a.n, b.n), c: a.c }; };
  for (let i = 0; i < P.length / 3; i += 3) {
    const T = [at(i), at(i + 1), at(i + 2)]; const s = T.map((v) => v.p[0]! < x); const k = +s[0]! + +s[1]! + +s[2]!; if (k === 3) { L.push(...T); continue; } if (k === 0) { R.push(...T); continue; }
    // One corner is alone on its side: cut off a triangle and leave a quad.
    const o = s.findIndex((v) => v === (k === 1)); const a = T[o]!; const b = T[(o + 1) % 3]!; const c = T[(o + 2) % 3]!; const ab = mid(a, b); const ac = mid(a, c); const [one, two] = k === 1 ? [L, R] : [R, L]; one.push(a, ab, ac); two.push(ab, b, c, ab, c, ac); rim.push([ab.p[1]!, ab.p[2]!, ac.p[1]!, ac.p[2]!]);
  }
  // The cut face: a fan around the middle of the rim, so round things close neatly.
  if (rim.length > 2) {
    const col = new THREE.Color(inside); const cc = [col.r * 255, col.g * 255, col.b * 255, 0]; const edge = cc.map((v, i) => (i < 3 ? v * 0.9 : 0)); let y = 0; let z = 0; for (const r of rim) { y += r[0] + r[2]; z += r[1] + r[3]; } y /= rim.length * 2; z /= rim.length * 2;
    for (const [y0, z0, y1, z1] of rim) { const up = (y0 - y) * (z1 - z) - (z0 - z) * (y1 - y) > 0; const [a, b] = up ? [[y0, z0], [y1, z1]] : [[y1, z1], [y0, z0]]; const f = (n: number, q: number[], c: number[]): V => ({ p: [x, q[0]!, q[1]!], n: [n, 0, 0], c }); L.push(f(1, [y, z], cc), f(1, a!, edge), f(1, b!, edge)); R.push(f(-1, [y, z], cc), f(-1, b!, edge), f(-1, a!, edge)); }
  }
  const make = (l: V[]): THREE.BufferGeometry => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap((v) => v.p), 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(l.flatMap((v) => v.n), 3)); q.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(l.flatMap((v) => v.c)), 4, true)); return q; };
  return [make(L), make(R)];
}
