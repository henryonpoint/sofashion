import * as THREE from 'three';

/**
 * Wild animals, modeled while the place loads. An animal is a short list of numbers (`Spec`): thick lines for body, neck, head, tail and legs, and a few soft bumps.
 * All of it melts into one skin: `Skin.d` says how far a point is from it. Rings of points around each line are pulled onto that skin, so they fit without a seam, with few triangles.
 */
export type P3 = [number, number, number];
/** A point of a middle line: z, y, half as wide, half as high. */ export type Node = [z: number, y: number, rx: number, ry: number];
/** A joint of a leg: x, y, z, thickness. Shoulder or hip, elbow or knee, wrist or heel, ankle, toe. */ export type Joint = [x: number, y: number, z: number, r: number];
/** Paint: where, how far each way, how soft its edge is, color. x counts for both sides. */ export type Mark = [x: number, y: number, z: number, a: number, b: number, c: number, soft: number, col: string];
/** Long hair: where (as in a mark), how long, how wide, how many (0 to 1), which way: down, back, out. */ export interface Tuft { at: [number, number, number, number, number, number]; len: number; wide: number; many: number; way: P3; col?: string; /** How far it stands off. */ lift?: number }
export interface Horn { pts: P3[]; r: number; tip?: number; col: string; to?: string; n?: number; /** Flat like the hand of a moose, and which way the hand looks. */ flat?: number; face?: P3; /** Half as wide at each point: a flat hand, `cup` is how hollow it is. */ wide?: number[]; cup?: number }
export interface Spec {
  body: Node[]; /** Where the back bends. */ split: number; neck: Node[]; head: Node[]; tail: Node[]; fore: Joint[]; hind: Joint[]; bumps?: [bone: number, x: number, y: number, z: number, a: number, b: number, c: number][];
  /** Root, tip, how wide, how thick. */ ear: [P3, P3, number, number]; eye: P3; eyeR: number; horns?: Horn[]; /** Skin that hangs under the chin. */ flap?: Horn; coat: string; marks: Mark[]; tufts?: Tuft[]; /** How softly parts melt together. */ k: number; /** Fineness of the fur. */ fur?: number; /** Color of the eye. */ iris?: string;
}
export const [ROOT, CHEST, NECK1, NECK2, HEAD, JAW, EARL, EARR, TAIL1, TAIL2] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; export const LEG = [11, 15, 19, 23] as const; export const NB = 27;
const { sqrt, max, min, abs, sin, cos, PI, hypot } = Math;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** The soft skin around all the lines. */
export class Skin {
  private s: number[][] = []; private e: number[][] = []; readonly g: P3 = [0, 0, 0];
  constructor(readonly q: Spec) {
    const line = (l: Node[], bone: (i: number, z: number) => number): void => { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i]!, l[i + 1]!]; this.s.push([0, a[1], a[0], a[2], a[3], 0, b[1], b[0], b[2], b[3], bone(i, (a[0] + b[0]) / 2)]); } };
    line(q.body, (_, z) => (z < q.split ? ROOT : CHEST)); line(q.neck, (i) => (i < (q.neck.length - 1) / 2 ? NECK1 : NECK2)); line(q.head, () => HEAD); line(q.tail, (i) => (i < (q.tail.length - 1) / 2 ? TAIL1 : TAIL2));
    for (const [l, b] of [[q.fore, LEG[0]], [q.hind, LEG[2]]] as const) for (let i = 0; i < 4; i++) { const [p, r] = [l[i]!, l[i + 1]!]; this.s.push([p[0], p[1], p[2], p[3], p[3], r[0], r[1], r[2], r[3], r[3], b + i]); }
    for (const [b, ...r] of q.bumps ?? []) this.e.push([...r, b]);
  }
  private seg(s: number[], x: number, y: number, z: number): number {
    const bx = s[5]! - s[0]!; const by = s[6]! - s[1]!; const bz = s[7]! - s[2]!; const ax = x - s[0]!; const ay = y - s[1]!; const az = z - s[2]!; const h = max(0, min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz))); const dx = ax - bx * h; const dy = ay - by * h; const dz = az - bz * h; const rx = s[3]! + (s[8]! - s[3]!) * h; const ry = s[4]! + (s[9]! - s[4]!) * h;
    if (abs(rx - ry) < 1e-4) return sqrt(dx * dx + dy * dy + dz * dz) - rx; const r2 = dy * dy + dz * dz; const k0 = sqrt(dx * dx / (rx * rx) + r2 / (ry * ry)); const k1 = sqrt(dx * dx / rx ** 4 + r2 / ry ** 4); return k1 < 1e-6 ? -min(rx, ry) : k0 * (k0 - 1) / k1;
  }
  private egg(e: number[], x: number, y: number, z: number): number { const [dx, dy, dz] = [(x - e[0]!), (y - e[1]!), (z - e[2]!)]; const [a, b, c] = [e[3]!, e[4]!, e[5]!]; const k0 = sqrt((dx / a) ** 2 + (dy / b) ** 2 + (dz / c) ** 2); const k1 = sqrt((dx / a / a) ** 2 + (dy / b / b) ** 2 + (dz / c / c) ** 2); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; }
  d(x: number, y: number, z: number): number { const X = abs(x); const K = this.q.k; let d = 9; const put = (e: number, b: number): void => { const q = b === HEAD ? K * 0.45 : K; const h = max(q - abs(d - e), 0) / q; d = min(d, e) - h * h * q * 0.25; }; for (const s of this.s) put(this.seg(s, X, y, z), s[10]!); for (const e of this.e) put(this.egg(e, X, y, z), e[6]!); return d; }
  /** How far a point has to move so that it lies `deep` under the skin. */
  onto(p: P3, deep: number): P3 { const q: P3 = [...p]; for (let i = 0; i < 6; i++) { const d = this.way(...q) + deep; for (let k = 0; k < 3; k++) q[k] = q[k]! - this.g[k]! * d; } return [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; }
  /** Which way the skin looks there, in `g`; returns the distance. */
  way(x: number, y: number, z: number): number { const h = 0.004; const g = this.g; const a = this.d(x + h, y - h, z - h); const b = this.d(x - h, y - h, z + h); const c = this.d(x - h, y + h, z - h); const e = this.d(x + h, y + h, z + h); g[0] = a - b - c + e; g[1] = -a - b + c + e; g[2] = -a + b - c + e; const l = hypot(...g) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return (a + b + c + e) / 4; }
  /** The three bones that move a point, and how much. It depends on the place alone, so skins that lie on each other move alike. */
  bones(x: number, y: number, z: number, only?: (b: number) => boolean): [number, number, number, number, number, number] {
    const X = abs(x); const best = new Map<number, number>(); for (const s of this.s) { const b = s[10]!; if (only && !only(b)) continue; const d = this.seg(s, X, y, z); if (d < (best.get(b) ?? 9)) best.set(b, d); } const l = [...best].sort((p, q) => p[1] - q[1]).slice(0, 3); const m = l[0]![1]; const band = this.q.k * 1.7; const w = l.map(([, d]) => max(0, 1 - (d - m) / band) ** 2); const all = w.reduce((p, q) => p + q, 0); const id = (i: number): number => { const b = l[i]?.[0] ?? 0; return b >= 11 && x < 0 ? b + 4 : b; }; return [id(0), id(1), id(2), (w[0] ?? 0) / all, (w[1] ?? 0) / all, (w[2] ?? 0) / all];
  }
}

/** What a corner is: skin with fur, eye, horn or beak, long hair, ear, feather. */ export const KIND = { fur: 0, eye: 1, horn: 2, hair: 3, ear: 4, plume: 5 } as const;
export class Pile {
  p: number[] = []; n: number[] = []; b: number[] = []; w: number[] = []; c: number[] = []; i: number[] = []; ix: number[] = []; private col = new THREE.Color();
  get size(): number { return this.p.length / 3; }
  v(p: P3, n: P3, bone: readonly number[], kind: number, along: number, id: number, col = '#ffffff'): number { this.p.push(...p); this.n.push(...n); this.b.push(bone[0]!, bone[1] ?? 0, bone[2] ?? 0); this.w.push(bone[3] ?? 1, bone[4] ?? 0, bone[5] ?? 0); this.col.set(col); this.c.push(this.col.r, this.col.g, this.col.b); this.i.push(kind, along, id); return this.size - 1; }
  geometry(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); const f = (k: string, l: number[]): void => { g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(l), 3)); }; f('position', this.p); f('aB', this.b); f('aW', this.w); f('aC', this.c); f('aI', this.i); f('normal', this.n); g.setIndex(this.ix); return g; }
}
const smooth = (l: number[][], t: number): number[] => { const n = l.length - 1; const f = min(n - 1e-6, max(0, t * n)); const i = Math.floor(f); const u = f - i; const g = (j: number): number[] => l[max(0, min(n, j))]!; const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return b.map((v, k) => { const m0 = (c[k]! - a[k]!) / 2; const m1 = (d[k]! - v) / 2; const u2 = u * u; const u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k]! + (u3 - u2) * m1; }); };

/** A bent stick with its own color: horns, antlers, beaks, claws. */
export function stick(m: Pile, h: Horn, bone: number, coarse: boolean, mirror = true): void {
  const n = coarse ? (h.wide ? 6 : 4) : h.n ?? 7; const k = coarse ? max(2, h.pts.length) : h.pts.length * 4 - 3;
  for (const s of mirror ? [1, -1] : [1]) { const at = m.size; const L = Array.from({ length: k }, (_, i) => smooth(h.pts, i / (k - 1))); for (let i = 0; i < k; i++) { const p = new THREE.Vector3(...(L[i] as P3)); const q = new THREE.Vector3(...(L[min(k - 1, i + 1)] as P3)).sub(new THREE.Vector3(...(L[max(0, i - 1)] as P3))).normalize(); const x = new THREE.Vector3(0, 0, 1).addScaledVector(q, -q.z); if (x.lengthSq() < 0.05) x.set(1, 0, 0).addScaledVector(q, -q.x); if (h.face) x.crossVectors(q, new THREE.Vector3(...h.face)); x.normalize(); const y = new THREE.Vector3().crossVectors(q, x); const t = i / (k - 1); const r = i === k - 1 ? h.r * 0.05 : h.r * lerp(1, h.tip ?? 0.25, t ** 1.3); const c = `#${new THREE.Color(h.col).lerp(new THREE.Color(h.to ?? h.col), t * t).getHexString()}`;
      for (let j = 0; j < n; j++) { const a = j / n * 2 * PI; const W = h.wide ? smooth(h.wide.map((e) => [e]), t)[0]! : r * (h.flat ?? 1); const e = cos(a); const thin = h.wide ? h.r : r; const N = new THREE.Vector3().addScaledVector(x, e * thin / W - (h.cup ?? 0) * 2 * e * sin(a)).addScaledVector(y, sin(a)).normalize(); const o = p.clone().addScaledVector(x, e * W).addScaledVector(y, sin(a) * thin + (h.cup ?? 0) * e * e * W); m.v([o.x * s, o.y, o.z], [N.x * s, N.y, N.z], [bone], KIND.horn, t, 0, c); if (i) { const [A, B, C, D] = [at + (i - 1) * n + j, at + (i - 1) * n + (j + 1) % n, at + i * n + j, at + i * n + (j + 1) % n]; m.ix.push(A, C, B, B, C, D); } } } }
}
/** Something thin that stands off the skin: an ear, a feather. `up` is the way its front looks. */
export function leaf(m: Pile, a: P3, b: P3, wide: number, thick: number, up: P3, bone: readonly number[], kind: number, col: string, o: { round?: number; id?: number; n?: number } = {}): void {
  const A = new THREE.Vector3(...a); const d = new THREE.Vector3(...b).sub(A); const N = new THREE.Vector3(...up).addScaledVector(d, -new THREE.Vector3(...up).dot(d) / d.lengthSq()).normalize(); const X = new THREE.Vector3().crossVectors(d, N).normalize(); const n = o.n ?? 5; const at = m.size;
  for (let i = 0; i <= n; i++) { const t = i / n; const w = wide * (o.round ? sin(PI * min(1, (0.16 + t * 0.84)) ** o.round) ** 0.6 : sin(PI * (0.2 + t * 0.8)) ** 0.8) * (i === n ? 0.12 : 1); const p = A.clone().addScaledVector(d, t); for (const [u, v] of [[-1, 0], [0, 1], [1, 0], [0, -1]] as const) { const q = p.clone().addScaledVector(X, u * w).addScaledVector(N, v > 0 ? -thick * 0.5 * sin(PI * t) : v < 0 ? -thick * (1.4 - t) : thick * 0.4); const s = N.clone().multiplyScalar(v || 0.35).addScaledVector(X, u * (v ? 0 : 0.9)).normalize(); m.v([q.x, q.y, q.z], [s.x, s.y, s.z], bone, kind, v > 0 ? 1 : v < 0 ? 0 : 0.35, o.id ?? 0, col); } if (i) for (let j = 0; j < 4; j++) { const [p1, p2] = [at + (i - 1) * 4 + j, at + (i - 1) * 4 + (j + 1) % 4]; m.ix.push(p1, p2, p1 + 4, p2, p2 + 4, p1 + 4); } }
}
const dice = (s: number): (() => number) => { let q = s * 7919 + 13; return () => { q = q * 48271 % 2147483647; return (q % 100003) / 100003; }; };

/** Builds one animal. `fine` 1 is for the long lens, 0 for the herd far away. */
export function sculpt(q: Spec, fine: 0 | 1): THREE.BufferGeometry {
  const m = new Pile(); const S = new Skin(q); const g = S.g; const hairy: number[] = [];
  /** Rings of points around a line, pulled onto the skin. */
  const tube = (l: number[][], sides: number, rings: number, only?: (b: number) => boolean, mirror = false): void => {
    const P: { c: number[]; r: number; r2: number; t: P3 }[] = []; const cap = 3; for (let i = -cap; i <= rings + cap; i++) { const u = max(0, min(1, i / rings)); const c = smooth(l, u); const e = smooth(l, min(1, u + 0.02)); const f = smooth(l, max(0, u - 0.02)); const t: P3 = [e[0]! - f[0]!, e[1]! - f[1]!, e[2]! - f[2]!]; const h = hypot(...t) || 1; t[0] /= h; t[1] /= h; t[2] /= h; const o = i < 0 ? i / cap : i > rings ? (i - rings) / cap : 0; const s = sin(o * PI / 2); const w = max(0.02, cos(o * PI / 2)); const r = c[4] ?? c[3]!; P.push({ c: [c[0]! + t[0] * s * r, c[1]! + t[1] * s * r, c[2]! + t[2] * s * r], r: c[3]! * w, r2: r * w, t }); }
    for (const sg of mirror ? [1, -1] : [1]) { const at = m.size; for (const [i, { c, r, r2, t }] of P.entries()) { const N: P3 = [0, t[2], -t[1]]; const nl = hypot(...N) || 1; for (let j = 0; j < sides; j++) { const a = j / sides * 2 * PI + (i % 2 ? PI / sides : 0); let [x, y, z] = [c[0]! + sin(a) * r, c[1]! + cos(a) * r2 * N[1] / nl, c[2]! + cos(a) * r2 * N[2] / nl]; for (let e = 0; e < 3; e++) { const d = max(-0.2, min(0.2, S.way(x, y, z))); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; if (abs(d) < 0.0008) break; } S.way(x, y, z); if (y < 0) y = 0;
        const b = S.bones(x * sg, y, z, only); m.v([x * sg, y, z], [g[0] * sg, g[1], g[2]], b, KIND.fur, 0, 0); hairy.push(m.size - 1); if (i) { const s1 = (i + 1) % 2; const [A, B, C, D] = [at + (i - 1) * sides + j, at + (i - 1) * sides + (j + 1) % sides, at + i * sides + j, at + i * sides + (j + 1) % sides]; const T = s1 ? [A, B, C, B, D, C] : [A, D, C, A, B, D]; if (sg > 0) m.ix.push(...T); else m.ix.push(T[0]!, T[2]!, T[1]!, T[3]!, T[5]!, T[4]!); } } } }
  };
  const mid = (l: Node[]): number[][] => l.map(([z, y, a, b]) => [0, y, z, a, b]); const F = fine; const spine = (b: number): boolean => b !== TAIL1 && b !== TAIL2;
  tube(mid(q.body), F ? 26 : 10, F ? 26 : 9, spine); tube(mid(q.neck), F ? 22 : 9, F ? 11 : 4, spine); tube(mid(q.head), F ? 22 : 9, F ? 18 : 6, (b) => b < 5); tube(mid(q.tail), F ? 9 : 5, F ? 12 : 4, (b) => b === ROOT || b === TAIL1 || b === TAIL2);
  for (const l of [q.fore, q.hind]) tube(l, F ? 11 : 5, F ? 20 : 8, undefined, true);
  // Eyes, ears, horns.
  const eo = S.onto(q.eye, q.eyeR * 0.25); const E: P3 = [q.eye[0] + eo[0], q.eye[1] + eo[1], q.eye[2] + eo[2]]; const ro = S.onto(q.ear[0], q.ear[2] * 0.35);
  for (const s of [1, -1]) { const at = m.size; const [n, k] = F ? [12, 8] : [5, 3]; for (let i = 0; i <= k; i++) for (let j = 0; j < n; j++) { const [a, b] = [i / k * PI, j / n * 2 * PI]; const N: P3 = [cos(a) * s, sin(a) * sin(b), sin(a) * cos(b)]; m.v([E[0] * s + N[0] * q.eyeR * 0.8, E[1] + N[1] * q.eyeR, E[2] + N[2] * q.eyeR], N, [HEAD], KIND.eye, 0, s, q.iris ?? '#2a1a14'); if (i < k) { const [A, B] = [at + i * n + j, at + i * n + (j + 1) % n]; m.ix.push(A, B, A + n, B, B + n, A + n); } }
    const [a, b, w, t] = q.ear; const e = (p: P3): P3 => [(p[0] + ro[0]) * s, p[1] + ro[1], p[2] + ro[2]]; leaf(m, e(a), e(b), w, t, [s * 0.55, 0.1, 1], [s > 0 ? EARL : EARR], KIND.ear, '#ffffff', { n: F ? 6 : 2 }); }
  for (const h of q.horns ?? []) stick(m, h, HEAD, !F); if (q.flap) stick(m, q.flap, HEAD, !F, false);
  // Long hair: thin pointed locks that lie along the body.
  const d = dice(7); for (const t of q.tufts ?? []) { const [tx, ty, tz, ta, tb, tc] = t.at; for (const i of hairy) { const p: P3 = [m.p[i * 3]!, m.p[i * 3 + 1]!, m.p[i * 3 + 2]!]; const e = ((abs(p[0]) - tx) / ta) ** 2 + ((p[1] - ty) / tb) ** 2 + ((p[2] - tz) / tc) ** 2; if (e > 1) continue; for (let r = 0; r < (F ? t.many * (t.many > 1 ? 1 : 1) : t.many * 1.2); r++) { if (d() > t.many - r) continue;
    const n: P3 = [m.n[i * 3]!, m.n[i * 3 + 1]!, m.n[i * 3 + 2]!]; const f = new THREE.Vector3(Math.sign(p[0]) * t.way[2] * abs(n[0]) + (d() - 0.5) * 0.3, -t.way[0] + (d() - 0.5) * 0.2, -t.way[1] + (d() - 0.5) * 0.3).addScaledVector(new THREE.Vector3(...n), (t.lift ?? 0.3) * (0.7 + d() * 0.8)).normalize(); const l = t.len * (0.55 + d() * 0.6) * (1 - e * 0.45); const X = new THREE.Vector3().crossVectors(f, new THREE.Vector3(...n)).normalize(); const w = t.wide * (0.7 + d() * 0.5) * (F ? 1 : 1.8); const b = [m.b[i * 3]!, m.b[i * 3 + 1]!, m.b[i * 3 + 2]!, m.w[i * 3]!, m.w[i * 3 + 1]!, m.w[i * 3 + 2]!]; const o = new THREE.Vector3(...p).addScaledVector(new THREE.Vector3(...n), -t.len * 0.05); const id = d(); const put = (u: number, v: number): number => { const s = o.clone().addScaledVector(f, l * v).addScaledVector(X, u * w).add(new THREE.Vector3(0, -l * 0.18 * v * v, 0)); return m.v([s.x, s.y, s.z], [n[0] + X.x * u * 0.3, n[1] + X.y * u * 0.3, n[2] + X.z * u * 0.3], b, KIND.hair, v, id, t.col); };
    const [a0, a1, b0, b1, c0] = [put(-1, 0), put(1, 0), put(-0.75, 0.5), put(0.75, 0.5), put(0, 1)]; m.ix.push(a0, a1, b0, a1, b1, b0, b0, b1, c0); } } }
  return m.geometry();
}
