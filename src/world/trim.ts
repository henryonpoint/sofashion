/** Letters, badges, stars and buttons on clothes, made of as few triangles as their outline needs. A piece keeps its shape exactly where it bends and loses the points in between, so it reads as clean from across a lawn as from close by. */
export interface Piece { /** Its points. */ pts: number[]; /** Its triangles, three points each. */ tris: number[]; box: [number, number, number, number, number, number] }

/** What hangs together. Points at the same spot count as one. */
export function pieces(pos: ArrayLike<number>, ix: ArrayLike<number>): Piece[] {
  const n = pos.length / 3; const f = Uint32Array.from({ length: n }, (_, i) => i); const top = (i: number): number => { while (f[i] !== i) i = f[i] = f[f[i]!]!; return i; };
  for (let i = 0; i < ix.length; i += 3) { const a = top(ix[i]!); f[top(ix[i + 1]!)] = a; f[top(ix[i + 2]!)] = a; }
  const all = new Map<number, Piece>(); const of = (i: number): Piece => { const k = top(i); let p = all.get(k); if (!p) all.set(k, p = { pts: [], tris: [], box: [9, 9, 9, -9, -9, -9] }); return p; };
  for (let i = 0; i < ix.length; i += 3) of(ix[i]!).tris.push(ix[i]!, ix[i + 1]!, ix[i + 2]!); const seen = new Uint8Array(n);
  for (const p of all.values()) for (const i of p.tris) if (!seen[i]) { seen[i] = 1; p.pts.push(i); for (let d = 0; d < 3; d++) { const v = pos[i * 3 + d]!; p.box[d] = Math.min(p.box[d]!, v); p.box[d + 3] = Math.max(p.box[d + 3]!, v); } }
  return [...all.values()];
}
/** Something sewn on a garment above the knees: a small thing, or a thin line like the stripe on a cuff. */
export const sewn = (p: Piece, pos: ArrayLike<number>): boolean => {
  const b = p.box; const [w, h, d] = [b[3] - b[0], b[4] - b[1], b[5] - b[2]]; if ((b[1] + b[4]) / 2 < 0.3 || p.tris.length < 25) return false; if (Math.max(w, h, d) < 0.2 && Math.min(w, h, d) < 0.075) return true; let area = 0;
  for (let i = 0; i < p.tris.length; i += 3) { const [k, l, m] = [p.tris[i]! * 3, p.tris[i + 1]! * 3, p.tris[i + 2]! * 3]; const u = [pos[l]! - pos[k]!, pos[l + 1]! - pos[k + 1]!, pos[l + 2]! - pos[k + 2]!] as const; const v = [pos[m]! - pos[k]!, pos[m + 1]! - pos[k + 1]!, pos[m + 2]! - pos[k + 2]!] as const; area += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; if (area > 0.018) return false; } return true;
};

type Q = Float64Array; // a sum of squared distances to planes, as a symmetric 4 by 4
const plane = (q: Q, a: number, b: number, c: number, d: number, w: number): void => { const v = [a, b, c, d]; let k = 0; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) q[k++]! += w * v[i]! * v[j]!; };
const cost = (q: Q, r: Q, x: number, y: number, z: number): number => { const g = (i: number): number => q[i]! + r[i]!; return g(0) * x * x + 2 * g(1) * x * y + 2 * g(2) * x * z + 2 * g(3) * x + g(4) * y * y + 2 * g(5) * y * z + 2 * g(6) * y + g(7) * z * z + 2 * g(8) * z + g(9); };
/** The triangles of one piece again, with every point gone that lies closer than `eps` to what remains. The side that lies on the cloth is left out. */
export function outline(pos: ArrayLike<number>, p: Piece, eps: number): number[] {
  const P = (i: number): [number, number, number] => [pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!]; const key = new Map<string, number>(); const to = new Map<number, number>(); for (const i of p.pts) { const k = P(i).map((v) => Math.round(v * 2e4)).join(); const h = key.get(k); if (h === undefined) { key.set(k, i); to.set(i, i); } else to.set(i, h); }
  let T: [number, number, number][] = []; for (let i = 0; i < p.tris.length; i += 3) { const [a, b, c] = [to.get(p.tris[i]!)!, to.get(p.tris[i + 1]!)!, to.get(p.tris[i + 2]!)!]; if (a !== b && b !== c && a !== c) T.push([a, b, c]); }
  const normal = (a: number, b: number, c: number): [number, number, number, number] => { const [A, B, C] = [P(a), P(b), P(c)]; const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]] as const; const v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]] as const; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const; const l = Math.hypot(...n) || 1e-12; return [n[0] / l, n[1] / l, n[2] / l, l]; };
  // away from the body: on the chest, on the back or at the side
  const mx = (p.box[0] + p.box[3]) / 2; const mz = (p.box[2] + p.box[5]) / 2; const ml = Math.hypot(mx, mz * 1.6) || 1; const out = [mx / ml, 0, mz * 1.6 / ml] as const; const flat = Math.min(p.box[3] - p.box[0], p.box[4] - p.box[1], p.box[5] - p.box[2]) < 0.05 && Math.abs(mz) > 0.05;
  if (flat) T = T.filter((t) => { const n = normal(...t); return n[0] * out[0] + n[2] * out[2] > -0.35; });
  const quad = new Map<number, Q>(); const qo = (i: number): Q => { let q = quad.get(i); if (!q) quad.set(i, q = new Float64Array(10)); return q; }; const rim = new Map<string, number>(); const ek = (a: number, b: number): string => (a < b ? `${a},${b}` : `${b},${a}`);
  for (const t of T) { const n = normal(...t); if (n[3] < 1e-10) continue; const A = P(t[0]); const d = -(n[0] * A[0] + n[1] * A[1] + n[2] * A[2]); for (const i of t) plane(qo(i), n[0], n[1], n[2], d, 1); for (let e = 0; e < 3; e++) { const k = ek(t[e]!, t[(e + 1) % 3]!); rim.set(k, (rim.get(k) ?? 0) + 1); } }
  // an open edge keeps its line
  for (const t of T) for (let e = 0; e < 3; e++) { const [a, b] = [t[e]!, t[(e + 1) % 3]!]; if (rim.get(ek(a, b)) !== 1) continue; const n = normal(...t); const [A, B] = [P(a), P(b)]; const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]] as const; const m = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]] as const; const l = Math.hypot(...m) || 1e-12; const d = -(m[0] * A[0] + m[1] * A[1] + m[2] * A[2]) / l; for (const i of [a, b]) plane(qo(i), m[0] / l, m[1] / l, m[2] / l, d, 1); }
  for (let round = 0; round < 40; round++) {
    const near = new Map<number, [number, number, number][]>(); for (const t of T) for (const i of t) { const l = near.get(i); if (l) l.push(t); else near.set(i, [t]); } const edges: [number, number, number][] = []; const done = new Set<string>();
    for (const t of T) for (let e = 0; e < 3; e++) for (const [a, b] of [[t[e]!, t[(e + 1) % 3]!], [t[(e + 1) % 3]!, t[e]!]] as const) { const k = `${a}>${b}`; if (done.has(k)) continue; done.add(k); const c = cost(qo(a), qo(b), ...P(b)); if (c < eps * eps) edges.push([c, a, b]); }
    if (!edges.length) break; edges.sort((x, y) => x[0] - y[0]); const used = new Set<number>(); const move = new Map<number, number>();
    for (const [, a, b] of edges) { if (used.has(a) || used.has(b)) continue; let ok = true; for (const t of near.get(a)!) { if (t.includes(b)) continue; const o = normal(...t); const n = normal(...(t.map((i) => (i === a ? b : i)) as [number, number, number])); if (n[3] < 1e-10 || o[0] * n[0] + o[1] * n[1] + o[2] * n[2] < 0.35) { ok = false; break; } } if (!ok) continue; move.set(a, b); const [q, r] = [qo(b), qo(a)]; for (let i = 0; i < 10; i++) q[i]! += r[i]!; for (const i of [a, b]) for (const t of near.get(i)!) for (const v of t) used.add(v); }
    if (!move.size) break; T = T.map((t) => t.map((i) => move.get(i) ?? i) as [number, number, number]).filter(([a, b, c]) => a !== b && b !== c && a !== c);
  } return T.flat();
}
