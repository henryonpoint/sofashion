import * as THREE from 'three';
import { worldPose, type Pose } from '../game/placement';
import type { ItemDef, Own, Placed, RoomDef, RoomState } from '../game/types';
import { ITEMS, lofty, slotsOf } from './build';
import { toyMade as toy, toyGlass, toyGlow, toyHalo, toyMaterial, toyWater } from './material';
import { toyPainting } from './paintings';
import { hangPart, printOn, toyPoster } from './posters';
import { Shadows } from './shadows';
import './mine';
import { buildParts, partsOf, repaint } from './shapes';

const D = Math.PI / 180;
/** How many things share one set of merged meshes. Small enough that changing one thing is instant. */
const SHARE = 9;
/** Posters share more: a whole wall of them is drawn in two goes, frames and pictures. */
const POSTERS = 40;
type Kind = 'toy' | 'glow' | 'halo' | 'off' | 'glass' | 'water' | 'art' | 'mine' | 'screen0' | 'screen1' | 'screen2' | 'screen3';

/** Moving television pictures, painted on one small canvas each and shared by every screen on that channel. */
class Screens {
  /** Three channels, and a dark one for off. */
  private list = [0, 1, 2, 3].map((i) => { const c = document.createElement('canvas'); c.width = 160; c.height = 96; if (i === 3) { const x = c.getContext('2d')!; x.fillStyle = '#2c1f42'; x.fillRect(0, 0, 160, 96); x.fillStyle = '#46356a'; x.beginPath(); x.moveTo(20, 0); x.lineTo(62, 0); x.lineTo(14, 96); x.lineTo(0, 96); x.lineTo(0, 45); x.fill(); } const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; return { c, map, mat: toyMaterial({ map, glow: true }) }; });
  private wait = 0;
  mat(i: number): THREE.Material { return this.list[i]!.mat; }
  update(dt: number, t: number, on: Set<number>): void {
    if (!on.size || (this.wait -= dt) > 0) return; this.wait = 0.08;
    for (const i of on) { const s = this.list[i]!; const x = s.c.getContext('2d')!; [cat, runway, bubbles][i]!(x, t); s.map.needsUpdate = true; }
  }
  dispose(): void { for (const s of this.list) { s.map.dispose(); s.mat.dispose(); } }
}
const disc = (x: CanvasRenderingContext2D, u: number, v: number, r: number, c: string, q = r): void => { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, r, q, 0, 0, 7); x.fill(); };
/** A cat on a skateboard. */
function cat(x: CanvasRenderingContext2D, t: number): void {
  x.fillStyle = '#8fd3ff'; x.fillRect(0, 0, 160, 96); disc(x, 130, 20, 11, '#fff1b8'); for (let i = 0; i < 4; i++) { const u = (i * 56 - t * 26 % 56) - 10; disc(x, u, 74, 34, i % 2 ? '#7fd1a0' : '#93dcae'); } x.fillStyle = '#ff9ec4'; x.fillRect(0, 74, 160, 22); x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) x.fillRect(i * 34 - t * 60 % 34, 84, 17, 4);
  const j = Math.max(0, Math.sin(t * 3)) * 22; const y = 62 - j; x.fillStyle = '#9a72e8'; x.beginPath(); x.roundRect(50, y + 10, 56, 6, 3); x.fill(); disc(x, 60, y + 19, 4, '#574a6b'); disc(x, 96, y + 19, 4, '#574a6b');
  disc(x, 76, y - 2, 16, '#ff9d4d', 12); disc(x, 94, y - 16, 12, '#ff9d4d', 11); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(94 + s * 10, y - 18); x.lineTo(94 + s * 9, y - 33); x.lineTo(94 + s * 1, y - 25); x.fill(); } x.strokeStyle = '#ff9d4d'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(62, y - 4); x.quadraticCurveTo(44, y - 12, 48 + Math.sin(t * 8) * 5, y - 28); x.stroke(); disc(x, 91, y - 17, 2, '#3b2350', 3); disc(x, 100, y - 17, 2, '#3b2350', 3);
}
/** A dress show with changing colours. */
function runway(x: CanvasRenderingContext2D, t: number): void {
  x.fillStyle = '#5a3f86'; x.fillRect(0, 0, 160, 96); for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(255,220,240,${0.16 + 0.12 * Math.sin(t * 4 + i * 2)})`; x.beginPath(); x.moveTo(i * 38 + 4, 0); x.lineTo(i * 38 - 26, 96); x.lineTo(i * 38 + 34, 96); x.fill(); } x.fillStyle = '#ffd0e2'; x.fillRect(0, 80, 160, 16);
  for (let i = 0; i < 2; i++) { const u = ((t * 34 + i * 100) % 200) - 20; const n = Math.floor((t * 34 + i * 100) / 200) + i; const c = ['#ff5a92', '#ffd95e', '#5fc9b8', '#8fd3ff', '#ff9d4d'][n % 5]!; const b = Math.abs(Math.sin(t * 7 + i)) * 3; disc(x, u, 24 - b, 8, ['#a8683f', '#f0b48c'][i]!, 9); disc(x, u - 3, 20 - b, 9, ['#3b2350', '#e8a04a'][i]!, 7); x.fillStyle = c; x.beginPath(); x.moveTo(u - 7, 34 - b); x.lineTo(u + 7, 34 - b); x.lineTo(u + 20, 78 - b); x.lineTo(u - 20, 78 - b); x.fill(); x.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) disc(x, u - 11 + k * 7, 70 - b, 2, '#ffffff'); }
}
/** Bouncing shapes and music notes. */
function bubbles(x: CanvasRenderingContext2D, t: number): void {
  x.fillStyle = '#ffd36b'; x.fillRect(0, 0, 160, 96); x.fillStyle = '#ffc24a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(80, 48); x.arc(80, 48, 120, t * 0.4 + i * 0.698, t * 0.4 + i * 0.698 + 0.35); x.fill(); }
  for (let i = 0; i < 5; i++) { const b = Math.abs(Math.sin(t * 4 + i * 0.9)) * 30; const u = 20 + i * 30; const r = 11; x.fillStyle = ['#ff5a92', '#5a9bf0', '#5fc9b8', '#9a72e8', '#ff8a73'][i]!; if (i % 2) { x.beginPath(); x.roundRect(u - r, 70 - b - r, r * 2, r * 2, 6); x.fill(); } else disc(x, u, 70 - b, r + 1, x.fillStyle); disc(x, u - 4, 68 - b, 1.8, '#3b2350', 2.6); disc(x, u + 4, 68 - b, 1.8, '#3b2350', 2.6); x.strokeStyle = '#3b2350'; x.lineWidth = 1.6; x.beginPath(); x.arc(u, 71 - b, 3.4, 0.2, 2.9); x.stroke(); }
}

/** Something taken out of the merged room so it can move. `parts` has one mesh per moving group. */
export interface Live { id: string; o: THREE.Group; parts: Map<string, THREE.Mesh>; def: ItemDef; col: number; lit: number; /** Its own shapes while she is trying colors. */ wet?: Map<string, THREE.BufferGeometry> }

/** Draws the furniture of one room with very few meshes. It knows nothing about touches or rules. */
export class Furniture {
  readonly root = new THREE.Group();
  /** Set while nobody can see this room: nothing is drawn or made anew. */
  asleep = false; private state: RoomState | null = null;
  private geos = new Map<string, Map<string, THREE.BufferGeometry>>();
  private packs: { ids: Set<string>; art: boolean; meshes: THREE.Mesh[]; dirty: boolean }[] = [];
  private inPack = new Map<string, number>(); private drawn = new Map<string, string>();
  readonly live = new Map<string, Live>();
  private shadows = new Shadows(); private screens = new Screens(); private on = new Set<number>(); private stale = true;
  constructor(readonly room: RoomDef) { this.root.add(this.shadows.mesh); }

  /** Shapes for one thing in one colour, made once and shared. `own` is what she changed. */
  shapes(item: string, col: number, own?: Own): Map<string, THREE.BufferGeometry> {
    const def = ITEMS[item]!; const slots = slotsOf(def, col); const k = `${item}|${slots.join()}${own ? JSON.stringify(own) : ''}`; let g = this.geos.get(k);
    if (!g) { g = (own && repaint(this.shapes(item, col), def.parts, slots, own, !lofty(def))) ?? this.build(def, slots, own, col); this.geos.set(k, g); }
    return g;
  }
  private build(def: ItemDef, slots: string[], own: Own | undefined, col: number): Map<string, THREE.BufferGeometry> {
    const g = printOn(def, buildParts(hangPart(def, col), slots, !lofty(def), Math.max(...def.size) < 0.62, own)); const s = g.get('screen');
    if (s) { const b = s.boundingBox!; const p = s.attributes.position!; const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - b.min.x) / (b.max.x - b.min.x); uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y); } s.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const q = s.attributes.color!.array as Uint8Array; for (let i = 0; i < q.length; i++) q[i] = i % 4 === 3 ? 0 : 255; }
    return g;
  }
  /** Show other colors on one thing at once, without changing the room. Call `dry` when she is done. */
  wet(id: string, col: number, own?: Own): void {
    const l = this.lift(id); if (!l) return; const slots = slotsOf(l.def, col); const base = this.shapes(l.def.id, col); const old = l.wet; const from = l.col === col ? old : undefined;
    const next = repaint(base, l.def.parts, slots, own ?? {}, !lofty(l.def), from) ?? this.build(l.def, slots, own, col); if (next !== old) { l.wet = next; l.col = col; for (const [g, m] of l.parts) { const q = next.get(g); if (q) m.geometry = q; } if (old) for (const q of old.values()) q.dispose(); }
  }
  /** Back to the colors of the room. */
  dry(id: string): void { const l = this.live.get(id); const p = this.item(id); if (l?.wet && p) this.refresh(l, p); }
  /** The parts of a thing that use one color slot, as a shape of their own. Dispose of it after use. */
  slotShape(item: string, col: number, slot: string): THREE.BufferGeometry | null { return partsOf(this.shapes(item, col), ITEMS[item]!.parts, slot); }
  private kind(def: ItemDef, g: string, lit: number): Kind {
    if (g === 'glass' || g === 'water' || g === 'art' || g === 'mine') return g;
    if (g === 'halo') return lit ? 'halo' : 'off';
    // Candle flames, there only while they burn: glow1 from the first candle lit, glow2 from the second.
    if (/^glow\d$/.test(g)) return lit >= +g[4]! ? 'glow' : 'off';
    if (g === 'glow') return def.tap === 'lamp' || def.tap === 'music' ? (lit ? 'glow' : 'toy') : 'glow';
    if (g === 'screen') return lit ? `screen${(lit - 1) % 3}` as Kind : 'screen3';
    return 'toy';
  }
  private skin(k: Kind): THREE.Material { return k === 'toy' ? toy : k === 'glow' ? toyGlow : k === 'halo' || k === 'off' ? toyHalo : k === 'glass' ? toyGlass : k === 'water' ? toyWater : k === 'art' ? toyPoster : k === 'mine' ? toyPainting : this.screens.mat(+k.slice(6)); }
  pose(p: Placed): Pose { return worldPose(p, this.room, this.state!.items, ITEMS); }
  item(id: string): Placed | undefined { return this.state?.items.find((i) => i.id === id); }

  /** Show this room. Only the groups of things that changed are drawn again. */
  set(state: RoomState): void {
    this.state = state; this.stale = true; const here = new Set<string>();
    for (const p of state.items) {
      if (!ITEMS[p.item]) continue; here.add(p.id); const w = this.pose(p); const key = `${p.item},${p.col},${p.own ? JSON.stringify(p.own) : ''},${p.lit ?? 0},${w.x.toFixed(3)},${w.y.toFixed(3)},${w.z.toFixed(3)},${w.rot}`;
      if (this.drawn.get(p.id) === key) continue; this.drawn.set(p.id, key); const l = this.live.get(p.id);
      if (l) this.refresh(l, p);
      let n = this.inPack.get(p.id); if (n === undefined) { const art = !!ITEMS[p.item]!.hung; n = this.packs.findIndex((q) => q.art === art && q.ids.size < (art ? POSTERS : SHARE)); if (n < 0) n = this.packs.push({ ids: new Set(), art, meshes: [], dirty: true }) - 1; this.inPack.set(p.id, n); this.packs[n]!.ids.add(p.id); } this.packs[n]!.dirty = true;
    }
    for (const [id, n] of [...this.inPack]) if (!here.has(id)) { this.packs[n]!.ids.delete(id); this.packs[n]!.dirty = true; this.inPack.delete(id); this.drawn.delete(id); this.drop(id); }
  }
  /** Take one thing out of the merged meshes, so it can move by itself. It stands where it is in the room. */
  lift(id: string): Live | null {
    const old = this.live.get(id); if (old) return old; const p = this.item(id); const def = p && ITEMS[p.item]; if (!p || !def) return null;
    const l: Live = { id, o: new THREE.Group(), parts: new Map(), def, col: p.col, lit: p.lit ?? 0 }; this.refresh(l, p); this.place(l.o, p); this.root.add(l.o); this.live.set(id, l); this.touch(id); return l;
  }
  private refresh(l: Live, p: Placed): void {
    l.def = ITEMS[p.item]!; l.col = p.col; l.lit = p.lit ?? 0;
    const old = l.wet; delete l.wet; const all = this.shapes(p.item, p.col, p.own); for (const [g, m] of [...l.parts]) if (!all.has(g)) { m.removeFromParent(); l.parts.delete(g); }
    for (const [g, geo] of all) { const k = this.kind(l.def, g, l.lit); const mat = this.skin(k); const m = l.parts.get(g); if (m) { m.geometry = geo; m.material = mat; m.visible = k !== 'off'; } else { const n = new THREE.Mesh(geo, mat); n.userData.g = g; n.visible = k !== 'off'; if (mat === toyGlass) n.renderOrder = 3; if (mat === toyHalo) n.renderOrder = 4; l.parts.set(g, n); l.o.add(n); } }
    if (old) for (const q of old.values()) q.dispose();
  }
  place(o: THREE.Object3D, p: Placed): void { const w = this.pose(p); o.position.set(w.x, w.y, w.z); o.rotation.set(0, w.rot * Math.PI / 2, 0); o.scale.setScalar(1); }
  /** Put it back with the rest. */
  settle(id: string): void { if (this.live.has(id)) { this.drop(id); this.touch(id); } }
  private drop(id: string): void { const l = this.live.get(id); if (l) { if (l.wet) for (const q of l.wet.values()) q.dispose(); delete l.wet; l.o.removeFromParent(); this.live.delete(id); this.stale = true; } }
  private touch(id: string): void { const n = this.inPack.get(id); if (n !== undefined) this.packs[n]!.dirty = true; this.stale = true; }

  /** A loose copy that is not part of the room, for dragging in or hopping out of a box. */
  loose(item: string, col: number, lit = 0, own?: Own): Live { const l: Live = { id: '', o: new THREE.Group(), parts: new Map(), def: ITEMS[item]!, col, lit }; this.refresh(l, { id: '', item, col, rot: 0, x: 0, y: 0, z: 0, lit, ...(own ? { own } : {}) }); this.root.add(l.o); return l; }
  free(l: Live): void { l.o.removeFromParent(); }
  /** Forget shapes that are no longer in the room. */
  tidy(): void {
    const use = new Set((this.state?.items ?? []).filter((i) => ITEMS[i.item]).map((i) => `${i.item}|${slotsOf(ITEMS[i.item], i.col).join()}${i.own ? JSON.stringify(i.own) : ''}`));
    for (const [k, g] of [...this.geos]) if (!use.has(k)) { for (const q of g.values()) q.dispose(); this.geos.delete(k); }
  }

  /** The nearest thing under a ray, by its real shape, with a little kindness for small things. */
  hit(ray: THREE.Raycaster): { id: string; at: THREE.Vector3 } | null {
    if (this.asleep) return null;
    let best: { id: string; at: THREE.Vector3 } | null = null; let q = Infinity; const near: { id: string; d: number; at: THREE.Vector3 }[] = []; const loose: typeof near = []; const m = new THREE.Mesh(); m.material = toy; const box = new THREE.Box3(); const v = new THREE.Vector3(); const inv = new THREE.Matrix4(); const lr = new THREE.Ray();
    for (const p of this.state?.items ?? []) {
      const def = ITEMS[p.item]; if (!def) continue; const w = this.pose(p); m.position.set(w.x, w.y, w.z); m.rotation.set(0, w.rot * Math.PI / 2, 0); m.updateMatrixWorld(true); const shapes = this.shapes(p.item, p.col, p.own); box.makeEmpty(); for (const [k, g] of shapes) if (k !== 'halo') box.union(g.boundingBox!);
      const pad = def.place === 'small' ? 0.07 : 0.03; box.expandByScalar(pad); lr.copy(ray.ray).applyMatrix4(inv.copy(m.matrixWorld).invert()); const h = lr.intersectBox(box, v); if (!h) continue; const d = h.distanceTo(lr.origin); if (d > q) continue;
      if (def.place === 'small' || def.place === 'hang') near.push({ id: p.id, d, at: h.clone().applyMatrix4(m.matrixWorld) });
      else if (def.place !== 'rug') loose.push({ id: p.id, d, at: h.clone().applyMatrix4(m.matrixWorld) });
      for (const [k, g] of shapes) { if (k === 'halo') continue; m.geometry = g; const r = ray.intersectObject(m, false)[0]; if (r && r.distance < q) { q = r.distance; best = { id: p.id, at: r.point.clone() }; } }
    }
    // A near miss of a small thing counts when it stands in front of, or on, what was hit.
    for (const n of near) if (n.d < q - (best?.id === n.id ? 0 : 0.02) && (!best || this.item(best.id)?.id !== n.id)) { const p = this.item(n.id)!; if (!best || p.on === best.id || ITEMS[this.item(best.id)!.item]!.place !== 'small') { q = n.d; best = { id: n.id, at: n.at }; } }
    // Between the legs of a table still means the table.
    if (!best || ITEMS[this.item(best.id)!.item]!.place === 'rug') { loose.sort((a, b) => a.d - b.d); if (loose[0]) best = { id: loose[0].id, at: loose[0].at }; }
    return best;
  }

  /** Call every frame, before drawing. */
  update(dt: number, t: number): void {
    if (this.asleep) return; for (const p of this.packs) if (p.dirty) { p.dirty = false; this.pack(p); }
    if (this.stale || this.live.size) { this.stale = false; this.shade(); }
    this.on.clear(); for (const p of this.state?.items ?? []) if (p.lit && ITEMS[p.item]?.tap === 'tv') this.on.add((p.lit - 1) % 3);
    this.screens.update(dt, t, this.on);
  }
  private pack(p: { ids: Set<string>; meshes: THREE.Mesh[] }): void {
    for (const m of p.meshes) { m.geometry.dispose(); m.removeFromParent(); } p.meshes = [];
    const piles = new Map<Kind, { g: THREE.BufferGeometry; w: Pose; fit: boolean }[]>();
    for (const id of p.ids) { if (this.live.has(id)) continue; const i = this.item(id); if (!i) continue; const def = ITEMS[i.item]!; const w = this.pose(i); for (const [g, geo] of this.shapes(i.item, i.col, i.own)) { const k = this.kind(def, g, i.lit ?? 0); if (k === 'off') continue; const l = piles.get(k); const one = { g: geo, w, fit: def.id.startsWith('kit-') }; if (l) l.push(one); else piles.set(k, [one]); } }
    for (const [k, l] of piles) {
      const n = l.reduce((s, q) => s + q.g.attributes.position!.count, 0); const pos = new Float32Array(n * 3); const nor = new Int8Array(n * 4); const col = new Uint8Array(n * 4); const tv = k === 'art' || k === 'mine' || k.startsWith('screen'); const uv = tv ? new Float32Array(n * 2) : null; let a = 0; const loc = k === 'toy' ? new Int16Array(n * 4) : null; const dye = l.some((q) => q.g.attributes.dye) ? new Uint8Array(n * 4) : null;
      for (const { g, w, fit } of l) {
        const c = Math.round(Math.cos(w.rot * Math.PI / 2)); const s = Math.round(Math.sin(w.rot * Math.PI / 2)); const P = g.attributes.position!.array; const N = g.attributes.normal!.array; const m = g.attributes.position!.count; col.set(g.attributes.color!.array as Uint8Array, a * 4); if (dye) { const d = g.attributes.dye?.array as Uint8Array | undefined; if (d) dye.set(d, a * 4); else for (let i = a * 4 + 3, e = (a + m) * 4; i < e; i += 4) dye[i] = 255; }
        // A print stays on its thing wherever that goes. Kitchen units share one pattern instead, so a stone top runs on from unit to unit.
        if (loc) for (let i = 0; i < m; i++) { const j = (a + i) * 4; if (fit) loc[j + 3] = 1; else { loc[j] = P[i * 3]! * 4000; loc[j + 1] = P[i * 3 + 1]! * 4000; loc[j + 2] = P[i * 3 + 2]! * 4000; loc[j + 3] = 2 + w.rot; } }
        if (s && (fit || !loc)) for (let i = a * 4 + 3, e = (a + m) * 4; i < e; i += 4) { const f = col[i]!; if (f === 1) col[i] = 3; else if (f === 3) col[i] = 1; } if (uv && g.attributes.uv) uv.set(g.attributes.uv.array, a * 2);
        for (let i = 0; i < m; i++, a++) { const x = P[i * 3]!; const z = P[i * 3 + 2]!; pos[a * 3] = w.x + x * c + z * s; pos[a * 3 + 1] = w.y + P[i * 3 + 1]!; pos[a * 3 + 2] = w.z - x * s + z * c; const nx = N[i * 3]!; const nz = N[i * 3 + 2]!; nor[a * 4] = (nx * c + nz * s) * 127; nor[a * 4 + 1] = N[i * 3 + 1]! * 127; nor[a * 4 + 2] = (-nx * s + nz * c) * 127; }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (loc) g.setAttribute('loc', new THREE.BufferAttribute(loc, 4)); if (dye) g.setAttribute('dye', new THREE.BufferAttribute(dye, 4, true)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.skin(k)); if (k === 'glass') m.renderOrder = 3; if (k === 'halo') m.renderOrder = 4; p.meshes.push(m); this.root.add(m);
    }
  }
  /** Extra soft shadows, for things being carried: [x, z, half width, half depth, strength]. */
  extra: [number, number, number, number, number][] = [];
  private shade(): void {
    const S = this.shadows; S.begin();
    for (const p of this.state?.items ?? []) {
      const d = ITEMS[p.item]; if (!d || d.place === 'hang') continue; const l = this.live.get(p.id); let w = this.pose(p); let up = 0; let k = 1;
      if (l) { up = Math.max(0, l.o.position.y - w.y); w = { x: l.o.position.x, y: w.y, z: l.o.position.z, rot: w.rot }; k = l.o.visible ? Math.max(0, 1 - up * 0.9) * Math.min(1, l.o.scale.x) : 0; if (l.o.parent !== this.root) continue; }
      const turned = w.rot % 2; const hw = d.size[turned ? 2 : 0] / 2; const hd = d.size[turned ? 0 : 2] / 2;
      if (d.place === 'wall') { if (d.id.includes('garland') || d.size[1] < 0.45 && d.size[0] > 1.4) continue; const s = d.size; S.add(w.x + (w.rot === 1 ? 0.012 : w.rot === 3 ? -0.012 : 0), w.y - 0.05, w.z + (w.rot === 0 ? 0.012 : 0), s[0] / 2 * 0.94, s[1] / 2 * 0.94, w.rot * Math.PI / 2, 0.1, 0.15 * k, true); }
      else if (d.place === 'rug') S.add(w.x, 0.008, w.z, hw * 0.96, hd * 0.96, 0, 0.2, 0.09 * k);
      else S.add(w.x, w.y + 0.012, w.z, hw * 0.92, hd * 0.92, 0, Math.min(hw, hd) * 0.5, (d.place === 'small' ? 0.16 : 0.22) * k);
      if (d.place === 'floor' && !l) { const R = this.room; if (d.back && d.size[1] > 0.6) { if (w.z - hd < -R.d / 2 + 0.25) S.add(w.x, d.size[1] * 0.46, -R.d / 2 + 0.012, hw * 0.96, d.size[1] * 0.46, 0, 0.15, 0.13, true); if (w.x - hw < -R.w / 2 + 0.25) S.add(-R.w / 2 + 0.012, d.size[1] * 0.46, w.z, hd * 0.96, d.size[1] * 0.46, Math.PI / 2, 0.15, 0.11, true); if (w.x + hw > R.w / 2 - 0.25) S.add(R.w / 2 - 0.012, d.size[1] * 0.46, w.z, hd * 0.96, d.size[1] * 0.46, -Math.PI / 2, 0.15, 0.11, true); } }
    }
    for (const [x, z, a, b, k] of this.extra) S.add(x, 0.014, z, a, b, 0, Math.min(a, b) * 0.5, k); S.end();
  }
  dispose(): void { for (const id of [...this.live.keys()]) this.drop(id); for (const p of this.packs) for (const m of p.meshes) m.geometry.dispose(); for (const g of this.geos.values()) for (const q of g.values()) q.dispose(); this.screens.dispose(); this.shadows.mesh.geometry.dispose(); this.shadows.mesh.dispose(); (this.shadows.mesh.material as THREE.Material).dispose(); this.root.removeFromParent(); }
}
/** Turn a moving group on its hinge: 0 is closed, 1 is open. */
export function hinge(l: Live, k: number): void {
  for (const [g, h] of Object.entries(l.def.hinge ?? {})) { const m = l.parts.get(g); if (!m) continue; if (h.axis === 'slide') { m.position.z = h.to * k; continue; } m.rotation.set(0, 0, 0); m.rotation[h.axis] = h.to * k * D; const at = new THREE.Vector3(...h.at); m.position.copy(at).sub(at.clone().applyEuler(m.rotation)); }
}
