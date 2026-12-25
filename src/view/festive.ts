import * as THREE from 'three';
import type { Part } from '../game/types';

/**
 * Shapes that would take hundreds of separate parts: fir trees, garlands, flowers and ribbon. Light and cheap: every leaf is a few triangles.
 * They carry their own shade (dark inside, light at the tips), so they look full without real shadows.
 */
const rnd = (i: number): number => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const GOLD = 2.39996;
const V = THREE.Vector3;
class Mesh {
  pos: number[] = []; nor: number[] = []; edge: number[] = []; mix: number[] = [];
  private a = new V(); private b = new V(); private n = new V();
  /** One triangle facing `out`; its light comes partly from that direction, which makes a crowd of leaves look like one soft shape. */
  tri(p: THREE.Vector3[], e: number[], m: number[], out: THREE.Vector3, soft = 0.65): void {
    const [p0, p1, p2] = p as [THREE.Vector3, THREE.Vector3, THREE.Vector3]; this.n.crossVectors(this.a.subVectors(p1, p0), this.b.subVectors(p2, p0)).normalize(); const flip = this.n.dot(out) < 0; if (flip) this.n.negate(); this.n.lerp(out, soft).normalize();
    for (const i of flip ? [0, 2, 1] : [0, 1, 2]) { const q = p[i]!; this.pos.push(q.x, q.y, q.z); this.nor.push(this.n.x, this.n.y, this.n.z); this.edge.push(Math.min(1, e[i]!)); this.mix.push(m[i]!); }
  }
  /** A thin needle-like point with three sides. */
  spike(from: THREE.Vector3, to: THREE.Vector3, w: number, dark: number, light: number, out: THREE.Vector3, full = false): void {
    const t = new V().subVectors(to, from).normalize(); const s = new V().crossVectors(t, Math.abs(t.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0)).normalize(); const u = new V().crossVectors(s, t); const mid = new V().lerpVectors(from, to, full ? 0.4 : 0.16);
    const c = [0, 1, 2].map((i) => { const a = i * 2.0944 + 0.52; return mid.clone().addScaledVector(s, Math.cos(a) * w).addScaledVector(u, Math.sin(a) * w * 0.7); });
    for (let i = 0; i < 3; i++) { const p = c[i]!; const q = c[(i + 1) % 3]!; const o = p.clone().add(q).multiplyScalar(0.5).sub(mid).normalize().lerp(out, 0.5).normalize(); const m = full ? (dark + light) / 2 : dark; const x = full ? 0.4 : 0.1; this.tri([p, q, to], [m, m, light], [x, x, 1], o, 0.55); if (full && i !== 1) this.tri([from, p, q], [dark, m, m], [0, 0.4, 0.4], o, 0.55); }
  }
  /** A pointed leaf or petal, folded a little along the middle, seen from both sides. `wide` is where it is widest, 0 to 1. */
  leaf(from: THREE.Vector3, dir: THREE.Vector3, face: THREE.Vector3, len: number, w: number, curl: number, dark: number, light: number, wide = 0.45, both = true): void {
    const s = new V().crossVectors(dir, face).normalize(); const up = new V().crossVectors(s, dir).normalize(); const at = (t: number, x: number, h: number): THREE.Vector3 => from.clone().addScaledVector(dir, len * t).addScaledVector(s, x * w).addScaledVector(up, h * len + curl * t * t * len);
    const l = at(wide, -0.5, 0.06); const r = at(wide, 0.5, 0.06); const tip = at(1, 0, 0); const m = at(wide, 0, 0); const k = (dark + light) / 2;
    for (const o of both ? [up, up.clone().negate()] : [up]) { const f = o === up ? 1 : 0.86; this.tri([from, l, m], [dark * f, k * f, k * f], [0, 0.5, 0.5], o, 0.5); this.tri([from, m, r], [dark * f, k * f, k * f], [0, 0.5, 0.5], o, 0.5); this.tri([l, tip, m], [k * f, light * f, k * f], [0.5, 1, 0.5], o, 0.5); this.tri([m, tip, r], [k * f, light * f, k * f], [0.5, 1, 0.5], o, 0.5); }
  }
  /** A tiny lamp or berry with eight sides. */
  gem(at: THREE.Vector3, r: number): void {
    const p = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]].map(([x, , z]) => new V(at.x + x! * r, at.y, at.z + z! * r)); for (const y of [-1, 1]) for (let i = 0; i < 4; i++) { const a = p[i]!; const b = p[(i + 1) % 4]!; const t = new V(at.x, at.y + y * r * 1.15, at.z); this.tri([a, b, t], [1, 1, 1], [0, 0, 0], a.clone().add(b).add(t).multiplyScalar(1 / 3).sub(at).normalize(), 0); }
  }
  ball(at: THREE.Vector3, r: number, n: number): void {
    const m = Math.max(4, Math.round(n * 0.7)); const p = (i: number, j: number): THREE.Vector3 => { const a = i / n * Math.PI * 2; const b = j / m * Math.PI; return new V(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)); };
    const put = (l: THREE.Vector3[]): void => { for (const q of l) { this.pos.push(at.x + q.x * r, at.y + q.y * r, at.z + q.z * r); this.nor.push(q.x, q.y, q.z); this.edge.push(1); this.mix.push(0); } };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (j) put([p(i, j), p(i + 1, j), p(i, j + 1)]); if (j < m - 1) put([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]); }
  }
  done(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); for (const [k, l, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['edge', this.edge, 1], ['mix', this.mix, 1]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n)); return g; }
}
const curve = (p: Part, closed = false): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3((p.pts ?? []).map((q) => new V(q[0], q[1], q[2])), closed, 'centripetal');

/** Outline of the tree: how far its boughs reach at height `h` (0 to 1). The boughs lie in soft layers. */
const reach = (h: number, tiers: number): number => (1 - h) ** 0.92 * (0.84 + 0.16 * (1 - ((h * tiers) % 1)));
/**
 * A fir tree, `d` [radius, height, layers, bough size], standing on its foot. `n` boughs.
 * `shape` hangs things on the same tree instead: "bulbs" (tiny lamps), "balls" (ornaments), "bow" (a ribbon winding round it). `r` is their size, `tip` another arrangement, `el` from and to which height.
 */
export function fir(p: Part): THREE.BufferGeometry {
  const [R = 0.6, H = 2, tiers = 9, size = 1] = p.d; const n = p.n ?? 220; const M = new Mesh(); const seed = (p.tip ?? 0) * 97; const [h0, h1] = p.el ?? [0, 1]; const kind = p.shape;
  if (kind === 'bow') {
    const turns = n; const N = Math.round(turns * 22); const w = p.r ?? 0.03; const at = (t: number, k: number): THREE.Vector3 => { const h = h0 + (h1 - h0) * t; const a = t * turns * Math.PI * 2 + seed; const r = R * reach(h, 0) * (0.87 + Math.sin(a * 5) * 0.07) + 0.012; return new V(Math.sin(a) * r, h * H + Math.sin(a * 5 + 1) * 0.03 + k * w, Math.cos(a) * r); };
    for (let i = 0; i < N; i++) { const a = i / N; const b = (i + 1) / N; const q = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)] as const; const o = new V(q[0].x + q[2].x, 0, q[0].z + q[2].z).normalize(); M.tri([q[0], q[1], q[2]], [0.86, 1, 1], [0, 0, 0], o, 0.7); M.tri([q[0], q[2], q[3]], [0.86, 1, 0.86], [0, 0, 0], o, 0.7); } return M.done();
  }
  if (kind) {
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const h = h0 + (1 - Math.sqrt(1 - u)) * (h1 - h0) * 0.97; const a = i * GOLD + (kind === 'balls' ? 0 : 1.2) + seed + rnd(i + seed) * 0.6; const s = p.r ?? 0.02; const r = R * reach(h, tiers) * (kind === 'balls' ? 0.93 : 0.9 + rnd(i * 3 + seed) * 0.12) + s * 0.3; const at = new V(Math.sin(a) * r, h * H + (kind === 'balls' ? -s * 0.9 : rnd(i + 9) * 0.04), Math.cos(a) * r); if (kind === 'balls') M.ball(at, s * (0.8 + rnd(i + 5 + seed) * 0.4), 7); else M.gem(at, s); }
    return M.done();
  }
  // The dark middle, so nothing shows through.
  const lo = p.c2 ? 0.8 : 0.44; const inner = p.c2 ? 0.74 : 0.42; const least = p.c2 ? 0.92 : 0.78; const core = (h: number): number => R * 0.52 * (1 - h) ** 0.95; const K = 9; for (let j = 0; j < 4; j++) for (let i = 0; i < K; i++) { const f = (a: number, b: number): THREE.Vector3 => { const h = b / 4 * 0.94; const t = a / K * Math.PI * 2; return new V(Math.sin(t) * core(h), h * H, Math.cos(t) * core(h)); }; const o = new V(Math.sin((i + 0.5) / K * Math.PI * 2), 0.2, Math.cos((i + 0.5) / K * Math.PI * 2)).normalize(); M.tri([f(i, j), f(i + 1, j), f(i, j + 1)], [inner, inner, inner], [0, 0, 0], o); if (j < 3) M.tri([f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], [inner, inner, inner], [0, 0, 0], o); }
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n; const h = 1 - (1 - u * 0.985) ** 0.56; const a = i * GOLD + rnd(i) * 0.3; const r = R * reach(h, tiers) * (0.93 + rnd(i + 31) * 0.14); const L = Math.min(r * 0.8 + 0.04 * size, (0.13 + 0.17 * (1 - h)) * size * Math.sqrt(H / 2)); const out = new V(Math.sin(a), 0, Math.cos(a)); const lift = -0.36 + h * 0.85 + (rnd(i + 7) - 0.5) * 0.22; const dir = out.clone().setY(lift).normalize();
    const tip = out.clone().multiplyScalar(r).setY(h * H + 0.02); const root = tip.clone().addScaledVector(dir, -L); const k = least + rnd(i + 3) * (1 - least); const side = new V(out.z, 0, -out.x); const light = out.clone().setY(0.55).normalize(); const w = 0.03 * size * (0.75 + 0.35 * (1 - h));
    const end = tip.clone(); end.y -= L * 0.05; M.spike(root, end, w, 0.42 * k, k, light);
    for (const [t, s, q] of [[0.22, 1, 0.66], [0.3, -1, 0.66], [0.52, 1, 0.46], [0.6, -1, 0.44]] as const) { const from = root.clone().lerp(tip, t); const to = from.clone().addScaledVector(dir, L * q * 0.74).addScaledVector(side, s * L * q * 0.74); to.y -= L * 0.06; M.spike(from, to, w * 0.84, lo * k, 0.94 * k, light); }
  }
  // The top twig.
  M.spike(new V(0, H * 0.9, 0), new V(0, H * 1.0, 0), 0.03 * size, 0.6, 0.95, new V(0, 0.5, 1).normalize()); return M.done();
}

/**
 * Greenery along a line `pts`: garlands, wreaths, runners, ropes of flowers. `d` [how far leaves stand out, leaf length, leaf width, 1 to join the ends], `n` leaves.
 * `shape`: "needle", "leaf", "petal" (short and curled), "berry" or "bulb" (tiny, `r` big) and "balls". `el`: from and to which part of the line. `tip`: another arrangement. `flare`: thinner towards the ends when below 1. `sweep`: how light the leaves are at their foot.
 */
export function swag(p: Part): THREE.BufferGeometry {
  const [R = 0.04, len = 0.08, w = 0.02, shut = 0] = p.d; const n = p.n ?? 100; const M = new Mesh(); const c = curve(p, !!shut); const seed = (p.tip ?? 0) * 53; const [t0, t1] = p.el ?? [0, 1]; const kind = p.shape ?? 'needle'; const lo = p.sweep ?? (kind === 'needle' ? 0.42 : 0.62);
  for (let i = 0; i < n; i++) {
    const t = t0 + (t1 - t0) * (i + 0.5) / n; const at = c.getPointAt(Math.min(0.9999, t)); const T = c.getTangentAt(Math.min(0.9999, t)); const a = i * GOLD + seed + rnd(i + seed) * 0.6; const A = new V().crossVectors(T, Math.abs(T.z) > 0.9 ? new V(0, 1, 0) : new V(0, 0, 1)).normalize(); const B = new V().crossVectors(T, A); const o = A.multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); const thin = p.flare === undefined ? 1 : p.flare + (1 - p.flare) * Math.sin(Math.PI * t); const k = 0.8 + rnd(i + 2 + seed) * 0.2; const L = len * (0.75 + rnd(i + 11) * 0.5) * (0.6 + 0.4 * thin);
    if (kind === 'berry' || kind === 'bulb' || kind === 'balls') { const s = (p.r ?? 0.01) * (kind === 'bulb' ? 1 : 0.8 + rnd(i + 4) * 0.4); const q = at.clone().addScaledVector(o, R * thin * (0.55 + rnd(i + 6) * 0.45)); if (kind === 'balls') M.ball(q, s, 6); else M.gem(q, s); continue; }
    const dir = o.clone().multiplyScalar(kind === 'petal' ? 1 : 0.75).addScaledVector(T, (kind === 'petal' ? 0.25 : 0.8) * (i % 2 || kind === 'needle' ? 1 : -1)).normalize(); const from = at.clone().addScaledVector(o, R * thin * (kind === 'needle' ? 0.1 : 0.25 + rnd(i + 8) * 0.3));
    if (kind === 'needle') M.spike(from, from.clone().addScaledVector(dir, L), w, lo * k, k, o); else M.leaf(from, dir, o, L, w * (0.8 + rnd(i + 13) * 0.4), kind === 'petal' ? 0.25 : -0.12, lo * k, k, kind === 'petal' ? 0.62 : 0.45);
  }
  return M.done();
}

/** One flower, `d` [radius, height], opening upwards from its foot. `n` petals; `el` from and to which angle they stand (90 is closed); `flare` how wide each petal is. */
export function bloom(p: Part): THREE.BufferGeometry {
  const [R = 0.04, H = R] = p.d; const n = p.n ?? 14; const M = new Mesh(); const [e0, e1] = p.el ?? [80, 15]; const w = p.flare ?? 1.1;
  for (let i = 0; i < n; i++) { const f = n === 1 ? 0 : i / (n - 1); const a = i * GOLD; const e = (e0 + (e1 - e0) * f) * Math.PI / 180; const out = new V(Math.sin(a), 0, Math.cos(a)); const from = out.clone().multiplyScalar(R * 0.16 * f).setY(H * (0.12 * (1 - f))); const dir = out.clone().multiplyScalar(Math.cos(e)).setY(Math.sin(e) * H / R).normalize(); const L = R * (0.78 + 0.3 * f) * (Math.cos(e) + Math.sin(e) * H / R); M.leaf(from, dir, out.clone().setY(-0.2 - f).negate(), L, L * w * (0.55 + 0.45 * f), 0.16, 0.76 + 0.08 * f, 0.93 + 0.07 * f, 0.66); }
  return M.done();
}

/** Ribbon or cloth along a line `pts`, `d` [width, thickness, 1 to join the ends]. `tip` says which way it is wide: 0 towards us, 1 up, 2 sideways. `flare` narrows the first end, `sweep` the last (1 is full width). `n` steps. */
export function ribbon(p: Part): THREE.BufferGeometry {
  const [w = 0.05, th = 0.004, shut = 0] = p.d; const c = curve(p, !!shut); const N = p.n ?? 12; const pos: number[] = []; const nor: number[] = []; const X = [new V(0, 0, 1), new V(0, 1, 0), new V(1, 0, 0)][p.tip ?? 0]!; const a = p.flare ?? 1; const b = p.sweep ?? 1;
  const row = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; const at = c.getPoint(t); const T = c.getTangent(t); const O = new V().crossVectors(T, X).normalize(); const S = new V().crossVectors(O, T).normalize(); const k = w / 2 * Math.min(1, a + (1 - a) * t * 3, b + (1 - b) * (1 - t) * 3); return { at, S, O, k }; });
  const quad = (q: THREE.Vector3[], m: THREE.Vector3[]): void => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(q[i]!.x, q[i]!.y, q[i]!.z); nor.push(m[i]!.x, m[i]!.y, m[i]!.z); } };
  for (let i = 0; i < N; i++) { const A = row[i]!; const B = row[i + 1]!; const f = (r: typeof A, s: number, o: number): THREE.Vector3 => r.at.clone().addScaledVector(r.S, s * r.k).addScaledVector(r.O, o * th / 2);
    for (const o of [1, -1]) { const q = [f(A, -1, o), f(B, -1, o), f(B, 1, o), f(A, 1, o)]; const m = [A, B, B, A].map((r) => r.O.clone().multiplyScalar(o)); if (o > 0) { q.reverse(); m.reverse(); } quad(q, m); }
    for (const s of [1, -1]) { const q = [f(A, s, 1), f(B, s, 1), f(B, s, -1), f(A, s, -1)]; const m = [A, B, B, A].map((r) => r.S.clone().multiplyScalar(s)); if (s > 0) { q.reverse(); m.reverse(); } quad(q, m); } }
  // Darker where it is gathered.
  const edge: number[] = []; const per = 24; const shade = (t: number): number => 0.72 + 0.28 * Math.min(1, a < 1 ? t * 3.2 : 1, b < 1 ? (1 - t) * 3.2 : 1); for (let i = 0; i < pos.length / 3; i++) { const s = Math.floor(i / per); edge.push(shade((s + ([0, 1, 1, 0, 1, 0][i % 6]!)) / N)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); return g;
}

/** A stuffed pillow standing on its edge, `d` [width, height, thickness], with a thin seam and drawn-in sides. `n` steps. */
export function pillow(p: Part): THREE.BufferGeometry {
  const [w = 0.4, h = 0.4, th = 0.14] = p.d; const N = p.n ?? 8; const pos: number[] = []; const idx: number[] = []; const f = (i: number): number => Math.sin((i / N - 0.5) * Math.PI);
  for (const s of [1, -1]) { const k = pos.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = f(i); const y = f(j); const q = Math.max(0, (1 - x ** 4) * (1 - y ** 4)) ** 0.5; pos.push(x * w / 2 * (1 - 0.07 * (1 - y * y) * Math.abs(x)), h / 2 + y * h / 2 * (1 - 0.07 * (1 - x * x) * Math.abs(y)), s * (0.004 + q * th / 2)); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = k + j * (N + 1) + i; const l = [a, a + 1, a + N + 2, a, a + N + 2, a + N + 1]; idx.push(...(s > 0 ? l : l.reverse())); } }
  if (p.flare) frill(pos, idx, h / 2, p.flare, p.r ?? 22, (t) => { const q = t * 4; const e = Math.floor(q) % 4; const v = f((q - Math.floor(q)) * N); const c = 1 - 0.07 * (1 - v * v); return e === 0 ? [v * w / 2, -h / 2 * c] : e === 1 ? [w / 2 * c, v * h / 2] : e === 2 ? [-v * w / 2, h / 2 * c] : [-w / 2 * c, -v * h / 2]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return plump(g);
}
/** Soft light over a pillow. Its sides never turn quite away from the front, so a print runs over it in one piece; a darker rim makes it look round instead. */
function plump(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.computeVertexNormals(); const n = g.attributes.normal!; const e: number[] = []; for (let i = 0; i < n.count; i++) { const [x, y, z] = [n.getX(i), n.getY(i), n.getZ(i)]; const l = Math.hypot(x, y); e.push(1 - 0.2 * Math.max(0, l - 0.35)); if (l > 0.38) { const k = 0.38 / l; n.setXYZ(i, x * k, y * k, (z < 0 ? -1 : 1) * 0.925); } } g.setAttribute('edge', new THREE.Float32BufferAttribute(e, 1)); return g;
}
/** A gathered edge round a pillow: `wide` metres out from its rim, with that many waves. Both sides, so it never looks hollow. */
function frill(pos: number[], idx: number[], mid: number, wide: number, waves: number, rim: (t: number) => [number, number]): void {
  const M = waves * 4; for (const s of [1, -1]) { const k = pos.length / 3; for (let i = 0; i <= M; i++) { const [x, y] = rim(i / M % 1); const L = Math.hypot(x, y) || 1; const z = Math.sin(i / M * Math.PI * 2 * waves) * wide * 0.3; pos.push(x * 0.97, y * 0.97 + mid, s * 0.002, x + x / L * wide, y + y / L * wide + mid, z + s * 0.002); }
    for (let i = 0; i < M; i++) { const a = k + i * 2; const l = [a, a + 1, a + 3, a, a + 3, a + 2]; idx.push(...(s > 0 ? l : l.reverse())); } }
}
const RIM: Record<string, (a: number) => number> = {
  round: () => 1, flower: (a) => 0.80 + 0.20 * Math.abs(Math.cos(a * 2.5)) ** 0.7, star: (a) => { const k = Math.abs(((a / (Math.PI * 2) * 5) % 1 + 1) % 1 - 0.5) * 2; return 0.60 + 0.40 * k ** 1.5; },
  heart: (a) => { const u = Math.abs(((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI); return u < 0.55 ? 0.62 + 0.36 * Math.sin(u / 0.55 * Math.PI / 2) : u < 1.5 ? 0.98 : 0.98 - 0.12 * Math.sin((u - 1.5) / (Math.PI - 1.5) * Math.PI) ** 2 + 0.06 * ((u - 1.5) / 1.64) ** 6; },
  shell: (a) => { const u = Math.abs(((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI); return u > 2.25 ? 0.62 + 0.22 * ((Math.PI - u) / 0.9) : 0.93 + 0.07 * Math.abs(Math.cos(a * 4)) - 0.10 * Math.max(0, u - 1.7) / 0.55; },
};
/** The same stuffed pillow in another outline, `shape` round, flower, star, heart or shell. `tip` 1 draws it in at the middle, like a button does. `flare` and `r` give it a frill. */
export function shaped(p: Part): THREE.BufferGeometry {
  const [w = 0.4, h = 0.4, th = 0.14] = p.d; const rim = RIM[p.shape ?? 'round'] ?? RIM.round!; const M = p.shape && p.shape !== 'round' ? 50 : 30; const K = p.n ?? 6; const pos: number[] = []; const idx: number[] = []; const shell = p.shape === 'shell';
  for (const s of [1, -1]) { const k = pos.length / 3; pos.push(0, h / 2, s * th / 2 * (p.tip ? 0.45 : 1)); for (let j = 1; j <= K; j++) { const t = Math.sin(j / K * Math.PI / 2); for (let i = 0; i < M; i++) { const a = i / M * Math.PI * 2; const r = rim(a) * t; const up = Math.sqrt(Math.max(0, 1 - t ** 3)) * (p.tip ? 1 - 0.55 * Math.exp(-t * t * 9) : 1) * (shell ? 0.86 + 0.14 * Math.abs(Math.cos(a * 4)) : p.tip ? 0.94 + 0.06 * Math.cos(a * 10) : 1); pos.push(Math.sin(a) * r * w / 2, h / 2 + Math.cos(a) * r * h / 2, s * (0.003 + up * th / 2)); } }
    for (let i = 0; i < M; i++) { const n = (i + 1) % M; const l = [k, k + 1 + n, k + 1 + i]; for (let j = 0; j < K - 1; j++) { const a = k + 1 + j * M; l.push(a + i, a + n, a + M + n, a + i, a + M + n, a + M + i); } if (s < 0) l.reverse(); idx.push(...l); } }
  if (p.flare) frill(pos, idx, h / 2, p.flare, p.r ?? 20, (t) => { const a = Math.PI * 2 * (1 - t); const r = rim(a); return [Math.sin(a) * r * w / 2, Math.cos(a) * r * h / 2]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return plump(g);
}

/** A ribbed round thing standing on its foot: pumpkins, silk lanterns, marigolds. `d` [radius, height, depth of the ribs 0 to 1], `n` ribs, `flare` how deep top and bottom are drawn in (0 to 1), `r` steps from bottom to top. */
export function gourd(p: Part): THREE.BufferGeometry {
  const [R = 0.1, H = R * 1.5, deep = 0.14] = p.d; const ribs = p.n ?? 10; const dent = p.flare ?? 0.5; const K = Math.round(p.r ?? 8); const N = ribs * (K > 8 ? 4 : K > 5 ? 3 : 2); const pos: number[] = []; const edge: number[] = []; const idx: number[] = [];
  for (let j = 0; j <= K; j++) { const t = j / K * Math.PI; const s = Math.sin(t) ** 0.8; const c = Math.cos(t); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; const v = Math.abs(Math.sin(a * ribs / 2)); const k = 1 - deep * (1 - v ** 0.7); const r = R * s * k; const y = H / 2 - c * H / 2 * (1 - dent * (1 - s) ** 1.5 * 0.9) * (0.93 + 0.07 * v); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); edge.push(Math.min(1, (deep > 0.2 ? 0.84 + 0.16 * v : 0.7 + 0.3 * v) + (deep < 0.08 ? 0.2 : 0)) * (0.82 + 0.18 * Math.min(1, s * 1.5))); } }
  for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; const b = a + N + 1; if (j) idx.push(a, a + 1, b + 1); if (j < K - 1) idx.push(a, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal!; for (let j = 0; j <= K; j++) { const a = j * (N + 1); const b = a + N; const v = new V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g;
}

/** A bat folded from paper, seen from the front, `d` [width, how far the wings come forward]. */
export function bat(p: Part): THREE.BufferGeometry {
  const [w = 0.2, z = w * 0.2] = p.d; const M = new Mesh(); const at = (x: number, y: number, f: number): THREE.Vector3 => new V(x * w, y * w, f * z);
  const wing = [[0, 0.03, 0], [0.05, 0.05, 0.15], [0.17, 0.17, 0.6], [0.3, 0.185, 0.9], [0.5, 0.1, 1], [0.41, -0.02, 0.95], [0.34, 0.03, 0.85], [0.26, -0.075, 0.75], [0.19, -0.005, 0.6], [0.11, -0.1, 0.35], [0.05, -0.07, 0.12], [0, -0.13, 0]] as const; const fan = [[0, 1, 11], [1, 10, 11], [1, 9, 10], [1, 8, 9], [1, 2, 8], [2, 7, 8], [2, 3, 7], [3, 6, 7], [3, 5, 6], [3, 4, 5]] as const;
  for (const s of [1, -1]) { const q = wing.map(([x, y, f]) => at(x * s, y, f)); for (const t of fan) for (const o of [1, -1]) M.tri(t.map((i) => q[i]!), [1, 1, 1], [0, 0, 0], new V(-s * 0.3, 0.1, 1).multiplyScalar(o).normalize(), 0.3); const ear = [at(0, 0.03, 0.05), at(s * 0.045, 0.045, 0.1), at(s * 0.04, 0.125, 0.1)]; for (const o of [1, -1]) M.tri(ear, [1, 1, 1], [0, 0, 0], new V(0, 0, o), 0.2); }
  return M.done();
}

/** Hanging cloth: `pts` are rows of `n` points each, smooth and seen from both sides. `d` [thickness, 1 to join the first and last column]. */
export function cloth(p: Part): THREE.BufferGeometry {
  const [th = 0.006, shut = 0] = p.d; const C = p.n ?? 5; const P = p.pts!; const R = Math.floor(P.length / C); const pos = P.flat(); const idx: number[] = []; const W = shut ? C : C - 1;
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < W; i++) { const a = j * C + i; const b = j * C + (i + 1) % C; idx.push(a, b, b + C, a, b + C, a + C); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = [...g.attributes.normal!.array]; const m = pos.length / 3;
  const both = new THREE.BufferGeometry(); both.setAttribute('position', new THREE.Float32BufferAttribute([...pos.map((v, i) => v + nor[i]! * th / 2), ...pos.map((v, i) => v - nor[i]! * th / 2)], 3)); both.setAttribute('normal', new THREE.Float32BufferAttribute([...nor, ...nor.map((v) => -v)], 3));
  const back: number[] = []; for (let i = 0; i < idx.length; i += 3) back.push(idx[i]! + m, idx[i + 2]! + m, idx[i + 1]! + m); both.setIndex([...idx, ...back]); return both;
}
