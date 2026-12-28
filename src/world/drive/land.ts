import * as THREE from 'three';
import { smooth, type Roads } from '../../game/roads';
import type { Spot2 } from '../../game/types';
import { toyHalo, toyTown, toyWater } from '../../view/material';
import type { Play } from '../play';
import { KIND, Mold, rgb } from './mesh';

/** Metres across per merged piece, how far she can see, and how wide one square of ground is. */
const CHUNK = 72; export const SEE = 168; const CELL = 4; const FAR = 34;
const dist = (px: number, pz: number, a: Spot2, b: Spot2): number => { const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const k = Math.min(1, Math.max(0, ((px - a[0]) * ux + (pz - a[1]) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(px - a[0] - ux * k, pz - a[1] - uz * k); };
export interface LandLook {
  /** The color of the ground at a spot (a hex color; ask `resolveColor` for the season's own). */
  ground: (x: number, z: number, land: Land) => string;
  /** How far the land goes on behind the outermost roads. */
  rim?: number;
  water?: [shallow: string, deep: string]; bed?: string;
}
/** The ground, and everything that stands still on it: merged into big squares, each one draw, skipped when far away or out of sight. */
export class Land {
  private squares = new Map<string, { solid: Mold; halo: Mold; x: number; z: number; o: THREE.Object3D[] }>(); private field: Float32Array; private fw: number; private fh: number; readonly x0: number; readonly z0: number; readonly x1: number; readonly z1: number;
  private wets: { line: Spot2[]; w: number; loop: boolean; box: [number, number, number, number] }[]; private coast: Spot2[]; private seen = 0; private last = [1e9, 0];
  constructor(readonly g: Play, readonly roads: Roads, readonly look: LandLook) {
    const xs = roads.nodes.map((n) => n.x); const zs = roads.nodes.map((n) => n.z); const rim = look.rim ?? 90; const f = (v: number): number => Math.floor(v / CHUNK) * CHUNK; this.x0 = f(Math.min(...xs) - rim); this.z0 = f(Math.min(...zs) - rim); this.x1 = f(Math.max(...xs) + rim) + CHUNK; this.z1 = f(Math.max(...zs) + rim) + CHUNK;
    // How far every spot is from the edge of the nearest road, once and for all.
    this.fw = Math.round((this.x1 - this.x0) / 2) + 1; this.fh = Math.round((this.z1 - this.z0) / 2) + 1; this.field = new Float32Array(this.fw * this.fh).fill(FAR);
    for (const n of roads.nodes) { const r = Math.ceil((FAR + n.w) / 2); const [ci, cj] = [Math.round((n.x - this.x0) / 2), Math.round((n.z - this.z0) / 2)]; const [sx, cx] = [Math.sin(n.a), Math.cos(n.a)]; for (let j = Math.max(0, cj - r); j <= Math.min(this.fh - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(this.fw - 1, ci + r); i++) { const [dx, dz] = [this.x0 + i * 2 - n.x, this.z0 + j * 2 - n.z]; const al = Math.max(0, Math.abs(dx * sx + dz * cx) - 1.2); const ac = dx * cx - dz * sx; const d = Math.sqrt(al * al + ac * ac) - n.w; const k = j * this.fw + i; if (d < this.field[k]!) this.field[k] = d; } }
    this.wets = (roads.def.water ?? []).map((q) => { const line = smooth(q.pts, !!q.loop); const m = (q.w ?? 0) + 16; return { line, w: q.w ?? 0, loop: !!q.loop, box: [Math.min(...line.map((p) => p[0])) - m, Math.min(...line.map((p) => p[1])) - m, Math.max(...line.map((p) => p[0])) + m, Math.max(...line.map((p) => p[1])) + m] }; }); this.coast = roads.def.shore ? smooth(roads.def.shore) : [];
    this.ground(); this.waters();
  }
  /** Metres to the edge of the nearest road: below 0 on it, at most 34. */
  road(x: number, z: number): number { const u = Math.min(this.fw - 1.001, Math.max(0, (x - this.x0) / 2)); const v = Math.min(this.fh - 1.001, Math.max(0, (z - this.z0) / 2)); const i = Math.floor(u); const j = Math.floor(v); const [a, b] = [u - i, v - j]; const F = this.field; const k = j * this.fw + i; return (F[k]! * (1 - a) + F[k + 1]! * a) * (1 - b) + (F[k + this.fw]! * (1 - a) + F[k + this.fw + 1]! * a) * b; }
  /** Metres to the water: below 0 in it. */
  water(x: number, z: number): number { return Math.min(this.fresh(x, z), this.sea(x, z)); }
  /** The same for the sea alone. */
  sea(x: number, z: number): number { const l = this.coast; let d = 1e9; let s = 1; for (let i = 0; i < l.length - 1; i += 1) { const [a, b] = [l[i]!, l[i + 1]!]; const q = dist(x, z, a, b); if (q < d - 1e-6) { d = q; s = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0 ? -1 : 1; } } return d * s; }
  private fresh(x: number, z: number): number { let d = 1e9; for (const q of this.wets) { if (x < q.box[0] || z < q.box[1] || x > q.box[2] || z > q.box[3]) continue; let e = 1e9; const l = q.line; const n = l.length; let odd = false; for (let i = 0; i < (q.loop ? n : n - 1); i++) { const [a, b] = [l[i]!, l[(i + 1) % n]!]; e = Math.min(e, dist(x, z, a, b)); if (q.loop && (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } d = Math.min(d, q.loop ? (odd ? -e : e) : e - q.w); } return d; }
  /** How high the ground is where one can stand. */
  y(x: number, z: number): number { return this.roads.height(x, z); }
  private square(x: number, z: number): { solid: Mold; halo: Mold; x: number; z: number; o: THREE.Object3D[] } { const [i, j] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)]; const k = `${i},${j}`; let q = this.squares.get(k); if (!q) { q = { solid: new Mold(), halo: new Mold(), x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK, o: [] }; q.solid.fade = q.halo.fade = 0; this.squares.set(k, q); } return q; }
  /** The pile that a spot belongs to: draw into it. */
  at(x: number, z: number): Mold { return this.square(x, z).solid; }
  /** The same for soft light at night: brightness is painted into the color. */
  halo(x: number, z: number): Mold { return this.square(x, z).halo; }
  /** Puts something down for good. */
  put(m: Mold, x: number, z: number, ry = 0, k = 1, up = 0): void { this.at(x, z).stamp(m, x, this.y(x, z) + up, z, ry, k); }
  private ground(): void {
    const { x0, z0, x1, z1, look } = this; const nx = (x1 - x0) / CELL + 1; const nz = (z1 - z0) / CELL + 1; const Y = new Float32Array(nx * nz); const C = new Uint8Array(nx * nz * 3); const bed = rgb(look.bed ?? '#f0dcae');
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const [x, z] = [x0 + i * CELL, z0 + j * CELL]; const d = this.road(x, z); const w = this.water(x, z); let y = this.y(x, z) - 0.55 * (1 - THREE.MathUtils.smoothstep(d, 3.6, 9)); if (w < 3) y -= 2.4 * THREE.MathUtils.smoothstep(-w, -3, 5); const k = j * nx + i; Y[k] = y; const c = rgb(look.ground(x, z, this)); const b = THREE.MathUtils.smoothstep(-w, -1.5, 1); for (let e = 0; e < 3; e++) C[k * 3 + e] = c[e]! + (bed[e]! - c[e]!) * b;
    }
    const nor = (i: number, j: number): [number, number, number] => { const h = (a: number, b: number): number => Y[Math.min(nz - 1, Math.max(0, b)) * nx + Math.min(nx - 1, Math.max(0, a))]!; const a = (h(i - 1, j) - h(i + 1, j)) / (2 * CELL); const b = (h(i, j - 1) - h(i, j + 1)) / (2 * CELL); const l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const m = this.at(x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL); m.room(6); const flip = (i + j) % 2; for (const [a, b] of flip ? [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) { const k = (j + b!) * nx + i + a!; const n = nor(i + a!, j + b!); m.v(x0 + (i + a!) * CELL, Y[k]!, z0 + (j + b!) * CELL, n[0], n[1], n[2], C.subarray(k * 3, k * 3 + 3) as unknown as number[], KIND.grass); } }
  }
  private waters(): void {
    const [shallow, deep] = (this.look.water ?? ['#8fdcec', '#5fb9e6']); const L = -0.72; const mid = new THREE.Color(shallow).lerp(new THREE.Color(deep), 0.5).getStyle(); const sheet = (rows: Spot2[][], cols: string[], rim: number[], shut: boolean): void => { const m = new Mold(); m.fade = 0; for (let r = 0; r < rows.length - 1; r++) { const [a, b] = [rows[r]!, rows[r + 1]!]; const n = a.length; for (let i = 0; i < (shut ? n : n - 1); i++) { const j = (i + 1) % n; const q = [[a[i]!, r], [a[j]!, r], [b[j]!, r + 1], [b[i]!, r + 1]] as const; m.up([q[0][0][0], L, q[0][0][1]], [q[1][0][0], L, q[1][0][1]], [q[2][0][0], L, q[2][0][1]], [q[3][0][0], L, q[3][0][1]], [cols[r]!, cols[r]!, cols[r + 1]!, cols[r + 1]!]); } }
      const g = m.geometry(); const col = g.attributes.color as THREE.BufferAttribute; const P = g.attributes.position!; const at = new Map<string, number>(); rows.forEach((l, r) => l.forEach((p) => at.set(`${p[0].toFixed(3)},${p[1].toFixed(3)}`, rim[r]!))); for (let i = 0; i < P.count; i++) col.setW(i, at.get(`${P.getX(i).toFixed(3)},${P.getZ(i).toFixed(3)}`) ?? near(at, P.getX(i), P.getZ(i))); const o = this.g.add(new THREE.Mesh(g, toyWater)); o.renderOrder = -2; };
    const near = (at: Map<string, number>, x: number, z: number): number => { let d = 1e9; let v = 0; for (const [k, r] of at) { const [a, b] = k.split(',').map(Number) as [number, number]; const e = (a - x) ** 2 + (b - z) ** 2; if (e < d) { d = e; v = r; } } return v; };
    for (const q of this.wets) {
      if (q.loop) { const c = q.line.reduce((s, p) => [s[0] + p[0] / q.line.length, s[1] + p[1] / q.line.length] as Spot2, [0, 0] as Spot2); const ring = (k: number, out: number): Spot2[] => q.line.map((p) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); const s = (l * k + out) / l; return [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s]; }); sheet([ring(1, 0.8), ring(1, -0.8), ring(0.72, 0), ring(0.35, 0), ring(0.02, 0)], [shallow, shallow, mid, deep, deep], [1, 0.72, 0.2, 0, 0], true); } else {
        const side = (k: number): Spot2[] => q.line.map((p, i) => { const [a, b] = [q.line[Math.max(0, i - 1)]!, q.line[Math.min(q.line.length - 1, i + 1)]!]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; }); const w = q.w; sheet([side(-w - 0.8), side(-w + 0.8), side(-w * 0.4), side(w * 0.4), side(w - 0.8), side(w + 0.8)], [shallow, shallow, deep, deep, shallow, shallow], [1, 0.72, 0.1, 0.1, 0.72, 1], false); }
    }
    if (this.coast.length) { const l = this.coast.filter((_, i, a) => i % 3 === 0 || i === a.length - 1); const side = (k: number): Spot2[] => l.map((p, i) => { const [a, b] = [l[Math.max(0, i - 2)]!, l[Math.min(l.length - 1, i + 2)]!]; const e = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (b[1] - a[1]) / e * k, p[1] - (b[0] - a[0]) / e * k]; }); sheet([side(-0.8), side(0.9), side(6), side(20), side(60), side(150), side(280)], [shallow, shallow, shallow, mid, deep, deep, deep], [1, 0.72, 0.3, 0.1, 0, 0, 0], false); }
  }
  /** Turns everything into meshes. Call once, after all is put down. */
  done(): void {
    for (const q of this.squares.values()) { const near = q.solid.hasFine ? q.solid.fine : null; for (const [m, mat, order, fine] of [[q.solid, toyTown, 0, false], [near, toyTown, 0, true], [q.halo, toyHalo, 4, false]] as const) if (m?.count) { const o = this.g.add(new THREE.Mesh(m.geometry(false), mat)); o.renderOrder = order; o.userData.fine = fine; o.matrixAutoUpdate = false; q.o.push(o); } q.solid = q.halo = null as unknown as Mold; }
  }
  /** Hides the squares that are too far away. `lit`: it is dark enough for the soft lights. */
  step(x: number, z: number, lit: boolean): void { if (Math.hypot(x - this.last[0]!, z - this.last[1]!) < 4 && this.seen === +lit) return; this.last = [x, z]; this.seen = +lit; for (const q of this.squares.values()) { const off = Math.hypot(Math.max(0, Math.abs(q.x - x) - CHUNK / 2), Math.max(0, Math.abs(q.z - z) - CHUNK / 2)); q.o.forEach((o) => { o.visible = off < (o.userData.fine ? 26 : SEE) && (o.renderOrder === 0 || lit); }); } }
}
