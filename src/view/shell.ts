import * as THREE from 'three';
import type { Own, Part, RoomDef, RoomState, SurfaceChoice, SurfaceKind, TimeOfDay } from '../game/types';
import { Architecture, backShape, breathe, cutPanes, dropOf, onWall, roundGap, WALL, windowsOf } from './architecture';
import { arcade, bayFaces } from './architecture-more';
import { wallTop } from '../game/placement';
import { paint, toy, toyGlass, toyMade, toyMaterial, world } from './material';
import { clothOf, colorsOf, curtainParts, curtainSlots, doorParts, drawView, glassShape, paperOf, viewMaterial, windowMesh } from './openings';
import { patternTexture } from './patterns';
import { buildParts, resolveColor } from './shapes';
import { paintVista } from './vista';

export { WALL };
/** Walls and floors of the dream homes have softer, less violet shadows, so white and wood stay true. */
const calmShade = { value: new THREE.Color() };
/** In the evening their walls take on the warmth of the lamps. */
const calmAir = { value: new THREE.Color() }; const LAMPLIGHT = new THREE.Color('#e8c9ab');
/** Linen she can see the sky through. */
const sheerCloth = toyMaterial({ alpha: 0.74, made: true, double: true }); sheerCloth.depthWrite = true; sheerCloth.uniforms.uShade = calmShade;
/** A side wall with the openings cut out of it, as seen from inside: 0,0 is the middle of its foot. */
function sideShape(r: RoomDef, side: 'left' | 'right'): THREE.Shape {
  const s = new THREE.Shape(); const W = r.d / 2; const k = side === 'left' ? -1 : 1; const gaps = (r.gaps ?? []).filter((g) => g.side === side).map((g) => [Math.min(k * g.z0, k * g.z1), Math.max(k * g.z0, k * g.z1), g.h] as const).sort((a, b) => a[0] - b[0]); s.moveTo(-W, 0); let open = false;
  for (const [a, b, h] of gaps) { const c = 0.34; if (r.arch?.round && a > -W + 0.01 && b < W - 0.01) { roundGap(s, a, b, h); continue; } if (a > -W + 0.01) { s.lineTo(a, 0); s.lineTo(a, h - c); s.quadraticCurveTo(a, h, a + c, h); } else { s.moveTo(-W, h); } if (b < W - 0.01) { s.lineTo(b - c, h); s.quadraticCurveTo(b, h, b, h - c); s.lineTo(b, 0); } else { s.lineTo(W, h); open = true; } }
  const top = wallTop(r, side); if (!open) s.lineTo(W, 0); s.lineTo(W, top); s.lineTo(-W, top); s.closePath(); cutPanes(s, r, side); return s;
}
/** A wall with holes, for a pattern that goes on over the whole of it. */
function cut(s: THREE.Shape, w: number, h: number): THREE.BufferGeometry { const g = new THREE.ShapeGeometry(s, 16); const p = g.attributes.position!; const uv = g.attributes.uv!; for (let n = 0; n < p.count; n++) uv.setXY(n, p.getX(n) / w + 0.5, p.getY(n) / h); return paint(g.translate(0, -h, 0), '#ffffff'); }
type Old = { o: THREE.Object3D; t: number; free: () => void };
/** Windows that are more than a picture: a place that has them puts their glass here before its rooms are built, under what they see. */
export const OUTLOOK: Partial<Record<NonNullable<RoomDef['sees']>, THREE.ShaderMaterial>> = {};
/** The walls, floor, window, curtains and door of a decorated room. */
export class Shell {
  readonly root = new THREE.Group();
  /** 1 is open. The room moves these for a smooth swing. */
  curtain = 1; door = 0; private cNow = 1; private dNow = 0;
  /** The door to another room that is open now, by the id of that room. */
  inner = ''; private leaves: { to: string; x: number; w: number; k: number; m: THREE.Mesh }[] = [];
  private made: Partial<Record<SurfaceKind, { key: string; o: THREE.Object3D; free: () => void }>> = {}; private leaving: Old[] = [];
  private canvas = document.createElement('canvas'); private map: THREE.CanvasTexture; private view: THREE.ShaderMaterial; private time: TimeOfDay | null = null; private trim: THREE.BufferGeometry;
  private more: THREE.BufferGeometry[] = []; private arch: Architecture;
  /** `outer` is the color of the house from outside. `left`: nobody has made the wall on the left yet, because there is a terrace. */
  constructor(readonly r: RoomDef, trim = 'white', outer = trim, left = false) {
    this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.NoColorSpace; this.view = OUTLOOK[r.sees ?? 'street'] ?? viewMaterial(this.map);
    trim = r.arch?.edge ?? trim; const T = 0.16; const p: Part[] = []; const box = (w: number, h: number, d: number, x: number, y: number, z: number): void => { p.push({ s: 'box', d: [w, h, d], r: 0.02, p: [x, y, z], c: trim }); };
    this.arch = new Architecture(r); this.root.add(this.arch.root); if (r.open) { this.trim = this.deck(r, r.open); return; }
    const E = wallTop(r, 'left'); const gable = !!r.arch?.gable; const bay = r.arch?.bay; const gaps = (s: number): NonNullable<RoomDef['gaps']> => (r.gaps ?? []).filter((g) => g.side === (s < 0 ? 'left' : 'right'));
    let foot = -r.w / 2; for (const q of [...(r.door.w ? [r.door] : []), ...(r.inner ?? []).filter((o) => o.stairs), ...(bay ? [{ x: r.window.x, w: r.window.w + 0.24 + bay.deep * 1.4 }] : []), { x: r.w / 2 + 0.1, w: 0 }].sort((a, b) => a.x - b.x)) { const e = q.x - q.w / 2 - 0.1; if (e > foot) box(e - foot, 0.13, 0.04, (foot + e) / 2, 0, -r.d / 2 + 0.02); foot = q.x + q.w / 2 + 0.1; } if (!gable) box(r.w, 0.07, 0.05, 0, r.h - 0.07, -r.d / 2 + 0.025);
    for (const s of [-1, 1]) { let from = -r.d / 2; for (const g of gaps(s)) { box(0.04, 0.13, g.z0 - from, s * (r.w / 2 - 0.02), 0, (from + g.z0) / 2); from = Math.min(r.d / 2, g.z1); } if (r.d / 2 - from > 0.05) box(0.04, 0.13, r.d / 2 - from, s * (r.w / 2 - 0.02), 0, (from + r.d / 2) / 2); box(0.05, 0.07, r.d, s * (r.w / 2 - 0.025), E - 0.07, 0); // The room on the left has already made the wall between two rooms.
      if (gaps(s).length) { if (s < 0) { if (left) { const g = paint(new THREE.ExtrudeGeometry(sideShape(r, 'left'), { depth: T, bevelEnabled: false, curveSegments: 8 }), resolveColor(outer, [])); const m = new THREE.Mesh(g, toy); m.rotation.y = Math.PI / 2; m.position.set(-r.w / 2 - WALL + 0.012, 0, 0); this.more.push(g); this.root.add(m); box(T, T, r.d, -r.w / 2 - WALL / 2, E, 0); } continue; } const g = new THREE.ExtrudeGeometry(sideShape(r, 'right'), { depth: T, bevelEnabled: false, curveSegments: 8 }); paint(g, resolveColor(outer, [])); const m = new THREE.Mesh(g, toy); m.rotation.y = -Math.PI / 2; m.position.set(r.w / 2 + WALL - 0.012, 0, 0); this.more.push(g); this.root.add(m); box(T, T, r.d, r.w / 2 + WALL / 2, E, 0); }
      else box(T, E + T, r.d + T, s * (r.w / 2 + T / 2 + 0.012), 0, -T / 2); }
    if (!gable) box(r.w + T * 2, T, T, 0, r.h, -r.d / 2 - T / 2); box(r.w + T * 2, 0.24, r.d + T, 0, -0.243, -T / 2);
    for (const q of r.inner ?? []) if (!q.stairs) for (const [k, g] of buildParts(doorParts(r.arch?.leaf?.[0] ?? 'panel', q.w, q.h, r.arch?.edge), r.arch?.leaf ? r.arch.leaf.slice(1) : ['#fffaf4', '#eadfd6'], false)) { const m = new THREE.Mesh(g, toy); m.position.set(q.x, 0, -r.d / 2); this.more.push(g); this.root.add(m); if (k === 'o') this.leaves.push({ to: q.to, x: q.x, w: q.w, k: 0, m }); }
    this.trim = buildParts(p, [], false).get('')!; this.root.add(new THREE.Mesh(this.trim, toy));
  }
  set(s: RoomState, swap = false): void {
    for (const k of ['wall', 'floor', 'window', 'curtain', 'door'] as const) {
      if (k !== 'floor' && (this.r.open || (k === 'door' ? !this.r.door.w : k !== 'wall' && !this.r.window.w))) continue; const c = s[k]; const key = `${c.id}|${c.col}${c.own ? JSON.stringify(c.own) : ''}`; const old = this.made[k]; if (old?.key === key) continue;
      const n = this.make[k](c); this.made[k] = { key, ...n }; this.root.add(n.o);
      if (old) { if (swap) { old.o.position.z += k === 'floor' ? 0 : 0.012; if (k === 'floor') old.o.position.y += 0.004; this.leaving.push({ o: old.o, t: 0, free: old.free }); if (k === 'window' || k === 'curtain' || k === 'door') { old.o.visible = false; n.o.userData.pop = 0.35; } } else { old.o.removeFromParent(); old.free(); } }
    }
    this.arch.set(s);
  }
  private side(w: number, h: number, c: SurfaceChoice, kind: 'wall' | 'floor'): { m: THREE.Mesh; free: () => void } {
    const { map, size } = patternTexture(...paperOf(kind, c), c.own?.k); const r = this.r; const mat = toyMaterial({ map, rep: [w / size, h / size], room: new THREE.Vector3(r.w, r.h, r.d), roomAt: new THREE.Vector3(r.at?.[0] ?? 0, 0, r.at?.[1] ?? 0) }); const g = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); if (r.arch) { mat.uniforms.uShade = calmShade; mat.uniforms.uAmbient = calmAir; } return { m: new THREE.Mesh(g, mat), free: () => { g.dispose(); mat.dispose(); } };
  }
  private wall(c: SurfaceChoice): { o: THREE.Object3D; free: () => void } {
    const r = this.r; const o = new THREE.Group(); const all = [this.side(r.w, r.h, c, 'wall'), this.side(r.d, r.h, c, 'wall'), this.side(r.d, r.h, c, 'wall')]; all.forEach((q, i) => {
      const side = i === 1 ? 'left' as const : 'right' as const; if (i && (r.arch?.gable || r.gaps?.some((g) => g.side === side))) { q.m.geometry.dispose(); q.m.geometry = cut(sideShape(r, side), r.d, r.h); } else { const b = i ? null : backShape(r); if (b) { q.m.geometry.dispose(); q.m.geometry = cut(b, r.w, r.h); } else q.m.geometry.translate(0, -r.h / 2, 0); } o.add(q.m); });
    all[0]!.m.position.set(0, r.h, -r.d / 2); all[1]!.m.position.set(-r.w / 2, r.h, 0); all[1]!.m.rotation.y = Math.PI / 2; all[2]!.m.position.set(r.w / 2, r.h, 0); all[2]!.m.rotation.y = -Math.PI / 2; return { o, free: () => all.forEach((q) => { q.free(); q.m.geometry.dispose(); }) };
  }
  private floor(c: SurfaceChoice): { o: THREE.Object3D; free: () => void } { const f = this.side(this.r.w, this.r.d, c, 'floor'); f.m.rotation.x = -Math.PI / 2; const o = new THREE.Group(); o.add(f.m); return { o, free: f.free }; }
  /** Views with a landmark run on from window to window, so it stands there only once. */
  private get slices(): number { return ['roofs', 'avenue', 'parterre', 'amalfi', 'harbor', 'valley', 'lonepeak'].includes(this.r.sees ?? '') ? windowsOf(this.r).length : 1; }
  private window(c: SurfaceChoice): { o: THREE.Object3D; free: () => void } {
    const all = new THREE.Group(); const first = this.r.window; const wide = first.w / first.h; const n = this.slices; let j = 0;
    for (const q of windowsOf(this.r)) {
      const o = windowMesh(c.id, colorsOf('window', c), q.w, q.h); const g = paint(new THREE.ShapeGeometry(glassShape(c.id, q.w, q.h), 28), '#ffffff'); const p = g.attributes.position!; const uv = g.attributes.uv!; const k = Math.min(1, q.w / q.h / wide); for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / q.w * k + 0.5 + j) / n, p.getY(i) / q.h + 0.5); if (n > 1) j++;
      const v = new THREE.Mesh(g, this.view); v.position.z = 0.012; o.add(v); onWall(o, this.r, q.side, q.x, q.y); all.add(o);
    }
    for (const f of bayFaces(this.r)) { const o = windowMesh(c.id, colorsOf('window', c), f.w, f.h); const g = paint(new THREE.ShapeGeometry(glassShape(c.id, f.w, f.h), 28), '#ffffff'); const p = g.attributes.position!; const uv = g.attributes.uv!; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / first.w + (f.x < first.x ? 0.12 : 0.88), p.getY(i) / f.h + 0.5); const v = new THREE.Mesh(g, this.view); v.position.z = 0.012; o.add(v); o.position.set(f.x, f.y, f.z); o.rotation.y = f.turn; all.add(o); }
    const free = (): void => all.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); return { o: all, free };
  }
  private parts(p: Part[], s: string[], own?: Own): THREE.Group { const o = new THREE.Group(); for (const [k, g] of buildParts(p, s, false, false, own)) { const m = new THREE.Mesh(g, own ? toyMade : toy); m.userData.g = k; o.add(m); } return o; }
  private hung(c: SurfaceChoice): { o: THREE.Group; free: () => void } {
    const o = new THREE.Group(); for (const q of windowsOf(this.r)) { const g = this.parts(curtainParts(c.id, q.w, q.h, dropOf(q)), curtainSlots(colorsOf('curtain', c)), clothOf(c)); g.userData.half = q.w / 2 + 0.2; g.userData.top = q.h / 2 + 0.2; onWall(g, this.r, q.side, q.x, q.y); if (c.id === 'sheer') for (const m of g.children) if (m.userData.g) { (m as THREE.Mesh).material = sheerCloth; m.userData.sheer = true; m.renderOrder = 2; } o.add(g); } return { o, free: this.freeOf(o) };
  }
  private freeOf(o: THREE.Object3D): () => void { return () => o.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); }
  private make = { wall: (c: SurfaceChoice) => this.wall(c), floor: (c: SurfaceChoice) => this.floor(c), window: (c: SurfaceChoice) => this.window(c), curtain: (c: SurfaceChoice) => this.hung(c), door: (c: SurfaceChoice) => { const d = this.r.door; const o = this.parts(doorParts(c.id, d.w, d.h, this.r.arch?.edge), colorsOf('door', c)); o.position.set(d.x, 0, -this.r.d / 2); return { o, free: this.freeOf(o) }; } };
  /** Sky and city outside. */
  look(t: TimeOfDay): void { if (t === this.time) return; this.time = t; this.arch.look(t); const q = this.r.window; if (!q.w) return; const see = this.r.sees ?? 'street'; if (OUTLOOK[see] || see === 'high') return; if (see === 'street') drawView(this.canvas, t); else paintVista(this.canvas, see, t, Math.round((q.h > 2.6 || see === 'campus' ? 900 : 512) * q.w / q.h * this.slices), q.h > 2.6 ? 900 : 512, see === 'city' ? 0.6 : 0.55); this.map.needsUpdate = true; }
  update(dt: number): void {
    for (const l of [...this.leaving]) { l.t += dt * 2.6; const k = Math.max(0.001, 1 - l.t * l.t); const floor = l.o.children.length === 1; if (floor) l.o.scale.set(k, 1, 1); else l.o.children.forEach((c) => c.scale.set(1, k, 1)); if (l.t >= 1) { l.o.removeFromParent(); l.free(); this.leaving.splice(this.leaving.indexOf(l), 1); } }
    this.cNow += (this.curtain - this.cNow) * (1 - Math.exp(-dt * 7)); this.dNow += (this.door - this.dNow) * (1 - Math.exp(-dt * 9));
    for (const k of ['window', 'curtain', 'door'] as const) { const o = this.made[k]?.o; if (o?.userData.pop > 0) { o!.userData.pop -= dt; const f = Math.max(0, o!.userData.pop / 0.35); for (const q of k === 'door' ? [o!] : o!.children) q.scale.setScalar(1 + Math.sin((1 - f) * Math.PI) * 0.06); } }
    for (const q of this.leaves) { q.k += ((q.to === this.inner ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 9)); const a = -q.k * 1.25; const h = -q.w / 2; q.m.rotation.y = a; q.m.position.set(q.x + h - h * Math.cos(a), 0, -this.r.d / 2 + h * Math.sin(a)); }
    for (const o of this.made.curtain?.o.children ?? []) { const { half, top } = o.userData as { half: number; top: number };
      for (const m of o.children) { const g = m.userData.g as string; if (g === 't') { const s = 1 - this.cNow * 0.8; m.scale.y = s; m.position.y = top * (1 - s); } else if (g) { const s = 1 - this.cNow * 0.7; const k = g === 'l' ? -1 : 1; m.scale.x = s; m.position.x = k * half * (1 - s); if (m.userData.sheer) breathe(m, k, top); } } }
    if (this.r.arch) { const q = world.uShade.value; const l = (q.r + q.g + q.b) / 3 + 0.015; calmShade.value.setRGB(q.r + (l * 1.02 - q.r) * 0.75, q.g + (l - q.g) * 0.75, q.b + (l * 0.97 - q.b) * 0.75); calmAir.value.copy(world.uAmbient.value).lerp(LAMPLIGHT, world.uNight.value * 0.42); } this.arch.update(this.cNow);
    for (const m of this.made.door?.o.children ?? []) if (m.userData.g === 'o') { const a = -this.dNow * 1.25; const h = -this.r.door.w / 2; m.rotation.y = a; m.position.set(h - h * Math.cos(a), 0, h * Math.sin(a)); }
  }
  /** Outdoors: a thick floor with railings. */
  private deck(r: RoomDef, o: NonNullable<RoomDef['open']>): THREE.BufferGeometry {
    const picket = o.style === 'picket'; const slim = { bronze: '#7d5f42', steel: '#3d3b3a', iron: '#2f2e30', rope: '#a57950' }[o.style as string]; const c = slim ?? (o.style === 'gold' ? 'gold' : 'white'); const p: Part[] = [{ s: 'box', d: [r.w + 0.12, 0.24, r.d + 0.1], r: 0.02, p: [0.03, -0.243, 0], c: picket || o.style === 'rope' || o.style === 'tiled' || o.style === 'bamboo' ? '#9c7458' : o.style === 'arcade' ? '#d9a184' : 'white' }]; const H = picket ? 0.72 : 1.02; const clear: Part[] = [];
    for (const side of o.rails) {
      if (o.style === 'arcade') { const g = arcade(r, side); this.more.push(...g); for (const q of g) this.root.add(new THREE.Mesh(q, toy)); continue; }
      const back = side === 'back'; const len = back ? r.w : r.d; const n = Math.max(1, Math.round(len / 1.4)); const put = (q: Part, u: number, y: number, turn = false): void => { p.push({ ...q, p: back ? [u, y, -r.d / 2 + 0.02] : [(side === 'left' ? -1 : 1) * (r.w / 2 - 0.02), y, u], ...(turn && !back ? { d: [q.d[2]!, q.d[1]!, q.d[0]!] } : {}) }); };
      if (picket) { const m = Math.round(len / 0.24); for (let i = 0; i <= m; i++) { const u = -len / 2 + 0.06 + i * (len - 0.12) / m; const h = H - 0.12 + (i % 2 ? 0.1 : 0); put({ s: 'box', d: [0.13, h, 0.045], r: 0, c }, u, 0, true); put({ s: 'ball', d: [0.064, 0.075, 0.024], c, n: 7 }, u, h - 0.075, true); } for (const y of [0.16, 0.42]) put({ s: 'box', d: [len, 0.07, 0.05], r: 0.01, c: '#efe4f2' }, 0, y, true); continue; }
      // A garden wall of white plaster with a little roof of grey tiles, and a fence of bamboo tied with dark cord.
      if (o.style === 'tiled') { const T = 1.12; put({ s: 'box', d: [len, 0.18, 0.2], r: 0.01, c: '#9a968c' }, 0, 0, true); put({ s: 'box', d: [len, T - 0.18, 0.13], r: 0, c: '#fbf5e8' }, 0, 0.18, true); put({ s: 'box', d: [len, 0.05, 0.3], r: 0.01, c: '#8a5f41' }, 0, T, true); put({ s: 'box', d: [len, 0.07, 0.38], r: 0.02, c: '#5f6b74' }, 0, T + 0.05, true); put({ s: 'box', d: [len, 0.09, 0.16], r: 0.03, c: '#74818a' }, 0, T + 0.11, true); const m = Math.round(len / 0.24); for (let i = 0; i < m; i++) p.push({ s: 'cyl', d: [0.045, 0.42], n: 7, c: '#7d8992', e: back ? [90, 0, 0] : [0, 0, 90], p: back ? [-len / 2 + (i + 0.5) * len / m, T - 0.08, -r.d / 2 + 0.02] : [(side === 'left' ? -1 : 1) * (r.w / 2 - 0.02), T - 0.08, -len / 2 + (i + 0.5) * len / m] }); continue; }
      if (o.style === 'bamboo') { const m = Math.round(len / 0.085); for (let i = 0; i < m; i++) put({ s: 'cyl', d: [0.034, 1.16 + 0.05 * (i * 7 % 3)], n: 6, c: ['#c9b46a', '#b9a458', '#d6c47e'][i % 3]! }, -len / 2 + (i + 0.5) * len / m, 0); for (const y of [0.3, 0.86]) put({ s: 'box', d: [len, 0.05, 0.1], r: 0.02, c: '#a08a4a' }, 0, y, true); for (let i = 0; i <= n * 2; i++) for (const y of [0.29, 0.85]) put({ s: 'box', d: [0.05, 0.075, 0.12], r: 0.01, c: '#4a3b33' }, -len / 2 + 0.05 + i * (len - 0.1) / n / 2, y, true); continue; }
      // A stone balustrade: round posts between square ones, with golden balls.
      if ((o.style as string) === 'stone') { const pale = '#fbf4e6'; const m = Math.round(len / 0.2); for (let i = 0; i <= n; i += 2) { put({ s: 'box', d: [0.2, H, 0.2], r: 0.015, c: pale }, -len / 2 + i * len / n, 0); put({ s: 'ball', d: [0.09], c: 'gold', n: 10 }, -len / 2 + i * len / n, H + 0.02); } for (let i = 1; i < m; i++) put({ s: 'lathe', d: [8], pts: [[0.035, 0], [0.07, 0.2], [0.03, 0.46], [0.045, 0.66]], c: '#f1e6cf' }, -len / 2 + i * len / m, 0.2); put({ s: 'box', d: [len, 0.2, 0.18], r: 0.015, c: pale }, 0, 0, true); put({ s: 'box', d: [len, 0.1, 0.2], r: 0.025, c: pale }, 0, H - 0.16, true); continue; }
      if (slim) { for (let i = 0; i <= n; i++) put({ s: 'box', d: [0.035, H, 0.035], r: 0, c }, -len / 2 + i * len / n, 0); put({ s: 'box', d: [len, 0.035, 0.055], r: 0.008, c }, 0, H - 0.035, true); if (o.style === 'rope') { for (const y of [0.3, 0.58]) put({ s: 'box', d: [len, 0.03, 0.03], r: 0.012, c: '#efe3cd' }, 0, y, true); } put({ s: 'box', d: [len, 0.05, 0.04], r: 0, c }, 0, 0.02, true); } else {
      for (let i = 0; i <= n; i++) { put({ s: 'box', d: [0.08, H, 0.08], r: 0.02, c }, -len / 2 + i * len / n, 0); put({ s: 'ball', d: [0.055], c: 'gold', n: 10 }, -len / 2 + i * len / n, H); }
      put({ s: 'box', d: [len, 0.06, 0.1], r: 0.025, c }, 0, H - 0.05, true); put({ s: 'box', d: [len, 0.045, 0.06], r: 0.015, c }, 0, 0.1, true); }
      if (o.style === 'white') { const m = Math.round(len / 0.17); for (let i = 1; i < m; i++) put({ s: 'box', d: [0.035, H - 0.12, 0.035], r: 0, c }, -len / 2 + i * len / m, 0.1); } else if (o.style === 'iron') { const m = Math.round(len / 0.13); for (let i = 1; i < m; i++) put({ s: 'box', d: [0.014, H - 0.1, 0.014], r: 0, c }, -len / 2 + i * len / m, 0.05); put({ s: 'box', d: [len, 0.014, 0.014], r: 0, c }, 0, H - 0.22, true); for (let i = 0; i < Math.round(len / 0.26); i++) p.push({ s: 'torus', d: [0.085, 0.011], c, n: 12, p: back ? [-len / 2 + (i + 0.5) * 0.26, H - 0.12, -r.d / 2 + 0.02] : [(side === 'left' ? -1 : 1) * (r.w / 2 - 0.02), H - 0.12, -len / 2 + (i + 0.5) * 0.26], ...(back ? {} : { e: [0, 90, 0] }) }); } else if (o.style !== 'rope') clear.push({ s: 'box', d: back ? [len, H - 0.2, 0.02] : [0.02, H - 0.2, len], r: 0, p: back ? [0, 0.14, -r.d / 2 + 0.02] : [(side === 'left' ? -1 : 1) * (r.w / 2 - 0.02), 0.14, 0], c: '#bfe9ff' });
    }
    if (clear.length) { const g = buildParts(clear, [], false).get('')!; const m = new THREE.Mesh(g, toyGlass); m.renderOrder = 3; this.more.push(g); this.root.add(m); }
    const g = buildParts(p, [], false).get('')!; this.root.add(new THREE.Mesh(g, toy)); return g;
  }
  dispose(): void { this.arch.dispose(); for (const g of this.more) g.dispose(); for (const l of this.leaving) l.free(); for (const m of Object.values(this.made)) m.free(); this.trim.dispose(); this.map.dispose(); this.view.dispose(); this.root.removeFromParent(); }
}
