import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Spot, V3 } from '../../game/rides';
import type { Part, Spot2, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import { buildProp } from '../../view/build';
import { paint, toyMade } from '../../view/material';
import type { Person } from '../person';
import type { Play } from '../play';
import type { World } from '../world';
import './rides.css';

// ---------- short words for parts: size, then the middle of the bottom, then color ----------
type More = Partial<Part>;
export const B = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, m?: More): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r: 0, ...m });
export const C = (r: number, h: number, x: number, y: number, z: number, c: string, n = 10, m?: More): Part => ({ s: 'cyl', d: [r, h], p: [x, y, z], c, n, ...m });
export const S = (a: number, b: number, d: number, x: number, y: number, z: number, c: string, n = 9, m?: More): Part => ({ s: 'ball', d: [a, b, d], p: [x, y, z], c, n, ...m });
/** A bent pipe, or with `n` 0 a plain straight bar between two points. */
export function T(r: number, pts: number[][], c: string, n = 2, m?: More): Part { if (n) return { s: 'tube', d: [r], pts, c, n, ...m }; const [a, b] = pts as [V3, V3]; const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(x, y, z); return { s: 'box', d: [r * 1.8, l, r * 1.8], p: [(a[0] + b[0]) / 2, (a[1] + b[1] - l) / 2, (a[2] + b[2]) / 2], e: [Math.acos(y / l) * 180 / Math.PI, Math.atan2(x, z) * 180 / Math.PI, 0], c, r: 0, ...m }; }
export const O = (r: number, t: number, x: number, y: number, z: number, c: string, n = 18, m?: More): Part => ({ s: 'torus', d: [r, t], p: [x, y, z], c, n, ...m });
export const F = (shape: string, w: number, h: number, t: number, x: number, y: number, z: number, c: string, n = 3, m?: More): Part => ({ s: 'flat', d: [w, h, t], p: [x, y, z], c, shape, n, ...m });
export const D = (a: number, b: number, d: number, x: number, y: number, z: number, c: string, n = 14, m?: More): Part => ({ s: 'dome', d: [a, b, d], p: [x, y, z], c, n, ...m });
export const L = (pts: number[][], c: string, n = 16, m?: More): Part => ({ s: 'lathe', d: [n], pts, c, ...m });
export const bulb = (x: number, y: number, z: number, c = '#ffe2a0', r = 0.055): Part => ({ s: 'ball', d: [r, r, r], p: [x, y - r, z], c, n: 5, g: 'glow' });
export const GOLD = '#ffcf5c'; export const CREAM = '#fff6ec'; export const HOT = '#ff5f93'; export const ROSE = '#ff9fc0'; export const SKY = '#8fd6f5'; export const MINT = '#9fe3cf'; export const LIL = '#cdb6ff'; export const TEAL = '#3f8f9a'; export const CANDY = [HOT, GOLD, SKY, LIL, MINT];

// ---------- seats ----------
/** A place to sit on something that moves. `on` carries whoever sits there; `p` and `ry` (degrees) are measured on it. */
export interface Seat { on: THREE.Object3D; p: Vec3; ry: number; who: Person | null; /** Takes the painted guest off this seat, or puts it back. */ clear?: (on: boolean) => void }
export function seatIn(q: Person, s: Seat): void { s.who = q; s.clear?.(true); s.on.add(q.doll.group); q.sit(s.p, s.ry); q.doll.group.position.set(...s.p); }
export function seatOut(w: World, s: Seat, at: Spot2, face = 0): void { const q = s.who; if (!q) return; s.who = null; s.clear?.(false); w.scene.add(q.doll.group); q.put(at, face); }

// ---------- guests in the distance ----------
const HAIR = ['#6b4632', '#2f2433', '#e0a95c', '#a8553a']; const SKIN = ['#f6c9a8', '#8d5a3c', '#e8ae86', '#c98a62']; const TOP = [GOLD, '#6fc7e8', HOT, '#8fd9a8'];
/** Somebody small and simple who sits: only ever seen from a few steps away. */
const guest = (k: number): Part[] => { const h = HAIR[k % 4]!; const s = SKIN[k % 4]!; const c = TOP[k % 4]!; return [{ s: 'cyl', d: [0.125, 0.4, 0.1], p: [0, 0, 0], c, n: 6 }, S(0.245, 0.24, 0.23, 0, 0.41, 0.01, s, 8), { s: 'dome', d: [0.272, 0.27, 0.262, 104], p: [0, 0.66, -0.012], e: [-16, 0, 0], c: h, n: 9 }, ...(k % 2 ? [S(0.11, 0.11, 0.11, 0, 0.93, -0.06, h, 6)] : [S(0.2, 0.24, 0.12, 0, 0.3, -0.16, h, 6)]), B(0.1, 0.1, 0.3, 0.075, -0.03, 0.14, k % 2 ? '#5a6fae' : '#7a5a9c', { mir: 'x' }), B(0.075, 0.22, 0.08, 0.075, -0.23, 0.26, s, { mir: 'x' }), T(0.034, [[0.12, 0.34, 0], [0.19, 0.18, 0.08], [0.1, 0.12, 0.22]], c, 1, { mir: 'x' }), S(0.024, 0.032, 0.012, 0.085, 0.6, 0.226, '#3b2350', 5, { mir: 'x' }), T(0.009, [[-0.04, 0.545, 0.236], [0, 0.53, 0.243], [0.04, 0.545, 0.236]], '#a8425c', 1)]; };
const M = new THREE.Matrix4(); const N = new THREE.Matrix4(); const NONE = new THREE.Matrix4().makeScale(0, 0, 0); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const ONE = new THREE.Vector3(1, 1, 1); const V = new THREE.Vector3();
/** Many of the same thing in one go. The middle and size of the ball they stay in lets them be skipped when they are out of sight. */
export function many(g: Play, parts: Part[], n: number, mid: V3, r: number): { set(i: number, m: THREE.Matrix4): void; done(): void } {
  const o = buildProp({ parts }); const box = g.add(new THREE.Group()); const l = o.children.map((c) => { const m = c as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; const q = new THREE.InstancedMesh(m.geometry, m.material, n); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(...mid), r); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); box.add(q); return q; });
  return { set: (i, m) => { for (const q of l) q.setMatrixAt(i, m); }, done: () => { for (const q of l) q.instanceMatrix.needsUpdate = true; } };
}
/** Painted guests on some seats. */
export class Crowd {
  private kinds: ReturnType<typeof many>[]; private off = new Set<Seat>();
  constructor(g: Play, readonly l: Seat[], mid: V3, r: number, first = 0) { const n = Math.min(2, l.length); this.kinds = Array.from({ length: n }, (_, k) => many(g, guest(k + first), Math.ceil((l.length - k) / n), mid, r)); for (const s of l) s.clear = (on) => { if (on) this.off.add(s); else this.off.delete(s); }; }
  /** Everybody goes where their seat went. */
  step(): void { const n = this.kinds.length; this.l.forEach((s, i) => { if (this.off.has(s)) M.copy(NONE); else { N.compose(V.set(...s.p), Q.setFromEuler(E.set(0, s.ry * Math.PI / 180, 0)), ONE); M.copy(s.on.matrix); for (let q = s.on.parent; q?.userData.ride; q = q.parent) M.premultiply(q.matrix); M.multiply(N); } this.kinds[i % n]!.set(Math.floor(i / n), M); }); for (const k of this.kinds) k.done(); }
}
/** An empty thing to sit on, moved by a ride. */
export const holder = (g: Play, to?: THREE.Object3D): THREE.Object3D => { const o = g.add(new THREE.Object3D(), to); o.userData.ride = true; return o; };

// ---------- things that follow a track ----------
/** Pulls an outline (across, up) along a line of spots. */
export function sweep(spots: Spot[], outline: [number, number][], shut: boolean, col: string): THREE.BufferGeometry {
  const pos: number[] = []; const idx: number[] = []; const m = outline.length; const n = spots.length; for (const { p, t, u } of spots) { const x: V3 = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; for (const [a, b] of outline) pos.push(p[0] + x[0] * a + u[0] * b, p[1] + x[1] * a + u[1] * b, p[2] + x[2] * a + u[2] * b); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (shut ? m : m - 1); j++) { const a = i * m + j; const b = i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const q = g.toNonIndexed(); g.dispose(); q.computeVertexNormals(); return paint(q, col);
}
export const round = (x: number, y: number, r: number, n = 5): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => { const a = i / n * 2 * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
export function join(g: Play, l: THREE.BufferGeometry[], mat: THREE.Material = toyMade): THREE.Mesh { const q = mergeGeometries(l.map((x) => { for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'color'].includes(k)) x.deleteAttribute(k); return x; }))!; for (const x of l) x.dispose(); return g.add(new THREE.Mesh(q, mat)); }
/** Parts already turned into plain shapes, to join with a track. */
export function shapes(parts: Part[]): THREE.BufferGeometry[] { return buildProp({ parts }).children.map((c) => { const q = (c as THREE.Mesh<THREE.BufferGeometry>).geometry; if (!q.index) return q; const u = q.toNonIndexed(); q.dispose(); return u; }); }
const X = new THREE.Vector3(); const Y = new THREE.Vector3(); const Z = new THREE.Vector3();
/** Puts a car on the track: its front is where the track goes. */
export function ride(o: THREE.Object3D, q: Spot, up = 0): void { Y.set(...q.u); Z.set(...q.t); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(M); o.position.set(...q.p).addScaledVector(Y, up); o.updateMatrix(); }

// ---------- what every ride can do ----------
export interface View { at: V3; tall: number; wide?: number; yaw?: number; pitch?: number; /** How wide the lens is; 26 is the usual one. */ fov?: number; ease?: number; clear?: number }
export interface Knob { pic: string; label: string; big?: boolean; hold?: (on: boolean) => void; tap?: () => void; lit?: () => boolean; gone?: () => boolean }
export abstract class Ride {
  abstract readonly id: string; /** The first seat is hers, the second is for a friend, the rest have painted guests. */ seats: Seat[] = []; abstract exit: Spot2; abstract mid: V3; over = false; on = false; /** Time since she got on. */ t = 0; photo: { wait: boolean; view: () => View } | null = null; want: 0 | 1 | 2 = 0;
  constructor(readonly g: Play, readonly w: World) {}
  abstract step(dt: number, t: number): void; abstract begin(): void; abstract view(dt: number, tall: boolean): View; abstract knobs(): Knob[]; end(): void {} steer?(x: number, y: number, on: boolean): void; swipe?(dx: number, dy: number): void;
  get me(): Person { return this.w.me; } get pal(): Person | null { return this.seats[1]?.who ?? null; }
  /** Both of them do something together for a moment. */
  both(pose: 'cheer' | 'wave' | 'laugh' | 'sit'): void { for (const q of [this.seats[0]?.who, this.pal]) if (q) q.doll.pose = pose; }
  say(l: string[]): void { const s = this.seats[0]!; this.w.say(s.on.localToWorld(new THREE.Vector3(s.p[0], s.p[1] + 1.35, s.p[2])), l, 1.6); }
}

// ---------- buttons over a ride or a game ----------
const pic = (n: string): string => `<span>${art[n] ?? ''}</span>`;
export class Hud {
  private el = document.createElement('div'); private off: (() => void)[] = []; private bar = document.createElement('i'); private dots = document.createElement('div'); private ring = document.createElement('div'); private poll: (() => void)[] = [];
  constructor(host: HTMLElement) { this.el.className = 'rd'; this.el.hidden = true; this.bar.className = 'rd-bar'; this.dots.className = 'rd-dots'; this.ring.className = 'rd-ring'; this.ring.innerHTML = '<b></b>'; host.append(this.el); }
  show(l: Knob[], leave: { pic: string; label: string; tap: () => void }): void {
    this.hide(); this.el.hidden = false; const row = document.createElement('div'); row.className = 'rd-row'; const make = (k: Knob): HTMLButtonElement => { const b = document.createElement('button'); b.innerHTML = `${pic(k.pic)}<em>${k.label}</em>`; b.className = k.big ? 'big' : ''; b.setAttribute('aria-label', k.label); return b; };
    const x = make(leave); x.className = 'off'; x.onclick = leave.tap; row.append(x); this.el.replaceChildren(this.dots, this.bar, this.ring, row); this.meter(null); this.count(null); this.stick(null);
    for (const k of l) {
      const b = make(k); if (k.tap) b.onclick = k.tap; if (k.hold) { let on = false; const h = k.hold; const set = (v: boolean) => (): void => { if (on === v) return; on = v; b.classList.toggle('on', v); h(v); }; b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); set(true)(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = set(false); b.onkeydown = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); set(true)(); } }; b.onkeyup = set(false); b.onblur = set(false); b.oncontextmenu = (e) => e.preventDefault(); this.off.push(set(false)); }
      if (k.lit || k.gone) this.poll.push(() => { if (k.lit) b.classList.toggle('lit', k.lit()); if (k.gone) b.hidden = k.gone(); }); row.append(b);
    } this.tick();
  }
  tick(): void { for (const f of this.poll) f(); }
  /** How full something is, 0 to 1, or null for no bar. */
  meter(k: number | null): void { this.bar.hidden = k === null; if (k !== null) this.bar.style.setProperty('--k', String(Math.min(1, k))); }
  /** Tries so far: 1 good, 0 still to come, -1 went past. */
  count(l: number[] | null, n = 'star'): void { this.dots.hidden = !l; if (l) this.dots.innerHTML = l.map((q) => `<span class="${q > 0 ? 'on' : q < 0 ? 'by' : ''}">${art[n] ?? ''}</span>`).join(''); }
  stick(at: { x: number; y: number; dx: number; dy: number } | null): void { this.ring.hidden = !at; if (at) { this.ring.style.translate = `${at.x}px ${at.y}px`; (this.ring.firstChild as HTMLElement).style.translate = `${at.dx}px ${at.dy}px`; } }
  hide(): void { for (const f of this.off) f(); this.off = []; this.poll = []; this.el.hidden = true; this.el.replaceChildren(); }
  gone(): void { this.hide(); this.el.remove(); }
}

/** A picture of this moment for the album, taken between two frames. */
export function snap(w: World, v: View): string {
  const c = w.stage.canvas; const [cw, ch] = [c.clientWidth, c.clientHeight]; const f = w.focus; const fov = w.cam.fov; const say = (q: View, e: number): void => { w.focus = { at: new THREE.Vector3(...q.at), tall: q.tall, wide: q.wide, yaw: q.yaw, pitch: q.pitch, clear: q.clear, ease: e }; w.cam.fov = q.fov ?? 26; };
  const tall = v.tall * ch / (Math.min(cw / 3, ch / 4) * 4); say({ ...v, tall, clear: v.clear && tall / 0.4617 - v.clear }, 1e7); w.frame(0.0005, 0, cw, ch); const o = document.createElement('canvas'); o.width = 420; o.height = 560; const x = o.getContext('2d')!; const k = Math.min(c.width / 3, c.height / 4); x.drawImage(c, (c.width - k * 3) / 2, (c.height - k * 4) / 2, k * 3, k * 4, 0, 0, 420, 560);
  x.strokeStyle = '#fff6ec'; x.lineWidth = 26; x.strokeRect(0, 0, 420, 560); w.focus = f ? { ...f, ease: 1e7 } : null; w.cam.fov = fov; w.frame(0.0005, 0, cw, ch); if (f) w.focus = f; return o.toDataURL('image/jpeg', 0.8);
}
export const night = (): boolean => store.get().time === 'night';
