import * as THREE from 'three';
import type { Arch, Part, RoomDef, RoomState, TimeOfDay, WallSide } from '../game/types';
import { hangTop, wallTop } from '../game/placement';
import { ITEMS } from './build';
import { calm } from './calm';
import { paint, toy, toyGlass, toyMade, world } from './material';
import { colorsOf, glassShape } from './openings';
import { dreamBars } from './openings-dream';
import { mixHex } from './patterns';
import { bayParts, cutBay, deepOf, gableParts } from './architecture-more';
import { buildParts } from './shapes';

/** How thick a wall between two rooms is, from one side to the other. */
export const WALL = 0.184;
type Open = NonNullable<Arch['windows']>[number];
const TAU = Math.PI * 2;
/** Every window of a room, the one with the sill first. */
export const windowsOf = (r: RoomDef): Open[] => (r.open ? [] : [...(r.window.w ? [{ side: 'back' as const, ...r.window }] : []), ...(r.arch?.windows ?? [])]);
/** Puts something made for the back wall on one of the walls. */
export function onWall(o: THREE.Object3D, r: RoomDef, side: WallSide, x: number, y: number): void {
  if (side === 'back') o.position.set(x, y, -r.d / 2 - deepOf(r, x)); else { const k = side === 'left' ? -1 : 1; o.position.set(k * r.w / 2, y, x); o.rotation.y = -k * Math.PI / 2; }
}
/** How far curtains can hang below a window before they touch the floor. */
export const dropOf = (q: { y: number; h: number }): number => Math.min(0.72, q.y - q.h / 2 - 0.03);
/** The round top of an opening in a side wall, drawn from its left foot to its right one. */
export function roundGap(s: THREE.Shape, a: number, b: number, h: number): void { const rx = (b - a) / 2; const ry = Math.min(rx, h * 0.42); s.lineTo(a, 0); s.lineTo(a, h - ry); s.absellipse(a + rx, h - ry, rx, ry, Math.PI, 0, true); s.lineTo(b, 0); }
/** Holes for the windows between two rooms. */
export function cutPanes(s: THREE.Shape, r: RoomDef, side: 'left' | 'right'): void {
  const k = side === 'left' ? -1 : 1; for (const q of r.arch?.panes ?? []) if (q.side === side) s.holes.push(paneShape(q.w, q.h, k * q.x, q.y));
}
function paneShape(w: number, h: number, x: number, y: number): THREE.Path { const s = new THREE.Path(); const up = Math.min(w / 2, h * 0.5); s.moveTo(x - w / 2, y - h / 2); s.lineTo(x + w / 2, y - h / 2); s.lineTo(x + w / 2, y + h / 2 - up); s.absellipse(x, y + h / 2 - up, w / 2, up, 0, Math.PI, false); s.lineTo(x - w / 2, y - h / 2); return s; }
/** The back wall, with holes where stairs go through it, a bay, and a point under a pointed roof. Null when it is a whole rectangle. */
export function backShape(r: RoomDef): THREE.Shape | null {
  const l = (r.inner ?? []).filter((q) => q.stairs); if (!l.length && !r.arch?.gable && !r.arch?.bay) return null; const s = new THREE.Shape(); const W = r.w / 2; s.moveTo(-W, 0); for (const q of l) { s.lineTo(q.x - q.w / 2, 0); roundGap(s, q.x - q.w / 2, q.x + q.w / 2, q.h); } s.lineTo(W, 0); const e = r.arch?.gable?.eave ?? r.h; s.lineTo(W, e); if (e < r.h) s.lineTo(0, r.h); s.lineTo(-W, e); s.closePath(); if (r.arch?.bay) s.holes.push(cutBay(r)); return s;
}

const SUN = { day: { c: '#fff1c9', a: 0.3, long: 0.62, slant: 0.3 }, sunset: { c: '#ffb27a', a: 0.36, long: 1.05, slant: -0.42 }, night: { c: '#9fb4ff', a: 0.13, long: 0.55, slant: 0.24 } } as const;
const sunVert = 'varying vec2 vU; varying vec3 vP; void main() { vU = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const sunFrag = 'uniform sampler2D uMap; uniform vec3 uCol; uniform float uA; uniform vec2 uHalf; varying vec2 vU; varying vec3 vP; void main() { vec2 e = smoothstep(vec2(0.0), vec2(0.25), uHalf - abs(vP.xz)); float m = texture2D(uMap, vU).r * uA * min(e.x, e.y) * mix(0.55, 1.0, vU.y); gl_FragColor = vec4(uCol * m, 1.0); }';

/** The bones of a dream home: round openings with a wooden edge, beams, ducts, wall mouldings, a crown, stairs, windows between rooms, and sun on the floor. */
export class Architecture {
  readonly root = new THREE.Group(); private still: THREE.BufferGeometry[] = []; private mould: THREE.Mesh | null = null; private wallKey = ''; private cords: THREE.Mesh | null = null; private cordKey = ''; private glassKey = '';
  private suns: { q: Open; m: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> }[] = []; private mask: THREE.CanvasTexture | null = null; private time: TimeOfDay = 'day'; private sheer = 1;
  constructor(private r: RoomDef) {
    const a = r.arch; if (!a || r.open) { this.stairs(); return; } const trim = a.trim ?? 'white'; const p: Part[] = []; const box = (w: number, h: number, d: number, x: number, y: number, z: number, c = trim, f = a.f, o: Partial<Part> = {}): void => { p.push({ s: 'box', d: [w, h, d], r: Math.min(0.02, w / 4, h / 4, d / 4), p: [x, y, z], c, ...(f ? { f } : {}), ...o }); };
    const H = r.h; const B = -r.d / 2; const W = r.w;
    if (a.beams) { const { n, size: s, out } = a.beams; const y = H - s - 0.09; if (out) { for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * W / n; box(s * 0.8, s, out, x, y, B + out / 2, a.beams.c ?? trim, a.f ? 'woodz' : undefined); } box(W, s * 0.55, 0.1, 0, y - s * 0.55, B + 0.05, a.beams.c ?? trim, a.f ? 'woodx' : undefined); } else for (let i = 0; i < n; i++) box(W, s, s * 0.8, 0, y, B + 0.35 + i * 1.1, a.beams.c ?? trim, a.f ? 'woodx' : undefined); }
    if (a.duct) {
      const y = H - 0.62; const z = B + 0.36; const c = a.duct; const R = 0.21; p.push({ s: 'cyl', d: [R, W], p: [0, y - W / 2, z], e: [0, 0, 90], c, n: 22 }); const n = Math.round(W / 1.15); for (let i = 0; i <= n; i++) p.push({ s: 'cyl', d: [R + 0.022, 0.045], p: [-W / 2 + 0.03 + i * (W - 0.06) / n, y - 0.0225, z], e: [0, 0, 90], c: mixHex(c, '#8a8f98', 0.18), n: 22 });
      for (let i = 0; i < n; i += 2) { const x = -W / 2 + (i + 1) * W / n; box(0.3, 0.05, 0.16, x, y - R - 0.045, z, mixHex(c, '#8a8f98', 0.3)); for (const k of [-1, 1]) box(0.014, 0.6, 0.014, x + k * (R + 0.02), y, z, mixHex(c, '#8a8f98', 0.4)); }
      p.push({ s: 'cyl', d: [0.035, W], p: [0, y + 0.3 - W / 2, B + 0.1], e: [0, 0, 90], c: mixHex(c, '#8a8f98', 0.12), n: 10 });
    }
    if (a.crown) { const c = a.crown; box(W, c * 0.45, 0.13, 0, H - c * 0.45, B + 0.065, 'white', undefined); box(W, c * 0.35, 0.085, 0, H - c * 0.8, B + 0.042, 'white', undefined); box(W, c * 0.2, 0.045, 0, H - c, B + 0.022, 'white', undefined); for (const s of [-1, 1]) { box(0.13, c * 0.45, r.d, s * (W / 2 - 0.065), H - c * 0.45, 0, 'white', undefined); box(0.085, c * 0.35, r.d, s * (W / 2 - 0.042), H - c * 0.8, 0, 'white', undefined); } }
    if (a.casing) for (const g of r.gaps ?? []) if (g.side === 'right' && g.z1 < r.d / 2 - 0.02) this.casing(g.z1 - g.z0, g.h, (g.z0 + g.z1) / 2, a.casing, a.f);
    for (const q of a.panes ?? []) if (q.side === 'right') this.pane(q);
    p.push(...bayParts(r)); this.add(p); for (const { g, clear } of gableParts(r)) { this.still.push(g); const m = new THREE.Mesh(g, clear ? toyGlass : toy); if (clear) m.renderOrder = 3; this.root.add(m); } this.stairs();
    for (const q of windowsOf(r)) { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: sunVert, fragmentShader: sunFrag, uniforms: { uMap: { value: null }, uCol: { value: new THREE.Color() }, uA: { value: 0 }, uHalf: { value: new THREE.Vector2(r.w / 2 - 0.02, r.d / 2) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 2; this.suns.push({ q, m }); this.root.add(m); }
  }
  private add(p: Part[], at?: THREE.Object3D): void { if (!p.length) return; for (const g of buildParts(p, [], false).values()) { this.still.push(g); (at ?? this.root).add(new THREE.Mesh(g, p.some((q) => q.f) ? toyMade : toy)); } }
  /** The wooden edge of a round opening. */
  private casing(w: number, h: number, z: number, c: string, f?: Part['f']): void {
    const t = 0.085; const s = new THREE.Shape(); const X = w / 2; const ry = Math.min(X, h * 0.42); s.moveTo(-X - t, 0); s.lineTo(-X - t, h - ry); s.absellipse(0, h - ry, X + t, ry + t, Math.PI, 0, true); s.lineTo(X + t, 0); s.lineTo(X, 0); s.lineTo(X, h - ry); s.absellipse(0, h - ry, X, ry, 0, Math.PI, false); s.lineTo(-X, 0); s.closePath();
    const D = WALL + 0.05; const g = new THREE.ExtrudeGeometry(s, { depth: D - 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 18 }); g.translate(0, 0, -(D - 0.02) / 2); const col = new THREE.Color(c); const q = g.toNonIndexed(); g.dispose(); paint(q, `#${col.getHexString()}`); this.still.push(q); const m = new THREE.Mesh(q, toy); m.rotation.y = Math.PI / 2; m.position.set(this.r.w / 2 + WALL / 2, 0, z); void f; this.root.add(m);
  }
  /** A steel window with a round top between two rooms. */
  private pane(q: NonNullable<Arch['panes']>[number]): void {
    const o = new THREE.Group(); const c = q.c ?? '#33302f'; const ring = new THREE.Shape(paneShape(q.w + 0.1, q.h + 0.1, 0, 0).getPoints(20)); ring.holes.push(new THREE.Path(paneShape(q.w - 0.05, q.h - 0.05, 0, 0).getPoints(20))); const g = paint(new THREE.ExtrudeGeometry(ring, { depth: 0.09, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.045), c); this.still.push(g); o.add(new THREE.Mesh(g, toy));
    this.add(dreamBars('steel', q.w, q.h - Math.min(q.w / 2, q.h * 0.5) * 0.18).map((b) => ({ ...b, c, p: [b.p![0], b.p![1] - Math.min(q.w / 2, q.h * 0.5) * 0.09, b.p![2] - 0.045] as [number, number, number] })), o);
    const clear = paint(new THREE.ShapeGeometry(new THREE.Shape(paneShape(q.w, q.h, 0, 0).getPoints(20))), '#d7ecf5'); this.still.push(clear); const gl = new THREE.Mesh(clear, toyGlass); gl.renderOrder = 3; o.add(gl); o.rotation.y = -Math.PI / 2; o.position.set(this.r.w / 2 + WALL / 2, q.y, q.x); this.root.add(o);
  }
  /** Steps behind a round opening in the back wall, up or down. */
  private stairs(): void {
    const B = -this.r.d / 2;
    for (const q of this.r.inner ?? []) {
      if (!q.stairs) continue; const p: Part[] = []; const w = q.w; const n = 13; const L = 0.27; const R = 0.18; const deep = 0.2 + n * L; const box = (a: number, b: number, d: number, x: number, y: number, z: number, c: string, o: Partial<Part> = {}): void => { p.push({ s: 'box', d: [a, b, d], r: Math.min(0.012, b / 4, a / 4), p: [q.x + x, y, B + z], c, ...o }); };
      const wall = '#efe6da'; const wood = '#a57d53'; const up = q.stairs === 'up'; /* no higher than the wall in front of it, or it would stand out over the roof */ const H = Math.min(up ? 4.6 : 3.4, this.r.arch?.gable ? wallTop(this.r, 'back', Math.abs(q.x) + w / 2) - 0.1 : this.r.h); const low = up ? 0 : -2.4;
      box(0.12, H - low, deep, -w / 2 - 0.09, low, -deep / 2 - 0.02, wall); box(0.12, H - low, deep, w / 2 + 0.09, low, -deep / 2 - 0.02, wall); box(w + 0.4, H - low, 0.1, 0, low, -deep, '#f7f0e6');
      if (up) {
        for (let i = 0; i < n; i++) { const z = 0.18 - (i + 0.5) * L; box(w - 0.02, R * (i + 1) - 0.035, L, 0, 0, z, '#fbf6ee', { r: 0 }); box(w - 0.02, 0.035, L + 0.035, 0, R * (i + 1) - 0.035, z + 0.017, wood, { r: 0.008 }); box(w * 0.56, 0.012, L + 0.05, 0, R * (i + 1) - 0.004, z + 0.02, '#c9b79e', { r: 0 }); box(w * 0.56, R - 0.03, 0.012, 0, R * i, z + L / 2 + 0.003, '#c9b79e', { r: 0 }); }
        const y = (t: number): number => 0.86 + t * R * n; const z = (t: number): number => B + 0.1 - t * L * n; for (const s of [-1, 1]) p.push({ s: 'tube', d: [0.026], pts: [[q.x + s * (w / 2 - 0.09), y(0), z(0)], [q.x + s * (w / 2 - 0.09), y(0.5), z(0.5)], [q.x + s * (w / 2 - 0.09), y(1), z(1)]], c: wood });
      } else {
        box(w + 0.2, 0.05, deep, 0, low, -deep / 2, wood); box(0.62, 0.86, 0.03, 0.05, 0.95, -deep + 0.07, wood); box(0.54, 0.78, 0.03, 0.05, 0.99, -deep + 0.08, '#f7f1e6'); p.push({ s: 'arch', d: [0.26, 0.44, 0.02], p: [q.x + 0.05, 1.14, B - deep + 0.1], c: '#a9b89c', n: 16 }); box(w, 0.06, 0.5, 0, -0.07, -0.23, wood); for (let i = 1; i < 6; i++) box(w - 0.02, 0.05, L, 0, -R * i - 0.05, -0.48 - (i - 0.5) * L, wood);
        for (let i = 0; i < 6; i++) box(0.03, 0.86, 0.03, -w / 2 + 0.1 + i * (w * 0.46) / 5, 0, -0.42, '#fbf6ee'); box(w * 0.5, 0.05, 0.07, -w / 2 + 0.08 + w * 0.23, 0.86, -0.42, wood); box(0.09, 1.02, 0.09, -w / 2 + 0.1 + w * 0.5, 0, -0.42, wood); p.push({ s: 'ball', d: [0.06], p: [q.x - w / 2 + 0.1 + w * 0.5, 1.02, B - 0.42], c: wood });
        p.push({ s: 'tube', d: [0.026], pts: [[q.x + w / 2 - 0.09, 0.86, B - 0.3], [q.x + w / 2 - 0.09, 0.3, B - 1.1], [q.x + w / 2 - 0.09, -0.6, B - 2.4]], c: wood });
      }
      // The round-topped frame.
      const t = 0.09; const ry = Math.min(w / 2, q.h * 0.42); const s = new THREE.Shape(); s.moveTo(-w / 2 - t, 0); s.lineTo(-w / 2 - t, q.h - ry); s.absellipse(0, q.h - ry, w / 2 + t, ry + t, Math.PI, 0, true); s.lineTo(w / 2 + t, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, q.h - ry); s.absellipse(0, q.h - ry, w / 2, ry, 0, Math.PI, false); s.lineTo(-w / 2, 0); s.closePath();
      const g = paint(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 16 }).translate(q.x, 0, B - 0.07), '#fbf6ee'); this.still.push(g); this.root.add(new THREE.Mesh(g, toy)); this.add(p);
      const lamp = paint(new THREE.SphereGeometry(0.13, 14, 10).translate(q.x, Math.min(up ? 3.5 : 2.55, H - 0.3), B - deep * 0.55), '#fff3da'); this.still.push(lamp); this.root.add(new THREE.Mesh(lamp, toy));
    }
  }
  /** Follows what she chose for the walls and windows. */
  set(s: RoomState): void {
    const a = this.r.arch; if (!a || this.r.open) return; const w = JSON.stringify(s.wall);
    if (a.panel && w !== this.wallKey) { this.wallKey = w; this.mould?.geometry.dispose(); this.mould?.removeFromParent(); const g = buildParts(this.mouldings(mixHex(colorsOf('wall', s.wall)[0]!, '#fffdf8', 0.5)), [], false).get('')!; this.mould = new THREE.Mesh(g, toy); this.root.add(this.mould); }
    if (a.hang) { const l = s.items.filter((i) => ITEMS[i.item]?.place === 'hang'); const k = l.map((i) => `${i.x},${i.z}`).join(); if (k !== this.cordKey) { this.cordKey = k; this.cords?.geometry.dispose(); this.cords?.removeFromParent(); this.cords = null; const y = hangTop(this.r); const p = l.map((i): Part => ({ s: 'cyl', d: [0.007, Math.max(0.05, wallTop(this.r, 'back', i.x) - y)], p: [i.x, y, i.z], c: '#4a4643', n: 6 })); if (p.length) { this.cords = new THREE.Mesh(buildParts(p, [], false).get('')!, toy); this.root.add(this.cords); } } }
    this.sheer = s.curtain.id === 'none' ? 2 : s.curtain.id === 'sheer' ? 0.55 : 0; if (s.window.id !== this.glassKey) { this.glassKey = s.window.id; this.drawMask(s.window.id); }
  }
  /** Picture-frame mouldings in two rows, between windows, doors and openings. */
  private mouldings(c: string): Part[] {
    const r = this.r; const p: Part[] = []; const line = 0.035; const H = r.h; const rail = 0.92; const crown = r.arch!.crown ?? 0.1;
    const wall = (side: WallSide, L: number, holes: [number, number, number, number][]): void => {
      const put = (w: number, h: number, x: number, y: number, d = 0.022): void => { p.push(side === 'back' ? { s: 'box', d: [w, h, d], r: 0.006, p: [x, y, -r.d / 2 + d / 2], c } : { s: 'box', d: [d, h, w], r: 0.006, p: [(side === 'left' ? -1 : 1) * (r.w / 2 - d / 2), y, x], c }); };
      for (const [y0, y1] of [[0.22, rail - 0.1], [rail + 0.16, H - crown - 0.16]] as const) {
        const busy = holes.filter((q) => q[2] < y1 && q[3] > y0).map((q) => [q[0] - 0.12, q[1] + 0.12] as const).sort((a, b) => a[0] - b[0]); let from = -L / 2 + 0.12; const free: [number, number][] = []; for (const [a, b] of busy) { if (a > from) free.push([from, a]); from = Math.max(from, b); } if (L / 2 - 0.12 > from) free.push([from, L / 2 - 0.12]);
        for (const [a, b] of free) { if (b - a < 0.3) continue; const n = Math.max(1, Math.round((b - a) / 1.05)); const u = (b - a) / n; for (let i = 0; i < n; i++) { const x0 = a + u * i + 0.06; const x1 = a + u * (i + 1) - 0.06; const m = (x0 + x1) / 2; put(x1 - x0, line, m, y0); put(x1 - x0, line, m, y1 - line); put(line, y1 - y0, x0 + line / 2, y0); put(line, y1 - y0, x1 - line / 2, y0); } }
      }
      const cut = holes.filter((q) => q[2] < rail && q[3] > rail).sort((a, b) => a[0] - b[0]); let from = -L / 2; for (const q of [...cut, [L / 2, L / 2, 0, 0] as const]) { if (q[0] - from > 0.05) put(q[0] - from, 0.055, (from + q[0]) / 2, rail, 0.04); from = q[1]; }
    };
    const at = (side: WallSide): [number, number, number, number][] => [...(side === 'back' && r.arch!.bay ? [{ ...r.window, w: r.window.w + 0.3 + r.arch!.bay.deep * 1.4, h: r.window.y * 2 + r.window.h, y: r.window.y }].map((q): [number, number, number, number] => [q.x - q.w / 2 - 0.1, q.x + q.w / 2 + 0.1, 0, r.window.y + r.window.h / 2 + 0.34]) : []), ...windowsOf(r).filter((q) => q.side === side).map((q): [number, number, number, number] => [q.x - q.w / 2 - 0.12, q.x + q.w / 2 + 0.12, q.y - q.h / 2 - 0.12, q.y + q.h / 2 + 0.12]), ...(side === 'back' ? [...(r.door.w ? [{ ...r.door }] : []), ...(r.inner ?? [])].map((q): [number, number, number, number] => [q.x - q.w / 2 - 0.12, q.x + q.w / 2 + 0.12, 0, q.h + 0.12]) : (r.gaps ?? []).filter((g) => g.side === side).map((g): [number, number, number, number] => [g.z0 - 0.09, g.z1 + 0.09, 0, g.h + 0.09]))];
    wall('back', r.w, at('back')); wall('left', r.d, at('left')); wall('right', r.d, at('right')); return p;
  }
  /** What the sun shines through: the panes of the window she chose, softly. */
  private drawMask(style: string): void {
    const q = this.suns[0]?.q; if (!q) return; const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, 160, 160); const S = 148; const u = (v: number): number => 6 + (v / q.w + 0.5) * S; const v = (y: number): number => 6 + (0.5 - y / q.h) * S;
    for (const [grow, col] of [[5, '#333'], [2.5, '#888'], [0, '#fff']] as const) { x.fillStyle = col; x.strokeStyle = col; x.lineWidth = grow * 2; x.lineJoin = 'round'; x.beginPath(); glassShape(style, q.w, q.h).getPoints(24).forEach((p, i) => (i ? x.lineTo(u(p.x), v(p.y)) : x.moveTo(u(p.x), v(p.y)))); x.closePath(); x.fill(); if (grow) x.stroke(); }
    const bars = dreamBars(style, q.w, q.h).filter((b) => b.s === 'box' && !b.e); const lines: [number, number, number, number][] = bars.flatMap((b) => { const [w, h] = b.d as [number, number]; return Array.from({ length: b.rep?.[0] ?? 1 }, (_, i): [number, number, number, number] => [b.p![0] + i * (b.rep?.[1] ?? 0), b.p![1] + h / 2 + i * (b.rep?.[2] ?? 0), w, h]); });
    if (!bars.length) { lines.push([0, 0, 0.05, q.h]); if (style === 'french') lines.push([-q.w / 6, 0, 0.05, q.h], [q.w / 6, 0, 0.05, q.h], [0, q.h / 6, q.w, 0.05], [0, -q.h / 6, q.w, 0.05]); else lines.push([0, 0, q.w, 0.05]); }
    for (const [lx, ly, w, h] of lines) { const a = Math.max(2.4, w / q.w * S); const b = Math.max(2.4, h / q.h * S); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(u(lx) - a / 2 - 1.2, v(ly) - b / 2 - 1.2, a + 2.4, b + 2.4); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(u(lx) - a / 2, v(ly) - b / 2, a, b); }
    this.mask?.dispose(); this.mask = new THREE.CanvasTexture(c); this.mask.colorSpace = THREE.NoColorSpace; for (const s of this.suns) s.m.material.uniforms.uMap!.value = this.mask;
  }
  look(t: TimeOfDay): void {
    this.time = t; const k = SUN[t]; const r = this.r;
    for (const { q, m } of this.suns) {
      const pos: number[] = []; const uv: number[] = []; const n = 6; for (let i = 0; i <= n; i++) for (const s of [-0.54, 0.54]) { const v = i / n * 1.08 - 0.54; const y = Math.max(0, q.y + v * q.h); const far = 0.06 + y * k.long; if (q.side === 'back') pos.push(q.x + s * q.w + y * k.slant, 0.03, -r.d / 2 + far); else { const d = q.side === 'left' ? 1 : -1; pos.push(-d * r.w / 2 + d * far, 0.03, q.x + s * q.w + y * 0.2); } uv.push(s / 1.08 + 0.5, v / 1.08 + 0.5); }
      const idx: number[] = []; for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); m.geometry.dispose(); m.geometry = g; m.material.side = THREE.DoubleSide; (m.material.uniforms.uCol!.value as THREE.Color).set(k.c);
    }
  }
  /** `open` is how far the curtains are open. */
  update(open: number): void { const k = this.sheer > 1 ? 1 : Math.max(this.sheer, open); const soft = calm() ? 1 : 1 + 0.05 * Math.sin(world.uTime.value * 0.5); for (const { m } of this.suns) m.material.uniforms.uA!.value = SUN[this.time].a * k * soft; }
  dispose(): void { for (const g of this.still) g.dispose(); this.mould?.geometry.dispose(); this.cords?.geometry.dispose(); this.mask?.dispose(); for (const { m } of this.suns) { m.geometry.dispose(); m.material.dispose(); } this.root.removeFromParent(); }
}
/** Sheer curtains breathe in the wind from the sea. */
export function breathe(m: THREE.Object3D, side: number, top: number): void { const a = calm() ? 0 : 0.022 * (0.6 + Math.sin(world.uTime.value * 0.8 + side) * 0.4 + 0.3 * Math.sin(world.uTime.value * 1.7 + side * TAU / 3)); m.rotation.x = -a; m.position.y = top * (1 - Math.cos(a)); m.position.z = top * Math.sin(a); }
