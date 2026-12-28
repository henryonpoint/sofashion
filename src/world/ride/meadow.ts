import * as THREE from 'three';
import type { Season, Spot2 } from '../../game/types';
import { toyTown, toyWater } from '../../view/material';
import { resolveColor } from '../../view/shapes';
import { blend, KIND, Mold, rgb } from '../drive/mesh';
import type { Play } from '../play';
import { FARM, LEVEL, noise, PEN, POND, RING, ss, STREAM, TOP, WIDE, type Country } from './map';

const CHUNK = 50;
const FIELDS: Record<Season, string[]> = { spring: ['#fff3a8', '#fbd3e4', '#fffaf0', '#d9c9f5'], summer: ['#f28a72', '#ffe27a', '#fffaf0', '#9db4f0'], autumn: ['#e6b45a', '#d99a7a', '#e8d49a', '#b99ac4'], winter: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'] };
/** Which kind of flower grows here, 0 to 3, and how thick, 0 to 1. They grow in patches, as in a real meadow. */
export function bloom(x: number, z: number): [number, number] { const n = noise(x / 13 + 9, z / 13 + 3); const m = noise(x / 23 + 70, z / 23 + 11); return [Math.min(3, Math.floor(m * 4.6 - 0.3 < 0 ? 0 : m * 4.6 - 0.3)), ss(0.46, 0.74, n)]; }
/** How much this is open meadow and not wood, yard or ring. */
export const open = (x: number, z: number): number => ss(20, 34, Math.hypot(x + 60, z + 60)) * (1 - ss(1.12, 1, Math.hypot((x - RING.x) / RING.w, (z - RING.z) / RING.d))) * ss(13, 19, Math.hypot(x - FARM[0], z - FARM[1]));
/** The ground with everything that never moves on it, in big squares; those out of sight are not drawn. */
export class Meadow {
  private squares = new Map<string, { m: Mold; x: number; z: number; o: THREE.Mesh | null }>(); readonly season: Season; readonly c: (n: string) => string = (n) => resolveColor(n, []);
  constructor(readonly g: Play, readonly l: Country, season: Season) { this.season = season; this.ground(); this.paths(); this.water(); }
  at(x: number, z: number): Mold { const [i, j] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)]; const k = `${i},${j}`; let q = this.squares.get(k); if (!q) { q = { m: new Mold(), x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK, o: null }; q.m.fade = 0; this.squares.set(k, q); } return q.m; }
  /** Puts something down for good. `ry` in degrees. */
  put(m: Mold, x: number, z: number, ry = 0, k = 1, up = 0): void { this.at(x, z).stamp(m, x, this.l.bed(x, z) + up, z, ry * Math.PI / 180, k); }
  tint(x: number, z: number): string {
    const { c, l, season } = this; const w = l.water(x, z); if (w < 0.4) return blend(c('sand'), '#b9a98e', ss(0.2, -1.2, w) * 0.55); let k = blend(c('grass'), c('grass2'), ss(0.3, 0.75, noise(x / 11, z / 11)));
    if (season !== 'winter') { const [f, much] = bloom(x, z); k = blend(k, FIELDS[season][f]!, much * 0.34 * open(x, z)); k = blend(k, season === 'autumn' ? '#c9874f' : '#6d9a52', 0.42 * (1 - ss(18, 36, Math.hypot(x + 60, z + 60)))); k = blend(k, '#e2dc8a', 0.3 * ss(26, 4, Math.hypot(x - TOP[0], z - TOP[1]))); }
    const yard = Math.min(Math.hypot(x - FARM[0], z - FARM[1]) - 9, Math.max(Math.abs(x - PEN.x) - PEN.w, Math.abs(z - PEN.z) - PEN.d) + 60); k = blend(k, c('path'), 0.75 * ss(3, -1, yard)); return w < 1.4 ? blend(k, c('sand'), ss(1.4, 0.4, w) * 0.8) : k;
  }
  private ground(): void {
    const { n, size: S, half: H, h } = this.l; const cs = new Uint8Array(n * n * 3); const nor = new Float32Array(n * n * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; const c = rgb(this.tint(i * S - H, j * S - H)); cs.set([c[0], c[1], c[2]], k * 3); const y = (a: number, b: number): number => h[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))]!; const u = (y(i - 1, j) - y(i + 1, j)) / (2 * S); const v = (y(i, j - 1) - y(i, j + 1)) / (2 * S); const m = Math.hypot(u, 1, v); nor.set([u / m, 1 / m, v / m], k * 3); }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const [x, z] = [(i + 0.5) * S - H, (j + 0.5) * S - H]; if (Math.hypot(x, z) > H - 2) continue; const m = this.at(x, z); m.room(6); for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]] as const) { const k = (j + b) * n + i + a; m.v((i + a) * S - H, h[k]!, (j + b) * S - H, nor[k * 3]!, nor[k * 3 + 1]!, nor[k * 3 + 2]!, [cs[k * 3]!, cs[k * 3 + 1]!, cs[k * 3 + 2]!], KIND.grass); } }
  }
  /** Sandy trails, soft at the edges, and the floor of the show ring. */
  private paths(): void {
    const { l, c } = this; const P = c('path'); const way = this.season === 'winter' ? '#dfe3f2' : blend(P, '#d9b98f', 0.45); const lay = (x: number, z: number, up: number): [number, number, number] => [x, l.bed(x, z) + up, z];
    // Where two trails meet, the soft edge of one must not lie across the other.
    const other = (x: number, z: number, o: number): number => { let k = 0; l.roads.lines.forEach(({ def, pts }, j) => { if (j === o) return; let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } const w = def.w * (0.9 + 0.35 * noise(x / 3, z / 3)); k = Math.max(k, 1 - Math.max(0, Math.min(1, (d / w - 0.55) / 0.6))); }); return k; };
    l.roads.lines.forEach(({ def, pts }, o) => { const U = [-1.15, -0.55, 0.55, 1.15]; const fine: Spot2[] = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i]!, pts[i + 1]!]; fine.push(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } fine.push(pts[pts.length - 1]!);
      const rows = fine.map((p, i) => { const [a, b] = [fine[Math.max(0, i - 1)]!, fine[Math.min(fine.length - 1, i + 1)]!]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const w = def.w * (0.9 + 0.35 * noise(p[0] / 3, p[1] / 3)); return U.map((u) => [p[0] - (b[1] - a[1]) / d * w * u, p[1] + (b[0] - a[0]) / d * w * u] as Spot2); });
      for (let i = 0; i < rows.length - 1; i++) { const mid = fine[i]!; if (l.onBridge(mid[0], mid[1]) || (l.water(mid[0], mid[1]) < -0.4)) continue; const m = this.at(mid[0], mid[1]); for (let k = 0; k < 3; k++) { const q = [rows[i]![k]!, rows[i]![k + 1]!, rows[i + 1]![k + 1]!, rows[i + 1]![k]!]; const col = q.map((s, e) => { const edge = (k === 0 && (e === 0 || e === 3)) || (k === 2 && (e === 1 || e === 2)); const last = (i === 0 && (e === 0 || e === 1)) || (i === rows.length - 2 && e > 1); if (!edge && !last) return way; const on = other(s[0], s[1], o); return on > 0.98 ? way : blend(this.tint(s[0], s[1]), way, on); }) as [string, string, string, string]; const e = q.map((s, n) => lay(s[0], s[1], ((k === 0 && (n === 0 || n === 3)) || (k === 2 && (n === 1 || n === 2)) ? 0.012 : 0.05) + o * 0.004)); m.up(e[0]!, e[1]!, e[2]!, e[3]!, col, 'road'); } } });
    const sand = this.season === 'winter' ? '#eef0f8' : blend(P, '#f2d9b0', 0.5); const R = 5; const A = 36; for (let r = 0; r < R; r++) for (let i = 0; i < A; i++) { const v = (q: number, a: number): [number, number, number] => lay(RING.x + Math.sin(a / A * 6.2832) * RING.w * q / R * 0.985, RING.z + Math.cos(a / A * 6.2832) * RING.d * q / R * 0.985, 0.05); this.at(RING.x, RING.z).up(v(r, i), v(r + 1, i), v(r + 1, i + 1), v(r, i + 1), sand, 'road'); }
  }
  private water(): void {
    const w = this.season === 'winter' ? ['#cfe6f5', '#a9cfe9'] : ['#a4e2ea', '#62b9dd']; const cut = (rows: Spot2[][], rim: number[], shut: boolean): void => { const m = new Mold(); m.fade = 0; const K: number[] = []; for (let r = 0; r < rows.length - 1; r++) { const [a, b] = [rows[r]!, rows[r + 1]!]; const n = a.length; for (let i = 0; i < (shut ? n : n - 1); i++) { const j = (i + 1) % n; const q = [[a[i]!, r], [a[j]!, r], [b[j]!, r + 1], [b[i]!, r + 1]] as const; const p = q.map(([s]) => [s[0], LEVEL, s[1]] as [number, number, number]); const c = q.map(([, e]) => blend(w[1]!, w[0]!, rim[e]!)) as [string, string, string, string]; const at = m.count; m.up(p[0]!, p[1]!, p[2]!, p[3]!, c); for (let v = at; v < m.count; v++) { const e = q.find(([s]) => Math.abs(s[0] - m.p[v * 3]!) < 1e-3 && Math.abs(s[1] - m.p[v * 3 + 2]!) < 1e-3)!; K.push(rim[e[1]]!); } } } const g = m.geometry(); const col = g.attributes.color as THREE.BufferAttribute; K.forEach((v, i) => col.setW(i, v)); const o = this.g.add(new THREE.Mesh(g, toyWater)); o.renderOrder = -2; };
    const l = STREAM; const side = (k: number): Spot2[] => l.map((p, i) => { const [a, b] = [l[Math.max(0, i - 1)]!, l[Math.min(l.length - 1, i + 1)]!]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / d * k, p[1] + (b[0] - a[0]) / d * k]; });
    cut([side(-WIDE - 0.9), side(-WIDE + 0.9), side(-0.8), side(0.8), side(WIDE - 0.9), side(WIDE + 0.9)], [1, 0.6, 0.12, 0.12, 0.6, 1], false); const ring = (k: number): Spot2[] => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832; const r = POND.r * (1 + 0.10 * Math.sin(a * 2 + 0.6) + 0.06 * Math.sin(a * 3 + 2)) * k; return [POND.x + Math.sin(a) * r, POND.z + Math.cos(a) * r]; }); cut([ring(1.07), ring(0.92), ring(0.66), ring(0.33), ring(0.01)], [1, 0.55, 0.15, 0, 0], true);
  }
  /** Turns everything into meshes; after this nothing more can be put down. */
  done(): void { for (const q of this.squares.values()) { if (!q.m.count) continue; q.o = this.g.add(new THREE.Mesh(q.m.geometry(), toyTown)); q.o.matrixAutoUpdate = false; q.m = null as unknown as Mold; } }
  step(x: number, z: number): void { for (const q of this.squares.values()) if (q.o) q.o.visible = Math.hypot(Math.max(0, Math.abs(q.x - x) - CHUNK / 2), Math.max(0, Math.abs(q.z - z) - CHUNK / 2)) < 150; }
}
