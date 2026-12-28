import * as THREE from 'three';
import { toyTown } from '../../view/material';
import { resolveColor } from '../../view/shapes';
import { blend, KIND, Mold, rgb } from '../drive/mesh';
import type { Spot2 } from '../../game/types';
import type { Play } from '../play';
import type { Land } from './land';
import { noise } from './map';

const CHUNK = 50;
/** Everything that never moves, sorted into big squares; those out of sight are not drawn. */
export class Ground {
  private squares = new Map<string, { m: Mold; x: number; z: number; o: THREE.Mesh | null }>(); readonly c = (n: string): string => resolveColor(n, []);
  constructor(readonly g: Play, readonly l: Land, private reach = 150) {}
  at(x: number, z: number): Mold { const [i, j] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)]; const k = `${i},${j}`; let q = this.squares.get(k); if (!q) { q = { m: new Mold(), x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK, o: null }; q.m.fade = 0; this.squares.set(k, q); } return q.m; }
  /** Puts something down for good. `ry` in degrees. */
  put(m: Mold, x: number, z: number, ry = 0, k = 1, up = 0): void { this.at(x, z).stamp(m, x, this.l.bed(x, z) + up, z, ry * Math.PI / 180, k); }
  /** The bare land from a square of heights: `n` by `n` of them, `S` apart, `H` from the middle to the side. */
  terrain(h: Float32Array, n: number, S: number, H: number, tint: (x: number, z: number) => string): void {
    const cs = new Uint8Array(n * n * 3); const nor = new Float32Array(n * n * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; const c = rgb(tint(i * S - H, j * S - H)); cs.set([c[0], c[1], c[2]], k * 3); const y = (a: number, b: number): number => h[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))]!; const u = (y(i - 1, j) - y(i + 1, j)) / (2 * S); const v = (y(i, j - 1) - y(i, j + 1)) / (2 * S); const m = Math.hypot(u, 1, v); nor.set([u / m, 1 / m, v / m], k * 3); }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const [x, z] = [(i + 0.5) * S - H, (j + 0.5) * S - H]; if (Math.hypot(x, z) > H - 2) continue; const m = this.at(x, z); m.room(6); for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]] as const) { const k = (j + b) * n + i + a; m.v((i + a) * S - H, h[k]!, (j + b) * S - H, nor[k * 3]!, nor[k * 3 + 1]!, nor[k * 3 + 2]!, [cs[k * 3]!, cs[k * 3 + 1]!, cs[k * 3 + 2]!], KIND.grass); } }
  }
  /** Paths along the roads of this land, soft at the edges. */
  trails(way: string, tint: (x: number, z: number) => string): void {
    const { l } = this; const lay = (x: number, z: number, up: number): [number, number, number] => [x, l.bed(x, z) + up, z];
    // Where two trails meet, the soft edge of one must not lie across the other.
    const other = (x: number, z: number, o: number): number => { let k = 0; l.roads.lines.forEach(({ def, pts }, j) => { if (j === o) return; let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } const w = def.w * (0.9 + 0.35 * noise(x / 3, z / 3)); k = Math.max(k, 1 - Math.max(0, Math.min(1, (d / w - 0.55) / 0.6))); }); return k; };
    l.roads.lines.forEach(({ def, pts }, o) => { const U = [-1.15, -0.55, 0.55, 1.15]; const fine: Spot2[] = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!]; fine.push(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } fine.push(pts[pts.length - 1]!);
      const rows = fine.map((p, i) => { const [a, b] = [fine[Math.max(0, i - 1)]!, fine[Math.min(fine.length - 1, i + 1)]!]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const w = def.w * (0.9 + 0.35 * noise(p[0] / 3, p[1] / 3)); return U.map((u) => [p[0] - (b[1] - a[1]) / d * w * u, p[1] + (b[0] - a[0]) / d * w * u] as Spot2); });
      for (let i = 0; i < rows.length - 1; i++) { const mid = fine[i]!; if (l.onBridge(mid[0], mid[1]) || (l.water(mid[0], mid[1]) < -0.4)) continue; const m = this.at(mid[0], mid[1]); for (let k = 0; k < 3; k++) { const q = [rows[i]![k]!, rows[i]![k + 1]!, rows[i + 1]![k + 1]!, rows[i + 1]![k]!]; const col = q.map((s, e) => { const edge = (k === 0 && (e === 0 || e === 3)) || (k === 2 && (e === 1 || e === 2)); const last = (i === 0 && (e === 0 || e === 1)) || (i === rows.length - 2 && e > 1); if (!edge && !last) return way; const on = other(s[0], s[1], o); return on > 0.98 ? way : blend(tint(s[0], s[1]), way, on); }) as [string, string, string, string]; const e = q.map((s, n) => lay(s[0], s[1], ((k === 0 && (n === 0 || n === 3)) || (k === 2 && (n === 1 || n === 2)) ? 0.012 : 0.05) + o * 0.004)); m.up(e[0]!, e[1]!, e[2]!, e[3]!, col, 'road'); } } });
  }
  /** Turns everything into meshes; after this nothing more can be put down. */
  done(): void { for (const q of this.squares.values()) { if (!q.m.count) continue; q.o = this.g.add(new THREE.Mesh(q.m.geometry(), toyTown)); q.o.matrixAutoUpdate = false; q.m = null as unknown as Mold; } }
  step(x: number, z: number): void { for (const q of this.squares.values()) if (q.o) q.o.visible = Math.hypot(Math.max(0, Math.abs(q.x - x) - CHUNK / 2), Math.max(0, Math.abs(q.z - z) - CHUNK / 2)) < this.reach; }
}
