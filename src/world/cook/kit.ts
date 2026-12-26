import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { formOf, inkOf, type Task, type Zone } from '../../game/cooking';
import type { Part } from '../../game/types';
import { buildProp, ITEMS } from '../../view/build';
import { calm } from '../../view/calm';
import { piece, whole } from '../../view/food-parts';
import { backroom, type Backroom } from '../backroom';
import type { Decorator } from '../decorate';
import type { Place, World } from '../world';
import { Bits, solid } from './bits';
import { Goo, type GooOptions } from './goo';
import { Hum, snd } from './sound';
import { Steam } from './steam';
import { blend, BOTTLE, PREP, TOOLS, VESSELS, type VesselShape } from './things';

/** A point on the counter, measured from the middle of the board, the pan or the oven window. */
export interface P { x: number; z: number }
/** One step while it is being done. `guide` is a finger that does it well: the picture hint follows it, and so does the automatic cook. */
export interface Act { down?(p: P): void; drag?(p: P, dx: number, dz: number, dt: number): void; up?(p: P): void; tick?(dt: number, t: number): void; guide(t: number): [x: number, z: number, down: boolean]; pick?(id: string): void; /** She has had enough, or the step is over: put away what only belongs to it. */ end?(): void; ready?(): boolean; care(): number }
export type Make = (k: Kit, t: Task, done: () => void) => Act;
export const TOP = 0.92; const FIRE = 0.026;
export const rand = (a: number, b: number): number => a + Math.random() * (b - a); export const ease = (k: number): number => k * k * (3 - 2 * k);
const V = new THREE.Vector3(); const M = new THREE.Matrix4();

/** One of these per place, however often she cooks there, since a place only forgets its frames when she leaves. */
const shared = new WeakMap<Place, { room: Backroom; steps: Set<(dt: number, t: number) => void> }>();
export function engine(w: World, p: Place): { room: Backroom; steps: Set<(dt: number, t: number) => void> } { let e = shared.get(p); if (!e) { const steps = new Set<(dt: number, t: number) => void>(); e = { room: backroom(w, p), steps }; shared.set(p, e); p.each((dt, t) => { for (const f of [...steps]) f(dt, t); }); } return e; }

/** A bowl, pan, plate or board with whatever is in it. */
export class Vessel {
  readonly o = new THREE.Group(); goo: Goo | null = null; readonly bits: Bits[] = []; readonly shape: VesselShape; level = 0; want = 0; /** Other things in it, such as eggs. */ readonly more: THREE.Object3D[] = []; heat = 0; private hook: ((x: number, z: number) => number) | null = null; top: THREE.Object3D | null = null;
  constructor(readonly k: Kit, readonly type: string, to: THREE.Object3D) { this.shape = VESSELS[type]!(); this.o.add(k.make(this.shape.parts)); to.add(this.o); k.vessels.add(this); }
  get R(): number { return this.shape.R; }
  /** The height food lies at. */
  floor = (x: number, z: number): number => { if (this.hook) return this.hook(x, z); const s = this.shape; const r = Math.min(1, (x * x + z * z) / (s.R * s.R)); const y = s.y + s.rise * r * r; return this.goo && this.goo.covered(x, z) ? Math.max(y, this.level + this.goo.at(x, z) - 0.009) : y; };
  /** Lay things on top of something else instead. */
  onto(f: ((x: number, z: number) => number) | null): void { this.hook = f; }
  pool(col: string, level = 0.3, o: GooOptions = {}): Goo { if (!this.goo) { this.goo = new Goo(this.R * (this.shape.rise > 0.03 ? 0.96 : 1.02), col, o); this.o.add(this.goo.mesh); this.level = this.want = this.shape.y + (o.mask ? 0.002 : 0.004); this.lift(); } this.want = Math.max(this.want, this.shape.y + (this.shape.deep - this.shape.y) * level); return this.goo; }
  add(b: Bits): Bits { this.bits.push(b); this.o.add(b.mesh); return b; }
  find(id: string): Bits | undefined { return this.bits.find((b) => b.id === id); }
  /** Food cooks and takes on color. */
  cook(k: number, col?: string, much = 0): void { for (const b of this.bits) b.look(Math.max(b.k, k), col, much); }
  /** A spoon goes through at x,z. */
  stir(x: number, z: number, dx: number, dz: number, dt: number, r = 0.04, hop = 0): void {
    this.goo?.push(x, z, dx, dz, r * 1.25, dt); const len = Math.hypot(dx, dz); if (len < 1e-4) return; const f = Math.min(1.4, len / Math.max(dt, 0.008)) / len;
    for (const b of this.bits) for (const q of b.list) { const ox = q.x - x; const oz = q.z - z; const d = Math.hypot(ox, oz); if (d > r + b.r * 0.6) continue; const w = 1 - d / (r + b.r * 0.6); q.vx += (dx * f * 0.95 - q.vx) * w * 0.6 + ox / (d + 0.01) * w * 0.12; q.vz += (dz * f * 0.95 - q.vz) * w * 0.6 + oz / (d + 0.01) * w * 0.12; if (hop && Math.random() < w * 0.22) { q.vy = Math.max(q.vy, hop * rand(0.5, 1)); q.w.set(rand(-9, 9), rand(-5, 5), rand(-9, 9)); } q.still = false; }
  }
  private lift(): void { const g = this.goo; if (!g) return; const s = this.shape; g.mesh.position.y = this.level; if (s.rise > 0.03) { const k = Math.min(1, 0.62 + 0.4 * Math.sqrt(Math.max(0, (this.level - s.y) / (s.deep - s.y)))); g.mesh.scale.set(k, 1, k); } }
  step(dt: number): void { const g = this.goo; if (g) { if (Math.abs(this.want - this.level) > 1e-4) { this.level += (this.want - this.level) * (1 - Math.exp(-dt * 4)); this.lift(); for (const b of this.bits) for (const q of b.list) q.still = false; } g.step(dt); } for (const b of this.bits) { b.part(dt, this.hook ? 0 : 1); b.step(dt, this.floor, this.R * (this.shape.rise > 0.03 ? 0.93 : 1), g && !g.o.mask ? 3.2 : 7); } }
  /** Everything out of it. */
  empty(): void { this.goo?.dispose(); this.goo = null; for (const b of this.bits) b.dispose(); this.bits.length = 0; for (const o of this.more) this.k.drop(o); this.more.length = 0; this.level = this.want = this.shape.y; }
  dispose(): void { this.empty(); this.k.vessels.delete(this); this.k.drop(this.o); }
}

/** An ingredient waiting at the back of the counter: cut up in a small bowl, or as it was bought. */
interface Holder { id: string; o: THREE.Group; bits: Bits | null; at: THREE.Vector3 }
/** What she is making on the counter, from dough to the finished plate. */
export interface Work { kind: 'dough' | 'sheet' | 'rounds' | 'tray' | 'plate' | 'dish'; o: THREE.Group; v: Vessel | null; items: THREE.Group[]; /** Shape and color for the next steps. */ shape: string; col: string; R: number }

/** The counter she cooks at, everything on it, and small helpers. Whatever is made here is gone when she is done. */
export class Kit {
  readonly root = new THREE.Group(); readonly spot: Record<Zone, THREE.Group> = { work: new THREE.Group(), fire: new THREE.Group(), oven: new THREE.Group() }; readonly door = new THREE.Group(); readonly own = new Set<THREE.Object3D>(); readonly vessels = new Set<Vessel>(); readonly prep = new Map<string, Holder>(); readonly peeled = new Set<string>();
  readonly X: number; readonly Z: number; readonly steam = new Steam(); readonly fx; readonly hums = { sizzle: new Hum('sizzle'), boil: new Hum('boil'), whir: new Hum('whir'), fire: new Hum('fire') };
  /** The whole recipe, to know what comes next. */ plan: Task[] = []; /** Sauces and pastes made earlier, waiting for the pan. */ readonly sauces: string[] = []; bowl: Vessel | null = null; pan: Vessel | null = null; board: Vessel | null = null; work: Work | null = null; /** What she has made and not used yet, by name, and its color. */ readonly made = new Map<string, { n: number; col: string }>(); /** The color of the last thing she mixed or cooked, for fillings and sauces. */ last = '#f5e6c8'; zone: Zone = 'work'; flame = 0; private flames: THREE.Group; private glow: THREE.Group; warm = 0;
  private waits: { t: number; f: () => void }[] = []; private runs: { t: number; T: number; f: (k: number) => void; end?: (() => void) | undefined }[] = []; private tool: { o: THREE.Group; name: string; x: number; y: number; z: number } | null = null; quiet = false; progress: (k: number) => void = () => {}; private slot = 0; colour: { body: string; top: Part };
  constructor(readonly d: Decorator, readonly e: ReturnType<typeof engine>) {
    this.fx = e.room.fx; this.X = d.at.x; this.Z = d.at.z + d.room.d / 2 - 0.62; this.root.position.set(this.X, 0, this.Z); d.p.built.root.add(this.root); this.root.add(...Object.values(this.spot), this.door); this.spot.work.position.set(-0.42, TOP, 0.02); this.spot.fire.position.set(0.42, TOP + FIRE, 0.01); this.spot.oven.position.set(0.42, 0.335, 0.06); this.door.position.set(0.42, 0.2, 0.372); d.p.built.root.add(this.steam.mesh);
    this.colour = suit(d); this.make(station(this.colour.body, this.colour.top), this.root); this.make(DOOR(this.colour.body), this.door); this.glow = this.make([{ s: 'box', d: [0.56, 0.44, 0.01], p: [0.42, 0.24, -0.17], c: '#ff9d45', r: 0, g: 'glow' }, { s: 'box', d: [0.5, 0.008, 0.02], p: [0.42, 0.655, 0.1], c: '#fff0b8', r: 0, g: 'glow' }], this.root); this.glow.visible = false;
    this.flames = this.make([...Array.from({ length: 18 }, (_, i): Part => { const a = i / 18 * 6.283; return { s: 'cone', d: [0.008, 0.026], p: [Math.cos(a) * 0.082, 0, Math.sin(a) * 0.082], c: '#5fb4ff', g: 'glow', n: 6 }; }), ...Array.from({ length: 18 }, (_, i): Part => { const a = (i + 0.5) / 18 * 6.283; return { s: 'cone', d: [0.005, 0.017], p: [Math.cos(a) * 0.082, 0, Math.sin(a) * 0.082], c: '#ffb35e', g: 'glow', n: 5 }; })], this.root); this.flames.position.set(0.42, TOP + 0.008, 0.01); this.flames.visible = false;
  }
  // ---------- making and throwing away ----------
  make(parts: Part[], to?: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Group { const o = buildProp({ parts }); o.position.set(x, y, z); to?.add(o); this.own.add(o); return o; }
  drop(o: THREE.Object3D | null | undefined): void { if (!o) return; o.traverse((m) => { if (m instanceof THREE.Mesh) { (m.geometry as THREE.BufferGeometry).dispose(); if (m instanceof THREE.InstancedMesh) m.dispose(); } this.own.delete(m); }); o.removeFromParent(); }
  mesh(g: THREE.BufferGeometry, like: THREE.Group, to: THREE.Object3D): THREE.Mesh { const m = new THREE.Mesh(g, (like.children[0] as THREE.Mesh).material); to.add(m); this.own.add(m); return m; }
  later(t: number, f: () => void): void { this.waits.push({ t, f }); }
  run(secs: number, f: (k: number) => void, end?: () => void): void { this.runs.push({ t: 0, T: Math.max(0.01, secs), f, end }); f(0); }
  dispose(): void {
    for (const v of [...this.vessels]) v.dispose(); for (const h of this.prep.values()) h.bits?.dispose(); this.prep.clear(); for (const h of Object.values(this.hums)) h.stop(); this.waits.length = this.runs.length = 0; for (const o of [...this.own]) this.drop(o); this.steam.dispose(); this.root.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); this.root.removeFromParent();
  }
  /** Where something on the counter is in the world. */
  world(zone: Zone, x: number, y: number, z: number): THREE.Vector3 { const p = this.spot[zone].position; return new THREE.Vector3(this.X + p.x + x, p.y + y, this.Z + p.z + z); }
  burst(x: number, y: number, z: number, o: Parameters<Backroom['fx']['burst']>[1] = {}, zone = this.zone): void { this.fx.burst(this.world(zone, x, y, z), { size: 0.022, up: 0.7, out: 0.4, fall: 2.6, secs: 0.6, n: 8, ...o }); }
  puff(x: number, y: number, z: number, out = 0.05, k = 0.3, s = 0.13): void { const v = this.world(this.zone, x, y, z); this.steam.puff(v.x, v.y, v.z, out, k, s); }
  jump(o: THREE.Object3D | null | undefined, k = 0.12): void { if (o) this.fx.jump(o, k); }
  /** Something appears with a small bounce. */
  pop(o: THREE.Object3D, secs = 0.3): void { this.run(secs, (k) => o.scale.setScalar(Math.max(0.01, k < 0.7 ? ease(k / 0.7) * 1.12 : 1.12 - 0.12 * ease((k - 0.7) / 0.3)))); }
  away(o: THREE.Object3D, secs = 0.22, then?: () => void): void { const s = o.scale.x; this.run(secs, (k) => o.scale.setScalar(Math.max(0.001, s * (1 - k * k))), () => { o.visible = false; then?.(); }); }
  /** In an arc from where it is to somewhere else. */
  fly(o: THREE.Object3D, to: THREE.Vector3, secs = 0.45, high = 0.12, then?: () => void): void { const a = o.position.clone(); this.run(secs, (k) => { const e = ease(k); o.position.lerpVectors(a, to, e); o.position.y += Math.sin(k * Math.PI) * high; }, then); }

  // ---------- tools ----------
  /** Take a tool, or put it away. It waits beside the work until her finger moves it. */
  take(name: string | null, x = 0.11, z = 0.1, y = 0.06): THREE.Group | null { if (this.tool?.name === name) return this.tool.o; if (this.tool) { const o = this.tool.o; this.tool = null; this.away(o, 0.15, () => this.drop(o)); } if (!name) return null; const o = this.make(TOOLS[name]!, this.spot[this.zone]); this.tool = { o, name, x, y, z }; o.position.set(x, y, z); this.pop(o, 0.2); return o; }
  hold(x: number, y: number, z: number, now = false): void { const q = this.tool; if (!q) return; q.x = x; q.y = y; q.z = z; if (now) q.o.position.set(x, y, z); }

  // ---------- ingredients ----------
  private slots(zone: Zone): THREE.Vector3[] { const x = zone === 'fire' ? 0.42 : -0.42; const back = [-0.195, -0.065, 0.065, 0.195].map((q) => new THREE.Vector3(x + q, TOP, -0.29)); return [...back, new THREE.Vector3(x - 0.33, TOP, -0.2), new THREE.Vector3(x + 0.33, TOP, -0.2), new THREE.Vector3(x - 0.33, TOP, 0.0), new THREE.Vector3(x + 0.33, TOP, 0.0)]; }
  /** What this step needs comes to the front row, where she can see it. */
  fetch(ids: string[], zone: Zone, want: boolean): void {
    const S = this.slots(zone); const need = ids.filter((id) => this.prep.has(id) || want); need.slice(0, S.length).forEach((id, i) => { let h = this.prep.get(id); const at = S[i]!; if (!h) { const o = this.make(this.pack(id), this.root, at.x, at.y, at.z); fit(o, 0.15, 0.12); h = { id, o, bits: null, at }; this.prep.set(id, h); this.pop(o, 0.3 + i * 0.05); return; } if (h.at.distanceTo(at) > 0.01) { h.at = at; this.fly(h.o, at, 0.5, 0.05); } });
    // The rest stands a little further away.
    const other = this.slots(zone === 'fire' ? 'work' : 'fire'); let n = 0; for (const h of this.prep.values()) if (!need.includes(h.id)) { const at = other[n++ % other.length]!; if (h.at.distanceTo(at) > 0.01) { h.at = at; this.fly(h.o, at, 0.5, 0.05); } }
  }
  private pack(id: string): Part[] { const l = this.wholeOf(id); return l.length ? l : BOTTLE(inkOf(id)); }
  wholeOf(id: string): Part[] { try { return whole(id); } catch { return []; } }
  /** A cut ingredient goes into its own small bowl at the back. */
  store(id: string, bits: Bits): void {
    this.prep.get(id)?.bits?.dispose(); const old = this.prep.get(id); if (old) this.drop(old.o); const S = this.slots(this.zone); const used = [...this.prep.values()].filter((h) => h.id !== id).map((h) => h.at); const at = S.find((q) => !used.some((u) => u.distanceTo(q) < 0.05)) ?? S[this.slot++ % S.length]!; const o = this.make(PREP(['#7fb3a6', '#e9b7a8', '#e8c878', '#a9b7d6', '#c9a6c4'][this.slot++ % 5]!), this.root, at.x, at.y, at.z); this.pop(o, 0.25); bits.moveTo(o); this.prep.set(id, { id, o, bits, at });
    bits.list.forEach((b, i) => { b.hit = i % 4 === 0 ? () => { if (!this.quiet) sfx.tap(); } : undefined; const a = i * 2.4; const r = 0.034 * Math.sqrt((i + 0.5) / bits.list.length); bits.throwTo(b, Math.cos(a) * r, 0.02, Math.sin(a) * r, 0.36 + i * 0.012); }); bits.scale = 1;
  }
  private inBowl = (x: number, z: number): number => 0.006 + 0.02 * Math.min(1, (x * x + z * z) / 0.0025);
  /** Pieces of it, cut the way the recipe wants. */
  bits(id: string, cut: string | undefined, cap: number, scale = 1): Bits { return new Bits(id, piece(id, cut ?? 'dice', 0), cap, piece(id, cut ?? 'dice', 1), scale); }
  /** Tip an ingredient into a bowl or pan: pieces tumble, powder puffs, liquid runs. */
  tip(v: Vessel, id: string, wait = 0, then?: () => void, high = 0.14): void {
    this.later(wait, () => {
      const form = formOf(id); let h = this.prep.get(id); if (!h) { const at = this.slots(this.zone)[3]!; const o = this.make(this.pack(id), this.root, at.x, at.y, at.z); fit(o, 0.15, 0.12); h = { id, o, bits: null, at }; } this.prep.delete(id); const hold = h; const o = hold.o; const c = v.o.getWorldPosition(new THREE.Vector3()).sub(this.root.position); const to = new THREE.Vector3(c.x + 0.075, c.y + v.shape.deep + high, c.z - 0.055); const from = o.position.clone();
      const pour = (): void => {
        if (hold.bits) { const b = hold.bits; const old = v.find(id); b.moveTo(v.o); if (old) { b.list.forEach((q) => { const n = old.add(q.x, q.y, q.z); if (n) old.throwTo(n, rand(-0.5, 0.5) * v.R, v.shape.y, rand(-0.5, 0.5) * v.R, 0.4); }); b.dispose(); } else { v.add(b); this.scatter(v, b, 0.3); } hold.bits = null; }
        else if (form === 'solid') { const n = COUNTS[id] ?? 16; const b = this.bits(id, undefined, n + 6); v.add(b); for (let i = 0; i < n; i++) this.later(i / n * 0.35, () => { if (!b.mesh.parent) return; const q = b.add(0.05 + rand(-0.02, 0.02), v.shape.deep + high - 0.02, -0.04 + rand(-0.02, 0.02)); if (q) this.into(v, b, q); }); }
        else { const col = inkOf(id); const g = v.goo ?? v.pool(col, form === 'liquid' ? 0.2 : 0.12); v.want = Math.min(v.shape.y + (v.shape.deep - v.shape.y) * 0.62, v.want + (v.shape.deep - v.shape.y) * (form === 'liquid' ? 0.11 : 0.05)); const s = this.stream(v, col, form); for (let i = 0; i < 6; i++) this.later(i * 0.075, () => { if (!v.goo) return; const a = Math.random() * 6.28; const r = Math.sqrt(Math.random()) * v.R * 0.55; g.splat(Math.cos(a) * r, Math.sin(a) * r, v.R * (form === 'liquid' ? 0.32 : 0.38), col, form === 'liquid' ? 0.003 : 0.008); if (form === 'powder' && i % 2 === 0) this.burst(Math.cos(a) * r, v.level + 0.03, Math.sin(a) * r, { n: 4, cols: [col, '#ffffff'], up: 0.35, out: 0.25, fall: 0.8 }); }); this.later(0.5, () => this.drop(s)); if (form === 'liquid') { snd.pour(); this.later(0.2, snd.pour); } else if (form === 'cream') snd.squish(); else snd.grain(); }
      };
      this.run(0.3, (k) => { const e = ease(k); o.position.lerpVectors(from, to, e); o.position.y += Math.sin(k * Math.PI) * 0.05; o.rotation.z = e * 1.9; }, () => { pour(); this.later(0.42, () => { this.away(o, 0.18, () => this.drop(o)); then?.(); }); });
    });
  }
  private into(v: Vessel, b: Bits, q: import('./bits').Bit): void { const a = Math.random() * 6.28; const r = Math.sqrt(Math.random()) * v.R * 0.72; b.throwTo(q, Math.cos(a) * r, v.floor(Math.cos(a) * r, Math.sin(a) * r) + 0.01, Math.sin(a) * r, rand(0.3, 0.42)); if (Math.random() < 0.2) q.hit = () => { if (!this.quiet) (v.heat ? snd.sizzle : sfx.tap)(); v.goo?.drip(q.x, q.z); }; }
  /** Everything loose flies to its own place in the pan. */
  scatter(v: Vessel, b: Bits, over = 0.2): void { b.list.forEach((q, i) => { q.still = true; this.later(i / b.list.length * over, () => this.into(v, b, q)); }); }
  private stream(v: Vessel, col: string, form: string): THREE.Group { const h = v.shape.deep + 0.12 - v.level; return this.make([{ s: 'cyl', d: [form === 'liquid' ? 0.0055 : 0.009, h, form === 'liquid' ? 0.0045 : 0.006], p: [0.02, v.level, -0.03], c: col, n: 9, r: 0.002, f: 'gloss' }], v.o); }

  // ---------- pans ----------
  /** The pan for this step: the one on the fire when its food goes on, or a clean one. */
  vessel(t: Task, type?: string): Vessel {
    const kind = type ?? t.step.pan ?? 'pan'; if (t.zone === 'fire') { if (t.keep && this.pan?.type === kind) return this.pan; if (this.pan) { const old = this.pan; this.pan = null; this.away(old.o, 0.2, () => old.dispose()); } const v = this.pan = new Vessel(this, kind, this.spot.fire); this.pop(v.o, 0.25); snd.thump(); return v; }
    if (t.keep && this.bowl?.type === kind) { this.bowl.o.visible = true; return this.bowl; } if (this.bowl) { const old = this.bowl; this.bowl = null; this.drop(old.o); old.dispose(); } const v = this.bowl = new Vessel(this, kind, this.spot.work); this.pop(v.o, 0.25); return v;
  }
  /** Clear the middle of the counter, but keep what she is making. */
  clear(keepBowl = false): void { if (this.board) { const b = this.board; this.board = null; this.away(b.o, 0.15, () => b.dispose()); } if (this.bowl && !keepBowl) { const b = this.bowl; this.bowl = null; this.away(b.o, 0.15, () => b.dispose()); } }
  /** Set aside what she is making, or bring it back. */
  aside(on: boolean): void { const w = this.work; if (!w) return; if (on && w.o.visible) this.away(w.o, 0.15); else if (!on && (!w.o.visible || w.o.scale.x < 0.99)) { w.o.visible = true; this.pop(w.o, 0.25); } }
  setWork(w: Work | null): Work | null { if (this.work && this.work !== w) { const o = this.work; o.v?.dispose(); this.drop(o.o); } this.work = w; return w; }
  newWork(kind: Work['kind'], vessel: string | null, col = this.last, shape = '', zone: Zone = 'work'): Work { const o = new THREE.Group(); this.spot[zone].add(o); this.own.add(o); const v = vessel ? new Vessel(this, vessel, o) : null; const w: Work = { kind, o, v, items: [], shape, col, R: v?.R ?? 0.16 }; this.setWork(w); return w; }

  // ---------- every frame ----------
  tick(dt: number, t: number): void {
    for (const q of [...this.waits]) if ((q.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(q), 1); q.f(); } for (const q of [...this.runs]) { q.t += dt; q.f(Math.min(1, q.t / q.T)); if (q.t >= q.T) { const i = this.runs.indexOf(q); if (i >= 0) this.runs.splice(i, 1); q.end?.(); } }
    for (const v of this.vessels) if (v.o.visible) v.step(dt); for (const h of this.prep.values()) h.bits?.step(dt, this.inBowl, 0.046); const q = this.tool; if (q) { const k = 1 - Math.exp(-dt * 26); q.o.position.x += (q.x - q.o.position.x) * k; q.o.position.y += (q.y - q.o.position.y) * k; q.o.position.z += (q.z - q.o.position.z) * k; }
    const f = this.flames; const on = this.zone === 'fire' && this.pan ? this.flame : 0; f.visible = on > 0.02; if (f.visible) { f.scale.set(1, on * (1 + Math.sin(t * 23) * 0.1 + Math.sin(t * 37) * 0.08), 1); f.rotation.y = Math.sin(t * 9) * 0.03; } this.hums.fire.level = this.quiet ? 0 : on * 0.6; this.glow.visible = this.warm > 0.02; this.steam.step(dt);
  }
  shake(v: THREE.Object3D, k = 0.006): void { if (calm()) return; const { x, z } = v.position; this.run(0.18, (q) => { v.position.x = x + Math.sin(q * 20) * k * (1 - q); v.position.z = z; }); }
}
const COUNTS: Record<string, number> = { rice: 54, lentils: 40, chickpeas: 30, beans: 26, noodles: 26, pasta: 26, shrimp: 7, spinach: 14, 'bean-sprouts': 18, peanuts: 18, corn: 26, egg: 6, olives: 9, chocolate: 14, kimchi: 14, basil: 8, sesame: 40, blueberry: 14 };
/** Bring something down to a size that fits: at most this wide and high. Never blown up. */
export function fit(o: THREE.Object3D, wide: number, high: number, up = false): number { o.updateWorldMatrix(true, true); const inv = M.copy(o.matrixWorld).invert(); const b = new THREE.Box3(); o.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.computeBoundingBox(); b.union((m.geometry.boundingBox as THREE.Box3).clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv)); } }); const s = b.getSize(V); const k = Math.min(up ? 9 : 1, wide / Math.max(s.x, s.z, 1e-3), high / Math.max(1e-3, s.y)); o.children.forEach((c) => c.scale.setScalar(k)); return k; }
export { solid };

/** The cabinet takes its color from the kitchen that is there already. */
function suit(d: Decorator): { body: string; top: Part } {
  const near = d.state.items.map((i) => ({ i, def: ITEMS[i.item]! })).filter((q) => q.def && /counter|cabinet|stove|range|island|sink|fridge|cooker|oven/.test(q.def.id) && !q.i.wall && !q.i.on); const col = near.map((q) => d.colours(q.i)[0]).find((c) => !!c)?.replace(/\/.*/, ''); let body = col && /^#[0-9a-f]{6}$/i.test(col) ? col : '#e9ddcb'; const c = new THREE.Color(body); const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; if (l < 0.22) body = blend(body, '#ffffff', 0.12); const wood = c.r - c.b > 0.22;
  return { body, top: { s: 'box', d: [1.98, 0.042, 0.84], p: [0, TOP - 0.042, 0], c: wood ? '#f4eee8' : l > 0.8 ? '#d9a268' : '#f3ece4', r: 0.012, f: wood || l <= 0.8 ? 'marble' : 'woodx' } };
}
function station(body: string, top: Part): Part[] {
  const dark = blend(body, '#2a2030', 0.16); const lite = blend(body, '#ffffff', 0.12); const B = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r = 0.006, q: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r, ...q }); const knob = (x: number, y: number): Part => ({ s: 'ball', d: [0.013, 0.013, 0.012], p: [x, y, 0.392], c: '#d9ab5a', n: 10, f: 'metal' });
  return [top, B(0, 0, 0, 1.8, 0.09, 0.66, '#5b4a52', 0), B(-0.405, 0.08, 0, 1.05, 0.8, 0.74, body), B(0.825, 0.08, 0, 0.21, 0.8, 0.74, body), B(0.42, 0.72, 0, 0.6, 0.16, 0.74, body, 0), B(0.42, 0.08, 0, 0.6, 0.12, 0.74, body, 0), B(0.42, 0.2, -0.27, 0.6, 0.52, 0.18, '#4b3e44', 0), B(0.13, 0.2, 0.06, 0.02, 0.52, 0.56, '#5a4a50', 0), B(0.71, 0.2, 0.06, 0.02, 0.52, 0.56, '#5a4a50', 0), B(0.42, 0.2, 0.06, 0.58, 0.01, 0.56, '#5a4a50', 0), ...[-0.06, 0.04, 0.14, 0.24].map((z) => B(0.42, 0.325, z, 0.57, 0.005, 0.006, '#c8c4cc', 0)),
    ...[-0.67, -0.145].flatMap((x): Part[] => [B(x, 0.7, 0.368, 0.49, 0.15, 0.014, lite, 0.006), B(x, 0.71, 0.374, 0.45, 0.13, 0.012, body, 0.006), knob(x, 0.76), ...[-0.124, 0.124].flatMap((o): Part[] => [B(x + o, 0.12, 0.368, 0.236, 0.56, 0.014, lite, 0.006), B(x + o, 0.155, 0.374, 0.17, 0.49, 0.01, dark, 0.004), knob(x + o - Math.sign(o) * 0.095, 0.56)])]), B(0.825, 0.12, 0.368, 0.18, 0.72, 0.014, lite, 0.006), B(0.825, 0.155, 0.374, 0.12, 0.65, 0.01, dark, 0.004),
    // The hob: dark glass, a ring of steel to stand pans on, and brass knobs below.
    B(0.42, TOP - 0.001, 0.01, 0.5, 0.009, 0.46, '#34303a', 0.004, { f: 'gloss' }), { s: 'torus', d: [0.125, 0.004], p: [0.42, TOP + 0.02, 0.01], e: [90, 0, 0], c: '#6b6672', n: 34 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'box', d: [0.004, 0.009, 0.085], p: [0.42 + Math.sin(i * 1.571 + 0.785) * 0.105, TOP + 0.013, 0.01 + Math.cos(i * 1.571 + 0.785) * 0.105], c: '#6b6672', r: 0, e: [0, i * 90 + 45, 0] })), { s: 'cyl', d: [0.05, 0.008], p: [0.42, TOP + 0.006, 0.01], c: '#55505c', n: 22 }, ...[0.26, 0.42, 0.58].flatMap((x): Part[] => [{ s: 'cyl', d: [0.022, 0.02], p: [x, 0.79, 0.378], c: '#d9ab5a', n: 16, e: [90, 0, 0], f: 'metal' }, B(x, 0.79, 0.392, 0.005, 0.03, 0.012, '#fff4dc', 0.001)]),
    // A few things that are always there.
    { s: 'cyl', d: [0.045, 0.11, 0.05], p: [-0.885, TOP, -0.31], c: '#f3e6d2', n: 20, r: 0.008 }, ...[[-0.9, -14, '#cf9559'], [-0.875, 4, '#b97b43'], [-0.865, 15, '#d9dce4']].map(([x, a, c]): Part => ({ s: 'cap', d: [0.006, 0.2], p: [x as number, TOP + 0.05, -0.31], c: c as string, e: [6, 0, -(a as number)] })), { s: 'ball', d: [0.018, 0.026, 0.008], p: [-0.93, TOP + 0.22, -0.3], c: '#cf9559', n: 10 }, { s: 'ball', d: [0.018, 0.026, 0.008], p: [-0.868, TOP + 0.22, -0.3], c: '#b97b43', n: 10 },
    { s: 'cyl', d: [0.036, 0.062, 0.046], p: [0.885, TOP, -0.31], c: '#d98a68', n: 18, r: 0.005 }, ...Array.from({ length: 13 }, (_, i): Part => { const a = i * 2.4; const r = 0.012 + 0.034 * Math.sqrt(i / 13); return { s: 'ball', d: [0.018, 0.012, 0.018], p: [0.885 + Math.cos(a) * r, TOP + 0.07 + (13 - i) * 0.0045, -0.31 + Math.sin(a) * r], c: i % 3 ? '#5fae5a' : '#83c86a', n: 7 }; })];
}
const DOOR = (body: string): Part[] => { const c = blend(body, '#ffffff', 0.12); const B = (x: number, y: number, w: number, h: number, q: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, 0.024], p: [x, y, 0.012], c, r: 0.005, ...q }); return [B(0, 0, 0.6, 0.07), B(0, 0.43, 0.6, 0.09), B(-0.265, 0.06, 0.07, 0.38), B(0.265, 0.06, 0.07, 0.38), { s: 'box', d: [0.47, 0.37, 0.004], p: [0, 0.065, 0.01], c: '#6b4a3a', r: 0, g: 'glass' }, { s: 'cap', d: [0.01, 0.44], p: [0, 0.255, 0.055], c: '#d9ab5a', e: [0, 0, 90], f: 'metal' }, { s: 'box', d: [0.012, 0.012, 0.04], p: [0.19, 0.469, 0.036], c: '#d9ab5a', r: 0.003, mir: 'x' }, { s: 'box', d: [0.17, 0.2, 0.008], p: [-0.08, 0.285, 0.068], c: '#f7efe2', r: 0.003, k: 1, f: 'stripe' }]; };
