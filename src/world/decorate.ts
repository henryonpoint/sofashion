import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import kidsLooks from '../data/kids-looks.json';
import looks from '../data/looks.json';
import outdoor from '../data/looks-outdoor.json';
import { addItem, copyItem, editItem, History, moveItem, newId, removeItem, setSurface, turnItem } from '../game/commands';
import { autoPlace, buildLook, cleanRoom, clampFloor, fits, footprint, HANG_GAP, settleFloor, settleOnSurface, settleWall, SILL, sillTop, surfacesOf, wallFacing, type RoomLook } from '../game/placement';
import type { ItemDef, Placed, RoomDef, RoomState, Rot, Spot2, SurfaceKind, WallSide } from '../game/types';
import { STYLES } from '../game/styles';
import { store } from '../store';
import { calm } from '../view/calm';
import { ITEMS, slotsOf } from '../view/build';
import { Furniture, type Live } from '../view/furniture';
import { world as light } from '../view/material';
import { pick, slots } from '../view/openings';
import { Puffs, type Burst } from '../view/puffs';
import { Shell } from '../view/shell';
import type { Touch } from '../view/stage';
import { react, stopAll, whirl } from './reactions';
import type { Place, World } from './world';

/** Rooms side by side in one home. They share the floor to walk on, the lamps and the touches. `now` is the one she is in. */
export interface Home { rooms: Decorator[]; now: Decorator | null; /** Walls between rooms, and anything else in the way: middle, width, depth. */ walls: [x: number, z: number, w: number, d: number][] }
/** The light of the place, and what the ceiling light made of it. */
const amb = { base: new THREE.Color(1, 1, 1), done: new THREE.Color(-1, 0, 0), mood: new THREE.Color(1, 1, 1) };

/** One look per style, in the order of the style buttons. looks/<style>.json adds a style, or more rooms to one from looks.json; kids-looks.json has a children's room for each. */
export const LOOKS: RoomLook[] = ((): RoomLook[] => {
  const all = new Map((looks as unknown as RoomLook[]).map((l) => [l.style, l]));
  for (const l of Object.values(import.meta.glob<RoomLook>('../data/looks/*.json', { eager: true, import: 'default' }))) { const o = all.get(l.style); all.set(l.style, o ? { ...o, ...l, rooms: { ...o.rooms, ...l.rooms } } : { ...l, things: l.things ?? [] }); }
  const kids = kidsLooks as unknown as Record<string, NonNullable<RoomLook['rooms']>['kids']>;
  return STYLES.flatMap((s) => { const l = all.get(s.id); return l ? [{ ...l, name: s.name, ...(kids[s.id] ? { rooms: { kids: kids[s.id], ...l.rooms } } : {}) }] : []; });
})();
/** Ready-made balconies and terraces, with the thing on the picture. */
export const OUTDOOR_LOOKS = outdoor as unknown as (RoomLook & { pic: string })[];
export const priceOf = (d: ItemDef): number => d.price ?? 0;
/** Evenings at home are a little dimmer, so lamps show. */
const DUSK = new THREE.Color(0.8, 0.77, 0.9);
const WHITE = new THREE.Color(1, 1, 1);
const DUST = ['#fffaf6', '#ffe9f2', '#f3e6ff'];
interface Tween { t: number; secs: number; f: (k: number, l: Live) => void; then?: () => void }
type Spot = Omit<Placed, 'id' | 'item' | 'col' | 'lit'>;
interface Drag { id: string | null; item: string; col: number; live: Live; off: THREE.Vector2; ox: number; oy: number; spot: Spot | null; rot: Rot; face: Rot | null; free: THREE.Vector3; out: boolean; from: RoomState; spin: number; tick: string }
/** Smooth overshoot, for things landing. */
export const bounce = (k: number): number => calm() ? 1 : 1 + Math.sin(k * Math.PI * 2.4) * Math.exp(-k * 4.2) * 0.22;

/**
 * One decorated room: draws it, saves it, and lets it be changed by touch.
 * It takes any RoomDef and room id, so every home and office can use it.
 */
export class Decorator {
  state: RoomState; readonly furniture: Furniture; readonly shell: Shell; readonly puffs = new Puffs();
  on = false; sel: string | null = null;
  /** Set by the panel: something to show for a moment, such as not enough coins. */
  note: (n: { need?: number; full?: boolean }) => void = () => {};
  /** The middle of this room, and everything drawn in it. All sums below are from that middle. */
  readonly at: THREE.Vector3; readonly group = new THREE.Group(); private spots: World['extraLamps'] = [];
  /** The floating buttons, moved every frame. */
  bar: HTMLElement | null = null;
  private history = new History<RoomState>(); private subs = new Set<() => void>(); version = 0;
  private tweens = new Map<string, Tween>(); private waits: { t: number; f: () => void }[] = []; private drag: Drag | null = null; private press: { id: string | null; pan: boolean; x: number; y: number } | null = null;
  private zoom = 1; private mid = new THREE.Vector2(); private mark = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthTest: false })); private markKey = '';
  private known = new Set<string>(); private v = new THREE.Vector3(); private last = 0;

  constructor(readonly w: World, readonly p: Place, readonly room: RoomDef, readonly id: string, start: RoomState = room.start, readonly home: Home = { rooms: [], now: null, walls: [] }, outer = 'white') {
    this.at = new THREE.Vector3(room.at?.[0] ?? 0, 0, room.at?.[1] ?? 0); this.group.position.copy(this.at); home.rooms.push(this); home.now ??= this;
    this.state = cleanRoom(store.get().rooms[id] ?? start, ITEMS); this.state = { ...this.state, items: this.state.items.map((i) => (i.lit && ITEMS[i.item]!.tap === 'music' ? { ...i, lit: 0 } : i)) }; this.furniture = new Furniture(room); this.shell = new Shell(room, 'white', outer); this.shell.look(store.get().time);
    p.built.root.add(this.group); this.group.add(this.shell.root, this.furniture.root, this.puffs.mesh, this.mark); this.mark.visible = false; this.mark.renderOrder = 2;
    this.shell.set(this.state); this.furniture.set(this.state); this.after();
    p.on(`thing ${id}`, (t) => { const i = this.item(t.id.slice(this.id.length + 1)); if (i) react(this, i, ITEMS[i.item]!); });
    p.each((dt, t) => this.frame(dt, t)); p.leave(() => this.dispose()); this.play();
  }
  /** All rooms are there now: work out where she can walk and what she can reach. */
  ready(): void { this.lamps(); this.ground(); this.taps(); }
  /** True when a point of the place is in this room. */
  holds(x: number, z: number): boolean { return Math.abs(x - this.at.x) <= this.room.w / 2 && Math.abs(z - this.at.z) <= this.room.d / 2; }
  /** Tell the panel when something changed. */
  watch = (f: () => void): (() => void) => { this.subs.add(f); return () => this.subs.delete(f); };
  private tell(): void { this.version++; for (const f of this.subs) f(); }
  item = (id: string): Placed | undefined => this.state.items.find((i) => i.id === id);
  get canUndo(): boolean { return this.history.canUndo; }
  get canRedo(): boolean { return this.history.canRedo; }

  // ---------- Changing the room ----------
  /** Show and save a new state. `keep` adds an undo step. */
  apply(next: RoomState, keep = true, swap = true): void {
    if (keep) this.history.push(this.state); this.state = next; this.shell.set(next, swap); this.furniture.set(next); for (const [id, l] of this.furniture.live) if (!this.tweens.has(id) && l.o.parent === this.furniture.root) { const i = this.item(id); if (i) this.furniture.place(l.o, i); }
    store.set({ rooms: { ...store.get().rooms, [this.id]: next } }); this.after(); this.tell();
  }
  /** Small changes while playing, such as a lamp: saved, but not an undo step. */
  patch(id: string, q: Partial<Placed>): void { this.apply(editItem(this.state, id, q), false); }
  private after(): void { this.lamps(); this.ground(); if (!this.on) this.taps(); }
  private lamps(): void {
    const L = this.spots; L.length = 0;
    for (const i of this.state.items) { const d = ITEMS[i.item]; if (!d?.light || !i.lit || d.light.r === 0) continue; const q = this.furniture.pose(i); L.push({ at: new THREE.Vector3(q.x, q.y + d.light.y, q.z + (i.wall === 'back' ? 0.3 : 0)).add(i.wall === 'left' ? new THREE.Vector3(0.3, 0, 0) : i.wall === 'right' ? new THREE.Vector3(-0.3, 0, 0) : new THREE.Vector3()), col: d.light.col ?? (d.cols === 'neon' ? glowOf(i, d) : '#ffd9a0'), r: d.light.r ?? 3 }); }
// Many lamps share the light, so a room full of them glows instead of turning white.
    const n = L.length; const k = Math.min(1, 1.3 / n ** 0.75) * (store.get().time === 'day' ? 0.4 : store.get().time === 'sunset' ? 0.7 : 1); for (const l of L) l.col = `#${new THREE.Color(l.col).multiplyScalar(k).getHexString()}`;
    if (this.state.mood.id !== 'clear') L.push({ at: new THREE.Vector3(0, this.room.h - 0.2, 0.4), col: slots(pick('mood', this.state.mood.id), 0)[1]!, r: 5.5 });
    for (const l of L) l.at.add(this.at); this.w.extraLamps.splice(0, Infinity, ...this.home.rooms.flatMap((d) => d.spots));
  }
  /** Where people can walk now. */
  private ground(): void {
    const g = this.p.grid; g.clear(); for (const [x, z, w, d] of this.home.walls) g.block(x, z, w, d, 0, 0.1);
    for (const q of this.home.rooms) for (const i of q.state.items) { const d = ITEMS[i.item]!; if (i.on || i.wall || d.place === 'rug' || d.place === 'hang' || (d.place === 'small' && d.size[1] < 0.2)) continue; const [w, h] = footprint(d, i.rot); g.block(i.x + q.at.x, i.z + q.at.z, w, h, 0, 0.13); }
    if (!this.w.me || this.w.me.sitting) return; const m = this.w.me; if (!g.free(m.x, m.z) && this.holds(m.x, m.z)) { let best: Spot2 | null = null; let q = 1e9; for (let x = this.at.x - this.room.w / 2 + 0.2; x < this.at.x + this.room.w / 2; x += 0.25) for (let z = this.at.z - this.room.d / 2 + 0.3; z < this.at.z + this.room.d / 2; z += 0.25) { const e = (x - m.x) ** 2 + (z - m.z) ** 2; if (e < q && g.free(x, z)) { q = e; best = [x, z]; } } if (best) { const face = m.ry * 180 / Math.PI; m.put(best, face); if (this.on) m.act('laugh', 1); } }
  }
  /** Everything can also be reached with the keyboard and by screen readers. */
  private taps(): void {
    const X = this.at.x; const Z = this.at.z; for (const id of this.known) this.p.untap(`${this.id}/${id}`); this.known.clear(); const ok = this.reachable();
    for (const i of this.state.items) {
      const d = ITEMS[i.item]!; const q = this.furniture.pose(i); const [sw, sh, sd] = d.size; const lofty = d.place === 'wall' || d.place === 'hang'; this.known.add(i.id); const s = Math.sin(q.rot * Math.PI / 2); const c = Math.cos(q.rot * Math.PI / 2); const host = i.on && i.on !== SILL ? this.item(i.on) : undefined; const hd = host ? ITEMS[host.item]!.size[2] / 2 : 0; const hq = host ? this.furniture.pose(host) : q; const hs = Math.sin(hq.rot * Math.PI / 2); const hc = Math.cos(hq.rot * Math.PI / 2);
      const want: Spot2 = host ? [hq.x + hs * (hd + 0.35) + (Math.abs(hc) > 0.5 ? q.x - hq.x : 0), hq.z + hc * (hd + 0.35) + (Math.abs(hs) > 0.5 ? q.z - hq.z : 0)] : d.place === 'rug' || d.place === 'hang' ? [q.x, q.z] : [q.x + s * (sd / 2 + 0.38), q.z + c * (sd / 2 + 0.38)];
      // Beside it is better than in front of it, so she does not hide it.
      let stand: Spot2 = [want[0] + X, want[1] + Z]; let best = 1e9; for (const e of ok) { const k = (e[0] - X - want[0]) ** 2 + (e[1] - Z - want[1]) ** 2 + (host || lofty || d.place === 'rug' ? 0 : ((e[0] - X - q.x) ** 2 + (e[1] - Z - q.z) ** 2) * 0.15) + (d.tap !== 'seat' && d.place !== 'rug' && e[1] - Z > q.z && Math.abs(e[0] - X - q.x) < Math.min(0.55, sw / 2 + 0.25) ? 0.4 : 0); if (k < best) { best = k; stand = e; } }
      this.p.tap({ id: `${this.id}/${i.id}`, label: d.name, at: [X + q.x, d.place === 'wall' ? q.y - sh / 2 : d.place === 'hang' ? q.y - sh : q.y, Z + q.z], box: [sw, sh, sd], ry: q.rot * 90, stand, act: `thing ${this.id}` });
    }
  }
  private reachable(): Spot2[] {
    const g = this.p.grid; const out: Spot2[] = []; const seen = new Set<number>(); const c = g.cell; const at = (i: number, j: number): Spot2 => [g.x0 + (i + 0.5) * c, g.z0 + (j + 0.5) * c]; let s: [number, number] | null = null; let q = 1e9; const h = this.home.rooms[0]!; const sx = h.room.spawn[0] + h.at.x; const sz = h.room.spawn[1] + h.at.z;
    for (let i = 0; i < g.nx; i++) for (let j = 0; j < g.nz; j++) { const [x, z] = at(i, j); if (!g.free(x, z)) continue; const e = (x - sx) ** 2 + (z - sz) ** 2; if (e < q) { q = e; s = [i, j]; } } if (!s) return [[sx, sz]];
    const list = [s]; seen.add(s[1] * g.nx + s[0]); for (let n = 0; n < list.length; n++) { const [i, j] = list[n]!; out.push(at(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const u = i + a; const v = j + b; const k = v * g.nx + u; if (u < 0 || v < 0 || u >= g.nx || v >= g.nz || seen.has(k) || !g.free(...at(u, v))) continue; seen.add(k); list.push([u, v]); } } return out;
  }

  // ---------- Movement ----------
  /** Animate one thing (with whatever stands on it); it joins the room again afterwards. `k` runs 0 to 1. */
  play1(id: string, secs: number, f: (k: number, l: Live) => void, then?: () => void): void {
    const old = this.tweens.get(id); if (old) { this.tweens.delete(id); const l = this.furniture.live.get(id); if (l) old.f(1, l); old.then?.(); } const l = this.take(id); if (!l) { then?.(); return; } this.tweens.set(id, { t: 0, secs, f, ...(then ? { then } : {}) }); f(0, l);
  }
  /** Something later, forgotten if she leaves. */
  later(secs: number, f: () => void): void { this.waits.push({ t: secs, f }); }
  /** Things being eaten right now. */
  readonly eaten = new Set<string>();
  colours = (i: Placed): string[] => slots0(i).slice(0, 3);
  /** Everything that is still moving arrives at once. */
  finish(): void { this.waits = []; const l = [...this.tweens]; this.tweens.clear(); for (const [, q] of l) q.then?.(); this.waits = []; this.eaten.clear(); for (const id of [...this.furniture.live.keys()]) if (!this.busy.has(id)) this.furniture.settle(id); }
  /** Lift a thing out of the merged room, carrying its small things along. */
  take(id: string): Live | null {
    const l = this.furniture.lift(id); if (!l) return null;
    for (const k of this.state.items) if (k.on === id) { const c = this.furniture.lift(k.id); if (!c) continue; l.o.add(c.o); c.o.position.set(k.x, k.y, k.z); c.o.rotation.set(0, k.rot * Math.PI / 2, 0); c.o.scale.setScalar(1); }
    return l;
  }
  private busy = new Set<string>();
  /** Keep a thing separate, for a record that goes on spinning. */
  hold(id: string, on: boolean): void { if (on) { this.busy.add(id); this.take(id); } else { this.busy.delete(id); this.back(id); } }
  back(id: string): void { if (this.busy.has(id) || this.sel === id || this.tweens.has(id) || this.drag?.id === id) { const l = this.furniture.live.get(id); const i = this.item(id); if (l && i) this.furniture.place(l.o, i); return; } for (const k of this.state.items) if (k.on === id) this.furniture.settle(k.id); this.furniture.settle(id); }
  land(id: string, from = 0.5, secs = 0.55, quiet = false): void {
    const y = this.item(id) ? this.furniture.pose(this.item(id)!).y : 0; let hit = false;
    this.play1(id, secs, (k, l) => { const a = 0.32; const f = k < a && !calm() ? 1 - (k / a) ** 2 : 0; l.o.position.y = y + from * f; const b = k < a ? 1 : bounce((k - a) / (1 - a)); l.o.scale.set(2 - b, b, 2 - b); if (k >= a && !hit) { hit = true; if (!quiet) this.thump(id); } });
  }
  private thump(id: string): void { sfx.drop(); try { navigator.vibrate?.(8); } catch { /* fine */ } const i = this.item(id); const d = i && ITEMS[i.item]; if (!i || !d || d.place === 'wall' || d.place === 'hang') return; const q = this.furniture.pose(i); const [w, h] = footprint(d, q.rot as Rot); this.puffs.burst(this.v.set(q.x, q.y + 0.04, q.z), { cols: DUST, n: d.place === 'small' ? 7 : 14, box: [w / 2, 0.02, h / 2], out: 0.5, up: 0.35, size: d.place === 'small' ? 0.03 : 0.055, life: 0.5, fall: -0.05 }); }
  puff(at: THREE.Vector3, b: Burst): void { this.puffs.burst(at, b); }
  /** The middle top of a thing, in the room. */
  top(i: Placed, up = 0): THREE.Vector3 { const d = ITEMS[i.item]!; const q = this.furniture.pose(i); return new THREE.Vector3(q.x, q.y + (d.place === 'wall' ? d.size[1] / 2 : d.place === 'hang' ? -d.size[1] * 0.3 : d.size[1]) + up, q.z).add(d.place === 'wall' ? new THREE.Vector3(Math.sin(q.rot * Math.PI / 2) * 0.15, 0, Math.cos(q.rot * Math.PI / 2) * 0.15) : new THREE.Vector3()); }

  // ---------- Decorating ----------
  begin(): void {
    if (this.on) return; stopAll(this); this.on = true; this.zoom = 1; this.mid.set(0, 0); this.w.me.stand(); this.w.me.halt(); this.ground(); this.view(); this.tell();
    this.w.grab = { down: (p) => this.down(p), drag: (p, dx, dy) => this.moved(p, dx, dy), up: (p, c) => this.up(p, c), tap: (p) => this.tapped(p), pinch: (k) => { this.zoom = Math.min(3.2, Math.max(1, this.zoom * k)); this.view(); } };
  }
  end(): void { if (!this.on) return; if (this.drag) this.drop(true); this.select(null); this.on = false; this.w.focus = null; this.history.clear(); this.play(); this.after(); this.furniture.tidy(); this.tell(); store.set({}); }
  /** Taps outside decorating: pick by the real shape first, then let the world try. */
  private play(): void {
    this.w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: (p) => {
      if (this.w.busy) return false; let id = ''; let q = Infinity; for (const d of this.home.rooms) { const r = d.aim(p); const h = d.furniture.hit(r); const k = h ? h.at.distanceTo(r.ray.origin) : Infinity; if (k < q) { q = k; id = `${d.id}/${h!.id}`; } }
      if (!id) return false; this.w.use(id); return true;
    } };
  }
  /** Touches, seen from the middle of this room. */
  private aim(p: Touch): THREE.Raycaster { const r = this.w.aim(p); r.ray.origin.sub(this.at); return r; }
  private flat(p: Touch, y = 0): THREE.Vector3 | null { return this.w.floor(p, y)?.sub(this.at) ?? null; }
  /** Everything in view, however the screen is held. */
  private view(): void {
    const c = this.w.stage.canvas; const a = c.clientWidth / Math.max(1, c.clientHeight); const pitch = a < 1 ? 27 : 23; const s = Math.sin(pitch * Math.PI / 180); const q = Math.cos(pitch * Math.PI / 180); const R = this.room; const need = R.h * q + R.d * s; const all = Math.max(need + 0.75, (R.w + 0.5) / a); const tall = all / this.zoom;
    const mx = Math.max(0, (R.w + 0.7) / 2 - tall * a / 2); const my = Math.max(0, (need + 0.8) / 2 - tall / 2); this.mid.x = Math.min(mx, Math.max(-mx, this.mid.x)); this.mid.y = Math.min(my, Math.max(-my, this.mid.y));
    this.w.focus = { at: new THREE.Vector3(this.at.x + this.mid.x, (R.h / 2 * q + this.mid.y) / q + (a < 1 ? 0.12 : 0), this.at.z), tall, pitch, yaw: 0, ease: 9 };
  }
  select(id: string | null): void {
    const old = this.sel; if (old === id) return; this.sel = id; if (old) this.back(old); if (id && this.item(id)) { this.take(id); this.play1(id, 0.4, (k, l) => l.o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.06)); } this.markKey = ''; this.tell();
  }
  private point(x: number, y: number): Touch { return { x, y, moved: 0 }; }
  private screen(v: THREE.Vector3): THREE.Vector2 { const c = this.w.stage.canvas; const q = v.clone().add(this.at).project(this.w.cam); return new THREE.Vector2((q.x + 1) / 2 * c.clientWidth, (1 - q.y) / 2 * c.clientHeight); }
  private down(p: Touch): boolean {
    const h = this.furniture.hit(this.aim(p)); const d = h && ITEMS[this.item(h.id)!.item]!; const soft = !!d && d.place === 'rug' && this.sel !== h!.id; let id = h && !soft ? h.id : null;
    // Lifting something that carries the chosen thing would be a surprise: the chosen one wins when it is near the finger.
    if (this.sel && id !== this.sel) { const i = this.item(this.sel); if (i) { const s = this.screen(this.top(i, -ITEMS[i.item]!.size[1] / 2)); if (Math.hypot(s.x - p.x, s.y - p.y) < 30) id = this.sel; } }
    this.press = { id, pan: !id, x: p.x, y: p.y }; return true;
  }
  private moved(p: Touch, dx: number, dy: number): void {
    if (this.drag) { this.carry(p.x, p.y); return; } const q = this.press; if (!q) return;
    if (q.id) { if (p.moved < 9) return; this.lift(q.id, q.x, q.y); this.carry(p.x, p.y); return; }
    const m = this.w.focus!.tall / this.w.stage.canvas.clientHeight; this.mid.x -= dx * m; this.mid.y += dy * m; this.view();
  }
  private up(_p: Touch, cancelled: boolean): void { this.press = null; if (this.drag) { this.last = performance.now(); this.drop(cancelled); } }
  private tapped(p: Touch): boolean { if (performance.now() - this.last < 60) return true; const h = this.furniture.hit(this.aim(p)); sfx.tap(); this.select(h && h.id !== this.sel ? h.id : null); return true; }

  /** Start carrying something already in the room. */
  private lift(id: string, x: number, y: number): void {
    const i = this.item(id)!; const w = this.furniture.pose(i); this.tweens.delete(id); if (this.sel !== id) { const o = this.sel; this.sel = null; if (o) this.back(o); this.sel = id; this.tell(); } const l = this.take(id)!; if (l.o.parent !== this.furniture.root) this.furniture.root.add(l.o); this.furniture.place(l.o, i); const s = this.screen(this.v.set(w.x, w.y, w.z));
    this.drag = { id, item: i.item, col: i.col, live: l, off: new THREE.Vector2(s.x - x, s.y - y - 16), ox: 0, oy: 0, spot: { rot: i.rot, x: i.x, y: i.y, z: i.z, ...(i.wall ? { wall: i.wall } : {}), ...(i.on ? { on: i.on } : {}) }, rot: w.rot as Rot, face: wallFacing(this.room, w.x, w.z), free: l.o.position.clone(), out: false, from: this.state, spin: w.rot * Math.PI / 2, tick: '' }; sfx.pick(); this.tell();
  }
  /** Start carrying something new from the tray. Page coordinates. */
  bring(item: string, col: number, cx: number, cy: number): void {
    if (this.drag) this.drop(true); this.select(null); const d = ITEMS[item]!; const l = this.furniture.loose(item, col, d.light || d.tap === 'tv' ? 1 : 0); const r = this.w.stage.canvas.getBoundingClientRect(); const m = this.w.stage.canvas.clientHeight / this.w.focus!.tall; const h = d.place === 'wall' ? 0 : d.place === 'hang' ? -d.size[1] : d.size[1]; const lift = d.place === 'rug' ? 24 : 42;
    this.drag = { id: null, item, col, live: l, off: new THREE.Vector2(0, -lift + h * m / 2 * 0.92), ox: 0, oy: 0, spot: null, rot: 0, face: null, free: new THREE.Vector3(0, 0, 0), out: true, from: this.state, spin: 0, tick: '' }; l.o.visible = false; sfx.pick(); this.carryTo(cx - r.left, cy - r.top, true);
  }
  /** Page coordinates again. True while it is over the room. */
  follow(cx: number, cy: number): boolean { const r = this.w.stage.canvas.getBoundingClientRect(); this.carryTo(cx - r.left, cy - r.top); return !!this.drag && !this.drag.out; }
  letGo(cancel = false): void { if (this.drag) this.drop(cancel); }
  get dragging(): boolean { return !!this.drag; }
  /** Carrying something that already belongs to the room. */
  get moving(): boolean { return !!this.drag?.id; }
  get outside(): boolean { return !!this.drag?.out; }
  private carry(x: number, y: number): void { this.carryTo(x, y); }
  private finger = new THREE.Vector2();
  private carryTo(x: number, y: number, jump = false): void {
    const g = this.drag!; if (!g) return; const c = this.w.stage.canvas; this.finger.set(x, y); const out = x < 0 || y < 0 || x > c.clientWidth || y > c.clientHeight - (g.id ? 0 : 4); if (out !== g.out) { g.out = out; if (!out && !g.id) jump = true; this.tell(); }
    if (out && !g.id) { g.live.o.visible = false; return; } g.live.o.visible = true; const f = this.solve(g, x + g.off.x, y + g.off.y); if (f) { if (jump) { g.live.o.position.copy(f); g.live.o.scale.setScalar(0.5); } g.free.copy(f); }
    const s = g.spot; const tick = s ? `${s.on ?? s.wall ?? ''}${s.x.toFixed(2)},${s.y.toFixed(2)},${s.z.toFixed(2)}` : ''; if (tick !== g.tick) { if (g.tick && !out) sfx.snap(); g.tick = tick; }
  }
  /** Works out where a thing would go, and returns where to draw it meanwhile. */
  private solve(g: Drag, x: number, y: number): THREE.Vector3 | null {
    const d = ITEMS[g.item]!; const R = this.room; const S = this.state; const at = this.point(x, y); const me = g.id ?? undefined;
    if (d.place === 'wall') {
      if (R.open) return this.roam(g, at);
      const o = this.aim(at).ray; let side: WallSide = 'back'; let t = (-R.d / 2 - o.origin.z) / o.direction.z; let p = o.at(t, new THREE.Vector3());
      if (Math.abs(p.x) > R.w / 2) { side = p.x < 0 ? 'left' : 'right'; t = ((side === 'left' ? -1 : 1) * R.w / 2 - o.origin.x) / o.direction.x; p = o.at(t, p); }
      const s = settleWall(R, S, ITEMS, d, side, side === 'back' ? p.x : p.z, p.y, me); if (s.free) g.spot = { rot: 0, x: s.x, y: s.y, z: 0, wall: side }; g.rot = side === 'back' ? 0 : side === 'left' ? 1 : 3;
      const hy = Math.min(R.h - d.size[1] / 2, Math.max(d.size[1] / 2, p.y)); const lim = (side === 'back' ? R.w : R.d) / 2 - d.size[0] / 2; const u = Math.min(lim, Math.max(-lim, side === 'back' ? p.x : p.z)); return side === 'back' ? new THREE.Vector3(u, hy, -R.d / 2 + 0.12) : new THREE.Vector3((side === 'left' ? -1 : 1) * (R.w / 2 - 0.12), hy, u);
    }
    if (d.place === 'hang') { if (R.open) return this.roam(g, at); const p = this.flat(at, R.h - HANG_GAP); if (!p) return null; const [cx, cz] = clampFloor(R, d, g.rot, p.x, p.z); const s = settleFloor(R, S, ITEMS, d, g.rot, cx, cz, me); if (s.free) g.spot = { rot: g.rot, x: s.x, y: 0, z: s.z }; return new THREE.Vector3(Math.min(R.w / 2, Math.max(-R.w / 2, p.x)), R.h - HANG_GAP - 0.05, Math.min(R.d / 2, Math.max(-R.d / 2, p.z))); }
    if (d.place === 'small') {
      const o = this.aim(at).ray; let best: { on: string; s: ReturnType<typeof surfacesOf>[number]; lx: number; lz: number; p: THREE.Vector3; q: number; rot: number } | null = null;
      for (const id of [SILL, ...S.items.filter((i) => ITEMS[i.item]?.surfaces && i.id !== me && !i.on).map((i) => i.id)]) {
        const all = surfacesOf(R, S.items, ITEMS, id); const h = id === SILL ? { x: R.window.x, y: sillTop(R), z: -R.d / 2 + 0.13, rot: 0 } : this.furniture.pose(this.item(id)!); const c = Math.round(Math.cos(h.rot * Math.PI / 2)); const n = Math.round(Math.sin(h.rot * Math.PI / 2));
        for (const s of all) { if (!fits(d, 0, s, all)) continue; const t = (h.y + s.y - o.origin.y) / o.direction.y; if (t < 0) continue; const p = o.at(t, new THREE.Vector3()); const a = p.x - h.x; const b = p.z - h.z; const lx = a * c - b * n; const lz = a * n + b * c; const ex = Math.max(0, Math.abs(lx - s.x) - s.w / 2); const ez = Math.max(0, Math.abs(lz - s.z) - s.d / 2); if (ex > 0.12 || ez > 0.14) continue; const q = t + (ex + ez) * 4; if (!best || q < best.q) best = { on: id, s, lx, lz, p, q, rot: h.rot }; }
      }
      if (best) { const r = settleOnSurface(S, ITEMS, d, best.on, best.s, g.spot?.on === best.on ? g.spot.rot : 0, best.lx, best.lz, me); if (r.free) { g.spot = { on: best.on, rot: g.spot?.on === best.on ? g.spot.rot : 0, x: r.x, y: r.y, z: r.z }; g.rot = ((best.rot + g.spot.rot) % 4) as Rot; return best.p.setY(best.p.y + 0.06); } }
    }
    const p = this.flat(at); if (!p) return null;
    if (d.back) { const f = wallFacing(R, p.x, p.z, Math.max(...d.size) / 2 + 0.35); if (f !== null && f !== g.face) { g.rot = f; } if (f !== g.face) g.face = f; }
    if (d.place === 'rug') { const s = settleFloor(R, S, ITEMS, d, g.rot, p.x, p.z, me, 5); if (s.free) g.spot = { rot: g.rot, x: s.x, y: 0, z: s.z }; } else { const s = settleFloor(R, S, ITEMS, d, g.rot, p.x, p.z, me); if (s.free) g.spot = { rot: g.rot, x: s.x, y: 0, z: s.z }; }
    const [fw, fd] = footprint(d, g.rot); const a = Math.max(0, R.w / 2 - fw / 2); const b = Math.max(0, R.d / 2 - fd / 2); return new THREE.Vector3(Math.min(a, Math.max(-a, p.x)), d.place === 'rug' ? 0.05 : 0.13, Math.min(b, Math.max(-b, p.z)));
  }
  /** Pictures and ceiling lamps outdoors: they follow the finger, but there is nowhere to put them. */
  private roam(g: Drag, at: Touch): THREE.Vector3 | null { const p = this.flat(at, 1.2); if (!p) return null; const R = this.room; if (!g.id) g.spot = null; return new THREE.Vector3(Math.min(R.w / 2, Math.max(-R.w / 2, p.x)), 1.2, Math.min(R.d / 2, Math.max(-R.d / 2, p.z))); }
  /** No space left: say so kindly, and leave everything as it is. */
  private full(): void { sfx.nope(); if (this.w.me && !this.w.me.sitting) this.w.me.act('laugh', 1); this.note({ full: true }); const id = this.sel; if (id && this.item(id)) { const x = this.furniture.pose(this.item(id)!).x; this.play1(id, 0.4, (k, l) => { l.o.position.x = x + (calm() ? 0 : Math.sin(k * Math.PI * 6) * (1 - k) * 0.05); }); } this.tell(); }
  private drop(cancel: boolean): void {
    const g = this.drag!; this.drag = null; this.furniture.extra = []; const d = ITEMS[g.item]!;
    if (g.id) {
      if (cancel || !g.spot) { this.back(g.id); this.tell(); return; } if (g.out) { this.putAway(g.id); return; }
      const now = g.live.o.position.y; const s = { ...g.spot, rot: d.place === 'wall' ? 0 : g.spot.rot } as Spot; const i = this.item(g.id)!; const same = i.x === s.x && i.z === s.z && i.y === s.y && i.on === s.on && i.wall === s.wall && i.rot === s.rot; if (!same) this.apply(moveItem(this.state, g.id, s)); const w = this.furniture.pose(this.item(g.id)!); this.furniture.place(g.live.o, this.item(g.id)!); this.glide(g.id, g.free, Math.max(0.06, now - w.y)); this.tell(); return;
    }
    this.furniture.free(g.live); if (cancel || g.out) { sfx.nope(); this.tell(); return; } if (!g.spot) { this.full(); return; } this.put(g.item, g.col, g.spot, g.free);
  }
  /** From where the finger let go to where it belongs, then a bounce. */
  private glide(id: string, from: THREE.Vector3, up: number): void {
    const w = this.furniture.pose(this.item(id)!); const wall = ITEMS[this.item(id)!.item]!.place === 'wall' || ITEMS[this.item(id)!.item]!.place === 'hang'; let hit = false; const a = 0.24;
    this.play1(id, 0.55, (k, l) => { const f = k < a ? 1 - (k / a) ** 2 : 0; l.o.position.set(w.x + (from.x - w.x) * f, wall ? w.y + (from.y - w.y) * f : w.y + up * f, w.z + (from.z - w.z) * f); const b = k < a ? 1.03 : bounce((k - a) / (1 - a)); if (wall) l.o.scale.setScalar(2 - b); else l.o.scale.set(2 - b, b, 2 - b); if (k >= a && !hit) { hit = true; this.thump(id); } });
  }
  /** Put a new thing in the room, paying for it the first time. */
  private put(item: string, col: number, spot: Spot, from?: THREE.Vector3): boolean {
    const d = ITEMS[item]!; const cost = priceOf(d); const paid = cost > 0 && !store.has(`item:${item}`, cost); if (!store.buy(`item:${item}`, cost)) { sfx.nope(); this.note({ need: cost }); this.tell(); return false; } if (paid) sfx.coin();
    const id = newId(); const n: Placed = { id, item, col, ...spot, ...(d.light || d.tap === 'tv' ? { lit: 1 } : {}) }; this.apply(addItem(this.state, n)); this.sel = null; if (from) this.glide(id, from, 0.13); else this.land(id, d.place === 'hang' ? 0.4 : 0.8); this.select(id); return true;
  }
  /** Tapping a tray picture finds a good place by itself. */
  add(item: string, col: number): void { const spot = autoPlace(this.room, this.state, ITEMS, ITEMS[item]!); if (!spot) { this.full(); return; } this.put(item, col, spot); }
  turn(): void {
    const id = this.sel; const i = id && this.item(id); if (!id || !i || i.wall) return; const a = this.furniture.pose(i); const next = turnItem(this.room, this.state, ITEMS, id); if (next === this.state) { this.full(); return; } this.apply(next); const b = this.furniture.pose(this.item(id)!); sfx.pop();
    this.play1(id, 0.32, (k, l) => { const e = 1 - (1 - k) ** 3; l.o.rotation.y = (b.rot - (1 - e)) * Math.PI / 2; l.o.position.set(a.x + (b.x - a.x) * e, b.y + Math.sin(k * Math.PI) * 0.08, a.z + (b.z - a.z) * e); });
  }
  colour(col: number): void { const id = this.sel; if (!id || this.item(id)?.col === col) return; this.apply(editItem(this.state, id, { col })); sfx.pop(); this.play1(id, 0.4, (k, l) => l.o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.08)); this.puffs.burst(this.top(this.item(id)!), { cols: slots0(this.item(id)!), n: 10, up: 0.7, out: 0.6, size: 0.04 }); }
  copy(): void { const id = this.sel; if (!id) return; const r = copyItem(this.room, this.state, ITEMS, id); if (!r) { this.full(); return; } this.apply(r.room); this.sel = null; this.back(id!); this.land(r.id); this.select(r.id); }
  putAway(id = this.sel): void {
    const i = id && this.item(id); if (!i || !id) return; if (i.item === 'moving-box') { this.drag = null; this.sel = null; this.back(id); this.tell(); this.unpack(id); return; } const at = this.top(i, -ITEMS[i.item]!.size[1] / 2); this.tweens.delete(id); if (this.sel === id) this.sel = null; this.furniture.settle(id);
    this.apply(removeItem(this.state, id)); sfx.undo(); this.puffs.burst(at, { cols: DUST, n: 16, up: 0.6, out: 0.7, size: 0.06, fall: 0 });
  }
  undo(): void { const s = this.history.undo(this.state); if (s) this.jump(s); }
  redo(): void { const s = this.history.redo(this.state); if (s) this.jump(s); }
  private jump(s: RoomState): void {
    sfx.undo(); this.select(null); this.finish(); const was = new Map(this.state.items.map((i) => [i.id, i])); this.apply(s, false);
    const changed = s.items.filter((i) => { const o = was.get(i.id); return !o || o.x !== i.x || o.z !== i.z || o.y !== i.y || o.rot !== i.rot || o.col !== i.col || o.on !== i.on || o.wall !== i.wall; }).filter((i) => !i.on || !s.items.some((q) => q.id === i.on)); for (const i of changed.slice(0, 40)) this.land(i.id, 0.12, 0.35, true);
  }
  paint(k: SurfaceKind, id: string, col: number): void { const s = this.state[k]; if (s.id === id && s.col === col) return; this.apply(setSurface(this.state, k, id, col)); sfx.shuffle(); if (k === 'curtain') this.shell.curtain = 1; }
  /** A whole lovely room in one tap. Everything drops in one after another. */
  look(l: RoomLook): void {
    this.select(null); this.finish(); for (const i of this.state.items) if (!i.on && Math.random() < 0.5) this.puffs.burst(this.top(i, -0.2), { cols: DUST, n: 3, size: 0.06, fall: 0 });
    const seed = newId(); const next = buildLook(l, this.room, ITEMS, (n) => `${seed}-${n}`); this.apply(next); sfx.shuffle(); let n = 0;
    for (const i of next.items) { if (i.on && i.on !== SILL) continue; const live = this.take(i.id); if (live) live.o.visible = false; const wait = 0.12 + n++ * 0.055; this.later(wait, () => { const q = this.furniture.live.get(i.id); if (!q) return; q.o.visible = true; this.land(i.id, 0.9, 0.5, n % 2 === 0); }); } this.later(0.3 + n * 0.055, () => { sfx.star(); if (this.w.me && !this.w.me.sitting) this.w.me.act('cheer', 1.6); });
  }
  /** Open a moving box: everything in it hops to its place. */
  unpack(id: string): void {
    const i = this.item(id); const b = i && this.room.boxes.find((q) => q.id === id); if (!i) return; const at = this.furniture.pose(i); let s = removeItem(this.state, id); const got: string[] = [];
    for (const t of b?.items ?? []) { const d = ITEMS[t.item]; if (!d) continue; let n: Placed = { ...t, id: newId() }; if (d.light && n.lit === undefined) n.lit = 1; if (n.wall) { const q = settleWall(this.room, s, ITEMS, d, n.wall, n.x, n.y); if (!q.free) continue; n = { ...n, x: q.x, y: q.y }; } else if (d.place === 'small' || n.on) { const q = autoPlace(this.room, s, ITEMS, d); if (!q) continue; const { on: _, wall: __, ...rest } = n; n = { ...rest, ...q }; } else if (d.place === 'rug') n = { ...n }; else { const q = settleFloor(this.room, s, ITEMS, d, n.rot, n.x, n.z, undefined, 6); if (!q.free) continue; n = { ...n, x: q.x, z: q.z }; } s = addItem(s, n); got.push(n.id); }
    this.apply(s); sfx.sparkle(); this.puffs.burst(this.v.set(at.x, 0.55, at.z), { cols: ['#ff9ec4', '#ffd95e', '#9be8cc', '#8fd3ff', '#cdb1ff'], n: 40, up: 2.2, out: 1, size: 0.045, life: 1.3, flat: true });
    got.forEach((k, n) => { const live = this.take(k); if (live) live.o.visible = false; this.later(n * 0.22, () => { const q = this.item(k); if (!q || !this.furniture.live.get(k)) return; this.furniture.live.get(k)!.o.visible = true; const w = this.furniture.pose(q); let hit = false; sfx.pop(); this.play1(k, 0.95, (t, l) => { const f = Math.min(1, t / 0.62); const e = f; l.o.position.set(at.x + (w.x - at.x) * e, 0.3 + (w.y - 0.3) * e + (calm() ? 0 : Math.sin(f * Math.PI) * 1.25), at.z + (w.z - at.z) * e); const c = f < 1 ? 0.25 + f * 0.75 : 1; const z = f < 1 ? 1 : bounce((t - 0.62) / 0.38); l.o.scale.set(c * (2 - z), c * z, c * (2 - z)); if (f >= 1 && !hit) { hit = true; this.thump(k); } }); }); });
  }

  // ---------- Every frame ----------
  private frame(dt: number, t: number): void {
    const time = store.get().time; if (time !== this.lit) { this.lit = time; this.shell.look(time); this.lamps(); } const saved = store.get().rooms[this.id]; if (saved && saved !== this.state && !this.drag) { this.state = cleanRoom(saved, ITEMS); this.apply(this.state, false, false); }
    for (const q of [...this.waits]) if ((q.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(q), 1); q.f(); }
    for (const [id, q] of [...this.tweens]) { q.t += dt; const l = this.furniture.live.get(id); if (!l) { this.tweens.delete(id); continue; } const k = Math.min(1, q.t / q.secs); q.f(k, l); if (k >= 1 && this.tweens.get(id) === q) { this.tweens.delete(id); this.back(id); q.then?.(); } }
    const g = this.drag;
    if (g) {
      const o = g.live.o; const e = 1 - Math.exp(-dt * 26); o.position.lerp(g.free, e); const want = g.rot * Math.PI / 2; let a = (want - g.spin) % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; g.spin += a * (1 - Math.exp(-dt * 14)); o.rotation.y = g.spin; o.scale.setScalar(o.scale.x + (1.05 - o.scale.x) * e);
      if (o.visible && ITEMS[g.item]!.place === 'floor') { const [w, d] = footprint(ITEMS[g.item]!, g.rot); if (!g.id) this.furniture.extra = [[o.position.x, o.position.z, w / 2, d / 2, 0.16]]; }
      // Near the edge of the picture, the room slides along when zoomed in.
      if (this.zoom > 1.01 && !g.out) { const c = this.w.stage.canvas; const k = dt * 1.6; const x = this.finger.x; const y = this.finger.y; if (x < 44) this.mid.x -= k; if (x > c.clientWidth - 44) this.mid.x += k; if (y < 60) this.mid.y += k; if (y > c.clientHeight - 30) this.mid.y -= k; this.view(); this.carryTo(x, y); }
    }
    if (this.on) { const c = this.w.stage.canvas; const k = c.clientWidth * 4096 + c.clientHeight; if (k !== this.seen) { this.seen = k; this.view(); } }
    if (!this.on && !this.home.now?.on && this.home.now !== this && this.w.me && this.holds(this.w.me.x, this.w.me.z)) this.home.now = this;
    this.marker(t); whirl(this, dt, t); this.shell.update(dt); this.furniture.update(dt, t); this.puffs.update(dt); if (this.home.now === this) this.tint(dt, t); this.place();
  }
  private seen = 0; private lit = '';
  /** The soft outline on the floor or wall that shows where it will go. */
  private marker(t: number): void {
    const g = this.drag; const i = !g && this.on && this.sel ? this.item(this.sel) : undefined; const s = g ? (g.out ? null : g.spot) : i ?? null; const item = g?.item ?? i?.item; if (!s || !item) { this.mark.visible = false; return; }
    const d = ITEMS[item]!; const w = this.furniture.pose({ id: '~', item, col: 0, ...s }); const wall = d.place === 'wall'; const [a, b] = wall ? [d.size[0], d.size[1]] : [d.size[0], d.size[2]]; const key = `${a}|${b}`; if (key !== this.markKey) { this.markKey = key; this.mark.geometry.dispose(); this.mark.geometry = rounded(a + 0.1, b + 0.1); }
    this.mark.visible = true; this.mark.position.set(w.x, wall ? w.y : d.place === 'hang' ? 0.03 : w.y + 0.03, w.z); this.mark.rotation.set(wall ? 0 : -Math.PI / 2, wall ? w.rot * Math.PI / 2 : 0, wall ? 0 : w.rot * Math.PI / 2, 'YXZ'); if (wall) this.mark.translateZ(0.02);
    const m = this.mark.material as THREE.MeshBasicMaterial; m.color.set(g ? '#ffffff' : '#ff5a92'); m.opacity = g ? 0.6 : 0.5 + Math.sin(t * 4) * 0.14;
  }
  private tint(dt: number, t: number): void {
    const c = light.uAmbient.value; if (!c.equals(amb.done)) amb.base.copy(c); const m = this.state.mood; const [a] = slots(pick('mood', m.id), 0); const q = new THREE.Color(a!); const night = store.get().time === 'night'; if (m.id === 'party') q.setHSL(calm() ? 0.93 : (t * 0.12) % 1, 0.75, 0.84); q.lerp(WHITE, 0.2); if (night && !this.room.open) q.multiply(DUSK); amb.mood.lerp(q, 1 - Math.exp(-dt * 6)); amb.done.copy(amb.base).multiply(amb.mood); c.copy(amb.done);
    if (m.id === 'party') { const l = this.spots.at(-1); if (l) l.col = `#${new THREE.Color().setHSL(calm() ? 0.93 : (t * 0.25) % 1, 0.9, 0.65).multiplyScalar(0.6).getHexString()}`; }
  }
  /** Keep the floating buttons by the chosen thing, always on the screen. */
  private place(): void {
    const el = this.bar; if (!el) return; const i = this.on && this.sel && !this.drag ? this.item(this.sel) : undefined; if (!i) { el.style.visibility = 'hidden'; return; } const d = ITEMS[i.item]!; const c = this.w.stage.canvas; const w = el.offsetWidth; const h = el.offsetHeight; const a = this.screen(this.top(i)); const b = this.screen(this.top(i, -d.size[1])); let y = Math.min(a.y, b.y) - h - 12; if (y < 64) { y = Math.max(a.y, b.y) + 14; if (y + h > c.clientHeight - 8) y = Math.max(64, c.clientHeight - h - 8); }
    const x = Math.min(c.clientWidth - w - 8, Math.max(8, a.x - w / 2)); el.style.visibility = 'visible'; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  dispose(): void { stopAll(this); this.on = false; this.w.extraLamps.length = 0; this.w.grab = null; this.w.focus = null; this.furniture.dispose(); this.shell.dispose(); this.puffs.dispose(); this.mark.geometry.dispose(); (this.mark.material as THREE.Material).dispose(); this.group.removeFromParent(); if (light.uAmbient.value.equals(amb.done)) light.uAmbient.value.copy(amb.base); amb.done.setRGB(-1, 0, 0); this.subs.clear(); }
}
const glowOf = (i: Placed, d: ItemDef): string => slots0(i, d)[0]!;
const slots0 = (i: Placed, d = ITEMS[i.item]!): string[] => slotsOf(d, i.col).filter((c) => c.startsWith('#'));
/** A rounded frame with a faint middle. */
function rounded(w: number, h: number): THREE.BufferGeometry {
  const f = (a: number, b: number, r: number): THREE.Shape => { const s = new THREE.Shape(); const x = a / 2; const y = b / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const r = Math.min(0.14, w / 3, h / 3); const o = f(w, h, r); o.holes.push(new THREE.Path(f(w - 0.07, h - 0.07, r * 0.75).getPoints(6))); return new THREE.ShapeGeometry(o, 6);
}
