import * as THREE from 'three';
import { smooth, type Roads } from '../../game/roads';
import type { Part, Spot2 } from '../../game/types';
import { toyFar, toyTown, world as light } from '../../view/material';
import type { Land } from '../drive/land';
import { KIND, Mold, mold, rgb, type Kind } from '../drive/mesh';
import type { Play } from '../play';

/** The hill of Montmartre: its middle, how high the road climbs, and the road up as a spiral. The same numbers as in tools/fr_drive.py. */
export const HILL = { x: 330, z: -205, up: 13, r0: 56, r1: 24, a0: 150, turn: 400 };
export const ARC = { x: 95, z: -175, ring: 24, ry: 33 };
export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const soft = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const climb = (s: number): number => HILL.up * (s < 0.08 ? s * s / 0.16 : (s - 0.04)) / 0.96;
/** The spiral road, `deg` along its way: how far from the middle and how high. */
export const spiral = (deg: number): { x: number; z: number; r: number; h: number; a: number } => { const s = deg / HILL.turn; const r = HILL.r0 + (HILL.r1 - HILL.r0) * s; const a = (HILL.a0 - deg) * Math.PI / 180; return { r, h: climb(s), a, x: HILL.x + Math.cos(a) * r, z: HILL.z + Math.sin(a) * r }; };
/** Soft hills around the fields: middle, reach, height. No road comes near. */
const MOUNDS: readonly [number, number, number, number][] = [[-303, 383, 30, 4.5], [-450, 290, 80, 15], [-430, 120, 70, 11], [-330, 460, 80, 15], [-160, 430, 90, 15], [-120, 350, 50, 5], [-300, 130, 70, 9]];
/** How high the ground is. The road up lies on a level shelf; between two turns the slope is steep, on top there is a square. */
export function height(x: number, z: number): number {
  const dx = x - HILL.x; const dz = z - HILL.z; const r = Math.hypot(dx, dz);
  if (r > 92) { if (x > -60) return 0; let y = 0; for (const [a, b, w, h] of MOUNDS) { const d = Math.hypot(x - a, z - b) / w; if (d < 1) y += h * (1 - soft(0, 1, d)); } return y; }
  const flat = 6.8; let a = HILL.a0 - Math.atan2(dz, dx) * 180 / Math.PI; a = ((a % 360) + 360) % 360;
  const low = spiral(a); const rows: { r: number; h: number; f: number }[] = [{ ...low, f: flat }]; if (a <= 40) rows.push({ ...spiral(a + 360), f: flat });
  const last = rows[rows.length - 1]!; const south = soft(30, 44, a) * (1 - soft(105, 150, a)); const top = Math.max(13.5, Math.min(31, last.r - flat - 8)) * (1 - south) + 31 * south;
  rows.push({ r: 0, h: HILL.up + 0.4, f: a > 40 || last.r > 30 ? top : 14 });
  if (r >= low.r + flat) return low.h * (1 - soft(low.r + flat, low.r + flat + 5 + low.h * 1.5, r));
  for (let i = 0; i < rows.length; i++) { const q = rows[i]!; if (Math.abs(r - q.r) <= q.f) return q.h; const n = rows[i + 1]; if (n && r < q.r - q.f && r > n.r + n.f) return n.h + (q.h - n.h) * soft(n.r + n.f, q.r - q.f, r); }
  return last.h;
}
export const BANK = 20;
export function toLine(x: number, z: number, l: readonly Spot2[]): number { let q = 1e9; for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i]!, l[i + 1]!]; const [u, v] = [b[0] - a[0], b[1] - a[1]]; const t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v), 0, 1); q = Math.min(q, Math.hypot(x - a[0] - u * t, z - a[1] - v * t)); } return q; }
/** Always the same luck, so the map looks the same every time. */
export function luck(seed: number): () => number { let k = seed * 7919 % 2147483646 + 1; return () => { k = (k * 16807) % 2147483647; return k / 2147483647; }; }

export interface PutOptions { /** Turned, degrees. */ ry?: number; k?: number; /** Above the ground. */ y?: number; /** Above zero, whatever the ground does. */ at?: number; /** Small: only drawn from close by. */ fine?: boolean; /** Only seen from its front: 1 leaves out the backs of what is on the wall, 2 also what looks down. */ front?: 1 | 2 }
export type Step = { x: number; z: number; /** The way the road goes, radians. */ a: number; /** Turned so that it looks at the road, degrees. */ ry: number };
/** Leaves out what nobody can see: what lies on the ground, and the backs of things on a wall. */
function lean(m: Mold, front = 0): Mold {
  const q = new Mold(); q.room(m.count); let o = 0; for (let i = 0; i < m.count; i += 3) { const y = (m.p[i * 3 + 1]! + m.p[i * 3 + 4]! + m.p[i * 3 + 7]!) / 3; const z = (m.p[i * 3 + 2]! + m.p[i * 3 + 5]! + m.p[i * 3 + 8]!) / 3; const [ny, nz] = [(m.n[i * 3 + 1]! + m.n[i * 3 + 4]! + m.n[i * 3 + 7]!) / 381, (m.n[i * 3 + 2]! + m.n[i * 3 + 5]! + m.n[i * 3 + 8]!) / 381]; if (ny < -0.8 && y < 0.06 || front && nz < -0.7 && z > -3 || front > 1 && ny < -0.8) continue; q.p.set(m.p.subarray(i * 3, i * 3 + 9), o * 3); q.n.set(m.n.subarray(i * 3, i * 3 + 9), o * 3); q.c.set(m.c.subarray(i * 4, i * 4 + 12), o * 4); o += 3; } q.count = o; return q;
}
const CELL = 36; const NEAR = 58;
/** Everything that stands still in France. Big shapes go into the land's own squares; small things into smaller squares that are only drawn from close by. */
export class Scene {
  private made = new Map<string, Mold>(); private cells = new Map<string, Mold>(); private pieces: { o: THREE.Mesh; x: number; z: number }[] = []; private glows: number[] = []; private points: THREE.Points | null = null; readonly river: Spot2[]; private last = [1e9, 0]; private lines = new Map<string, Spot2[]>();
  constructor(readonly g: Play, readonly land: Land, readonly roads: Roads) { this.river = smooth(roads.def.water![0]!.pts); for (const r of roads.def.roads) this.lines.set(r.id, smooth(r.pts, r.loop)); }
  /** What has the same `key` is only made once. */
  readonly tally = new Map<string, number>(); readonly sizes = new Map<string, number>();
  piece(key: string, parts: () => Part[], front = 0): Mold { let q = this.made.get(key); if (!q) { const l = parts(); this.made.set(key, q = lean(mold((m) => { m.parts(l); }), front)); this.sizes.set(key, q.tris); } return q; }
  put(key: string, parts: () => Part[], x: number, z: number, o: PutOptions = {}): void { this.tally.set(key, (this.tally.get(key) ?? 0) + 1); this.pile(x, z, o.fine).stamp(this.piece(key, parts, o.front), x, o.at ?? height(x, z) + (o.y ?? 0), z, (o.ry ?? 0) * Math.PI / 180, o.k ?? 1); }
  pile(x: number, z: number, fine = false): Mold { if (!fine) return this.land.at(x, z); const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; let q = this.cells.get(k); if (!q) { q = new Mold(); q.fade = 0; this.cells.set(k, q); } return q; }
  line(id: string): Spot2[] { return this.lines.get(id)!; }
  /** Is this far enough from every road for something solid, `r` wide? */
  free(x: number, z: number, r = 0): boolean { const d = this.land.road(x, z); return d > 3 + r && !this.roads.def.yards?.some((y) => Math.hypot(y.at[0] - x, y.at[1] - z) < y.r + r); }
  /** Something every `gap` metres beside a road, `off` metres from its middle (left is above 0), between two lengths along it. */
  along(id: string, from: number, to: number, off: number, gap: number, f: (s: Step, i: number) => void): void {
    const l = this.line(id); const shut = this.roads.def.roads.find((r) => r.id === id)?.loop; const pts = shut ? [...l, l[0]!] : l; let run = 0; let next = from; let k = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i]!, pts[i + 1]!]; const n = Math.hypot(q[0] - p[0], q[1] - p[1]); while (next <= run + n && next <= to + 0.01) { const t = (next - run) / n; const u = pts[Math.min(pts.length - 1, i + 2)]!; const o = pts[Math.max(0, i - 1)]!; const a = Math.atan2(u[0] - o[0], u[1] - o[1]); const [c, s] = [Math.cos(a), Math.sin(a)]; f({ x: p[0] + (q[0] - p[0]) * t + c * off, z: p[1] + (q[1] - p[1]) * t - s * off, a, ry: a * 180 / Math.PI - Math.sign(off) * 90 }, k++); next += gap; } run += n; }
  }
  length(id: string): number { const l = this.line(id); let n = 0; for (let i = 1; i < l.length; i++) n += Math.hypot(l[i]![0] - l[i - 1]![0], l[i]![1] - l[i - 1]![1]); return n; }
  /** A flat band along points, from `a` to `b` metres beside it, lying on the ground or at a height of its own. */
  band(l: readonly Spot2[], a: number, b: number, y: number, col: string, kind: Kind = 'plain', o: { shut?: boolean; at?: number; drop?: number } = {}): void {
    const n = l.length; const side = (i: number): [number, number] => { const p = l[o.shut ? (i + n - 1) % n : Math.max(0, i - 1)]!; const q = l[o.shut ? (i + 1) % n : Math.min(n - 1, i + 1)]!; const h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / h, -(q[0] - p[0]) / h]; };
    for (let i = 0; i < (o.shut ? n : n - 1); i++) { const [p, q] = [l[i]!, l[(i + 1) % n]!]; const [u, v] = [side(i), side((i + 1) % n)]; const at = (e: Spot2, s: [number, number], k: number, d: number): [number, number, number] => { const x = e[0] + s[0] * k; const z = e[1] + s[1] * k; return [x, (o.at ?? height(x, z)) + y - d, z]; }; const m = this.pile(p[0] + u[0] * a, p[1] + u[1] * a); const d = o.drop ?? 0; if (Math.abs(a - b) < 0.01) m.quad(at(p, u, a, 0), at(q, v, a, 0), at(q, v, a, d), at(p, u, a, d), col, kind).quad(at(q, v, a, 0), at(p, u, a, 0), at(p, u, a, d), at(q, v, a, d), col, kind); else m.up(at(p, u, a, 0), at(q, v, a, 0), at(q, v, b, 0), at(p, u, b, 0), col, kind); }
  }
  /** A flat rectangle on the ground, in squares, so it follows the land. */
  floor(x0: number, z0: number, x1: number, z1: number, y: number, col: string, kind: Kind = 'plain', big = 12): void { const nx = Math.ceil((x1 - x0) / big); const nz = Math.ceil((z1 - z0) / big); const X = (i: number): number => x0 + (x1 - x0) * i / nx; const Z = (i: number): number => z0 + (z1 - z0) * i / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const at = (a: number, b: number): [number, number, number] => [X(a), height(X(a), Z(b)) + y, Z(b)]; this.pile(X(i) + 0.1, Z(j) + 0.1).up(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), col, kind); } }
  /** A round flat place. */
  disc(x: number, z: number, r: number, y: number, col: string, kind: Kind = 'plain', n = 32, r0 = 0): void { const m = this.pile(x, z); const h = height(x, z) + y; for (let i = 0; i < n; i++) { const [a, b] = [i / n * 2 * Math.PI, (i + 1) / n * 2 * Math.PI]; const at = (q: number, k: number): [number, number, number] => [x + Math.sin(q) * k, h, z + Math.cos(q) * k]; m.up(at(a, r0), at(a, r), at(b, r), at(b, r0), col, kind); } }
  /** A light in the dark: a soft dot, and with `pool` a round shine on the ground. */
  lamp(x: number, y: number, z: number, size = 1, col = '#ffc777', pool = 0): void { const c = new THREE.Color(col); const h = height(x, z); this.glows.push(x, h + y, z, c.r, c.g, c.b, size); if (pool) this.pool(x, z, pool, col); }
  pool(x: number, z: number, r: number, col = '#ffb766', k = 0.3, y = 0.27): void { const m = this.land.halo(x, z); const n = 12; const c = rgb(col).map((v) => v * k); const h = height(x, z) + y; m.room(n * 9); const zero = [0, 0, 0]; const half = c.map((v) => v * 0.32); for (let i = 0; i < n; i++) { const [a, b] = [i / n * 2 * Math.PI, (i + 1) / n * 2 * Math.PI]; const at = (q: number, d: number, cc: number[]): void => m.v(x + Math.sin(q) * d, h, z + Math.cos(q) * d, 0, 1, 0, cc, 0); at(0, 0, c); at(a, r * 0.5, half); at(b, r * 0.5, half); at(a, r * 0.5, half); at(a, r, zero); at(b, r, zero); at(a, r * 0.5, half); at(b, r, zero); at(b, r * 0.5, half); } }
  /** A streak of light on the river. */
  shimmer(x: number, z: number, l: number, w: number, col: string, k = 0.35): void { const m = this.land.halo(x, z); const c = rgb(col).map((v) => v * k); const o = [0, 0, 0]; const y = -0.6; m.room(12); const T = (a: number[][]): void => a.forEach(([px, pz, on]) => m.v(px!, y, pz!, 0, 1, 0, on ? c : o, 0)); T([[x, z, 1], [x - w, z, 0], [x, z + l, 0], [x, z, 1], [x, z + l, 0], [x + w, z, 0], [x, z, 1], [x, z - l * 0.2, 0], [x - w, z, 0], [x, z, 1], [x + w, z, 0], [x, z - l * 0.2, 0]]); }
  /** Puts it all together. Call once, after the last `put` and before the land's own `done`. */
  done(): void { for (const [k, m] of this.cells) { const [i, j] = k.split(',').map(Number) as [number, number]; const o = this.g.add(new THREE.Mesh(m.geometry(), toyTown)); o.matrixAutoUpdate = false; o.visible = false; this.pieces.push({ o, x: (i + 0.5) * CELL, z: (j + 0.5) * CELL }); } this.cells.clear(); this.made.clear(); this.shine(); }
  /** All the lamps of the map as one cloud of soft dots. */
  private shine(): void {
    const n = this.glows.length / 7; if (!n) return; const pos = new Float32Array(n * 3); const c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const o = this.glows.slice(i * 7, i * 7 + 7); pos.set(o.slice(0, 3), i * 3); c.set(o.slice(3), i * 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(c, 4));
    const m = this.g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: light.uNight, px: { value: 800 } }, vertexShader: 'attribute vec4 c; uniform float px,uNight; varying vec4 v; void main(){ vec4 p=viewMatrix*vec4(position,1.); float d=-p.z; v=vec4(c.rgb,smoothstep(.3,.9,uNight)*(1.-smoothstep(130.,200.,d))); gl_Position=projectionMatrix*p; gl_Position.z-=.0008*gl_Position.w; gl_PointSize=v.a<.01?0.:clamp(c.w*px*1.5/d,2.,px*.2); }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.4)*.6+smoothstep(.16,.04,d)*.5; gl_FragColor=vec4(v.rgb*a*v.a,1.); }' }));
    const o = this.g.add(new THREE.Points(g, m)); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; this.points = o; this.glows = [];
  }
  step(x: number, z: number): void { const night = light.uNight.value > 0.2; if (this.points) this.points.visible = night; if (Math.hypot(x - this.last[0]!, z - this.last[1]!) < 3) return; this.last = [x, z]; for (const p of this.pieces) p.o.visible = Math.hypot(Math.max(0, Math.abs(p.x - x) - CELL / 2), Math.max(0, Math.abs(p.z - z) - CELL / 2)) < NEAR; }
}
/** Something tall that is seen from everywhere: when it is too far away to draw, a smaller one stands closer, in the same direction. */
export class Afar {
  private l: { o: THREE.Object3D; at: THREE.Vector3; k: number; hide: number }[] = [];
  constructor(readonly cam: THREE.PerspectiveCamera) {}
  /** `hide`: gone when nearer than this, because the real one is there. */
  add(o: THREE.Object3D, x: number, y: number, z: number, hide = 0, k = 1): void { this.l.push({ o, at: new THREE.Vector3(x, y, z), k, hide }); }
  step(): void { const e = this.cam.position; for (const q of this.l) { const d = Math.hypot(q.at.x - e.x, q.at.z - e.z); const k = Math.min(1, 178 / d); q.o.visible = d > q.hide; q.o.position.set(e.x + (q.at.x - e.x) * k, e.y + (q.at.y - e.y) * k, e.z + (q.at.z - e.z) * k); q.o.scale.setScalar(q.k * k); } }
}
export const farMesh = (g: Play, l: Part[]): THREE.Mesh => { const o = g.add(new THREE.Mesh(mold((m) => { m.parts(l); }).geometry(), toyFar)); o.frustumCulled = false; return o; };
/** Something that moves: parts in one piece. */
export const thing = (g: Play, l: Part[], x = 0, y = 0, z = 0, root?: THREE.Object3D): THREE.Mesh => { const o = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.parts(l); }).geometry(), toyTown), root); o.position.set(x, y, z); return o; };
void KIND;
