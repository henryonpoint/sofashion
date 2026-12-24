import * as THREE from 'three';
import type { Part, RoomDef, RoomState, SurfaceKind, TimeOfDay } from '../game/types';
import { paint, toy, toyMaterial } from './material';
import { curtainParts, curtainSlots, doorParts, drawView, glassShape, pick, slots, viewMaterial, windowMesh } from './openings';
import { patternTexture } from './patterns';
import { buildParts } from './shapes';

type Old = { o: THREE.Object3D; t: number; free: () => void };
/** The walls, floor, window, curtains and door of a decorated room. */
export class Shell {
  readonly root = new THREE.Group();
  /** 1 is open. The room moves these for a smooth swing. */
  curtain = 1; door = 0; private cNow = 1; private dNow = 0;
  private made: Partial<Record<SurfaceKind, { key: string; o: THREE.Object3D; free: () => void }>> = {}; private leaving: Old[] = [];
  private canvas = document.createElement('canvas'); private map: THREE.CanvasTexture; private view: THREE.ShaderMaterial; private time: TimeOfDay | null = null; private trim: THREE.BufferGeometry;
  constructor(readonly r: RoomDef, trim = 'white') {
    this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.NoColorSpace; this.view = viewMaterial(this.map);
    const T = 0.16; const p: Part[] = []; const box = (w: number, h: number, d: number, x: number, y: number, z: number): void => { p.push({ s: 'box', d: [w, h, d], r: 0.02, p: [x, y, z], c: trim }); };
    const L = r.door.x - r.door.w / 2 - 0.1; const R = r.door.x + r.door.w / 2 + 0.1; box(L + r.w / 2, 0.13, 0.04, (L - r.w / 2) / 2, 0, -r.d / 2 + 0.02); box(r.w / 2 - R, 0.13, 0.04, (R + r.w / 2) / 2, 0, -r.d / 2 + 0.02); box(r.w, 0.07, 0.05, 0, r.h - 0.07, -r.d / 2 + 0.025);
    for (const s of [-1, 1]) { box(0.04, 0.13, r.d, s * (r.w / 2 - 0.02), 0, 0); box(0.05, 0.07, r.d, s * (r.w / 2 - 0.025), r.h - 0.07, 0); box(T, r.h + T, r.d + T, s * (r.w / 2 + T / 2 + 0.012), 0, -T / 2); }
    box(r.w + T * 2, T, T, 0, r.h, -r.d / 2 - T / 2); box(r.w + T * 2, 0.24, r.d + T, 0, -0.243, -T / 2);
    this.trim = buildParts(p, [], false).get('')!; this.root.add(new THREE.Mesh(this.trim, toy));
  }
  set(s: RoomState, swap = false): void {
    for (const k of ['wall', 'floor', 'window', 'curtain', 'door'] as const) {
      const c = s[k]; const key = `${c.id}|${c.col}`; const old = this.made[k]; if (old?.key === key) continue;
      const n = this.make[k](c.id, c.col); this.made[k] = { key, ...n }; this.root.add(n.o);
      if (old) { if (swap) { old.o.position.z += k === 'floor' ? 0 : 0.012; if (k === 'floor') old.o.position.y += 0.004; this.leaving.push({ o: old.o, t: 0, free: old.free }); if (k === 'window' || k === 'curtain' || k === 'door') { old.o.visible = false; n.o.userData.pop = 0.35; } } else { old.o.removeFromParent(); old.free(); } }
    }
  }
  private side(w: number, h: number, id: string, col: number, kind: 'wall' | 'floor'): { m: THREE.Mesh; free: () => void } {
    const d = pick(kind, id); const [a, b] = slots(d, col); const { map, size } = patternTexture(d.pat!, a!, b!); const r = this.r; const mat = toyMaterial({ map, rep: [w / size, h / size], room: new THREE.Vector3(r.w, r.h, r.d), roomAt: new THREE.Vector3(r.at?.[0] ?? 0, 0, r.at?.[1] ?? 0) }); const g = paint(new THREE.PlaneGeometry(w, h), '#ffffff'); return { m: new THREE.Mesh(g, mat), free: () => { g.dispose(); mat.dispose(); } };
  }
  private wall(id: string, col: number): { o: THREE.Object3D; free: () => void } {
    const r = this.r; const o = new THREE.Group(); const all = [this.side(r.w, r.h, id, col, 'wall'), this.side(r.d, r.h, id, col, 'wall'), this.side(r.d, r.h, id, col, 'wall')]; all.forEach((q) => { q.m.geometry.translate(0, -r.h / 2, 0); o.add(q.m); });
    all[0]!.m.position.set(0, r.h, -r.d / 2); all[1]!.m.position.set(-r.w / 2, r.h, 0); all[1]!.m.rotation.y = Math.PI / 2; all[2]!.m.position.set(r.w / 2, r.h, 0); all[2]!.m.rotation.y = -Math.PI / 2; return { o, free: () => all.forEach((q) => q.free()) };
  }
  private floor(id: string, col: number): { o: THREE.Object3D; free: () => void } { const f = this.side(this.r.w, this.r.d, id, col, 'floor'); f.m.rotation.x = -Math.PI / 2; const o = new THREE.Group(); o.add(f.m); return { o, free: f.free }; }
  private window(id: string, col: number): { o: THREE.Object3D; free: () => void } {
    const q = this.r.window; const o = windowMesh(id, slots(pick('window', id), col), q.w, q.h); const g = paint(new THREE.ShapeGeometry(glassShape(id, q.w, q.h), 28), '#ffffff'); const p = g.attributes.position!; const uv = g.attributes.uv!; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / q.w + 0.5, p.getY(i) / q.h + 0.5);
    const v = new THREE.Mesh(g, this.view); v.position.z = 0.012; o.add(v); o.position.set(q.x, q.y, -this.r.d / 2); return { o, free: () => o.traverse((m) => (m as THREE.Mesh).geometry?.dispose()) };
  }
  private parts(p: Part[], s: string[]): THREE.Group { const o = new THREE.Group(); for (const [k, g] of buildParts(p, s, false)) { const m = new THREE.Mesh(g, toy); m.userData.g = k; o.add(m); } return o; }
  private hung(id: string, col: number): THREE.Group { const q = this.r.window; return this.parts(curtainParts(id, q.w, q.h), curtainSlots(slots(pick('curtain', id), col))); }
  private freeOf(o: THREE.Object3D): () => void { return () => o.traverse((m) => (m as THREE.Mesh).geometry?.dispose()); }
  private make = { wall: (i: string, c: number) => this.wall(i, c), floor: (i: string, c: number) => this.floor(i, c), window: (i: string, c: number) => this.window(i, c), curtain: (id: string, col: number) => { const o = this.hung(id, col); o.position.set(this.r.window.x, this.r.window.y, -this.r.d / 2); return { o, free: this.freeOf(o) }; }, door: (id: string, col: number) => { const d = this.r.door; const o = this.parts(doorParts(id, d.w, d.h), slots(pick('door', id), col)); o.position.set(d.x, 0, -this.r.d / 2); return { o, free: this.freeOf(o) }; } };
  /** Sky and city outside. */
  look(t: TimeOfDay): void { if (t === this.time) return; this.time = t; drawView(this.canvas, t); this.map.needsUpdate = true; }
  update(dt: number): void {
    for (const l of [...this.leaving]) { l.t += dt * 2.6; const k = Math.max(0.001, 1 - l.t * l.t); const floor = l.o.children.length === 1; if (floor) l.o.scale.set(k, 1, 1); else l.o.children.forEach((c) => c.scale.set(1, k, 1)); if (l.t >= 1) { l.o.removeFromParent(); l.free(); this.leaving.splice(this.leaving.indexOf(l), 1); } }
    this.cNow += (this.curtain - this.cNow) * (1 - Math.exp(-dt * 7)); this.dNow += (this.door - this.dNow) * (1 - Math.exp(-dt * 9));
    for (const k of ['window', 'curtain', 'door'] as const) { const o = this.made[k]?.o; if (o?.userData.pop > 0) { o!.userData.pop -= dt; const f = Math.max(0, o!.userData.pop / 0.35); o!.scale.setScalar(1 + Math.sin((1 - f) * Math.PI) * 0.06); } }
    const half = this.r.window.w / 2 + 0.2; const top = this.r.window.h / 2 + 0.2;
    for (const m of this.made.curtain?.o.children ?? []) { const g = m.userData.g as string; if (g === 't') { const s = 1 - this.cNow * 0.8; m.scale.y = s; m.position.y = top * (1 - s); } else if (g) { const s = 1 - this.cNow * 0.7; m.scale.x = s; m.position.x = (g === 'l' ? -1 : 1) * half * (1 - s); } }
    for (const m of this.made.door?.o.children ?? []) if (m.userData.g === 'o') { const a = -this.dNow * 1.25; const h = -this.r.door.w / 2; m.rotation.y = a; m.position.set(h - h * Math.cos(a), 0, h * Math.sin(a)); }
  }
  dispose(): void { for (const l of this.leaving) l.free(); for (const m of Object.values(this.made)) m.free(); this.trim.dispose(); this.map.dispose(); this.view.dispose(); this.root.removeFromParent(); }
}
