import * as THREE from 'three';
import type { Part } from '../../game/types';
import { buildParts } from '../../view/shapes';

/** What a face is made of, for the material `toyTown`: windows light up at night, neon too, leaves move in the breeze, `grass`, `road`, `tile` and `plank` have a little pattern and keep no snow. */
export const KIND = { plain: 0, pane: 1, glow: 2, neon: 3, sway: 4, brick: 5, grass: 6, road: 7, tile: 8, plank: 9 } as const;
export type Kind = keyof typeof KIND;
type P3 = readonly [number, number, number];
const tint = new THREE.Color(); const hexes = new Map<string, [number, number, number]>();
export const rgb = (c: string): [number, number, number] => { let q = hexes.get(c); if (!q) { tint.set(c); hexes.set(c, q = [tint.r * 255, tint.g * 255, tint.b * 255]); } return q; };
/** A color between two others. */
export const blend = (a: string, b: string, k: number): string => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

/** A growing pile of triangles: place, direction, color. Three corners each, nothing shared. */
export class Mold {
  p = new Float32Array(1800); n = new Int8Array(1800); c = new Uint8Array(2400); count = 0;
  /** Lowest parts are a little darker, up to this height in metres; 0 turns that off. */
  fade = 0.8;
  /** Small details, left out from further away: ledges, flower boxes, shutters. */
  private bits: Mold | null = null; get fine(): Mold { return this.bits ??= new Mold(); }
  get hasFine(): boolean { return !!this.bits?.count; }
  room(k: number): void { const need = this.count + k; const have = this.p.length / 3; if (need <= have) return; const size = Math.max(need, have * 2); const p = new Float32Array(size * 3); p.set(this.p); this.p = p; const n = new Int8Array(size * 3); n.set(this.n); this.n = n; const c = new Uint8Array(size * 4); c.set(this.c); this.c = c; }
  /** One corner; ask for `room` first. */
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, r: readonly number[], kind: number): void { const i = this.count++; this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.n[i * 3] = nx * 127; this.n[i * 3 + 1] = ny * 127; this.n[i * 3 + 2] = nz * 127; const k = this.fade && kind !== 2 ? 0.84 + 0.16 * Math.min(1, Math.max(0, y / this.fade)) : 1; this.c[i * 4] = r[0]! * k; this.c[i * 4 + 1] = r[1]! * k; this.c[i * 4 + 2] = r[2]! * (k * 0.6 + 0.4); this.c[i * 4 + 3] = kind; }
  tri(a: P3, b: P3, d: P3, col: string, kind: Kind = 'plain', na?: P3, nb?: P3, nd?: P3): this {
    this.room(3); const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const [wx, wy, wz] = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let [nx, ny, nz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const r = rgb(col); const k = KIND[kind];
    this.v(...a, ...(na ?? [nx, ny, nz]), r, k); this.v(...b, ...(nb ?? [nx, ny, nz]), r, k); this.v(...d, ...(nd ?? [nx, ny, nz]), r, k); return this;
  }
  /** Four corners, against the clock when seen from outside. */
  quad(a: P3, b: P3, c: P3, d: P3, col: string, kind: Kind = 'plain'): this { return this.tri(a, b, c, col, kind).tri(a, c, d, col, kind); }
  /** A flat piece that always looks up. Colors may differ on each corner. */
  up(a: P3, b: P3, c: P3, d: P3, col: string | [string, string, string, string], kind: Kind = 'plain'): this {
    const cs = typeof col === 'string' ? [col, col, col, col] : col; const turn = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) + (c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]); const l = turn >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; const q = [a, b, c, d]; this.room(6);
    for (const o of [0, 3]) { const [i, j, k] = [l[o]!, l[o + 1]!, l[o + 2]!]; const [A, B2, C2] = [q[i]!, q[j]!, q[k]!]; const ux = B2[0] - A[0]; const uy = B2[1] - A[1]; const uz = B2[2] - A[2]; const wx = C2[0] - A[0]; const wy = C2[1] - A[1]; const wz = C2[2] - A[2]; let nx = uy * wz - uz * wy; let ny = uz * wx - ux * wz; let nz = ux * wy - uy * wx; const m = Math.hypot(nx, ny, nz); if (m < 1e-7) continue; nx /= m; ny /= m; nz /= m; for (const e of [i, j, k]) this.v(...q[e]!, nx, ny, nz, rgb(cs[e]!), KIND[kind]); }
    return this;
  }
  /** A box standing on y. `ry` in degrees. `skip`: sides nobody sees (`b` below is always left out unless asked for with `under`). */
  box(w: number, h: number, d: number, x: number, y: number, z: number, col: string, o: { ry?: number; kind?: Kind; under?: boolean; top?: string; skip?: string; lean?: number } = {}): this {
    const a = (o.ry ?? 0) * Math.PI / 180; const [ca, sa] = [Math.cos(a), Math.sin(a)]; const k = o.lean ?? 1; const at = (u: number, v: number, t: number): P3 => { const s = t ? k : 1; const [px, pz] = [u * w / 2 * s, v * d / 2 * s]; return [x + px * ca + pz * sa, y + t * h, z - px * sa + pz * ca]; }; const kind = o.kind ?? 'plain'; const s = o.skip ?? '';
    if (!s.includes('f')) this.quad(at(-1, 1, 0), at(1, 1, 0), at(1, 1, 1), at(-1, 1, 1), col, kind); if (!s.includes('b')) this.quad(at(1, -1, 0), at(-1, -1, 0), at(-1, -1, 1), at(1, -1, 1), col, kind); if (!s.includes('r')) this.quad(at(1, 1, 0), at(1, -1, 0), at(1, -1, 1), at(1, 1, 1), col, kind); if (!s.includes('l')) this.quad(at(-1, -1, 0), at(-1, 1, 0), at(-1, 1, 1), at(-1, -1, 1), col, kind);
    if (!s.includes('t')) this.quad(at(-1, 1, 1), at(1, 1, 1), at(1, -1, 1), at(-1, -1, 1), o.top ?? col, kind); if (o.under) this.quad(at(-1, -1, 0), at(1, -1, 0), at(1, 1, 0), at(-1, 1, 0), col, kind); return this;
  }
  /** Round: from radius r0 below to r1 above. With `smooth` false it shows its sides. */
  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, col: string, n = 8, o: { kind?: Kind; cap?: boolean; capCol?: string; under?: boolean; from?: number; to?: number } = {}): this {
    const kind = o.kind ?? 'plain'; const slope = (r0 - r1) / (h || 1); const m = Math.hypot(1, slope); const A = o.from ?? 0; const W = (o.to ?? 2 * Math.PI) - A;
    for (let i = 0; i < n; i++) { const [a, b] = [A + i / n * W, A + (i + 1) / n * W]; const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)]; const N1: P3 = [sa / m, slope / m, ca / m]; const N2: P3 = [sb / m, slope / m, cb / m]; const p = (r: number, s: number, c: number, t: number): P3 => [x + s * r, y + t * h, z + c * r];
      if (r0 > 0) this.tri(p(r0, sa, ca, 0), p(r0, sb, cb, 0), p(r1, sb, cb, 1), col, kind, N1, N2, N2); if (r1 > 0) this.tri(p(r0, sa, ca, 0), p(r1, sb, cb, 1), p(r1, sa, ca, 1), col, kind, N1, N2, N1);
      if (r1 > 0 && o.cap !== false) this.tri([x, y + h, z], p(r1, sa, ca, 1), p(r1, sb, cb, 1), o.capCol ?? col, kind); if (o.under && r0 > 0) this.tri([x, y, z], p(r0, sb, cb, 0), p(r0, sa, ca, 0), col, kind); }
    return this;
  }
  /** An egg around its middle; `half` keeps only the upper part, `bump` makes it uneven like a treetop. */
  ball(a: number, b: number, d: number, x: number, y: number, z: number, col: string, n = 8, o: { kind?: Kind; half?: boolean; bump?: number; low?: string } = {}): this {
    const m = Math.max(2, Math.round(n * (o.half ? 0.32 : 0.6))); const T = o.half ? Math.PI / 2 : Math.PI; const kind = o.kind ?? 'plain'; const p = (i: number, j: number): [P3, P3, number] => { const t = i / m * T; const f = (j % n) / n * 2 * Math.PI + (i % 2) * Math.PI / n; const k = 1 + (o.bump ? o.bump * Math.sin(j % n * 2.7 + i * 1.9 + x * 3) * (i && i < m ? 1 : 0) : 0); const s: P3 = [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)]; const q = Math.hypot(s[0] / a, s[1] / b, s[2] / d); return [[x + s[0] * a * k, y + s[1] * b * k, z + s[2] * d * k], [s[0] / a / q, s[1] / b / q, s[2] / d / q], s[1]]; };
    const low = o.low ?? col; const put = (...l: [P3, P3, number][]): void => { const at = this.count; this.tri(l[0]![0], l[1]![0], l[2]![0], col, kind, l[0]![1], l[1]![1], l[2]![1]); if (low !== col) { const [r, g] = [rgb(col), rgb(low)]; l.forEach((q, i) => { const k = Math.min(1, Math.max(0, 0.45 - q[2] * 0.75)); for (let e = 0; e < 3; e++) this.c[(at + i) * 4 + e] = r[e]! + (g[e]! - r[e]!) * k; }); } };
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const s = i % 2; const [q, r, u, v] = [p(i, j), p(i, j + 1), p(i + 1, j), p(i + 1, j + 1)]; if (s) { if (i) put(q, v, r); if (i < m - 1 || o.half) put(q, u, v); } else { if (i) put(q, u, r); if (i < m - 1 || o.half) put(r, u, v); } } return this;
  }
  /** A pointed roof: ridge along x, `over` hangs past the walls; the two ends are closed in `end`. */
  gable(w: number, d: number, h: number, x: number, y: number, z: number, col: string, end: string, o: { ry?: number; over?: number; thick?: number } = {}): this {
    const a = (o.ry ?? 0) * Math.PI / 180; const [ca, sa] = [Math.cos(a), Math.sin(a)]; const over = o.over ?? 0.25; const t = o.thick ?? 0.14; const at = (u: number, v: number, e: number): P3 => [x + u * ca + v * sa, y + e, z - u * sa + v * ca]; const W = w / 2 + over; const D = d / 2 + over; const drop = h * over / (d / 2);
    for (const s of [1, -1]) { const A = at(-W * s, D * s, -drop); const B2 = at(W * s, D * s, -drop); const C2 = at(W * s, 0, h); const E = at(-W * s, 0, h); this.quad(at(-W * s, D * s, -drop + t), at(W * s, D * s, -drop + t), at(W * s, 0, h + t), at(-W * s, 0, h + t), col); this.quad(A, B2, at(W * s, D * s, -drop + t), at(-W * s, D * s, -drop + t), end); this.quad(B2, C2, at(W * s, 0, h + t), at(W * s, D * s, -drop + t), end); this.quad(E, A, at(-W * s, D * s, -drop + t), at(-W * s, 0, h + t), end); this.quad(B2, A, E, C2, end); }
    this.tri(at(w / 2, d / 2, 0), at(w / 2, -d / 2, 0), at(w / 2, 0, h), end).tri(at(-w / 2, -d / 2, 0), at(-w / 2, d / 2, 0), at(-w / 2, 0, h), end); return this;
  }
  /** A roof that slopes on all four sides to a smaller flat top (`k` of the size, 0 for a point). */
  hip(w: number, d: number, h: number, x: number, y: number, z: number, col: string, k = 0.6, top = col, kind: Kind = 'plain'): this { return this.box(w, h, d, x, y, z, col, { lean: Math.max(0.001, k), top, kind }); }
  /** Shapes from the furniture language, by group. */
  parts(l: Part[], x = 0, y = 0, z = 0, ry = 0, k = 1): this {
    const [ca, sa] = [Math.cos(ry * Math.PI / 180), Math.sin(ry * Math.PI / 180)]; for (const [g, geo] of buildParts(l, [], false)) { const kind = (g in KIND ? KIND[g as Kind] : 0); const P = geo.attributes.position!.array; const N = geo.attributes.normal!.array; const C2 = geo.attributes.color!.array; const n = geo.attributes.position!.count; this.room(n); for (let i = 0; i < n; i++) { const [px, py, pz] = [P[i * 3]! * k, P[i * 3 + 1]! * k, P[i * 3 + 2]! * k]; const [nx, ny, nz] = [N[i * 3]!, N[i * 3 + 1]!, N[i * 3 + 2]!]; this.v(x + px * ca + pz * sa, y + py, z - px * sa + pz * ca, nx * ca + nz * sa, ny, -nx * sa + nz * ca, [C2[i * 4]!, C2[i * 4 + 1]!, C2[i * 4 + 2]!], kind); } geo.dispose(); } return this;
  }
  /** Adds another pile, moved and turned (radians). */
  stamp(m: Mold, x = 0, y = 0, z = 0, ry = 0, k = 1, wide = k, deep = k): this {
    this.room(m.count); const [ca, sa] = [Math.cos(ry), Math.sin(ry)]; const o = this.count; for (let i = 0; i < m.count; i++) { const px = m.p[i * 3]! * wide; const pz = m.p[i * 3 + 2]! * deep; const nx = m.n[i * 3]!; const nz = m.n[i * 3 + 2]!; const j = (o + i) * 3; this.p[j] = x + px * ca + pz * sa; this.p[j + 1] = y + m.p[i * 3 + 1]! * k; this.p[j + 2] = z - px * sa + pz * ca; this.n[j] = nx * ca + nz * sa; this.n[j + 1] = m.n[i * 3 + 1]!; this.n[j + 2] = -nx * sa + nz * ca; }
    this.c.set(m.c.subarray(0, m.count * 4), o * 4); this.count += m.count; if (m.bits) this.fine.stamp(m.bits, x, y, z, ry, k, wide, deep); return this;
  }
  /** Paints one color over another, for the same shape in other colors. */
  recolor(swap: Record<string, string>): Mold { const m = new Mold(); m.stamp(this); if (this.bits) m.bits = this.bits.recolor(swap); const l = Object.entries(swap).map(([a, b]) => [rgb(a), rgb(b)] as const); for (let i = 0; i < m.count; i++) for (const [a, b] of l) { const [r, g, bl] = [m.c[i * 4]!, m.c[i * 4 + 1]!, m.c[i * 4 + 2]!]; const k = a[0] > 20 ? r / a[0] : 1; if (k > 0.83 && k < 1.01 && Math.abs(g - a[1] * k) < 2.5 && Math.abs(bl - a[2] * (k * 0.6 + 0.4)) < 2.5) { m.c[i * 4] = b[0] * k; m.c[i * 4 + 1] = b[1] * k; m.c[i * 4 + 2] = b[2] * (k * 0.6 + 0.4); break; } } return m; }
  get tris(): number { return this.count / 3; }
  /** `whole` false leaves the small details out. */
  geometry(whole = true): THREE.BufferGeometry { if (whole && this.bits) { this.stamp(this.bits); this.bits = null; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.count * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n.slice(0, this.count * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(this.c.slice(0, this.count * 4), 4, true)); g.computeBoundingSphere(); return g; }
}
export const mold = (f: (m: Mold) => void): Mold => { const m = new Mold(); f(m); return m; };
/** The same numbers each time, for things strewn about. */
export const dice = (seed: number): (() => number) => { let s = (seed * 7919 + 13) % 2147483647; return () => { s = s * 48271 % 2147483647; return (s % 100003) / 100003; }; };
