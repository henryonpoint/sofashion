import * as THREE from 'three';
import { hoof, nicker, snort, whinny, whistle, type Under } from '../../audio/horse';
import { sfx } from '../../audio/sfx';
import { breedOf, tacked } from '../../game/horses';
import { change } from '../../game/closet';
import { garment, type Outfit } from '../../game/outfit';
import { headTo, HOP, ride, turnTo, type Land2, type Log, Near, type Pace, type Reins, type RideState } from '../../game/riding';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { ridingHelmet } from '../../view/horse/helmet';
import { HorseView } from '../../view/horse/index';
import { Rider } from '../../view/horse/ride';
import { world as light } from '../../view/material';
import type { Touch } from '../../view/stage';
import { DriveHud, type DriveKnob } from '../drive/hud';
import { detail } from '../lod';
import { Play } from '../play';
import { snap } from '../rides/kit';
import { around } from '../sky';
import type { Place, World } from '../world';
import type { Land, Spot } from './land';
import type { Pals } from './friend';
import { mountOf, ride as chosen, type Mount } from './mount';
import { Eye, type Shade } from './woods';

const D = 180 / Math.PI; const ease = (dt: number, k: number): number => 1 - Math.exp(-dt * k); const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v)); const V = new THREE.Vector3();
/** Riding clothes for the time of the ride, if she wants them. Her own clothes come back at the stable. */
const kit: { on: boolean } = { on: false };
const smart = (o: Outfit): Outfit => { let n = { ...o }; const winter = store.get().season === 'winter'; for (const [slot, id, col] of [['top', 'show-shirt', 0], ['bottom', 'breeches', 0], ['shoes', 'tall-boots', 1], ['coat', winter ? 'show-jacket' : 'quilted-vest', winter ? 0 : 1]] as const) n = change(n, slot, { id, col }); delete n.bag; return n; };
/** Skirts that reach past the knee: in these she rides side-saddle. */
const LONG = /gown|midi|maxi|^tea-dress|^prairie|^culottes$|^boho-skirt|^slip-(skirt|dress)|^slit-denim|^bias|^wrap-(skirt|dress)|^pencil|^shirt-dress|^tulle-(skirt|dress)|^circle|^cascade|^kerchief|^chain-skirt/;
export const longSkirt = (o: Outfit): boolean => [o.dress, o.bottom].some((q) => q && LONG.test(garment.get(q.id)?.cut ?? q.id));
/** A friend's place next to her seat: sitting, or standing there. */
export interface Next { p: [number, number, number]; ry: number; stand?: true }
/** A person walks round a horse, not through it. */
export const round = (o: RideState, x: number, z: number): Spot2 => { const [hx, hz] = [x - o.x, z - o.z]; const f = hx * Math.sin(o.a) + hz * Math.cos(o.a); const e = hx * Math.cos(o.a) - hz * Math.sin(o.a); if (Math.abs(f) > 1.25 || Math.abs(e) > 0.62) return [x, z]; const k = (0.62 - Math.abs(e)) * Math.sign(e || 1); return [x + Math.cos(o.a) * k, z - Math.sin(o.a) * k]; };
/** Her on a horse in open country: the reins, the camera, the buttons, getting off and on. What grows there and what there is to do comes from the files next to this one. */
export class Trail {
  readonly l: Land; readonly s: RideState; readonly eye = new Eye(); readonly hud: DriveHud; pace: Pace; horse!: HorseView; private rider: Rider | null = null;
  /** In the saddle, on her own feet, or sitting somewhere. */ mode: 'ride' | 'foot' | 'seat' = 'ride';
  /** The line she is taken along, or null. `then` runs at its end. */ way: { l: Spot2[]; i: number; most: number; to: Spot | null; len: number; then?: () => void; t: number } | null = null;
  /** The spot she is at. */ near: Spot | null = null; /** Extra buttons for the middle, asked every time. */ readonly offers: (() => { pic: string; label: string; tap: () => void } | null)[] = [];
  /** Things to tap: true when it was yours. */ readonly taps: ((ray: THREE.Ray, p: Touch) => boolean)[] = []; /** Something else has the camera. */ looking = false; /** No steering for now. */ held = false; /** How far she rode, in metres. */ gone = 0;
  /** Told of every hoof that comes down: where, which way it points, and on what. */ onHoof: (x: number, z: number, a: number, on: Under, k: number) => void = () => {};
  /** Friends who ride along. */ pals: Pals | null = null; /** Where they are while she sits. */ next: readonly Next[] = [];
  private side = false; /** Up from a seat. */ leaveSeat: () => void = () => {}; onJump: (l: Log) => void = () => {}; private each: ((dt: number, t: number) => void)[] = []; private want: Reins | null = null; private keys = 0; private back: number | null = null; private cy = Math.PI; private eyeY = 0; private go = 0; private peek = { x: 0, y: 0, t: 0, on: false }; private feet = [false, false, false, false]; private grab: NonNullable<World['grab']>; land: Land2; private over = false; private cap = ridingHelmet(); private snorts = 6; private calls = false; private tick = 0; private foot = { a: Math.PI, v: 0 }; private lift: number; /** The camera looks a little from the side, so the horse's head is in the picture. */ private aside = 0.46; private pull = 0; private more: DriveKnob[] = []; private mark: THREE.Mesh; private markT = 0;
  constructor(readonly w: World, readonly p: Place, readonly g: Play, readonly who: Mount, readonly shade: Shade, from: Spot2, face: number, l: Land) {
    this.l = l; const b = breedOf(who.look.breed); this.pace = { walk: b.walk, trot: b.trot, canter: b.canter }; this.s = { x: from[0], z: from[1], a: face, v: 0, w: 0, air: 0, over: null }; this.cy = face; this.lift = b.size; this.land = { edge: l.edge, ...(l.box && { box: l.box }), trunks: new Near(l.trunks), logs: l.logs, wet: (x, z) => l.wet(x, z), y: (x, z) => l.y(x, z) };
    this.hud = new DriveHud(w.pins.root.parentElement!); w.wheel = this.wheel; around.on = true; around.open = [2, 2]; around.sun = Math.atan2(-light.uSun.value.x, -light.uSun.value.z) * D; p.ground((x, z) => l.y(x, z)); this.eyeY = l.y(...from);
    this.grab = { down: () => { this.peek.on = true; return true; }, drag: (_q, dx, dy) => { this.peek.x = clamp(this.peek.x + dx * 0.34, -170, 170); this.peek.y = clamp(this.peek.y + dy * 0.2, -16, 26); this.peek.t = 0.7; }, up: () => { this.peek.on = false; }, tap: (q) => { this.tap(q); return true; } }; w.grab = this.grab; g.keep(this.cap.geometry);
    this.mark = g.add(new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28).rotateX(-Math.PI / 2), g.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })))); this.mark.visible = false; this.mark.renderOrder = 5;
  }
  static async make(w: World, p: Place, l: Land, shade: Shade, from: Spot2, face: number): Promise<Trail> {
    const g = new Play(w, p); const who = chosen.id ? mountOf(chosen.id) : mountOf(''); const t = new Trail(w, p, g, who, shade, from, face, l); p.leave(() => t.leave()); t.horse = await HorseView.make(tacked(who.look)); g.root.add(t.horse.group); t.horse.ground = (x, z) => l.y(x, z); const h = store.get().horses.find((q) => q.id === who.id); t.horse.dirty = h?.dust ?? 0; t.horse.shine = 0.85; return t;
  }
  /** When everything stands in its place. */
  begin(): void { const { l } = this; this.land = { ...this.land, trunks: new Near(l.trunks) }; if (kit.on) void this.clothes(); this.up(); this.buttons(); this.step(0, 0); this.horse.snap(); this.step(0, 0); this.p.each((dt, t) => this.step(dt, t)); if (import.meta.env.DEV) Object.assign(window, { trail: this }); this.g.later(0.9, () => nicker()); }
  also(f: (dt: number, t: number) => void): void { this.each.push(f); }
  get tall(): boolean { const c = this.w.stage.canvas; return c.clientHeight > c.clientWidth; }
  /** Where she is, in the saddle or not. */
  get at(): { x: number; z: number } { return this.mode === 'ride' ? this.s : this.w.me; }
  head(): THREE.Vector3 { const q = this.w.me.doll.group.position; return new THREE.Vector3(q.x, q.y + (this.mode === 'ride' ? 1.05 : this.mode === 'seat' ? 1.3 : 1.85), q.z); }
  // ---------- on and off ----------
  /** Into the saddle, helmet on. */
  private up(): void {
    const { me } = this.w; this.mode = 'ride'; me.halt(); me.doll.give(null); me.sit([0, 0, 0], 0); me.doll.fresh(); me.update = () => { /* the horse carries her: see Rider */ }; this.g.root.add(me.doll.group); const { look } = this.who; const t = tacked(look); this.rider = new Rider(this.horse, me.doll, t.leather, t.saddle === 'western'); this.side = longSkirt(kit.on ? smart(store.me.outfit) : store.me.outfit); this.rider.saddle.aside = this.side; me.doll.helmet(this.cap); this.horse.pose = 'idle'; this.horse.lookAt(null); this.calls = false; detail(me.doll.group, false, 0.6);
  }
  private down(at: Spot2, face: number): void { const { me } = this.w; this.rider?.dispose(); this.rider = null; me.doll.helmet(null); delete (me as Partial<typeof me>).update; this.w.scene.add(me.doll.group); me.doll.group.rotation.set(0, 0, 0); me.stand(); me.doll.fresh(); me.put(at, face * D); this.foot = { a: face, v: 0 }; this.mode = 'foot'; this.horse.pose = 'idle'; }
  getOff(then?: () => void): void {
    if (this.mode !== 'ride' || this.held || this.over) return; this.stop(); this.held = true; const wait = (): void => { if (this.s.v > 0.25) { this.g.later(0.1, wait); return; } const { s } = this; let side = 1; const f = (k: number): Spot2 => [s.x + Math.cos(s.a) * 0.95 * k, s.z - Math.sin(s.a) * 0.95 * k]; if (!this.dry(...f(1)) && this.dry(...f(-1))) side = -1; const at = this.dry(...f(side)) ? f(side) : this.shore(...f(side)); void this.w.blink(() => { this.down(at, s.a + (side > 0 ? -1.2 : 1.2)); this.held = false; this.buttons(); sfx.pop(); this.g.later(1.2, () => { if (this.mode !== 'ride') this.horse.pose = 'graze'; }); then?.(); }); }; wait();
  }
  dry(x: number, z: number): boolean { return this.l.wet(x, z) < 0.05 && this.free(x, z); }
  /** Still in this country, `r` metres from its end. */ inside(x: number, z: number, r = 0): boolean { const b = this.l.box; return b ? x > b[0] + r && z > b[1] + r && x < b[2] - r && z < b[3] - r : Math.hypot(x, z) < this.l.edge - r; }
  private free(x: number, z: number, r = 0.25): boolean { let ok = this.inside(x, z); this.land.trunks.at(x, z, (t) => { if (Math.hypot(t.x - x, t.z - z) < t.r + r) ok = false; }); return ok; }
  private shore(x: number, z: number): Spot2 { for (let r = 1; r < 14; r += 0.7) for (let a = 0; a < 6.28; a += 0.5) { const q: Spot2 = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (this.dry(...q)) return q; } return [x, z]; }
  /** Whistle: her horse lifts its head and trots over. */
  call(): void { if (this.mode === 'ride') return; whistle(); this.w.me.act('wave', 1.2); this.horse.pose = 'idle'; this.g.later(0.7, () => { whinny(); this.horse.lookAt(this.head()); }); this.g.later(1.3, () => { if (this.mode !== 'ride') { this.horse.lookAt(null); this.calls = true; } }); }
  getOn(): void { if (this.mode === 'ride' || this.held) return; this.held = true; void this.w.blink(() => { this.w.focus = null; this.looking = false; this.air = [62, 150]; this.up(); this.held = false; this.buttons(); snort(0.4); this.cy = this.s.a; }); }
  /** She takes a seat somewhere: her place, which way she looks, and the camera. */
  sit(p: [number, number, number], ry: number, pose: 'sit' | 'lie' = 'sit', next: readonly Next[] = []): void { this.next = next; this.w.me.sit(p, ry * D, pose); this.w.me.doll.fresh(); this.mode = 'seat'; this.w.wheel = null; this.buttons(); }
  rise(at: Spot2, face: number): void { this.looking = false; this.air = [62, 150]; this.w.wheel = this.wheel; this.w.me.stand(); this.w.me.put(at, face * D); this.foot = { a: face, v: 0 }; this.mode = 'foot'; this.buttons(); }
  async clothes(): Promise<void> { const o = kit.on ? smart(store.me.outfit) : store.me.outfit; await this.w.me.doll.dress(store.me.look, o); this.side = longSkirt(o); if (this.rider) this.rider.saddle.aside = this.side; detail(this.w.me.doll.group, false, 0.6); }
  // ---------- going ----------
  stop(): void { this.way = null; this.want = null; }
  private pressed = 0;
  private wheel = (x: number, z: number, keys: boolean): void => this.steer(x, z, keys);
  private steer(x: number, z: number, keys: boolean): void {
    if (this.held || this.mode === 'seat' || (!x && !z)) { this.want = null; this.back = null; this.keys = 0; return; } this.way = null; let m = Math.min(1, Math.hypot(x, z)); if (keys) { const now = performance.now(); this.keys += Math.min(0.2, (now - this.pressed) / 1000); this.pressed = now; m = this.mode === 'foot' ? 1 : this.keys < 0.9 ? 0.4 : this.keys < 2.6 ? 0.7 : 1; }
    // Pulling back means turning round, once: the direction is kept while the camera swings after her.
    const a = Math.atan2(x, -z); if (Math.abs(a) > 1.9) { this.back ??= this.cy; } else this.back = null; const base = this.back ?? this.cy; this.want = { a: base - a, m: Math.abs(a) > 1.9 ? Math.min(m, 0.6) : m };
  }
  /** Along the paths to a spot. */
  goTo(t: Spot): void { if (this.held || this.mode === 'seat') return; const { x, z } = this.at; const { roads } = this.l; const k = roads.near(x, z); const l = roads.way([x, z], t.at, 0.2); const line: Spot2[] = l.length > 1 && Math.hypot(t.at[0] - x, t.at[1] - z) > 16 ? [...(k.d > 8 ? [[k.x, k.z] as Spot2] : []), ...l] : [t.at]; this.follow(line, 0.75, t); }
  follow(l: Spot2[], most: number, to: Spot | null = null, then?: () => void): void { const { x, z } = this.at; let len = 0; let [a, b] = [x, z]; for (const q of l) { len += Math.hypot(q[0] - a, q[1] - b); [a, b] = q; } this.way = { l, i: 0, most, to, len: Math.max(1, len), t: 0, ...(then ? { then } : {}) }; }
  private led(): Reins & { left: number } | null {
    const { way } = this; if (!way) return null; const q = this.at; const last = way.l.length - 1; const wide = this.mode === 'ride' ? 2.4 + this.s.v * 0.35 : 0.6; while (way.i < last && Math.hypot(way.l[way.i]![0] - q.x, way.l[way.i]![1] - q.z) < wide) { way.i++; way.t = 0; } const [x, z] = way.l[way.i]!; let left = Math.hypot(x - q.x, z - q.z); for (let i = way.i; i < last; i++) left += Math.hypot(way.l[i + 1]![0] - way.l[i]![0], way.l[i + 1]![1] - way.l[i]![1]);
    const h = headTo({ ...this.s, x: q.x, z: q.z }, x, z, way.most); const m = way.i < last || way.then ? way.most : Math.min(way.most, 0.2 + left * 0.055); if (left < (way.i === last ? 1.1 : 0.5) || way.t > 9) { this.way = null; way.then?.(); return null; } return { a: h.a, m, left };
  }
  /** Where a tap meets the ground. */
  floor(ray: THREE.Ray): Spot2 | null { const { origin: o, direction: d } = ray; let was = 0; for (let t = 1; t < 130; t += 0.5 + t * 0.012) { V.copy(d).multiplyScalar(t).add(o); if (V.y < this.l.y(V.x, V.z)) { let [a, b] = [was, t]; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; V.copy(d).multiplyScalar(m).add(o); if (V.y < this.l.y(V.x, V.z)) b = m; else a = m; } return [V.x, V.z]; } was = t; } return null; }
  private tap(q: Touch): void {
    if (this.held || this.w.busy) return; const ray = this.w.aim(q).ray.clone(); if (this.taps.some((f) => f(ray, q))) return; const h = this.horse.group.position; if (ray.distanceSqToPoint(V.set(h.x, h.y + 1.1, h.z)) < 0.34) { this.pat(); return; }
    if (this.mode === 'seat') return; const f = this.floor(ray); if (!f || !this.inside(...f, 2)) return; const { x, z } = this.at; const d = Math.hypot(f[0] - x, f[1] - z); if (d < 1) return; sfx.tap(); this.follow([f], d > 34 ? 1 : d > 9 ? 0.7 : 0.42); this.mark.position.set(f[0], this.l.y(...f) + 0.09, f[1]); this.markT = 1;
  }
  pat(): void { const h = this.horse; if (this.mode === 'foot' && Math.hypot(this.w.me.x - this.s.x, this.w.me.z - this.s.z) > 2.2) { this.getNear(() => this.pat()); return; } sfx.pop(); h.joy(1.8); if (this.mode === 'ride') this.hand(1, 1.8); if (this.mode === 'foot') { this.w.me.face(this.s.x, this.s.z); this.w.me.act('hold', 1.5); this.horse.pose = 'idle'; this.g.later(4, () => { if (this.mode !== 'ride' && !this.calls) this.horse.pose = 'graze'; }); } nicker(); h.nose(V); this.g.fx.burst([V.x, V.y + 0.3, V.z], { n: 5, up: 1.2, out: 0.5, fall: -0.1, secs: 1.3, size: 0.11, cols: ['#ff7fa8', '#ffb3cd'] }); }
  private getNear(then: () => void): void { const { s } = this; const { me } = this.w; const a = Math.atan2(me.x - s.x, me.z - s.z); const k = Math.sin(a - s.a) > 0 ? 1 : -1; this.follow([[s.x + Math.cos(s.a) * k * 1.0 + Math.sin(s.a) * 0.55, s.z - Math.sin(s.a) * k * 1.0 + Math.cos(s.a) * 0.55]], 1, null, then); }
  /** Horses close by step out of the picture, to where they graze behind her. */
  private aside_(x: number, z: number, yaw: number): void { const [cx, cz] = [Math.sin(yaw), Math.cos(yaw)]; const taken: Spot2[] = []; const list = [{ s: this.s, h: this.horse }, ...(this.pals?.l ?? [])]; for (const o of list) { const [dx, dz] = [o.s.x - x, o.s.z - z]; if (Math.hypot(dx, dz) > 9 || (dx * cx + dz * cz) < -2.4) { taken.push([o.s.x, o.s.z]); continue; }
      search: for (const r of [5, 6.5, 8, 10]) for (const k of [0.55, -0.55, 0.95, -0.95, 0.15, 1.25, -1.25]) { const a = yaw + Math.PI + k; const q: Spot2 = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (!this.dry(...q) || !this.free(...q, 1.1) || taken.some((t) => Math.hypot(t[0] - q[0], t[1] - q[1]) < 3.4)) continue; taken.push(q); [o.s.x, o.s.z] = q; o.s.a = a + (k > 0 ? -1.9 : 1.9); o.s.v = 0; o.h.snap(); break search; } } }
  /** A calm picture of one spot, for sitting down. */
  view(at: [number, number, number], tall: number, yaw: number, pitch: number, wide = tall * 0.7, fov = 26): void { this.aside_(at[0], at[2], yaw); this.looking = true; this.w.cam.fov = fov; this.air = fov > 30 ? [95, 175] : [62, 150]; this.w.focus = { at: new THREE.Vector3(...at), tall, wide, yaw: yaw * D, pitch, ease: 1e7, clear: 14, far: 230 }; around.yaw = yaw * D; around.pitch = pitch; }
  /** A line at the top for a moment: a picture, a few words, how much is done. */
  note(icon: string, name: string, k: number, secs = 2.6): void { this.told = { icon, name, k, t: secs }; }
  private air: [number, number] = [62, 150]; private told: { icon: string; name: string; k: number; t: number } | null = null;
  /** She lets one hand go: 1 pats, 2 waves. */
  hand(free: 1 | 2, secs: number): void { const r = this.rider; if (!r) return; r.saddle.free = free; this.g.later(secs, () => { r.saddle.free = 0; }); }
  // ---------- buttons ----------
  buttons(more: DriveKnob[] = this.more): void {
    this.more = more; const on = this.mode === 'ride'; const nearby = (): boolean => Math.hypot(this.w.me.x - this.s.x, this.w.me.z - this.s.z) < 3.2;
    this.hud.show([
      ...(on ? [{ pic: 'h-off', label: 'Get off', tap: () => this.getOff() }] : this.mode === 'foot' ? [{ pic: 'h-whistle', label: 'Whistle', look: () => (nearby() ? { pic: 'h-up', label: 'Get on' } : { pic: 'h-whistle', label: 'Whistle' }), tap: () => (nearby() ? this.getOn() : this.call()) }] : []),
      ...(this.mode === 'seat' ? [{ pic: 'h-off', label: 'Get up', tap: () => this.leaveSeat() }] : [{ pic: 'map', label: 'Go to', tap: () => this.w.sheet('trail', { t: this }) }]), ...more,
      { pic: 'd-photo', label: 'Photo', at: 'top', tap: () => this.photo() }, ...(on ? [{ pic: 'h-suit', label: 'Riding clothes', at: 'top' as const, look: () => ({ pic: kit.on ? 'h-own' : 'h-suit', label: kit.on ? 'My clothes' : 'Riding clothes' }), tap: () => { kit.on = !kit.on; sfx.sparkle(); void this.clothes(); } }] : []),
      { pic: 'sparkle', label: 'Here', at: 'park', gone: () => !this.offer() || this.held || !!this.way || this.s.v > this.pace.trot * 1.2, look: () => { const o = this.offer(); return { pic: o?.pic ?? 'star', label: o?.label ?? '' }; }, tap: () => { const o = this.offer(); if (o) { sfx.pop(); o.tap(); } } }
    ], { pic: 'fe-off', label: this.l.home.label, tap: () => void this.w.go(this.l.home.to) });
  }
  private offer(): { pic: string; label: string; tap: () => void } | null { for (const f of this.offers) { const o = f(); if (o) return o; } return null; }
  photo(): void {
    const { w } = this; const on = this.mode === 'ride'; const at = w.me.doll.group.position; const seat = this.mode === 'seat'; const [x, z] = seat ? [at.x, at.z] : [this.at.x, this.at.z]; const y = seat ? at.y - 0.45 : this.l.y(x, z); const a = (on ? this.s.a : w.me.ry) + 0.75; const v = { at: [x + (on ? Math.sin(this.s.a) * 0.35 : 0), y + (on ? 1.35 : 0.95), z + (on ? Math.cos(this.s.a) * 0.35 : 0)] as [number, number, number], tall: on ? 3.7 : 2.6, yaw: a * D as number, pitch: 5, clear: 8 }; const by = this.pals?.close(); if (by) { v.at[0] += (by[0] - x) * 0.5; v.at[2] += (by[1] - z) * 0.5; v.tall = on ? 4.5 : 3.1; v.yaw = Math.atan2(by[1] - z, -(by[0] - x)) * D; if (Math.cos(v.yaw / D - (on ? this.s.a : a)) < 0) v.yaw += 180; this.pals!.wave(); } const now = w.focus; if (seat && now && w.cam.fov < 30) Object.assign(v, { at: now.at.toArray(), tall: now.tall, yaw: now.yaw, pitch: now.pitch, clear: 14 }); if (!on && !seat) w.me.act('wave', 1);
    this.g.later(0.25, () => { const c = w.stage.canvas; const f = w.focus; const was = [around.yaw, around.pitch, w.cam.fov] as const; detail(w.me.doll.group, true); const had = this.looking; this.looking = true; around.yaw = v.yaw; around.pitch = v.pitch; w.focus = { ...v, at: new THREE.Vector3(...v.at), ease: 1e7, far: 230 }; w.cam.fov = 26; this.eyes(true); w.frame(0.0005, 0, c.clientWidth, c.clientHeight); const url = snap(w, v); this.looking = had; [around.yaw, around.pitch, w.cam.fov] = was; w.focus = f; detail(w.me.doll.group, false, 0.6); sfx.camera(); w.sheet('drive-photo', { url }); });
  }
  // ---------- every moment ----------
  under(x: number, z: number): Under { const { l } = this; const u = l.under?.(x, z); if (u && l.wet(x, z) <= 0.03 && light.uSnow.value < 0.5) return u; return l.onBridge(x, z) ? 'wood' : l.wet(x, z) > 0.03 ? 'water' : light.uSnow.value > 0.5 ? 'snow' : l.path(x, z) < 0.1 || l.ring(x, z) < 1 ? 'path' : 'grass'; }
  private step(dt: number, t: number): void {
    const { s, w, horse: h } = this; if (this.tick++ % 40 === 0) detail(w.me.doll.group, false, 0.6); if (this.way) this.way.t += dt; const led = w.busy ? null : this.led(); const me = w.busy || this.held ? null : led ?? this.want;
    // The horse: with her, called to her, or grazing by itself.
    let r: Reins = { a: s.a, m: 0 }; if (this.mode === 'ride') { if (me) r = me; } else if (this.calls) { const q = headTo(s, w.me.x, w.me.z, 0.7); if (q.left < 2.3) { this.calls = false; h.lookAt(this.head()); nicker(); this.g.later(3, () => { h.lookAt(null); if (this.mode !== 'ride' && !this.calls) h.pose = 'graze'; }); } else r = q; }
    if (dt) { const { jump } = ride(s, r, Math.min(dt, 0.05), this.pace, this.land); this.over = s.air > 0; if (jump) { h.hop(HOP, Math.max(0.34, jump.h + 0.10)); sfx.whoosh(); this.onJump(jump); this.g.later(HOP * 0.95, () => { hoof(this.under(s.x, s.z), 1); hoof(this.under(s.x, s.z), 0.8); }); } }
    this.gone += this.mode === 'ride' ? s.v * dt : 0; h.group.position.set(s.x, h.group.position.y, s.z); h.group.rotation.y = s.a; h.speed = s.v; h.turn = s.w; h.update(dt, t);
    const deep = this.l.wet(s.x, s.z); h.wet = clamp(h.wet + (deep > 0.05 ? dt * 0.5 * Math.min(1, s.v) : -dt * 0.03), 0, 0.7); h.steps.foot.forEach((f, i) => { if (f.hit && !this.feet[i]) { const on = this.under(f.x, f.z); hoof(on, clamp(0.2 + s.v * 0.12, 0, 1)); this.onHoof(f.x, f.z, s.a, on, h.size); if (on === 'water') this.g.fx.burst([f.x, this.l.bed(f.x, f.z) + this.l.wet(f.x, f.z) + 0.05, f.z], { n: 5 + Math.round(s.v * 1.7), up: 1.1 + s.v * 0.36, out: 0.6 + s.v * 0.22, fall: 7, secs: 0.55, size: 0.055, cols: ['#ffffff', '#d3f2f7', '#a9e2ec'] }); else if (s.v > this.pace.trot * 1.1 && on !== 'wood' && Math.random() < 0.6) this.g.fx.burst([f.x, this.l.y(f.x, f.z) + 0.05, f.z], { n: 2, up: 0.5, out: 0.4, fall: 0.6, secs: 0.6, size: 0.13, cols: on === 'snow' ? ['#ffffff'] : on === 'path' || on === 'sand' ? ['#f3dcbc', '#ead0ab'] : ['#b7d58f', '#d6dba0'] }); } this.feet[i] = f.hit; });
    if (dt && (this.snorts -= dt) < 0) { this.snorts = 9 + Math.random() * 14; if (s.v < this.pace.canter * 0.8) snort(0.35); }
    if (this.mode === 'ride') { this.rider?.update(dt, t); w.me.x = s.x; w.me.z = s.z; } else if (this.mode === 'foot') this.walk(dt, me);
    this.near = this.l.spots.find((q) => Math.hypot(q.at[0] - this.at.x, q.at[1] - this.at.z) < q.r) ?? null; const { way } = this; if (this.told && (this.told.t -= dt) < 0) this.told = null; this.hud.going(this.told ?? (way?.to ? { icon: way.to.icon, name: way.to.name, k: clamp(1 - (led?.left ?? 0) / way.len, 0, 1) } : null)); this.hud.tick(); if (!w.grab && !this.held) w.grab = this.grab;
    this.markT = Math.max(0, this.markT - dt * 1.1); this.mark.visible = this.markT > 0; (this.mark.material as THREE.MeshBasicMaterial).opacity = this.markT; this.mark.scale.setScalar(1.6 - this.markT * 0.6);
    if (!this.looking) this.camera(dt); this.eyes(); for (const f of this.each) f(dt, t);
  }
  private walk(dt: number, r: Reins | null): void { const { me } = this.w; if (!r || r.m < 0.08) { if (me.doll.pose === 'walk') me.doll.pose = 'idle'; return; } this.foot.a = turnTo(0, this.foot.a + clamp(turnTo(this.foot.a, r.a), -9 * dt, 9 * dt)); const v = me.pace * (this.l.wet(me.x, me.z) > 0.1 ? 0.6 : 1); let nx = me.x + Math.sin(this.foot.a) * v * dt; let nz = me.z + Math.cos(this.foot.a) * v * dt; for (const o of [this.s, ...(this.pals?.horses ?? [])]) [nx, nz] = round(o, nx, nz);
    this.land.trunks.at(nx, nz, (q) => { const [a, b] = [nx - q.x, nz - q.z]; const d = Math.hypot(a, b) || 1; const deep = q.r + 0.22 - d; if (deep > 0) { nx += a / d * deep; nz += b / d * deep; } }); if (this.inside(nx, nz)) { me.x = nx; me.z = nz; } me.ry = this.foot.a; me.doll.pose = 'walk'; }
  private camera(dt: number): void {
    const { w, s, peek } = this; const { tall } = this; const on = this.mode === 'ride'; const { x, z } = this.at; const v = on ? s.v : 0; const go = this.go += (v - this.go) * ease(dt, 1.4); const a = on ? s.a : this.foot.a; const still = !this.want && !this.way; const quick = this.back !== null ? 1.1 : still ? (on ? 1.1 : 0) : on ? 1.7 + go * 0.12 : 0.75;
    this.cy = turnTo(0, this.cy + clamp(turnTo(this.cy, a), -1.3, 1.3) * ease(dt, quick)); if (!dt) this.cy = a; if (!peek.on && (peek.t -= dt) < 0 && (v > 0.4 || !on && !still)) { const k = 1 - ease(dt, 2.2); peek.x *= k; peek.y *= k; } if (Math.abs(peek.x) > 0 && still && !peek.on && !on) { this.cy -= peek.x / D; peek.x = 0; }
    const fov = (tall ? 54 : 42) + go * 0.75; const back = on ? (tall ? 5.6 : 5.6) + go * 0.09 + (this.lift - 1) * 1.5 + this.pull : tall ? 4.0 : 4.2; const up = (on ? 2.95 + (this.lift - 1) : 1.75) + peek.y * 0.085; const yaw = this.cy - peek.x / D - (on ? this.aside : 0); const [fx, fz] = [Math.sin(yaw), Math.cos(yaw)]; const lead = on ? 0.35 : 0; this.pull += ((on && this.pals?.l.length ? tall ? 1.3 : 0.6 : 0) - this.pull) * ease(dt, 1); const slip = this.pull * (tall ? 0.62 : 0.5); const [cx, cz] = [x + Math.sin(a) * lead - fx * back - fz * slip, z + Math.cos(a) * lead - fz * back + fx * slip];
    const here = this.l.y(x, z); const land = Math.max(here * 0.75 + this.l.y(cx, cz) * 0.25, this.l.y(cx, cz) - up + 1.0); this.eyeY += (land - this.eyeY) * (dt ? ease(dt, 4.5) : 1); const ahead = this.l.y(x + fx * 12, z + fz * 12) - here; const eye = this.eyeY + up; const mid = here + (on ? 1.28 * this.lift : 0.95);
    const drop = Math.atan2(eye - mid, back); const low = Math.atan((tall ? 0.16 : 0.14) * Math.tan(fov / 2 / D)); const pitch = drop - low - clamp(ahead * 0.016, -0.05, 0.09); const d = 9; const cp = Math.cos(pitch); w.cam.fov = fov;
    w.focus = { at: new THREE.Vector3(cx + fx * cp * d, eye - Math.sin(pitch) * d, cz + fz * cp * d), tall: d * 2 * Math.tan(13 / D), yaw: yaw * D + 180, pitch: pitch * D, ease: 1e7, clear: d - 0.3, far: 230 }; around.yaw = yaw * D + 180; around.pitch = pitch * D;
  }
  private eyes(now = false): void { const c = this.w.cam; if (now) { const f = this.w.focus!; const d = f.tall / (2 * Math.tan(13 / D)); const [y, p] = [(f.yaw ?? 0) / D, (f.pitch ?? 0) / D]; c.position.set(f.at.x + Math.sin(y) * Math.cos(p) * d, f.at.y + Math.sin(p) * d, f.at.z + Math.cos(y) * Math.cos(p) * d); c.lookAt(f.at); c.updateMatrixWorld(); } const { x, z } = this.at; this.eye.set(c, x, z); light.uRound.value.set(this.eye.x, this.eye.z, 1); light.uHaze.value.set(...this.air, 0.92); }
  /** Back to how the world was before. A ride leaves a little dust on the coat, and a little more love. */
  private leave(): void {
    const { w } = this; const q = store.get().horses.find((h) => h.id === this.who.id); if (q && this.gone > 40) store.tuneHorse(q.id, { dust: Math.min(1, q.dust + Math.min(0.6, this.gone / 1400)), love: Math.min(5, q.love + (this.gone > 220 ? 1 : 0)) });
    if (this.rider) { this.rider.dispose(); this.rider = null; } w.me.doll.helmet(null); delete (w.me as Partial<typeof w.me>).update; w.scene.add(w.me.doll.group); w.me.doll.group.rotation.set(0, 0, 0); detail(w.me.doll.group, true); w.me.stand(); w.wheel = null; w.grab = null; w.focus = null; around.on = false; light.uRound.value.z = 0; w.cam.fov = 26; this.horse?.dispose(); this.hud.gone(); if (kit.on) void w.dress();
  }
}
