import * as THREE from 'three';
import { VERGE } from '../../game/driving';
import { store } from '../../store';
import { toyTown } from '../../view/material';
import { Shadows } from '../../view/shadows';
import type { Driving } from './index';
import { props, trees } from './kit';
import type { Land } from './land';
import { dice, Mold } from './mesh';

interface Item { x: number; y: number; z: number; ry: number; k: number }
interface Kind { near: THREE.InstancedMesh; far: THREE.InstancedMesh | null; l: Item[]; reach: number; shade: number; tall: number }
const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const UP = new THREE.Vector3(0, 1, 0); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const F = new THREE.Vector3();
const night = (): boolean => store.get().time !== 'day';
/** From here on a thing is drawn with its simple shape. */
const CLOSE = 46;
export interface Strew { kinds: string[]; n: number; /** Only inside this box: x0, z0, x1, z1 … */ box: [number, number, number, number]; /** … and where this says yes. */ if?: (x: number, z: number) => boolean; /** Metres from the edge of the road, at least 3. */ road?: number; /** Room around each. */ gap?: number; size?: [number, number]; seed?: number }
/** Puts things along the roads: buildings and small things are merged into the land, trees and lamps are drawn many at a time, only those in view. It keeps the roads, the pull-in spots, the water and everything already there free. */
export class Scenery {
  private kinds = new Map<string, Kind>(); private waiting = new Map<string, { near: Mold; far: Mold | null; l: Item[]; reach: number; shade: number }>(); private taken = new Map<string, [number, number, number][]>(); private solid: { x: number; z: number; w: number; d: number; ry: number }[] = []; private shadows = new Shadows(); private lamps: THREE.Vector3[] = []; private glow: { at: THREE.Vector3; col: string; r: number }[] = []; private t = 0; private was = new THREE.Vector4(1e9);
  constructor(readonly d: Driving, readonly land: Land) { d.g.add(this.shadows.mesh); }
  private cells(x: number, z: number, r: number): string[] { const out: string[] = []; for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++) for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++) out.push(`${i},${j}`); return out; }
  /** Nothing is within r metres of this spot, and it is off the road, the pull-in spots and the water. */
  free(x: number, z: number, r: number, road = VERGE): boolean {
    if (this.land.road(x, z) < Math.max(VERGE, road) + r * 0.9 || this.land.water(x, z) < r + 0.5) return false; if (this.d.map.yards?.some((y) => Math.hypot(x - y.at[0], z - y.at[1]) < y.r + r + 0.6)) return false;
    for (const k of this.cells(x, z, r)) for (const [a, b, q] of this.taken.get(k) ?? []) if (Math.hypot(a - x, b - z) < q + r) return false; return true;
  }
  /** Keeps a circle free of whatever is strewn later. */
  claim(x: number, z: number, r: number): void { for (const k of this.cells(x, z, r)) { const l = this.taken.get(k); if (l) l.push([x, z, r]); else this.taken.set(k, [[x, z, r]]); } }
  /** Something that stands there for good. `ry` in degrees, `size` its width and depth for the shadow and the room it takes. False when it does not fit (`force` puts it there anyway). */
  build(m: Mold, x: number, z: number, ry: number, size: [number, number], o: { k?: number; force?: boolean; up?: number; shade?: boolean } = {}): boolean {
    const k = o.k ?? 1; const [w, d] = [size[0] * k, size[1] * k]; const a = ry * Math.PI / 180; const [s, c] = [Math.sin(a), Math.cos(a)]; const n = Math.max(1, Math.ceil(w / Math.max(d, 2))); const spots = Array.from({ length: n }, (_, i): [number, number] => { const u = ((i + 0.5) / n - 0.5) * w; return [x + u * c, z - u * s]; }); const r = Math.max(d, w / n) / 2;
    if (!o.force && !spots.every(([px, pz]) => this.free(px, pz, r))) return false; for (const [px, pz] of spots) this.claim(px, pz, r * 1.05); this.land.put(m, x, z, a, k, o.up); if (o.shade !== false) this.solid.push({ x, z, w, d, ry: a }); return true;
  }
  /** A small thing, merged into the land as well. */
  put(m: Mold, x: number, z: number, ry = 0, r = 0.6, k = 1): boolean { if (!this.free(x, z, r * k, 0)) return false; this.claim(x, z, r * k); this.land.put(m, x, z, ry * Math.PI / 180, k); if (r) this.solid.push({ x, z, w: r * 1.5 * k, d: r * 1.1 * k, ry: ry * Math.PI / 180 }); return true; }
  /** Teaches it a new kind of thing to draw many of. `reach`: how far away it is still drawn. */
  kind(id: string, near: Mold, far: Mold | null, reach = 170, shade = 0): void { this.waiting.set(id, { near, far, l: [], reach, shade }); }
  /** One of many: a tree by its name in `trees`, a lamp, or a kind added with `kind`. */
  one(id: string, x: number, z: number, k = 1, ry = 0, up = 0): void {
    let q = this.waiting.get(id); if (!q) { const t = trees[id]; if (!t) throw new Error(`No such thing to plant: ${id}`); const low = t.r < 1; this.waiting.set(id, q = { near: t.near(), far: t.far(), l: [], reach: t.shade === 0 ? 75 : low ? 110 : 185, shade: t.shade }); } q.l.push({ x, y: this.land.y(x, z) + up, z, ry, k });
  }
  /** A street lamp, lit at night, with a soft pool of light. */
  lamp(x: number, z: number, ry = 0, style = 'lamp', col = '#ffd9a0'): void { if (!this.waiting.has(style)) this.kind(style, props.lamp(), props.lamp(), 130, 0.2); if (this.land.road(x, z) < 0.3) return; this.claim(x, z, 0.5); const up = this.land.road(x, z) < 2.7 ? 0.16 : 0; this.one(style, x, z, 1, ry, up); const y = this.land.y(x, z); this.lamps.push(new THREE.Vector3(x, y + 3.6, z)); this.pool(x, y + 0.24, z, 4.2, col, 0.55); }
  /** A round patch of light on the ground at night. */
  pool(x: number, y: number, z: number, r: number, col: string, k = 0.6): void { const m = this.land.halo(x, z); const N = 12; const c = new THREE.Color(col).multiplyScalar(k); const hex = `#${c.getHexString()}`; const mid = `#${c.clone().multiplyScalar(0.35).getHexString()}`; for (let i = 0; i < N; i++) { const [a, b] = [i / N * 6.2832, (i + 1) / N * 6.2832]; const v = (q: number, s: number): [number, number, number] => [x + Math.sin(q) * r * s, y, z + Math.cos(q) * r * s]; m.up([x, y, z], v(a, 0.5), v(b, 0.5), [x, y, z], [hex, mid, mid, hex]); m.up(v(a, 0.5), v(a, 1), v(b, 1), v(b, 0.5), [mid, '#000000', '#000000', mid]); } }
  /** Trees, bushes, flowers … here and there. */
  strew(o: Strew): number { const r = dice(o.seed ?? 7); const [x0, z0, x1, z1] = o.box; let n = 0; for (let i = 0; i < o.n * 7 && n < o.n; i++) { const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]; const id = o.kinds[Math.floor(r() * o.kinds.length)]!; const [a, b] = o.size ?? [0.85, 1.25]; const k = a + r() * (b - a); const ry = r() * 6.28; const gap = (o.gap ?? trees[id]?.r ?? 1) * k * 0.62; if ((o.if && !o.if(x, z)) || !this.free(x, z, gap, o.road)) continue; this.claim(x, z, gap); this.one(id, x, z, k, ry); n++; } return n; }
  /** Walks along a road and calls `f` every so many metres: the spot `off` metres beside its edge, and which way (degrees) faces the road. `side` 1 is left of the way the points go, -1 right. */
  along(road: string, o: { side: 1 | -1; off: number; every: number; from?: number; to?: number; start?: number }, f: (x: number, z: number, ry: number, i: number) => void): void {
    const l = this.d.roads.lines.find((q) => q.def.id === road); if (!l) return; let run = o.start ?? o.every / 2; let i = 0; const n = l.pts.length; const total = n - 1; for (let k = Math.floor((o.from ?? 0) * total); k < Math.floor((o.to ?? 1) * total); k++) { const p = l.pts[k]!; const q = l.pts[k + 1]!; run -= Math.hypot(q[0] - p[0], q[1] - p[1]); if (run > 0) continue; run += o.every; const e = this.d.roads.nodes[l.first + k]!; const s = o.side * (e.w + o.off); f(e.x + Math.cos(e.a) * s, e.z - Math.sin(e.a) * s, Math.atan2(-Math.cos(e.a) * o.side, Math.sin(e.a) * o.side) * 180 / Math.PI, i++); }
  }
  /** Call once, after everything is in place; then `step` every frame. */
  done(): void {
    this.land.done(); for (const [id, q] of this.waiting) { if (!q.l.length) continue; const mesh = (m: Mold, n: number): THREE.InstancedMesh => { const o = new THREE.InstancedMesh(m.geometry(), toyTown, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; this.d.g.add(o); return o; }; this.kinds.set(id, { near: mesh(q.near, Math.min(q.l.length, 260)), far: q.far ? mesh(q.far, Math.min(q.l.length, 700)) : null, l: q.l, reach: q.reach, shade: q.shade, tall: q.near.count }); } this.waiting.clear();
    for (let i = 0; i < 3; i++) this.glow.push({ at: new THREE.Vector3(0, -50, 0), col: '#ffcf96', r: 7 }); this.d.w.extraLamps.push(...this.glow); this.step(0);
  }
  step(dt: number): void {
    const { w, s } = this.d; this.land.step(w.cam.position.x, w.cam.position.z, night()); this.t -= dt; w.cam.getWorldDirection(F); const yaw = Math.atan2(F.x, F.z); const c = w.cam.position; if (this.t > 0 && Math.abs(Math.sin((yaw - this.was.z) / 2)) < 0.05) return; if (Math.hypot(c.x - this.was.x, c.z - this.was.y) < 0.8 && Math.abs(Math.sin((yaw - this.was.z) / 2)) < 0.02 && this.was.w === w.cam.aspect) return; this.t = 0.14; this.was.set(c.x, c.z, yaw, w.cam.aspect);
    const half = Math.atan(Math.tan(w.cam.fov * Math.PI / 360) * w.cam.aspect) + 0.16; const [fx, fz] = [Math.sin(yaw), Math.cos(yaw)]; const seen = (x: number, z: number, r: number, reach: number): number => { const [dx, dz] = [x - c.x, z - c.z]; const d = Math.hypot(dx, dz); if (d > reach) return -1; if (d < r + 5) return d; const a = Math.acos(Math.min(1, Math.max(-1, (dx * fx + dz * fz) / d))); return a < half + Math.min(1.2, (r + 1) / d) ? d : -1; };
    // A tree between her and the camera steps aside, and so does one the camera stands in.
    const [hx, hz] = [s.x - c.x, s.z - c.z]; const hl = Math.hypot(hx, hz) || 1; const hides = (x: number, z: number, r: number): boolean => { const [dx, dz] = [x - c.x, z - c.z]; const on = (dx * hx + dz * hz) / hl; return Math.hypot(dx, dz) < r + 0.8 || (on > 0 && on < hl && Math.abs(dx * hz - dz * hx) / hl < r + 0.9); };
    const sh = this.shadows; sh.begin(); for (const q of this.kinds.values()) { let [a, b] = [0, 0]; const nearMax = q.near.instanceMatrix.count; const farMax = q.far?.instanceMatrix.count ?? 0; for (const i of q.l) { const d = seen(i.x, i.z, 3 * i.k, q.reach); if (d < 0 || (q.tall > 1.6 && d < hl + 4 && hides(i.x, i.z, Math.max(0.2, q.shade * 0.8) * i.k))) continue; M.compose(V.set(i.x, i.y, i.z), Q.setFromAxisAngle(UP, i.ry), S.setScalar(i.k)); if ((d < CLOSE || !q.far) && a < nearMax) q.near.setMatrixAt(a++, M); else if (q.far && b < farMax) q.far.setMatrixAt(b++, M); if (q.shade && d < 80) { const r = q.shade * i.k * 0.8; sh.add(i.x - r * 0.3, i.y + 0.09, i.z - r * 0.4, r, r, 0, r, 0.2); } } q.near.count = a; q.near.visible = a > 0; q.near.instanceMatrix.needsUpdate = true; if (q.far) { q.far.count = b; q.far.visible = b > 0; q.far.instanceMatrix.needsUpdate = true; } }
    for (const q of this.solid) { const r = Math.max(q.w, q.d) / 2; const d = seen(q.x, q.z, r, 95); if (d < 0) continue; const big = r > 2.5 ? 0.9 : 0.12; sh.add(q.x - big * 0.8, this.land.y(q.x, q.z) + 0.1, q.z - big, q.w / 2 + big * 0.3, q.d / 2 + big * 0.3, q.ry, Math.min(q.w, q.d) * 0.12, 0.22); } sh.end();
    if (night()) { const [px, pz] = [s.x + Math.sin(s.a) * 5, s.z + Math.cos(s.a) * 5]; const l = this.lamps.map((v) => [v, Math.hypot(v.x - px, v.z - pz)] as const).sort((p, q) => p[1] - q[1]); this.glow.forEach((q, i) => { if (l[i]) q.at.copy(l[i]![0]); }); }
  }
}
