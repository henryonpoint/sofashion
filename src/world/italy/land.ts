import * as THREE from 'three';
import { smooth, type RoadMapDef, type Roads } from '../../game/roads';
import type { Spot2 } from '../../game/types';
import { toyFar, toyHalo, toyTown } from '../../view/material';
import { blend, KIND, Mold, rgb, type Kind } from '../drive/mesh';
import type { Play } from '../play';

/** The map file says more here than other maps do: the middle of the road with its heights, and the water's edge. */
export interface CoastMap extends RoadMapDef { line: [number, number, number][]; edge: Spot2[] }
/** One step of the hillside is this high; the houses of the village have the same floors. */
export const RISE = 2.8; const L0 = 0.7;
const G = 3; const X0 = -174; const Z0 = -210; const NX = 545; const NZ = 113; const TILE = 72; const REACH = 62;
/** From the edge of the road to where the ground may fall away or rise. */
export const LEDGE = 3.05; const ROAD = 3.7;
export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const soft = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (i: number, j: number): number => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Soft hills of chance, 0 to 1, about one every `size` metres. */
export const noise = (x: number, z: number, size: number): number => { const [u, v] = [x / size, z / size]; const [i, j] = [Math.floor(u), Math.floor(v)]; const [a, b] = [u - i, v - j]; const [p, q] = [a * a * (3 - 2 * a), b * b * (3 - 2 * b)]; return (rand(i, j) * (1 - p) + rand(i + 1, j) * p) * (1 - q) + (rand(i, j + 1) * (1 - p) + rand(i + 1, j + 1) * p) * q; };
const lineAt = (l: readonly (readonly number[])[], x: number, k: number): number => { let i = 0; while (i < l.length - 2 && l[i + 1]![0]! < x) i++; const [a, b] = [l[i]!, l[i + 1]!]; return a[k]! + (b[k]! - a[k]!) * clamp((x - a[0]!) / (b[0]! - a[0]! || 1), 0, 1); };
/** Where the hill is not cliff but beach: middle and half width, along x. */
const BEACH: readonly [number, number][] = [[442, 74], [780, 46], [1062, 24]];
export const beach = (x: number): number => { let k = 0; for (const [m, w] of BEACH) k = Math.max(k, 1 - soft(w - 16, w + 8, Math.abs(x - m))); return k; };
/** The village lies round its bay. */
export const inVillage = (x: number, z: number): number => 1 - soft(82, 122, Math.hypot(x - 446, (z + 96) * 1.05));
/** Where lemons grow on terraces: middle and half width along x, and how far up the hill. */
export const TERRACES: readonly [number, number, number][] = [[20, 74, 40], [262, 60, 24], [600, 58, 20], [784, 88, 44], [1080, 44, 24]];
/** The gorge under the arched bridge. */
const GORGE = { x: 141, w: 34 };
/** A piece of a wall that holds the hill, for whoever hangs flowers on it. `n` points downhill. */
export interface Wall { x: number; z: number; w: number; nx: number; nz: number; y0: number; y1: number; /** Metres from the edge of the road. */ d: number; s: number; up: boolean; k: number }
interface V { x: number; z: number; t: number; q: number; h: number; s: number; d: number; gx: number; gz: number; w: number }
interface Tile { solid: Mold; halo: Mold; x: number; z: number; o: THREE.Object3D[] }
const mixV = (a: V, b: V, k: number): V => { const f = (u: number, v: number): number => u + (v - u) * k; return { x: f(a.x, b.x), z: f(a.z, b.z), t: f(a.t, b.t), q: f(a.q, b.q), h: f(a.h, b.h), s: f(a.s, b.s), d: f(a.d, b.d), gx: f(a.gx, b.gx), gz: f(a.gz, b.gz), w: f(a.w, b.w) }; };

/** The hills over the sea: the road lies on a ledge; above it terraces with stone walls, below it cliffs in layers. Has what `layRoads` and `Scenery` ask of a `Land`. */
export class Coast {
  private dist = new Float32Array(NX * NZ).fill(1e3); private up = new Uint8Array(NX * NZ); private high = new Float32Array(NX * NZ); private shore = new Float32Array(NX * NZ); private top = new Float32Array(NX * NZ); private wild = new Float32Array(NX * NZ); private big = new Uint8Array(NX * NZ); private tiles = new Map<string, Tile>(); private near: { x: number; z: number; o: THREE.Mesh }[] = []; private last = [1e9, 0]; private lit = -1; private laying = false;
  readonly walls: Wall[] = []; readonly look: { ground: (x: number, z: number) => string }; readonly line: [number, number, number][]; readonly edge: Spot2[];
  constructor(readonly g: Play, readonly roads: Roads, readonly map: CoastMap, readonly tint: { grass: string; grass2: string; dry: string }) {
    this.look = { ground: (x, z) => blend('#d8c3a0', '#c4ab8a', noise(x, z, 5)) };
    const l3 = map.line; const flat = smooth(l3.map((p) => [p[0], p[1]] as Spot2)); this.line = flat.map((p) => [p[0], p[1], this.climb(p[0])]); this.edge = smooth(map.edge); this.measure();
  }
  private climb(x: number): number { const l = this.map.line; let i = 0; while (i < l.length - 2 && l[i + 1]![0] < x) i++; const [a, b] = [l[i]!, l[i + 1]!]; const t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[2] + (b[2] - a[2]) * t * t * (3 - 2 * t); }
  /** Once for the whole map: how far every spot is from the road and from the water, and how high the hill is there. */
  private measure(): void {
    const line = this.line; const N = NX * NZ; const far = new Float32Array(N).fill(1e3); const idx = (i: number, j: number): number => j * NX + i;
    const splat = (x: number, z: number, r: number, f: (k: number, dx: number, dz: number) => void): void => { const [ci, cj, n] = [Math.round((x - X0) / G), Math.round((z - Z0) / G), Math.ceil(r / G)]; for (let j = Math.max(0, cj - n); j <= Math.min(NZ - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(NX - 1, ci + n); i++) f(idx(i, j), X0 + i * G - x, Z0 + j * G - z); };
    line.forEach((p, i) => { const q = line[Math.min(line.length - 1, i + 1)]!; const o = line[Math.max(0, i - 1)]!; const l = Math.hypot(q[0] - o[0], q[1] - o[1]); const [ux, uz] = [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; const grade = (q[2] - o[2]) / l; splat(p[0], p[1], REACH + 6, (k, dx, dz) => { const al = dx * ux + dz * uz; const ac = dx * uz - dz * ux; const d = Math.hypot(Math.max(0, Math.abs(al) - 1.1), ac); if (d < this.dist[k]!) { this.dist[k] = d; this.high[k] = p[2] + clamp(al, -1.2, 1.2) * grade; } }); });
    for (let i = 0; i < this.edge.length - 1; i++) { const [a, b] = [this.edge[i]!, this.edge[i + 1]!]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const n = ux * ux + uz * uz || 1; splat(a[0], a[1], 90, (k, dx, dz) => { const t = clamp((dx * ux + dz * uz) / n, 0, 1); far[k] = Math.min(far[k]!, Math.hypot(dx - ux * t, dz - uz * t)); }); }
    for (let i = 0; i < NX; i++) { const x = X0 + i * G; const [rz, sz] = [lineAt(line, x, 1), lineAt(this.edge, x, 1)]; for (let j = 0; j < NZ; j++) { const k = idx(i, j); const z = Z0 + j * G; this.up[k] = z < rz ? 1 : 0; const s = Math.min(90, far[k]!); this.shore[k] = z > sz ? -s : s; } }
    // Away from the road its height is no longer one point's but everybody's a little, or the ridges would have a crack.
    const C = 4; for (let j = 0; j < NZ; j += 1) for (let i = 0; i < NX; i += 1) { const k = idx(i, j); if (i % C || j % C) continue; let [a, b] = [0, 0]; const [x, z] = [X0 + i * G, Z0 + j * G]; for (let e = 0; e < line.length; e += 3) { const p = line[e]!; const w = 1 / ((p[0] - x) ** 2 + (p[1] - z) ** 2 + 40) ** 1.6; a += p[2] * w; b += w; } far[k] = a / b; }
    const wide = (i: number, j: number): number => { const [a, b] = [Math.min(NX - 1 - C, i - i % C), Math.min(NZ - 1 - C, j - j % C)]; const a0 = a - a % C; const b0 = b - b % C; const [u, v] = [(i - a0) / C, (j - b0) / C]; const f = (p: number, q: number): number => far[idx(a0 + p * C, b0 + q * C)]!; return (f(0, 0) * (1 - u) + f(1, 0) * u) * (1 - v) + (f(0, 1) * (1 - u) + f(1, 1) * u) * v; };
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = idx(i, j); const [x, z] = [X0 + i * G, Z0 + j * G]; let d = this.dist[k]! - ROAD; for (const y of this.map.yards ?? []) d = Math.min(d, Math.hypot(x - y.at[0], z - y.at[1]) - y.r + 0.6); const h = this.high[k] = this.dist[k]! > 900 ? wide(i, j) : this.high[k]! + (wide(i, j) - this.high[k]!) * soft(7, 18, d); this.dist[k] = Math.min(REACH + 8, d); this.top[k] = this.hill(x, z, Math.min(REACH + 8, d), h, this.shore[k]!, !!this.up[k]); this.wild[k] = this.loose(x, z, d, this.shore[k]!, !!this.up[k]); }
    this.coarse();
  }
  /** Away from the road the squares are twice as wide. The spots between their corners are put on the straight line, so no gap opens next to the small squares. */
  private coarse(): void { for (let j = 0; j < NZ - 1; j += 2) for (let i = 0; i < NX - 1; i += 2) { const k = j * NX + i; let near = Infinity; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) near = Math.min(near, this.dist[k + b * NX + a]!); if (near < 12 || Math.abs(X0 + i * G - GORGE.x) < 44) continue; this.big[k] = 1; }
    for (let j = 0; j < NZ - 1; j += 2) for (let i = 0; i < NX - 1; i += 2) { const k = j * NX + i; if (!this.big[k]) continue; const R = NX * 2; for (const F of [this.top, this.shore, this.high, this.dist, this.wild]) { const [a, b, c, d] = [F[k]!, F[k + 2]!, F[k + R]!, F[k + R + 2]!]; F[k + 1] = (a + b) / 2; F[k + NX] = (a + c) / 2; F[k + NX + 2] = (b + d) / 2; F[k + R + 1] = (c + d) / 2; F[k + NX + 1] = (a + b + c + d) / 4; } } }
  /** Where people have built terraces the hill is all steps (0); elsewhere it is as it grew (1). */
  private loose(x: number, z: number, d: number, s: number, up: boolean): number { const v = inVillage(x, z); if (!up) return s < 17 && beach(x) > 0.5 ? 0 : 0.62 * (1 - soft(0.3, 0.6, v)); const grown = Math.max(...TERRACES.map(([m, w, deep]) => (1 - soft(w - 14, w + 10, Math.abs(x - m + (noise(x, z, 30) - 0.5) * 26))) * (1 - soft(deep - 8, deep + 8, d + (noise(z, x, 24) - 0.5) * 18)))); return Math.min(soft(5, 13, d + (noise(x, z, 20) - 0.5) * 6), 1 - grown, 1 - soft(0.15, 0.5, v)); }
  /** The smooth hill, before it is cut into steps. */
  private hill(x: number, z: number, d: number, h: number, s: number, up: boolean): number {
    const v = inVillage(x, z); const wild = soft(4, 14, d); const deep = Math.max(0, 1 - Math.abs(x - GORGE.x) / GORGE.w); let t: number; const n = noise(x, z, 11) - 0.5; const m = noise(x + 40, z, 31) - 0.5;
    if (up) { const e = Math.max(0, d - 2.2); t = h + (e < 26 ? e * (0.56 - 0.12 * v) : 26 * (0.56 - 0.12 * v) + (e - 26) * (0.8 - 0.3 * v)) + wild * (n * 3.2 + m * 5) * (1 - 0.7 * v); }
    else { const b = beach(x); const e = Math.max(0, d - LEDGE); const k = s / (s + e + 1e-6); const cliff = h * (1 - (1 - clamp(k, 0, 1)) ** 2.1) + wild * n * 5 * soft(0, 6, s); const sand = s < 17 ? s * 0.095 : 1.62 + (h - 1.62) * soft(-0.15, 1, (s - 17) / Math.max(1, s - 17 + e)); t = cliff + (sand - cliff) * b; if (s < 0) t = s * 0.5; }
    if (deep > 0) t = Math.min(t, s * 2.3 + n * 4 + (1 - deep) * 60); if (s < 0) t = Math.min(t, s * 0.5); return x < -16 && t > 3 ? 3 + (t - 3) * soft(-80, -16, x) : t;
  }
  private bi(F: ArrayLike<number>, x: number, z: number): number { const u = clamp((x - X0) / G, 0, NX - 1.001); const v = clamp((z - Z0) / G, 0, NZ - 1.001); const [i, j] = [Math.floor(u), Math.floor(v)]; const [a, b] = [u - i, v - j]; const k = j * NX + i; return (F[k]! * (1 - a) + F[k + 1]! * a) * (1 - b) + (F[k + NX]! * (1 - a) + F[k + NX + 1]! * a) * b; }
  /** Metres to the edge of the road or of a place to turn: below 0 on it. */
  road(x: number, z: number): number { return this.bi(this.dist, x, z); }
  /** Metres to the sea: below 0 in it. */
  sea(x: number, z: number): number { return this.bi(this.shore, x, z); }
  /** The smooth hill there. */
  slope(x: number, z: number): number { return this.bi(this.top, x, z); }
  wildness(x: number, z: number): number { return this.bi(this.wild, x, z); }
  /** For the road: where it needs a bridge. */
  water(x: number, z: number): number { return this.sea(x, z) - (this.laying ? 5.2 : 0); }
  /** How high the road lies at the spot nearest to this. */
  roadY(x: number, z: number): number { return this.bi(this.high, x, z); }
  isUp(x: number, z: number): boolean { return z < lineAt(this.line, x, 1); }
  /** How high the ground is. */
  y(x: number, z: number): number {
    const d = this.road(x, z); const h = this.roadY(x, z); if (this.laying) return d < 3.3 ? h : h - (d - 3.3) * 18; if (d < LEDGE) return h; const t = this.slope(x, z); const up = this.isUp(x, z); return this.floor(t, up ? h : -9, x, this.bi(this.wild, x, z));
  }
  private floor(t: number, h: number, x: number, w: number): number { if (t < L0) return t; const k = Math.floor((t - L0) / RISE); return Math.max(h, this.lie(k, t, x, w)); }
  private lie(k: number, t: number, x: number, w: number): number { const y = L0 + k * RISE; return k === 0 && beach(x) > 0.5 ? Math.min(t, 1.62) : y + (t - y) * w; }
  /** Which way is downhill, and how far into its step a spot is (0 at the outer edge, 1 at the wall behind). */
  step3(x: number, z: number): { nx: number; nz: number; k: number; steep: number } { const e = 2; const gx = (this.slope(x + e, z) - this.slope(x - e, z)) / (2 * e); const gz = (this.slope(x, z + e) - this.slope(x, z - e)) / (2 * e); const l = Math.hypot(gx, gz) || 1; const t = (this.slope(x, z) - L0) / RISE; return { nx: -gx / l, nz: -gz / l, k: t - Math.floor(t), steep: l }; }
  private tile(x: number, z: number): Tile { const [i, j] = [Math.floor(x / TILE), Math.floor(z / TILE)]; const k = `${i},${j}`; let q = this.tiles.get(k); if (!q) { q = { solid: new Mold(), halo: new Mold(), x: (i + 0.5) * TILE, z: (j + 0.5) * TILE, o: [] }; q.solid.fade = q.halo.fade = 0; this.tiles.set(k, q); } return q; }
  at(x: number, z: number): Mold { return this.tile(x, z).solid; }
  halo(x: number, z: number): Mold { return this.tile(x, z).halo; }
  put(m: Mold, x: number, z: number, ry = 0, k = 1, up = 0): void { this.at(x, z).stamp(m, x, this.y(x, z) + up, z, ry, k); }
  /** While the road is laid, the land is only the ledge it lies on. */
  lay(f: () => void): void { this.laying = true; f(); this.laying = false; }

  /** Cuts the hill into steps: flat ground and upright walls, along the lines of equal height. */
  build(): void {
    const at = (i: number, j: number): V => { const k = j * NX + i; const T = this.top; const l = Math.max(0, i - 1); const r = Math.min(NX - 1, i + 1); const b = Math.max(0, j - 1); const f = Math.min(NZ - 1, j + 1); const d = this.dist[k]!; const s = this.shore[k]!; const x = X0 + i * G; const cut = Math.abs(x - GORGE.x) < GORGE.w && s < 7; return { x, z: Z0 + j * G, t: T[k]!, d, h: this.high[k]!, s, q: cut ? 9 : this.up[k] ? Math.min(d, -1) : d, w: this.wild[k]!, gx: T[j * NX + l]! - T[j * NX + r]!, gz: T[b * NX + i]! - T[f * NX + i]! }; };
    const cell = (i: number, j: number, n: number): void => { const p = [at(i, j), at(i, j + n), at(i + n, j + n), at(i + n, j)] as const; if (p.every((v) => v.t < -1.4) || p.every((v) => v.d > REACH)) return; for (const t of (i / n + j / n) % 2 ? [[p[0], p[1], p[2]], [p[0], p[2], p[3]]] : [[p[0], p[1], p[3]], [p[3], p[1], p[2]]]) this.cut(t as V[]); };
    for (let j = 0; j < NZ - 1; j += 2) for (let i = 0; i < NX - 1; i += 2) if (this.big[j * NX + i]) cell(i, j, 2); else for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) cell(i + a, j + b, 1);
    this.mountains();
  }
  private cut(tri: V[]): void {
    const clip = (l: V[], f: (v: V) => number): [V[], V[]] => { const a: V[] = []; const b: V[] = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length]!; const [u, v] = [f(p), f(q)]; if (u >= 0) a.push(p); if (u <= 0) b.push(p); if (u * v < 0) { const m = mixV(p, q, u / (u - v)); a.push(m); b.push(m); } }); return [a, b]; };
    // The ledge of the road, then everything else.
    const [out, ledge] = clip(tri, (v) => v.q - LEDGE); const wide = tri.some((v) => v.q > LEDGE); const bands = (l: V[], sea: boolean): void => {
      let rest = l; const low = Math.min(...l.map((v) => v.t)); const high = Math.max(...l.map((v) => v.t)); let k = Math.max(-1, Math.floor((low - L0) / RISE)); for (; rest.length > 2; k++) { const L = L0 + (k + 1) * RISE; if (high <= L) { this.piece(rest, k, sea); break; } const [over, under] = clip(rest, (v) => v.t - L); if (under.length > 2) this.piece(under, k, sea); rest = over; if (k > 60) break; } };
    if (!wide) { bands(tri, false); return; } if (out.length > 2) bands(out, true); if (ledge.length > 2) { const flat = ledge.map((v) => ({ ...v, t: Math.min(v.t, v.h) })); if (tri.some((v) => v.q < 0)) bands(ledge, false); else this.flat(flat, (v) => v.h); }
  }
  private flat(l: V[], y: (v: V) => number): void { const m = this.at(l[0]!.x, l[0]!.z); m.room((l.length - 2) * 3); const rock = l[0]!.q > LEDGE - 0.01 || l.some((v) => v.w > 0.3); const Y = l.map(y);
    for (let i = 1; i < l.length - 1; i++) { const [a, b, c] = [l[0]!, l[i]!, l[i + 1]!]; const [ya, yb, yc] = [Y[0]!, Y[i]!, Y[i + 1]!]; const [ux, uy, uz, wx, wy, wz] = [b.x - a.x, yb - ya, b.z - a.z, c.x - a.x, yc - ya, c.z - a.z]; let [nx, ny, nz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; let q = Math.hypot(nx, ny, nz); if (q < 1e-6) continue; if (ny < 0) q = -q; nx /= q; ny /= q; nz /= q; const steep = rock ? soft(0.86, 0.6, ny + (noise(a.x + 5, a.z, 6) - 0.5) * 0.24) : 0; const put = (v: V, h: number): void => { const e = 1 / (2 * G); const k = Math.hypot(v.gx * e, 1, v.gz * e); const s = rock ? v.w * (v.q > LEDGE - 0.01 ? 0.25 : 0.7) : 0; const [mx, my, mz] = rock ? [nx + (v.gx * e / k - nx) * s, ny + (1 / k - ny) * s, nz + (v.gz * e / k - nz) * s] : [0, 1, 0]; const col = this.earth(v.x, v.z, v.d, v.s); m.v(v.x, h - (v.d < 2.4 ? 0.3 : 0), v.z, mx, my, mz, rgb(steep > 0.02 ? blend(col, this.stone(v.x, v.z, h), steep) : col), steep > 0.5 ? KIND.plain : KIND.grass); }; put(a, ya); put(b, yb); put(c, yc); } }
  /** Bare rock: warm and pale, in bands, dark where the waves reach. */
  private stone(x: number, z: number, y: number): string { const b = noise(x * 0.35 + 7, y * 1.6 + noise(x, z, 14) * 3, 2.4); const c = blend(blend('#f0e0c2', '#d2a988', b), '#b98e7c', noise(x, z, 17) * 0.35); return y < 1.6 ? blend('#8b7b78', c, clamp((y - 0.2) / 1.4, 0, 1)) : c; }
  private piece(l: V[], k: number, sea: boolean): void {
    const L = L0 + k * RISE; const f = (v: V, e = k): number => { const h = sea || v.d > 40 ? -9 : v.h; return Math.max(h, e < 0 ? v.t : this.lie(e, v.t, v.x, v.w)); };
    if (k < 0 && l.every((v) => v.t < -1.4)) return; this.flat(l, (v) => f(v)); for (let i = 0; i < l.length; i++) { const [a, b] = [l[i]!, l[(i + 1) % l.length]!]; if (Math.hypot(a.x - b.x, a.z - b.z) < 0.02) continue;
      if (k > 0 && Math.abs(a.t - L) < 1e-4 && Math.abs(b.t - L) < 1e-4) this.wall(a, b, [f(a, k - 1), f(b, k - 1)], [f(a), f(b)], k, sea);
      if (sea && Math.abs(a.q - LEDGE) < 1e-4 && Math.abs(b.q - LEDGE) < 1e-4) this.wall(b, a, [f(b), f(a)], [b.h, a.h], k, true, true); }
  }
  private wall(a: V, b: V, y0: [number, number], y1: [number, number], k: number, sea: boolean, edge = false): void {
    if (y1[0] - y0[0] < 0.002 && y1[1] - y0[1] < 0.002) return; const mx = (a.x + b.x) / 2; const mz = (a.z + b.z) / 2; const d = (a.d + b.d) / 2; const v = inVillage(mx, mz); const built = edge || !sea || v > 0.4; let [nx, nz] = [b.z - a.z, a.x - b.x]; const w = Math.hypot(nx, nz); nx /= w; nz /= w; const gx = a.gx + b.gx; const gz = a.gz + b.gz; if (!edge && nx * gx + nz * gz < 0) { nx = -nx; nz = -nz; }
    const n = (p: V): [number, number] => { if (edge) return [nx, nz]; const l = Math.hypot(p.gx, p.gz) || 1; const s = built ? 0.85 : 0.4; const [u, z2] = [p.gx / l * s + nx * (1 - s), p.gz / l * s + nz * (1 - s)]; const q = Math.hypot(u, z2) || 1; return [u / q, z2 / q]; }; const [na, nb] = [n(a), n(b)]; const lean = 0; const m = this.at(mx, mz); const kind = built && (d < 9 || edge) ? KIND.brick : KIND.plain; const r = noise(mx, mz, 7); const col = built ? blend(v > 0.4 ? '#f3e8d4' : '#eadbbb', '#d9c4a0', r) : this.stone(mx, mz, (y0[0] + y1[0]) / 2); const lo = rgb(blend(col, built ? '#a98a74' : '#8f7370', built ? 0.22 : 0.25)); const hi = rgb(col); const wet = rgb('#8a7a78');
    const P = (p: V, y: number, t: number, q: [number, number], c: number[]): void => { const o = lean * t * (y1[0] - y0[0]); m.v(p.x + q[0] * o, y, p.z + q[1] * o, q[0] * 0.97, built ? 0.05 : 0.24, q[1] * 0.97, c, kind); }; m.room(6); const foot = !built && y0[0] < 1 ? wet : lo;
    const cross = (b.x - a.x) * nz - (b.z - a.z) * nx; const A: [V, number, number, [number, number], number[]][] = [[a, y0[0], 1, na, foot], [b, y0[1], 1, nb, foot], [b, y1[1], 0, nb, hi], [a, y1[0], 0, na, hi]]; const o = cross > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of o) P(...A[i]!);
    this.walls.push({ x: mx, z: mz, w, nx, nz, y0: (y0[0] + y0[1]) / 2, y1: (y1[0] + y1[1]) / 2, d, s: (a.s + b.s) / 2, up: !sea, k });
  }
  /** What color the flat ground has. */
  private earth(x: number, z: number, d: number, s: number): string { const v = inVillage(x, z); const n = noise(x, z, 9); if (s < 17 && beach(x) > 0.5) return blend('#e9dcc6', '#cdbfb2', n * 0.8 + (s < 3 ? 0.3 : 0)); if (s < 4) return blend('#cdb89a', '#a9927f', n); if (d < 2.8 && v < 0.5) return '#d9c8a2'; if (v > 0.45) return blend('#eadcc2', '#d8c4a4', n); return blend(n > 0.62 ? this.tint.dry : this.tint.grass, this.tint.grass2, noise(x + 9, z - 30, 23)); }
  /** The mountains behind: big and soft, seen from everywhere. */
  private mountains(): void {
    const S = 15; const [nx, nz] = [122, 40]; const [x0, z0] = [-260, -470]; const H = new Float32Array((nx + 1) * (nz + 1)); const C: string[] = []; const at = (i: number, j: number): number => Math.min(nz, Math.max(0, j)) * (nx + 1) + Math.min(nx, Math.max(0, i));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const [x, z] = [x0 + i * S, z0 + j * S]; let d = 1e3; for (let e = 0; e < this.line.length; e += 4) { const p = this.line[e]!; d = Math.min(d, Math.hypot(p[0] - x, p[1] - z)); } const ridge = 1 - Math.abs(noise(x, z, 95) - 0.5) * 2; const e = Math.max(0, d - 52); const up = this.isUp(x, z) || x < -30 || x > 1215; let y = up ? 37 + e * 0.62 * (0.7 + 0.5 * noise(x + 300, z, 160)) + soft(10, 120, e) * (ridge * 52 - 22) + soft(0, 60, e) * (noise(x, z, 34) - 0.5) * 22 : -20; if (d < 52) y = x < -34 ? 3.4 : -20; else if (x < -34) y = 3.4 + (y - 3.4) * soft(52, 110, d); const s = z - lineAt(this.edge, x, 1); if (s > -60) y = Math.min(y, -s * 1.1 - 4); H[at(i, j)] = y; C.push(y > 118 + noise(x, z, 40) * 40 ? '#dccbb4' : noise(x, z, 26) > 0.66 ? '#c5b795' : blend(this.tint.grass2, '#4f8f6c', 0.35 + noise(x, z, 50) * 0.5)); }
    for (let b = 0; b < 6; b++) { const m = new Mold(); m.fade = 0; const [i0, i1] = [Math.floor(b * nx / 6), Math.floor((b + 1) * nx / 6)]; for (let j = 0; j < nz; j++) for (let i = i0; i < i1; i++) for (const t of (i + j) % 2 ? [[0, 0, 0, 1, 1, 1], [0, 0, 1, 1, 1, 0]] : [[0, 0, 0, 1, 1, 0], [1, 0, 0, 1, 1, 1]]) { const c = [0, 2, 4].map((e) => [i + t[e]!, j + t[e + 1]!] as const); if (c.every(([u, v]) => H[at(u, v)]! < 0)) continue; m.room(3); for (const [u, v] of c) { const [gx, gz] = [(H[at(u - 1, v)]! - H[at(u + 1, v)]!) / (2 * S), (H[at(u, v - 1)]! - H[at(u, v + 1)]!) / (2 * S)]; const l = Math.hypot(gx, 1, gz); m.v(x0 + u * S, H[at(u, v)]!, z0 + v * S, gx / l, 1 / l, gz / l, rgb(C[at(u, v)]!), KIND.plain); } } if (m.count) this.g.add(new THREE.Mesh(m.geometry(), toyFar)); }
  }
  /** Turns everything into meshes. Call once, after all is put down. Small details go into smaller squares, or a whole village of flower boxes would be drawn at once. */
  done(): void {
    const small = new Map<string, Mold>(); const HALF = TILE / 2; for (const q of this.tiles.values()) { for (const [m, mat, order] of [[q.solid, toyTown, 0], [q.halo, toyHalo, 4]] as const) if (m.count) { const f = m === q.solid && m.hasFine ? m.fine : null; if (f) for (let i = 0; i < f.count; i += 3) { const k = `${Math.floor(f.p[i * 3]! / HALF)},${Math.floor(f.p[i * 3 + 2]! / HALF)}`; let t = small.get(k); if (!t) { t = new Mold(); small.set(k, t); } t.room(3); const o = t.count; t.p.set(f.p.subarray(i * 3, i * 3 + 9), o * 3); t.n.set(f.n.subarray(i * 3, i * 3 + 9), o * 3); t.c.set(f.c.subarray(i * 4, i * 4 + 12), o * 4); t.count += 3; } q.o.push(this.mesh(m, mat, order)); } q.solid = q.halo = null as unknown as Mold; }
    for (const [k, m] of small) { const [i, j] = k.split(',').map(Number) as [number, number]; const o = this.mesh(m, toyTown, 0); this.near.push({ x: (i + 0.5) * HALF, z: (j + 0.5) * HALF, o }); }
  }
  private mesh(m: Mold, mat: THREE.Material, order: number): THREE.Mesh { const o = this.g.add(new THREE.Mesh(m.geometry(false), mat)); o.renderOrder = order; o.matrixAutoUpdate = false; return o; }
  /** Hides the squares that are too far away. */
  step(x: number, z: number, lit: boolean): void { if (Math.hypot(x - this.last[0]!, z - this.last[1]!) < 3 && this.lit === +lit) return; this.last = [x, z]; this.lit = +lit; const off = (q: { x: number; z: number }, h: number): number => Math.hypot(Math.max(0, Math.abs(q.x - x) - h), Math.max(0, Math.abs(q.z - z) - h)); for (const q of this.tiles.values()) { const d = off(q, TILE / 2); q.o.forEach((o) => { o.visible = d < 330 && (o.renderOrder === 0 || lit); }); } const y = this.roadY(x, z); for (const q of this.near) q.o.visible = off(q, TILE / 4) + Math.max(0, Math.abs(q.o.geometry.boundingSphere!.center.y - y) - 7) < 21; }
}
export type { Kind };
