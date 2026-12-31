import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { footsteps } from '../audio/steps';
import { Grid } from '../game/grid';
import { doorSign, walksIn, type PlaceDef, type Season, type Spot2, type TapDef, type TimeOfDay, type Vec3 } from '../game/types';
import { HOMES, isMine, regionOf } from '../game/homes';
import { arrival, front, signpost, WAYS, wayTaps } from '../game/ways';
import { store } from '../store';
import { restart } from '../load';
import { art } from '../ui/art';
import { buildPlace, buildProp, type Built } from '../view/build';
import { MAX_LAMPS, setLight, world as light } from '../view/material';
import { setSeasonColors } from '../view/shapes';
import { Shadows } from '../view/shadows';
import type { Show, Stage, Touch } from '../view/stage';
import { forgetPosters } from '../view/posters';
import { parked } from './drive/parked';
import { flight } from './fly';
import { Life } from './life';
import { Person, WALK } from './person';
import { Pets } from './pet';
import { Pins, type Pin } from './pins';
import { Sky } from './sky';
import { Stick } from './stick';
import { Weather } from './weather';

const files = import.meta.glob<PlaceDef>('../data/places/*.json', { import: 'default' });
const codes = import.meta.glob<PlaceCode>('../places/*.ts', { import: 'default' });
/** Every place that exists. A door to anywhere else is a mistake the tests catch. */
export const PLACES = Object.keys(files).map((f) => f.slice(f.lastIndexOf('/') + 1, -5));
const D = Math.PI / 180;
const FOV = 26;

/** What a place's own code gets. Everything added here is cleaned up by itself when she leaves. */
export interface Place {
  def: PlaceDef; built: Built; grid: Grid; people: Person[];
  /** Runs every frame while she is here. */
  each(f: (dt: number, t: number) => void): void;
  /** Runs when she leaves, before anything is thrown away. */
  leave(f: () => void): void;
  /** Height of the ground, for bridges, steps and slopes. Everyone walking here follows it. */
  ground(f: (x: number, z: number) => number): void;
  /** Handle a tap whose `act` is this word. */
  on(act: string, f: (t: TapDef) => void): void;
  /** Put a new thing to tap in the place, or take one away. */
  tap(t: TapDef): void;
  untap(id: string): void;
}
/** `src/places/<id>.ts` exports one of these by default. It is optional. */
/** A light that is on somewhere, and one of the few that can shine at a time: `k` is how far it has faded in. */
interface Lit { of: object; x: number; y: number; z: number; r: number; c: string; k: number }
interface Slot { l: Lit | null; k: number }
export type PlaceCode = (w: World, p: Place) => void | Promise<void>;
type Tap = { def: TapDef; box: THREE.Box3; inv: THREE.Matrix4; pin: Pin | null };

const ray = new THREE.Raycaster(); const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); const tmp = new THREE.Vector3(); const lr = new THREE.Ray();

/** The world: one place at a time, the player's character walking in it, and everything that can be tapped. */
/** Italy and Lantern Bay are downloads of their own: the offline worker keeps all of one from her first flight on. */
const pack = (name: string): void => { if ('serviceWorker' in navigator) navigator.serviceWorker.controller?.postMessage(name); };
export class World implements Show {
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.PerspectiveCamera(FOV, 1, 0.5, 120);
  readonly pins: Pins;
  me!: Person;
  /** Her cats and dogs, and any that live in the place. */
  readonly pets = new Pets(this);
  place: Place | null = null;
  /** Neighbours, chats, favours, wishes and secrets. */
  readonly life = new Life(this);
  /** Opens a panel from src/ui/sheets, set by the page. */
  sheet: (name: string, props?: unknown) => void = () => {};
  /** While true the player cannot walk or tap things (a panel or a show is using the screen). */
  busy = false;
  /** Take over touches, for example to drag furniture. Return true to keep the camera still. */
  grab: { down(p: Touch): boolean; drag(p: Touch, dx: number, dy: number): void; up(p: Touch, cancelled: boolean): void; tap(p: Touch): boolean; pinch?(k: number): void; /** Only looks at taps, so everything else goes on as usual. */ loose?: boolean } | null = null;
  /** While she drives, the stick and the arrow keys go here (right, towards the camera) instead of to her feet. */
  wheel: ((x: number, z: number, keys: boolean) => void) | null = null;
  private get taken(): boolean { return !!this.grab && !this.grab.loose; }
  /** Point the camera somewhere else for a while: middle, height of view in metres, turn and tilt in degrees. `clear`: leave out anything more than this many metres in front of the middle. null follows the player. */
  focus: { at: THREE.Vector3; tall: number; yaw?: number; pitch?: number; wide?: number; /** How fast it gets there; 5 is normal. */ ease?: number; clear?: number; /** How far one can see behind the middle; 70 is normal. */ far?: number } | null = null;
  /** Homes with several rooms side by side: the view stays with the one she is in. Set by the place's code. */
  rooms: { x: number; z: number; w: number; d: number }[] | null = null;
  /** Set by a home: how the room at x fills an upright screen of w by h, or null to look as usual. */
  fill: ((x: number, w: number, h: number) => { tall: number; y: number; pitch: number } | null) | null = null;
  private taps = new Map<string, Tap>(); private acts = new Map<string, (t: TapDef) => void>(); private steps: ((dt: number, t: number) => void)[] = []; private ends: (() => void)[] = [];
  private look = new THREE.Vector2(); private zoomK = 1; private at = new THREE.Vector3(); private span = 6; private yaw = 0; private pitch = 20; private snap = true; private held = false;
  private keys = new Set<string>(); private feet = new Shadows(); private weather = new Weather(); private dome = new Sky(); private lampT = 0; private slots: Slot[] = Array.from({ length: MAX_LAMPS }, () => ({ l: null, k: 0 })); private wanted: Lit[] = []; private lampOf: Place | null = null; private lampCol = new THREE.Color(); private turn = 0; private t = 0;
  private marker = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); private markT = 0;
  private curtain = document.createElement('div'); private plane: ReturnType<typeof flight> | null = null; private stick: Stick;

  constructor(readonly stage: Stage, host: HTMLElement) {
    this.pins = new Pins(host); this.curtain.className = 'curtain'; host.append(this.curtain); this.pins.root.hidden = true;
    this.stick = new Stick(host, this.pins.root, (x, y) => { const r = this.stage.canvas.getBoundingClientRect(); this.tap({ x: x - r.left, y: y - r.top, moved: 0 }); });
    this.marker.visible = false; this.scene.add(this.dome.mesh, this.feet.mesh, this.weather.mesh, this.marker);
    addEventListener('keydown', (e) => {
      if (this.stage.show !== this || this.busy || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target as Element | null)?.tagName ?? '')) return;
      if (/^(Arrow|Key[WASD]$)/.test(e.code)) { this.keys.add(e.code); e.preventDefault(); }
      if ((e.code === 'Enter' || e.code === 'KeyE') && !(e.target instanceof HTMLButtonElement)) { const n = this.nearest(); if (n) this.use(n); }
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
  }
  async start(): Promise<void> { this.me = await Person.make(store.me.look, store.me.outfit, 'me'); this.scene.add(this.me.doll.group); }
  /** Give the player her current look and clothes. */
  async dress(): Promise<void> { await this.me.doll.dress(store.me.look, store.me.outfit); }
  show(on: boolean): void { this.pins.root.hidden = !on; if (on) { this.stage.show = this; this.sky(); } else this.stage.canvas.style.background = ''; }

  /** Travel. "cafe" arrives at its start, "street.cafe" at the arrival point called cafe. */
  async go(to: string): Promise<void> {
    const n = ++this.turn; const [id, door = 'start'] = to.split('.') as [string, string?]; const load = files[`../data/places/${id}.json`];
    if (!load) throw new Error(`No such place: ${id}`);
    this.busy = true; this.me.halt(); this.curtain.classList.add('shut');
    const code = codes[`../places/${id}.ts`];
    this.plane?.end(); this.plane = null; const from = this.place?.def.id; const far = regionOf(id); if (from && regionOf(from) !== far) this.plane = flight(this.curtain.parentElement!, far); if (far === 'italy' || far === 'asia' || far === 'montana') { store.once(`flown:${far}`); pack(far); } const plane = this.plane; const land = (): void => { plane?.end(); if (this.plane === plane) this.plane = null; };
    const get = async <T>(f: () => Promise<T>): Promise<T> => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (n !== this.turn) throw e; if (i === 3 && navigator.onLine) { store.set({ place: id }); if (await restart()) await new Promise(() => {}); } if (i > (navigator.onLine ? 6 : 1)) { land(); if (this.place) { this.busy = false; this.curtain.classList.remove('shut'); /* She stays, and a picture says why: no net. */ this.say(this.me, ['n-cloud', 'n-signal'], 4.5); } throw e; } await new Promise((r) => setTimeout(r, 500 * (i + 1))); } };
    const [def, run] = await Promise.all([get(load), code ? get(code) : null, new Promise((r) => setTimeout(r, 260))]);
    if (n !== this.turn) return;
    this.clear(); setSeasonColors(store.get().season); light.uSnow.value = store.get().season === 'winter' ? 1 : 0;
    const season = store.get().season; const built = buildPlace(def, season); this.scene.add(built.root);
    const grid = new Grid(def.area[0], def.area[1], def.area[2], front(def)); for (const b of built.blocks) grid.block(b.x, b.z, b.w, b.d, b.ry);
    const p: Place = { def, built, grid, people: [], each: (f) => { this.steps.push(f); }, leave: (f) => { this.ends.push(f); }, ground: (f) => { Person.ground = f; }, on: (a, f) => { this.acts.set(a, f); }, tap: (t) => this.addTap(t), untap: (i) => this.dropTap(i) };
    this.place = p; for (const t of def.taps) if (!t.season || t.season.includes(season)) this.addTap(t);
    for (const t of wayTaps(def)) { const o = buildProp({ parts: signpost(WAYS[id]!.find((q) => t.id.endsWith(q.side))!) }); const z = t.at[2] - 1.15; o.position.set(t.at[0], 0, z); built.root.add(o); this.ends.push(() => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); })); grid.block(t.at[0], z, 0.2, 0.2); this.addTap(t); }
    const a = arrival(def, door) ?? def.arrive[door] ?? def.arrive.start!; this.me.stand(); this.me.put(a.at, a.face ?? 0);
    this.look.set(0, 0); this.zoomK = 1; this.focus = null; this.grab = null; this.wheel = null; this.rooms = null; this.fill = null; this.snap = true; this.sky(); this.weather.set(def.kind === 'street' ? season : null);
    await run?.(this, p);
    if (n !== this.turn) return;
    parked(this, p);
    await this.life.enter(p);
    if (n !== this.turn) return;
    void this.pets.arrive(p);
    if (plane) { await plane.done; if (n !== this.turn) return; land(); }
    store.set({ place: id }); this.busy = false; this.curtain.classList.remove('shut');
  }
  /** Close the curtain for a moment and change something behind it, for example to jump into a train. */
  async blink(f: () => void): Promise<void> { const n = this.turn; this.curtain.classList.add('shut'); await new Promise((r) => setTimeout(r, 280)); if (n !== this.turn) return; f(); this.snap = true; await new Promise((r) => setTimeout(r, 120)); if (n === this.turn) this.curtain.classList.remove('shut'); }
  private clear(): void {
    for (const f of this.ends) f(); this.ends = []; this.steps = []; this.acts.clear(); for (const id of [...this.taps.keys()]) this.dropTap(id); this.pins.clear();
    this.pets.clear(); if (this.place) { for (const q of this.place.people) { q.doll.group.removeFromParent(); q.doll.dispose(); } this.place.built.dispose(); } this.place = null; forgetPosters(); Person.ground = null; this.me.gait = 'walk'; this.me.pace = WALK; this.me.doll.give(null);
  }
  setTime(time: TimeOfDay): void { store.set({ time }); this.sky(); this.lampT = 0; this.lampOf = null; }
  /** Leaves, grass and snow are rebuilt, so this blinks like a door. */
  async setSeason(season: Season): Promise<void> {
    store.set({ season }); if (!this.place) return; const { x, z, ry } = this.me; const id = this.place.def.id; await this.go(id); if (this.place.def.id === id) this.me.put([x, z], ry / D);
  }
  private sky(): void { const def = this.place?.def; const out = def?.kind === 'street'; const s = setLight(store.get().time, !out); this.stage.canvas.style.background = `linear-gradient(${s.top},${s.low} 62%)`;
    this.dome.set(out ? s : null, store.get().time, def?.sky); light.uHaze.value.fromArray(out && def.sky?.haze ? def.sky.haze : [0, 1, 0]); }

  /** Add a neighbour or friend to this place. */
  add(p: Person): Person { this.place!.people.push(p); this.scene.add(p.doll.group); return p; }
  remove(p: Person): void { const l = this.place?.people; const i = l?.indexOf(p) ?? -1; if (i >= 0) l!.splice(i, 1); p.doll.group.removeFromParent(); p.doll.dispose(); }
  /** A bubble of pictures over someone's head. Names come from src/ui/art; a short word is fine too. */
  say(who: Person | THREE.Vector3, pics: string[], secs = 2.6): void {
    const el = document.createElement('div'); el.className = 'say'; el.setAttribute('role', 'status'); el.innerHTML = '<div></div>'; if (who === this.me) el.style.zIndex = '1';
    for (const n of pics) { const i = document.createElement(art[n] ? 'i' : 'b'); if (art[n]) i.innerHTML = art[n]!; else i.textContent = n; el.firstElementChild!.append(i); }
    const v = new THREE.Vector3();
    for (const p of [...this.bubbles]) if (p.who === who) { this.pins.remove(p.pin); this.bubbles.delete(p); }
    const pin = this.pins.add(el, () => (who instanceof Person ? v.copy(who.doll.group.position).setY(who.doll.group.position.y + (who.sitting && who.doll.seated ? 1.25 : 1.86)) : who), Infinity, secs); const b = { who, pin }; this.bubbles.add(b); setTimeout(() => this.bubbles.delete(b), secs * 1000);
  }
  private bubbles = new Set<{ who: unknown; pin: Pin }>();

  private addTap(def: TapDef): void {
    this.dropTap(def.id); this.quiet.add(def.id); const [x, y, z] = def.at; const [w, h, d] = def.box; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (def.ry ?? 0) * D, 0)), new THREE.Vector3(1, 1, 1));
    let pin: Pin | null = null;
    if (def.icon) { const b = document.createElement('button'); b.className = 'spot'; b.setAttribute('aria-label', def.label); if (!doorSign(def)) b.title = def.label; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') this.sign(def); }; b.onpointerleave = () => this.sign(null); b.innerHTML = `<span>${art[def.icon] ?? ''}</span>`; b.onclick = () => this.use(def.id); const top = new THREE.Vector3(x, y + h + 0.12, z); pin = this.pins.add(b, () => top, def.far ?? (this.place?.def.kind === 'room' || def.end ? 30 : 7)); }
    this.taps.set(def.id, { def, box: new THREE.Box3(new THREE.Vector3(-w / 2, 0, -d / 2), new THREE.Vector3(w / 2, h, d / 2)), inv: m.invert(), pin });
  }
  /** On her way to something that was tapped, so doors she passes leave her alone. */
  private using = false;
  /** Doors she is standing at, or has just come through. They wait until she has stepped away. */
  private quiet = new Set<string>();
  /** Walking into a door opens it and takes her through, the same as a tap. */
  private doors(dx: number, dz: number): void {
    const { me } = this; const keys = !!(dx || dz); if (keys) this.using = false; const idle = this.busy || !!this.focus || this.taken || me.sitting || this.using;
    for (const [id, { def }] of this.taps) {
      if (def.act === 'way' || def.icon === 't-bus' || !doorSign(def)) continue; const at = this.standAt(def); const s: Spot2 = def.end ? [at[0], me.z] : at; const box = def.end ? { ...def, at: [def.at[0], 0, me.z] as Vec3 } : def; if (Math.hypot(s[0] - me.x, s[1] - me.z) > 0.9) { this.quiet.delete(id); continue; }
      const g = me.goal; if (idle || this.quiet.has(id) || (!keys && !g)) continue; const [vx, vz] = keys ? [dx, dz] : [g![0] - me.x, g![1] - me.z];
      if (!walksIn(box, s, me.x, me.z, vx, vz) || (!keys && !walksIn(def.end ? { ...box, at: [def.at[0], 0, g![1]] } : def, s, g![0], g![1], vx, vz))) continue;
      this.quiet.add(id); me.halt(); this.sign(def, 1.2); me.faceAngle((def.ry ?? 0) + 180); this.act(def); return;
    }
  }
  private signed: { id: string; pin: Pin; until: number } | null = null;
  /** A small sign on a door that says where it goes. Without `secs` it stays until the mouse moves on. */
  private sign(def: TapDef | null, secs = 0): void {
    const text = def && doorSign(def); if (this.signed && text && this.signed.id === def.id) { if (secs) this.signed.until = this.t + secs; return; }
    if (this.signed) { if (!text && this.signed.until > this.t) return; this.pins.remove(this.signed.pin); this.signed = null; } if (!def || !text) return;
    const el = document.createElement('div'); el.className = 'sign'; el.dataset.whole = '1'; el.setAttribute('role', 'status'); const b = document.createElement('b'); b.textContent = text; el.append(b); const at = new THREE.Vector3(def.at[0], def.at[1] + def.box[1] * 0.68, def.at[2] + 0.1);
    this.signed = { id: def.id, pin: this.pins.add(el, () => at), until: secs ? this.t + secs : 0 };
  }
  /** The nearest thing to tap under a point, and how far away it is. */
  private under(r: THREE.Ray): [string | null, number] {
    let best: string | null = null; let q = Infinity; for (const [id, t] of this.taps) { const h = lr.copy(r).applyMatrix4(t.inv).intersectBox(t.box, tmp); if (h) { const d = h.distanceTo(lr.origin); if (d < q) { q = d; best = id; } } } return [best, q];
  }
  hover(p: Touch | null): void {
    const id = p && !this.taken && !this.busy && this.place ? this.under(this.aim(p).ray)[0] : null; const t = id ? this.taps.get(id)!.def : null; this.stage.canvas.style.cursor = t ? 'pointer' : ''; this.sign(t);
  }
  private dropTap(id: string): void { if (this.signed?.id === id) { this.pins.remove(this.signed.pin); this.signed = null; } const t = this.taps.get(id); if (!t) return; if (t.pin) this.pins.remove(t.pin); this.taps.delete(id); }
  /** Hide the floating buttons, for example while decorating. */
  hidePins(on: boolean): void { this.pins.root.classList.toggle('off', on); }
  private nearest(): string | null { let best: string | null = null; let q = 2.6; for (const { def } of this.taps.values()) { const s = this.standAt(def); const d = Math.hypot(s[0] - this.me.x, s[1] - this.me.z); if (d < q) { q = d; best = def.id; } } return best; }
  private standAt(t: TapDef): Spot2 { if (t.stand) return t.stand; const a = (t.ry ?? 0) * D; const r = t.box[2] / 2 + 0.4; return [t.at[0] + Math.sin(a) * r, t.at[2] + Math.cos(a) * r]; }
  /** Walk over to something and use it, exactly as if it was tapped. */
  use(id: string): void { this.usedAt = performance.now();
    const t = this.taps.get(id)?.def; if (!t || this.busy) return; sfx.tap(); const s = this.standAt(t); this.sign(t, 2.6);
    this.look.set(0, 0); this.using = true;
    this.me.go(this.place!.grid, s, () => { if (t.face !== undefined) this.me.faceAngle(t.face); else this.me.face(t.at[0], t.at[2]); this.act(t); });
  }
  private act(t: TapDef): void {
    const [k, v] = [t.act.split(':')[0]!, t.act.slice(t.act.indexOf(':') + 1)]; const own = this.acts.get(t.act);
    if (own) own(t); else if (k === 'go') { sfx.pop(); const h = HOMES.find((q) => q.id === v.split('.')[0]); if (h && !isMine(h, store.get())) this.sheet('homes', { at: h.door, pick: h.id }); else void this.go(v); } else if (k === 'sheet') this.sheet(v); else if (k === 'sit' && t.seat) { sfx.pop(); this.me.sit(t.seat.p, t.seat.ry ?? t.ry ?? 0, t.seat.pose ?? 'sit'); } else console.error(`Nothing happens for "${t.act}" in ${this.place?.def.id}`);
  }
  /** Where a touch lands on the floor, or on another flat height. */
  floor(p: Touch, y = 0): THREE.Vector3 | null { this.aim(p); flat.constant = -y; return ray.ray.intersectPlane(flat, new THREE.Vector3()); }
  /** The ray under a touch, for picking things. */
  aim(p: Touch): THREE.Raycaster { const c = this.stage.canvas; ray.setFromCamera(new THREE.Vector2(p.x / c.clientWidth * 2 - 1, 1 - p.y / c.clientHeight * 2), this.cam); return ray; }

  down(p: Touch): void { this.held = this.grab?.down(p) ?? false; if (!this.held && !this.taken && !this.busy && this.place) { const id = this.under(this.aim(p).ray)[0]; if (id) this.sign(this.taps.get(id)!.def, 1.2); } }
  drag(p: Touch, dx: number, dy: number): void {
    if (this.held) { this.grab?.drag(p, dx, dy); return; }
    if (this.focus) return;
    const k = this.span / this.stage.canvas.clientHeight; this.look.x -= dx * k; this.look.y -= dy * k * 1.4; const a = this.place?.def.area;
    if (a) { this.look.x = Math.min(a[2] - this.me.x, Math.max(a[0] - this.me.x, this.look.x)); this.look.y = Math.min(Math.max(0, a[3] - this.me.z), Math.max(Math.min(0, a[1] - this.me.z), this.look.y)); }
  }
  up(p: Touch, cancelled: boolean): void { if (this.held) this.grab?.up(p, cancelled); this.held = false; }
  pinch(k: number): void { if (this.grab?.pinch) { this.grab.pinch(k); return; } this.zoomK = Math.min(2.6, Math.max(0.7, this.zoomK * k)); }
  private usedAt = -1e9;
  tap(p: Touch): void {
    if (this.grab?.tap(p)) return; if (this.busy || !this.place) return;
    const r = this.aim(p).ray; if (this.pets.tap(r)) return; const [best, q] = this.under(r);
    if (this.life.hit(r, q)) return;
    if (best) { this.use(best); return; }
    // The second half of a double tap on something is no wish to walk away from it.
    if (performance.now() - this.usedAt < 450) return;
    // Tapping herself is a hello.
    const m = this.me.doll.group.position; if (r.distanceSqToPoint(tmp.set(m.x, m.y + 0.85, m.z)) < 0.16) { this.life.mood(); return; }
    const f = this.floor(p); if (!f) return; const a = this.place.def.area;
    const to: Spot2 = [Math.min(a[2] - 0.13, Math.max(a[0] + 0.13, f.x)), Math.min(front(this.place.def) - 0.13, Math.max(a[1] + 0.13, f.z))];
    this.look.set(0, 0); this.using = false; this.me.go(this.place.grid, to); this.marker.position.set(to[0], 0.03, to[1]); this.markT = 1;
  }

  frame(dt: number, _t: number, w: number, h: number): void {
    this.t += dt; const t = this.t; const p = this.place; light.uTime.value = t; if (!p) return;
    const K = this.keys; const dx = +(K.has('ArrowRight') || K.has('KeyD')) - +(K.has('ArrowLeft') || K.has('KeyA')); const dz = +(K.has('ArrowDown') || K.has('KeyS')) - +(K.has('ArrowUp') || K.has('KeyW'));
    const S = this.stick; S.show(!this.busy && !this.pins.root.hidden && (!!this.wheel || (!this.focus && !this.taken && !this.pins.root.classList.contains('off'))), t);
    const vx = dx || S.x; const vz = dz || S.z; if (this.wheel) this.wheel(this.busy ? 0 : vx, this.busy ? 0 : vz, !!(dx || dz)); const go = !this.busy && !this.wheel && !!(vx || vz); if (go) { this.look.multiplyScalar(Math.exp(-dt * 6)); this.me.push(p.grid, vx, vz, dt, dx || dz ? 1 : 0.4 + 0.6 * Math.hypot(S.x, S.z)); }
    this.doors(go ? vx : 0, go ? vz : 0); this.me.update(dt, t); for (const q of p.people) q.update(dt, t); this.pets.update(dt, t); footsteps(p, this.me.x, this.me.z, store.get().season);
    for (const m of p.built.moving) { const s = Math.sin(t * 1.4 + m.seed); if (m.how === 'spin') m.o.rotation.y = m.ry + t * 0.8; else if (m.how === 'sway') m.o.rotation.z = s * 0.03; else if (m.how === 'swing') m.o.rotation.x = Math.sin(t * 1.9 + m.seed) * 0.35; else m.o.position.y = m.y + (s + 1) * 0.05; }
    for (const f of [...this.steps]) f(dt, t);
    this.feet.begin(); for (const q of [this.me, ...p.people]) if (!q.sitting && q.doll.group.visible) this.feet.add(q.x, q.doll.group.position.y + 0.02, q.z, 0.17, 0.13, 0, 0.13, 0.3); this.pets.shade(this.feet); this.feet.end();
    this.markT = Math.max(0, this.markT - dt * 1.8); this.marker.visible = this.markT > 0; this.marker.scale.setScalar(1.5 - this.markT * 0.5); (this.marker.material as THREE.MeshBasicMaterial).opacity = this.markT;
    if (this.signed && this.signed.until && this.signed.until < t) { this.pins.remove(this.signed.pin); this.signed = null; }
    this.steady(w, h); this.camera(dt, w / h); this.lamps(dt); this.weather.update(dt, t, this.at, this.span); this.dome.update(this.cam, t, this.stage.renderer);
    const hp = this.me.doll.group.position; light.uHero.value.set(hp.x, hp.y + (this.me.sitting ? 0.45 : 0.95), hp.z, this.focus || this.grab || p.def.kind === 'room' ? 0 : 1);
    this.stage.renderer.render(this.scene, this.cam);
    this.pins.update(this.cam, w, h, this.me);
  }
  private size = [0, 0];
  /** When a panel makes the picture smaller, everything stays exactly where it was on the screen, then glides to its new place. */
  private steady(w: number, h: number): void {
    const [a, b] = this.size as [number, number]; this.size = [w, h]; if (!a || !b || (a === w && b === h) || this.snap) return;
    const m = this.span / b; const p = this.pitch * D; const up = -(h - b) / 2 * m; this.at.x += (w - a) / 2 * m; this.at.y += up * Math.cos(p); this.at.z -= up * Math.sin(p); this.span = m * h;
  }
  private camera(dt: number, aspect: number): void {
    const def = this.place!.def; const V = { ...def.view, ...(aspect < 0.8 ? def.view?.portrait : null) }; const f = this.focus; const room = def.kind === 'room'; const g = this.me.doll.group.position; const tall = 2 * Math.tan(FOV / 2 * D);
    const up = f ? null : this.fill?.(g.x + this.look.x, this.size[0]!, this.size[1]!) ?? null; const span = f ? Math.max(f.tall, (f.wide ?? 0) / aspect) : up ? up.tall / this.zoomK : Math.max(V.tall ?? (room ? 4.3 : 6), (V.wide ?? (room ? 3.5 : 4.2)) / aspect) / this.zoomK;
    let x = g.x + this.look.x; let z = g.z + this.look.y; const wide = span * aspect; let y = V.y ?? (room ? 1.25 : 1.35);
    if (f) { x = f.at.x; y = f.at.y; z = f.at.z; } else if (def.room) {
      // Stay inside the dollhouse: never look far past a side wall.
      let r = { x: 0, z: 0, w: def.room.w, d: def.room.d }; let q = Infinity; for (const o of this.rooms ?? []) { const e = Math.max(0, Math.abs(x - o.x) - o.w / 2); if (e < q) { q = e; r = o; } }
      const lim = Math.max(0, r.w / 2 + 0.5 - wide / 2); x = r.x + Math.min(lim, Math.max(-lim, x - r.x)); z = r.z + Math.min(r.d / 2 - 0.4, Math.max(-r.d / 2 + 0.8, (z - r.z) * 0.55));
    } else { const [x0, , x1] = def.area; const m = Math.min((x1 - x0) / 2, wide / 2 - 0.8); x = Math.min(x1 - m, Math.max(x0 + m, x)); }
    if (up) { const near = this.zoomK > 1 ? 1 - 1 / this.zoomK : 0; let r = { z: 0 }; let q = Infinity; for (const o of this.rooms ?? []) { const e = Math.abs(x - o.x) - o.w / 2; if (e < q) { q = e; r = o; } } y = up.y + (y - up.y) * near; z = r.z + (z - r.z) * near; }
    // Zooming in close brings the view up to her face.
    if (!f && this.zoomK > 1) y += (this.me.sitting ? 0.1 : 0) - 0.05;
    const k = this.snap ? 1 : 1 - Math.exp(-dt * (f ? f.ease ?? 5 : 6)); this.at.lerp(tmp.set(x, y, z), k); this.span += (span - this.span) * k; this.yaw += ((f?.yaw ?? V.yaw ?? 0) - this.yaw) * k; this.pitch += ((f?.pitch ?? up?.pitch ?? (V.pitch ?? (room ? 16 : 21)) + (aspect < 0.8 && !def.view?.portrait ? 6 : 0)) - this.pitch) * k; this.snap = false;
    const d = this.span / tall; const cp = Math.cos(this.pitch * D); const a = this.yaw * D;
    this.cam.aspect = aspect; this.cam.position.set(this.at.x + Math.sin(a) * cp * d, this.at.y + Math.sin(this.pitch * D) * d, this.at.z + Math.cos(a) * cp * d); this.cam.lookAt(this.at); this.cam.near = Math.max(0.2, d * 0.08, d - (f?.clear ?? 16)); this.cam.far = d + (f?.far ?? this.place?.def.sky?.far ?? 70); this.cam.updateProjectionMatrix();
  }
  /** Extra lights set by code, for example decorated rooms. They count towards the same limit of 6. */
  readonly extraLamps: { at: THREE.Vector3; col: string; r: number }[] = [];
  /** The nearest lights shine. They fade in and out as she walks, so that no shop goes dark or bright at once. */
  private lamps(dt: number): void {
    const night = light.uNight.value; const all: Lit[] = [];
    for (const l of this.place!.def.lamps ?? []) { const k = l.always ? Math.max(0.35, night) : night; if (k > 0) all.push({ of: l, x: l.at[0], y: l.at[1], z: l.at[2], r: l.r ?? 3, c: l.col ?? '#ffd9a0', k }); }
    for (const l of this.extraLamps) all.push({ of: l, x: l.at.x, y: l.at.y, z: l.at.z, r: l.r, c: l.col, k: 0.35 + night * 0.65 });
    const { slots } = this; const now = this.lampOf !== this.place; if (now) { this.lampOf = this.place; for (const s of slots) { s.l = null; s.k = 0; } }
    // Lights that are on keep up with what they belong to. Code may make its lights anew: then the one in the same spot is the same light.
    for (const s of slots) if (s.l) { const o = s.l; const n = all.find((q) => q.of === o.of) ?? all.find((q) => Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 0.5 && !slots.some((t) => t !== s && t.l?.of === q.of)); s.l = n ?? { ...o, of: s }; }
    if ((this.lampT -= dt) <= 0 || now) { this.lampT = 0.2; const far = (q: Lit): number => Math.hypot(q.x - this.at.x, q.z - this.at.z) - (slots.some((s) => s.l?.of === q.of) ? 0.8 : 0); const d = new Map(all.map((q) => [q, far(q)])); this.wanted = [...all].sort((p, q) => d.get(p)! - d.get(q)!).slice(0, MAX_LAMPS); }
    const has = (l: Lit): boolean => this.wanted.some((q) => q.of === l.of) && all.some((q) => q.of === l.of);
    for (const [i, s] of slots.entries()) {
      if (s.l && !has(s.l)) { s.k = Math.max(0, s.k - dt * 3); if (!s.k) s.l = null; } else if (s.l) s.k = Math.min(1, s.k + dt * 2.4);
      if (!s.l) { const n = this.wanted.find((q) => !slots.some((t) => t.l?.of === q.of)); const l = n && all.find((q) => q.of === n.of); if (l) { s.l = l; s.k = now ? 1 : 0; } }
      const l = s.l; if (l) { light.uLampPos.value[i]!.set(l.x, l.y, l.z, l.r); const c = this.lampCol.set(l.c); light.uLampCol.value[i]!.set(c.r, c.g, c.b).multiplyScalar(l.k * 0.62 * s.k * s.k * (3 - 2 * s.k)); } else light.uLampCol.value[i]!.set(0, 0, 0);
    }
  }
}
