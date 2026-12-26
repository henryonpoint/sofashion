import * as THREE from 'three';
import type { Part } from '../../game/types';

/*
 * The four shapes her own furniture is made of. All are light, with smooth shading, and are asked for as `s: 'puff'` with a `shape`:
 * loft: an outline `pts` [[x, z, extra height?], …] pulled up `d[1]` high, with rounded edges (`r` on top, `flare` below), a plump top (`len`), leaning (`sweep`) or narrower at its foot (`wave`). `tip` 1: the outline stands up, [[x, y], …], and `d[2]` is how thick it is. `tip` 2: a wall along a line (`band` in pieces-kit.ts), 3: only its top, for a pattern on a rug.
 * quilt: a stuffed panel standing up, `d` [w, h, thickness], `tip` 0 smooth, 1 channels, 2 diamonds, 3 squares, 4 rolls; `wave` how many across and up, `pts` the line of its top [[-1…1, extra], …], `sweep` how far it bends round her in degrees.
 * post: a leg or a column, `d` [top radius, height, foot radius], `wave` [x, z] where the foot goes, `flare` how curved, `pts` [[0…1, radius], …] turned on a lathe, `n` sides (4 is square).
 * rim: a frame along an outline, `d` [w, h, d, width of the frame]; `n` sides of a round one, left out for a flat one.
 */
class Mesh { pos: number[] = []; idx: number[] = [];
  v(x: number, y: number, z: number): number { this.pos.push(x, y, z); return this.pos.length / 3 - 1; }
  /** Seen from outside, a to d go round against the clock. */
  quad(a: number, b: number, c: number, d: number): void { this.idx.push(a, b, c, a, c, d); }
  done(flat = false): THREE.BufferGeometry { let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setIndex(this.idx); if (flat) g = g.toNonIndexed(); g.computeVertexNormals(); return g; } }
const area = (p: readonly number[][]): number => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0]! * b[1]! - b[0]! * a[1]!; }, 0) / 2;
/** Outward from every corner of an outline that goes round against the clock. */
function outward(p: readonly number[][]): [number, number][] { const n = p.length; return p.map((_, i) => { const a = p[(i + n - 1) % n]!; const b = p[i]!; const c = p[(i + 1) % n]!; const l1 = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) || 1; const l2 = Math.hypot(c[0]! - b[0]!, c[1]! - b[1]!) || 1; const x = (b[1]! - a[1]!) / l1 + (c[1]! - b[1]!) / l2; const y = -(b[0]! - a[0]!) / l1 - (c[0]! - b[0]!) / l2; const l = Math.hypot(x, y) || 1; const k = Math.min(1.35, 2 / l) / l; return [x * k, y * k]; }); }

function loft(p: Part): THREE.BufferGeometry {
  const up = p.tip === 1; const H = up ? p.d[2]! : p.d[1]!; let P = (p.pts ?? []).map((q) => (up ? [q[0]!, -q[1]!, 0] : [q[0]!, q[1]!, q[2] ?? 0])); if (area(P) < 0) P = P.reverse(); const N = P.length; const out = outward(P);
  const K = p.n ?? 2; let rt = p.r ?? 0.02; let rb = p.flare ?? rt; const most = H * 0.98; if (rt + rb > most) { const k = most / (rt + rb); rt *= k; rb *= k; } const m = new Mesh(); const [fx, fz] = p.wave ?? [1, 1]; const rake = p.sweep ?? 0;
  const rings: number[] = []; const ring = (inset: number, y: number): number => { const at = m.pos.length / 3; const t = y / H; const kx = fx + (1 - fx) * t; const kz = fz + (1 - fz) * t; for (let i = 0; i < N; i++) { const q = P[i]!; const o = out[i]!; m.v((q[0]! - o[0] * inset) * kx, y + q[2]! * t, (q[1]! - o[1] * inset) * kz + rake * t); } return at; };
  const join = (a: number, b: number): void => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; m.quad(b + i, b + j, a + j, a + i); } };
  // A wall along a line gets a lid that runs along it: its first `len` corners are one side, the rest the other.
  const strip = (a: number): void => { let i = 0; let j = N - 2; const A = p.len! - 1; const B = p.len! + 1; m.idx.push(a + N - 1, a + N - 2, a); while (i < A || j > B) { const u = i / A; const v = (N - 2 - j) / (N - 2 - B); if (j <= B || (i < A && u <= v)) { m.idx.push(a + i, a + j, a + i + 1); i++; } else { m.idx.push(a + i, a + j, a + j - 1); j--; } } m.idx.push(a + A, a + B, a + A + 1); };
  const lid = (a: number, down: boolean): void => { if (p.tip === 2 && !down) { strip(a); return; } const l = P.map((q) => new THREE.Vector2(q[0]!, q[1]!)); for (const [q, r, s] of THREE.ShapeUtils.triangulateShape(l, []) as [number, number, number][]) { const A = l[q]!; const B = l[r]!; const C = l[s]!; const ccw = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0; if (ccw === down) m.idx.push(a + q, a + r, a + s); else m.idx.push(a + q, a + s, a + r); } };
  if (p.tip === 3) { lid(ring(0, H), false); return m.done(); }
  if (rb > 0.0015) for (let k = 0; k <= K; k++) { const t = k / K * Math.PI / 2; rings.push(ring(rb * (1 - Math.sin(t)), rb * (1 - Math.cos(t)))); } else rings.push(ring(0, 0)); const foot = rings[0]!;
  let top: number; if (rt > 0.0015) { for (let k = 0; k <= K; k++) { const t = k / K * Math.PI / 2; rings.push(ring(rt * (1 - Math.cos(t)), H - rt + rt * Math.sin(t))); } top = rings.at(-1)!; } else { rings.push(ring(0, H)); top = ring(0, H); }
  for (let i = 1; i < rings.length; i++) join(rings[i - 1]!, rings[i]!);
  if (p.len && p.tip !== 2) { let cx = 0; let cz = 0; for (let i = 0; i < N; i++) { cx += m.pos[(top + i) * 3]! / N; cz += m.pos[(top + i) * 3 + 2]! / N; } const lift = (f: number): number => p.len! * (1 - f ** 3); for (const f of [0.68, 0.3]) { const at = m.pos.length / 3; for (let i = 0; i < N; i++) { const a = (top + i) * 3; m.v(cx + (m.pos[a]! - cx) * f, m.pos[a + 1]! + lift(f), cz + (m.pos[a + 2]! - cz) * f); } join(top, at); top = at; } const c = m.v(cx, m.pos[top * 3 + 1]! + p.len * 0.027, cz); for (let i = 0; i < N; i++) m.idx.push(c, top + (i + 1) % N, top + i); } else lid(top, false);
  if (up || p.e) { let f = foot; if (rb <= 0.0015) f = ring(0, 0); lid(f, true); }
  if (up) for (let i = 0; i < m.pos.length; i += 3) { const y = m.pos[i + 1]!; const z = m.pos[i + 2]!; m.pos[i + 1] = -z; m.pos[i + 2] = y - H / 2; }
  return m.done();
}

const line = (pts: readonly number[][], u: number): number => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!; const b = pts[i]!; if (u <= b[0]!) return a[1]! + (b[1]! - a[1]!) * Math.max(0, (u - a[0]!) / Math.max(1e-6, b[0]! - a[0]!)); } return pts.at(-1)?.[1] ?? 0; };
function quilt(p: Part): THREE.BufferGeometry {
  const [w = 1, h = 0.5, t = 0.1] = p.d; const mode = p.tip ?? 0; const [cols, rows] = p.wave ?? [4, 2]; const r = Math.min(p.r ?? 0.05, w / 2.1, h / 2.1); const bend = (p.sweep ?? 0) * Math.PI / 180; const R = bend ? w / bend : 0; const soft = p.flare ?? Math.min(0.07, t * 0.9); const curvy = !!p.pts;
  const plain = mode === 0 || mode === 4; const few = mode === 3 && cols * rows <= 16; const nx = mode === 1 || few ? cols * 3 : plain ? Math.max(4, curvy ? Math.min(18, Math.ceil(w / 0.1)) : 4, Math.ceil(Math.abs(bend) / 0.28)) : cols * 2; const us: number[] = []; if (mode === 1 || few) for (let i = 0; i < cols; i++) us.push(i / cols, (i + 0.27) / cols, (i + 0.73) / cols); else for (let i = 0; i < nx; i++) us.push(i / nx); us.push(1);
  const eu = Math.min(0.24, r * 0.32 / w); const ev = Math.min(0.24, soft * 0.45 / h); if (plain || mode === 1) { if (plain) us.splice(1, 0, eu); if (plain) us.splice(us.length - 1, 0, 1 - eu); }
  const inner = mode === 4 || few ? Array.from({ length: rows * 3 }, (_, i) => (Math.floor(i / 3) + [0, 0.27, 0.73][i % 3]!) / rows).slice(1) : mode === 1 || mode === 0 ? [ev, 0.5, 1 - ev] : Array.from({ length: rows * 2 - 1 }, (_, i) => (i + 1) / (rows * 2)); const vs = [0, ...inner, 1];
  const s = (x: number): number => Math.abs(Math.sin(Math.PI * x)); const bulge = (u: number, v: number): number => (mode === 1 ? s(u * cols) ** 0.7 : mode === 4 ? s(v * rows) ** 0.7 : mode === 3 ? (s(u * cols) * s(v * rows)) ** 0.5 : mode === 2 ? (s((u * cols + v * rows) / 1) * s((u * cols - v * rows) / 1)) ** 0.5 : 1);
  const top = (x: number): number => { const q = Math.abs(x) - (w / 2 - r); return h + (p.pts ? line(p.pts, x / w * 2) : 0) - (q > 0 ? r - Math.sqrt(Math.max(0, r * r - q * q)) : 0); };
  const m = new Mesh(); const at = (x: number, y: number, z: number): number => { if (!R) return m.v(x, y, z); const a = x / R; return m.v((R - z) * Math.sin(a), y, R - (R - z) * Math.cos(a)); };
  const round = (d: number): number => (d >= soft ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / soft) ** 2))); const deep = mode === 0 ? 0 : mode === 3 ? Math.min(0.42, 0.03 / t) : 0.42; const W = us.length; const V = vs.length;
  const a0 = m.pos.length / 3; for (const v of vs) for (const u of us) { const x = (u - 0.5) * w; const T = top(x); const y = v * T; const e = Math.min(round(w / 2 - Math.abs(x)), round(T - y), round(y)); at(x, y, t * (0.3 + 0.7 * e * (1 - deep + deep * bulge(u, v)))); }
  for (let j = 0; j < V - 1; j++) for (let i = 0; i < W - 1; i++) { const a = a0 + j * W + i; const b = a + 1; const c = b + W; const d = a + W; if (mode === 2 && (i + j) % 2) m.idx.push(a, b, d, b, c, d); else m.quad(a, b, c, d); }
  const edge = [...us.map((_, i) => i), ...vs.slice(1).map((_, j) => (j + 1) * W + W - 1), ...us.slice(1).map((_, i) => (V - 1) * W + W - 2 - i), ...vs.slice(1, -1).map((_, j) => (V - 2 - j) * W)]; const b0 = m.pos.length / 3;
  for (const k of edge) { const u = us[k % W]!; const x = (u - 0.5) * w; at(x, vs[Math.floor(k / W)]! * top(x), 0); } for (let i = 0; i < edge.length; i++) { const j = (i + 1) % edge.length; m.quad(b0 + i, b0 + j, a0 + edge[j]!, a0 + edge[i]!); }
  const c0 = m.pos.length / 3; for (const v of [0, 1]) for (const u of us) { const x = (u - 0.5) * w; at(x, v * top(x), 0); } for (let i = 0; i < W - 1; i++) m.quad(c0 + i + 1, c0 + i, c0 + W + i, c0 + W + i + 1);
  return m.done();
}

function post(p: Part): THREE.BufferGeometry {
  const [a = 0.02, h = 0.4, b = a] = p.d; const n = p.n ?? 8; const [sx, sz] = p.wave ?? [0, 0]; const curve = p.flare ?? 1; const prof = p.pts ?? (curve === 1 ? [[0, b], [1, a]] : [0, 0.2, 0.45, 0.72, 1].map((t) => [t, b + (a - b) * t])); const m = new Mesh(); const k = n === 4 ? Math.SQRT2 : 1; const turn = n === 4 ? Math.PI / 4 : 0;
  for (const [t, r] of prof as [number, number][]) { const o = (1 - t) ** curve; for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2 + turn; m.v(Math.cos(g) * r * k + sx * o, t * h, Math.sin(g) * r * k + sz * o); } }
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const q = j * n + i; const r = j * n + (i + 1) % n; m.quad(q + n, r + n, r, q); }
  if (p.tip || p.e) { const top = (prof.length - 1) * n; const at = m.pos.length / 3; for (let i = 0; i < n; i++) m.pos.push(...m.pos.slice((top + i) * 3, (top + i) * 3 + 3)); for (let i = 1; i < n - 1; i++) m.idx.push(at, at + i + 1, at + i); }
  if (p.e) { const at = m.pos.length / 3; for (let i = 0; i < n; i++) m.pos.push(...m.pos.slice(i * 3, i * 3 + 3)); for (let i = 1; i < n - 1; i++) m.idx.push(at, at + i, at + i + 1); }
  return m.done(n === 4);
}

function rim(p: Part): THREE.BufferGeometry {
  const up = p.tip === 1; const H = up ? p.d[2]! : p.d[1]!; const t = p.d[3] ?? 0.03; let P = (p.pts ?? []).map((q) => (up ? [q[0]!, -q[1]!, 0] : [q[0]!, q[1]!, q[2] ?? 0])); if (area(P) < 0) P = P.reverse(); const N = P.length; const out = outward(P); const b = Math.min(p.r ?? 0.006, t * 0.45, H * 0.45);
  const prof: [number, number][] = p.n ? Array.from({ length: p.n }, (_, i) => { const a = -i / p.n! * Math.PI * 2; return [t / 2 - Math.cos(a) * t / 2, H / 2 + Math.sin(a) * H / 2] as [number, number]; }) : [[0, b], [0, H - b], [b, H], [t - b, H], [t, H - b], [t, b], [t - b, 0], [b, 0]]; if (p.n) prof.reverse(); const m = new Mesh(); const M = prof.length;
  for (let i = 0; i < N; i++) for (const [q, y] of prof) m.v(P[i]![0]! - out[i]![0] * q, y + P[i]![2]!, P[i]![1]! - out[i]![1] * q);
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j; const b2 = i * M + (j + 1) % M; const c = (i + 1) % N * M + (j + 1) % M; const d = (i + 1) % N * M + j; m.quad(a, b2, c, d); }
  if (up) for (let i = 0; i < m.pos.length; i += 3) { const y = m.pos[i + 1]!; const z = m.pos[i + 2]!; m.pos[i + 1] = -z; m.pos[i + 2] = y - H / 2; }
  return m.done();
}
export const pieceShape = (p: Part): THREE.BufferGeometry => (p.shape === 'quilt' ? quilt(p) : p.shape === 'post' ? post(p) : p.shape === 'rim' ? rim(p) : loft(p));
