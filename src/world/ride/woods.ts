import * as THREE from 'three';
import type { Season } from '../../game/types';
import { world as light, toyTown } from '../../view/material';
import { blend, dice, mold, type Mold } from '../drive/mesh';
import type { Play } from '../play';
import type { Land } from './land';
import { chance } from './map';
import { bloom, open } from './meadow';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const R = new THREE.Quaternion(); const UP = new THREE.Vector3(0, 1, 0); const V = new THREE.Vector3(); const S = new THREE.Vector3(); const F = new THREE.Vector3(); const Nn = new THREE.Vector3();
/** Soft round shadows that lie along the slope of the ground. One draw. */
export class Shade {
  readonly mesh: THREE.InstancedMesh; private n = 0;
  constructor(private l: Land, private most = 160) {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { k: light.uNight }, vertexShader: 'varying vec2 v; void main(){ v=position.xz; vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; p.xyz*=1.-min(.3,.24+length(p.xyz)*.008)/max(1.,length(p.xyz)); p=projectionMatrix*p; gl_Position.z=p.z/p.w*gl_Position.w; }', fragmentShader: 'uniform float k; varying vec2 v; void main(){ float d=length(v); float a=(1.-smoothstep(.55,1.,d))*.24*(1.-.35*k); if(a<.004) discard; gl_FragColor=vec4(.2,.13,.36,a); }' });
    this.mesh = new THREE.InstancedMesh(g, m, most); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  begin(): void { this.n = 0; }
  add(x: number, z: number, rx: number, rz = rx, ry = 0, y = this.l.y(x, z)): void { if (this.n >= this.most) return; const e = Math.max(0.6, Math.min(rx, 2)); Nn.set(this.l.y(x - e, z) - this.l.y(x + e, z), 2 * e, this.l.y(x, z - e) - this.l.y(x, z + e)).normalize(); Q.setFromUnitVectors(UP, Nn).multiply(R.setFromAxisAngle(UP, ry)); this.mesh.setMatrixAt(this.n++, M.compose(V.set(x, y + 0.05, z), Q, S.set(rx, 1, rz))); }
  end(): void { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
  dispose(): void { (this.mesh.material as THREE.Material).dispose(); }
}
interface Item { x: number; y: number; z: number; ry: number; k: number }
export interface Plant { near: Mold; far: Mold | null; /** For the few that are really close: rounder, with single leaves. */ fine?: Mold; /** How far it is drawn, and its shadow. */ reach: number; shade: number; tall: number; /** How much room it takes, for the horse to go round; 0 for none. */ trunk: number }
/** What the camera sees: where it is, which way it looks. */
export class Eye {
  x = 0; z = 0; yaw = 0; half = 1; /** 0 to 1: how much to save on plants, for friends on more horses in a wide picture. */ thrift = 0; hero = { x: 0, z: 0 };
  set(c: THREE.PerspectiveCamera, x: number, z: number): void { c.getWorldDirection(F); this.x = c.position.x; this.z = c.position.z; this.yaw = Math.atan2(F.x, F.z); this.half = Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) + 0.12; this.hero = { x, z }; }
  /** Metres away, or -1 when it is not in the picture. */
  sees(x: number, z: number, r: number, reach: number): number { const [dx, dz] = [x - this.x, z - this.z]; const d = Math.hypot(dx, dz); if (d > reach) return -1; if (d < r + 3) return d; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - this.yaw), Math.cos(Math.atan2(dx, dz) - this.yaw))); return a < this.half + Math.min(1.2, (r + 0.6) / d) ? d : -1; }
  /** It stands between her and the camera, or the camera stands in it. */
  hides(x: number, z: number, r: number): boolean { const [hx, hz] = [this.hero.x - this.x, this.hero.z - this.z]; const hl = Math.hypot(hx, hz) || 1; const [dx, dz] = [x - this.x, z - this.z]; const on = (dx * hx + dz * hz) / hl; return Math.hypot(dx, dz) < r + 0.6 || (on > 0 && on < hl && Math.abs(dx * hz - dz * hx) / hl < r + 0.5); }
}
const FINE = 4;
/** Trees, bushes and stones, many at a time; far ones have a simple shape. */
export class Woods {
  private kinds = new Map<string, { p: Plant; l: Item[]; near: THREE.InstancedMesh | null; far: THREE.InstancedMesh | null; fine: THREE.InstancedMesh | null }>(); private taken: [number, number, number][] = [];
  constructor(private g: Play, private l: Land, readonly shade: Shade) { g.add(shade.mesh); }
  kind(id: string, p: Plant): void { this.kinds.set(id, { p, l: [], near: null, far: null, fine: null }); }
  free(x: number, z: number, r: number, path = 0.7): boolean { return this.l.path(x, z) > r * 0.5 + path && this.l.water(x, z) > r * 0.4 + 0.5 && this.l.ring(x, z) > 1.12 && this.taken.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + r); }
  claim(x: number, z: number, r: number): void { this.taken.push([x, z, r]); }
  one(id: string, x: number, z: number, k = 1, ry = 0): void { const q = this.kinds.get(id)!; q.l.push({ x, z, y: this.l.bed(x, z) - 0.05, k, ry }); if (q.p.trunk) this.l.trunks.push({ x, z, r: q.p.trunk * k }); }
  /** `n` of them here and there where `at` finds a spot and `if` agrees. */
  strew(ids: string[], n: number, seed: number, at: (r: () => number) => [number, number], o: { gap?: number; path?: number; size?: [number, number]; if?: (x: number, z: number) => boolean } = {}): void { const r = dice(seed); let i = 0; for (let t = 0; t < n * 9 && i < n; t++) { const [x, z] = at(r); const [a, b] = o.size ?? [0.85, 1.2]; const k = a + r() * (b - a); const gap = (o.gap ?? 1.2) * k; const ry = r() * 6.28; const id = ids[Math.floor(r() * ids.length)]!; if ((o.if && !o.if(x, z)) || !this.free(x, z, gap, o.path)) continue; this.claim(x, z, gap); this.one(id, x, z, k, ry); i++; } }
  done(): void { for (const q of this.kinds.values()) { if (!q.l.length) continue; const make = (m: Mold, n: number): THREE.InstancedMesh => { const o = new THREE.InstancedMesh(m.geometry(), toyTown, Math.min(q.l.length, n)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; return this.g.add(o); }; q.near = make(q.p.near, 60); q.far = q.p.far ? make(q.p.far, 400) : null; q.fine = q.p.fine ? make(q.p.fine, FINE) : null; } this.taken = []; }
  step(e: Eye): void {
    const close = 36 - 20 * e.thrift; for (const q of this.kinds.values()) { if (!q.near) continue; let [a, b, f] = [0, 0, 0]; const most = q.near.instanceMatrix.count; for (const i of q.l) { const d = e.sees(i.x, i.z, q.p.tall * 0.5 * i.k, q.p.reach); if (d < 0 || (q.p.tall > 1.6 && e.hides(i.x, i.z, Math.max(0.3, q.p.shade * 0.75) * i.k))) continue; M.compose(V.set(i.x, i.y, i.z), Q.setFromAxisAngle(UP, i.ry), S.setScalar(i.k)); if (q.fine && d < 13 && f < q.fine.instanceMatrix.count) q.fine.setMatrixAt(f++, M); else if ((d < (q.p.tall <= 0.6 ? 20 : close) || !q.far) && a < most) q.near.setMatrixAt(a++, M); else if (q.far && b < q.far.instanceMatrix.count) q.far.setMatrixAt(b++, M); if (q.p.shade && d < 62) this.shade.add(i.x - 0.3 * i.k, i.z - 0.4 * i.k, q.p.shade * i.k); } q.near.count = a; q.near.visible = a > 0; q.near.instanceMatrix.needsUpdate = true; if (q.fine) { q.fine.count = f; q.fine.visible = f > 0; q.fine.instanceMatrix.needsUpdate = true; } if (q.far) { q.far.count = b; q.far.visible = b > 0; q.far.instanceMatrix.needsUpdate = true; } }
  }
}
// ---------- grass and flowers round the horse ----------
const N1 = [0, 1, 0] as const;
const tuft = (a: string, b: string, h: number, n: number, seed: number, dry = false): Mold => mold((m) => { m.fade = 0.3; const N = dry ? [0.5, 0.2, 0.84] as const : N1; const r = dice(seed); for (let i = 0; i < n; i++) { const [x, z, t, k] = [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7, r() * 6.28, h * (0.65 + r() * 0.6)]; const [s, c] = [Math.sin(t) * 0.028, Math.cos(t) * 0.028]; const [lx, lz] = [(r() - 0.5) * k * 0.7, (r() - 0.5) * k * 0.7]; const col = i % 3 ? a : b; for (const e of [1, -1]) m.tri([x + c * e, 0, z - s * e], [x - c * e, 0, z + s * e], [x + lx, k, z + lz], col, 'sway', N, N, N); } });
/** A small bunch of flowers: discs that look up a little, on thin stems. */
const posy = (cols: string[], mid: string, green: string, h: number, size: number, n: number, seed: number, bell = false): Mold => mold((m) => { m.fade = 0; const r = dice(seed); for (let i = 0; i < n; i++) { const [x, z, k] = [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7, h * (0.7 + r() * 0.5)]; for (const e of [1, -1]) m.tri([x + 0.012 * e, 0, z], [x - 0.012 * e, 0, z], [x + 0.02, k, z + 0.02], green, 'sway', N1, N1, N1); const c = cols[i % cols.length]!; if (bell) { for (let q = 0; q < 3; q++) m.ball(size * (0.62 - q * 0.13), size * 0.6, size * (0.62 - q * 0.13), x + 0.02, k - 0.02 + q * size * 0.75, z + 0.02, q % 2 ? blend(c, '#ffffff', 0.15) : c, 4, { kind: 'sway' }); continue; } const P = 6; const tilt = 0.35; for (let q = 0; q < P; q++) { const v = (a: number, s: number): [number, number, number] => [x + 0.02 + Math.sin(a) * s, k + Math.cos(a) * s * -tilt + (s > size * 0.5 ? 0.02 : 0), z + 0.02 + Math.cos(a) * s]; const [a0, a1] = [q / P * 6.283, (q + 1) / P * 6.283]; m.tri(v(0, 0), v(a0, size), v(a1, size), q % 2 ? c : blend(c, '#ffffff', 0.18), 'sway', N1, N1, N1); m.tri(v(0, 0), v(a1, size), v(a0, size), blend(c, '#7a5a8a', 0.2), 'sway', N1, N1, N1); } m.ball(size * 0.34, size * 0.26, size * 0.34, x + 0.02, k + 0.012, z + 0.02, mid, 4, { kind: 'sway' }); } });
const CELL = 0.62; const REACH = 30;
/** Grass blades and flowers, only near the camera and always the same ones in the same spot. */
export class Grass {
  private o: THREE.InstancedMesh[] = []; private was = [1e9, 0, 0]; private thin: number;
  constructor(g: Play, private l: Land, season: Season, grass: string, grass2: string, /** Where flowers grow: which kind and how thick; and where the grass is high. */ private how: { bloom: typeof bloom; open: typeof open } = { bloom, open }) {
    const G = blend(grass2, '#4f9a52', season === 'autumn' ? 0 : 0.16); const L = blend(grass, '#f3f0a0', 0.32); const s = '#5f9f58'; this.thin = season === 'winter' ? 0.2 : 1;
    const kinds = season === 'winter' ? [tuft('#c9b48f', '#dccba6', 0.30, 7, 3, true), tuft('#bfa67e', '#d8c49a', 0.42, 6, 5, true)] : [tuft(G, L, 0.2, 11, 3), tuft(blend(G, L, 0.4), season === 'autumn' ? '#e3cd86' : blend(L, '#ffffff', 0.15), 0.32, 9, 5),
      ...(season === 'spring' ? [posy(['#ffe15c', '#fff0a0'], '#ffb13d', s, 0.34, 0.085, 5, 7), posy(['#ff9fc4', '#ffc4d9'], '#ffe27a', s, 0.36, 0.08, 5, 8), posy(['#fffdf6'], '#ffcf4d', s, 0.24, 0.075, 7, 9), posy(['#b79cf2', '#9a8cf0'], '', s, 0.26, 0.055, 6, 11, true)]
        : season === 'autumn' ? [posy(['#f0a93c', '#ffcb62'], '#8a5a34', s, 0.34, 0.075, 5, 7), posy(['#d9694a', '#e88a5c'], '#7a4a30', s, 0.36, 0.075, 5, 8), posy(['#f3e2b4'], '#c99a4d', s, 0.30, 0.07, 6, 9), posy(['#a678c4', '#c39ad8'], '', s, 0.24, 0.05, 7, 11, true)]
          : [posy(['#f0503c', '#ff6f52'], '#3a2436', s, 0.38, 0.095, 5, 7), posy(['#ffd640', '#ffe67a'], '#f0a92c', s, 0.30, 0.07, 6, 8), posy(['#fffdf6'], '#ffcf4d', s, 0.30, 0.085, 6, 9), posy(['#6f86e8', '#8fa2f5'], '', s, 0.34, 0.055, 6, 11, true)])];
    kinds.forEach((m, i) => { const o = new THREE.InstancedMesh(m.geometry(), toyTown, i < 2 ? 1300 : 200); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.o.push(g.add(o)); });
  }
  step(e: Eye): void {
    if (Math.hypot(e.x - this.was[0]!, e.z - this.was[1]!) < 0.7 && Math.abs(Math.sin((e.yaw - this.was[2]!) / 2)) < 0.03) return; this.was = [e.x, e.z, e.yaw]; const n = this.o.map(() => 0); const { l } = this; const [i0, j0] = [Math.floor(e.x / CELL), Math.floor(e.z / CELL)]; const K = Math.ceil(REACH / CELL);
    // Rings from near to far, so that near ones are never left out.
    for (let r = 0; r <= K; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v += Math.abs(u) === r ? 1 : 2 * r || 1) { const [i, j] = [i0 + u, j0 + v]; const a = chance(i, j); const b = chance(i + 57, j - 31); const [x, z] = [(i + a) * CELL, (j + b) * CELL]; const d = e.sees(x, z, 0.4, REACH); if (d < 0) continue; const far = d / REACH; const pick = chance(i - 13, j + 91); if ((far > 0.45 && pick > 1.35 - far) || (e.thrift && far > 0.2 && b < e.thrift * 0.68)) continue; const edge = l.path(x, z); if (edge < 0.25 || l.water(x, z) < 0.5) continue; const o = this.how.open(x, z); if (l.ring(x, z) < 1.06 || (o < 0.5 && pick > 0.55)) continue; const [f, much] = this.how.bloom(x, z); const p = chance(i + 7, j + 3); let k = 1; let id = p < 0.30 ? 1 : 0; if (this.o.length > 2 && (far < 0.36 || pick < 0.3) && p > 1 - 0.30 * much * o - 0.02) { id = 2 + f; k = 1.05; } else if (this.thin < 1 && p > this.thin) continue; k *= (0.75 + 0.6 * b) * (edge < 1 ? 0.7 : 1) * Math.min(1, (1 - far) * 5); const m = this.o[id]!; if (n[id]! >= m.instanceMatrix.count) continue; m.setMatrixAt(n[id]!++, M.compose(V.set(x, l.bed(x, z) - 0.02, z), Q.setFromAxisAngle(UP, a * 40), S.setScalar(k))); }
    this.o.forEach((m, i) => { m.count = n[i]!; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; });
  }
}
