import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Outfit } from '../../game/outfit';
import type { Part, Spot2, TimeOfDay, Vec3 } from '../../game/types';
import { store } from '../../store';
import { art } from '../../ui/art';
import { clothesOf, hire, lookOf, type Who } from '../crew';
import { detail } from '../lod';
import type { Look as Look2 } from '../../game/look';
import { Person } from '../person';
import { Play } from '../play';
import type { Mate } from '../meet';
import { evening } from './evening';
import type { Place, World } from '../world';
import { onStairs, type House } from './rooms';
import { HOSTS, type Sis } from './who';
import './so.css';

export interface Choice { id: string; pic: string; label: string; hot?: boolean; on?: boolean; ok?: boolean }
const STOP = Symbol('left'); const icon = (n: string): string => art[n] ?? '';
export interface Look { /** On an upright phone: how wide instead, and around which x. */ slim?: [number, number]; yaw?: number; pitch?: number; wide?: number; ease?: number; clear?: number; far?: number }
/** Runs one thing in the house at a time: who stands where, what is said, what she may choose. She can leave in the middle; then everybody goes back to what they were doing. */
export class Stage {
  readonly g: Play; readonly folk = new Map<Sis, Person>(); private box = document.createElement('div'); private talk = document.createElement('button'); private row = document.createElement('div'); private x = document.createElement('button'); private waits = new Set<(e: unknown) => void>(); private moves: ((dt: number) => boolean)[] = []; private made: THREE.Object3D[] = []; private changed = new Set<Sis>(); private was: TimeOfDay | null = null; private skip: (() => void) | null = null; private alive = true;
  /** What is going on now, or nothing. */ on = ''; /** Called when something has ended. */ after: (() => void) | null = null;
  constructor(readonly w: World, readonly p: Place, readonly h: House) {
    this.g = new Play(w, p); const host = w.pins.root.parentElement!; this.box.className = 'so-ui'; this.box.hidden = true; this.talk.className = 'so-say'; this.talk.onclick = () => this.skip?.(); this.row.className = 'so-pick'; this.x.className = 'so-x'; this.x.setAttribute('aria-label', 'Stop'); this.x.innerHTML = icon('go-out'); this.x.onclick = () => this.stop(); this.box.append(this.x, this.talk, this.row); host.append(this.box);
    p.each((dt) => { this.moves = this.moves.filter((f) => f(dt)); this.crowd(); });
    p.leave(() => { this.alive = false; this.plain(); this.box.remove(); this.waits.clear(); this.moves = []; if (this.was && store.get().time !== this.was) store.set({ time: this.was }); w.pins.root.classList.remove('hush'); w.me.doll.tune = null; w.me.pace = 2.65; for (const q of [...this.folk.values(), ...this.friends()]) { detail(q.doll.group, true); q.doll.tune = null; } });
  }
  get me(): Person { return this.w.me; }
  /** Bring the people of the house, one after the other, so that she does not wait at the door. */
  async bring(): Promise<void> { for (const s of HOSTS) { const q = await hire(this.w, this.p, s.id as Who, [s.x, s.z], s.face); if (!q) return; this.folk.set(s.id, q); if (!this.on) this.home(s.id); } }
  who(id: Sis): Person { return this.folk.get(id)!; }
  /** Back to her usual place. */
  home(id: Sis): void { const s = HOSTS.find((q) => q.id === id)!; const q = this.folk.get(id); if (!q) return; q.stand(); q.pace = 1.9; q.doll.lookAt(null); if (s.y === undefined) q.put([s.x, s.z], s.face); else q.sit([s.x, s.y, s.z], s.face); q.doll.pose = s.pose; q.doll.group.visible = true; }
  /** Only people in the picture are drawn, and in fewer shapes. */
  private crowd(): void { const [lo, hi] = this.h.zone(); const all = [...this.folk.values(), ...this.friends(), ...this.came]; for (const q of all) { const x = q.doll.group.position.x; q.doll.group.visible = x > lo - 0.2 && x < hi + 0.2; } // People from town who happen to be in the house wait outside the picture.
    for (const n of this.w.life.here) n.away = !n.led && !!this.on && this.on !== 'together';
    for (const { m: { n: { p: f } }, as, at } of this.guests) {
      const q = as && this.folk.get(as); if (!q) { [f.x, , f.z] = at; continue; } const g = q.doll.group; const { x, y, z } = g.position; f.sit([x, y, z], g.rotation.y * 180 / Math.PI, q.doll.pose); f.x = x; f.z = z; f.doll.seated = q.doll.seated; f.doll.tune = q.doll.tune; f.doll.group.visible = g.visible; g.visible = false;
    }
    const many = (this.on && this.folk.size > 5) || all.length > HOSTS.length; for (const q of all) detail(q.doll.group, false, many ? 1.35 : 1.15); }

  /** Friends who came along with her. */
  private friends(): Person[] { return this.w.life.meeting.mates.map((m) => m.n.p); }
  private guests: { m: Mate; as: Sis | null; at: Vec3 }[] = [];
  /** Where her friends are in a scene. A name: they do what this sister would do, and she has a break. A place: they stand or sit there. Without this they simply stay beside her. */
  company(l: (Sis | { at: Vec3; face: number; pose: Person['doll']['pose']; sit?: boolean })[]): void {
    this.w.life.meeting.mates.slice(0, l.length).forEach((m, i) => {
      const o = l[i]!; const { p } = m.n; m.n.ahead = true; m.table = { t: 1e9 }; let g = this.guests.find((q) => q.m === m); if (!g) this.guests.push(g = { m, as: null, at: [0, 0, 0] });
      if (typeof o === 'string') { g.as = o; return; } g.as = null; g.at = o.at; p.doll.tune = null; p.sit(o.at, o.face, o.pose); [p.x, , p.z] = o.at; p.doll.seated = !!o.sit;
      // A greeting that is still going on must not turn them away.
      this.each(() => { if (!this.guests.includes(g) || g.as || g.at !== o.at) return false; p.faceAngle(o.face); return true; });
    });
  }
  private fancy = new Set<Mate>();
  /** Her friends dress up for the evening; `plain` gives them their own clothes back. */
  dressUp(): void { for (const m of this.w.life.meeting.mates) { this.fancy.add(m); m.n.ready(true); void this.w.life.wear(m.n, (look, own) => evening(m.n.id, look, own)).catch(() => { /* not on this device: they come as they are */ }); } }
  /** Something lent to her for one evening: only her figure wears it. Her own clothes are never touched, so they are back when the scene ends, she leaves or the game is closed. */
  lend(o: Outfit): Promise<void> { this.lent = true; return this.w.me.doll.dress(store.me.look, o).catch(() => { /* not on this device: she goes as she is */ }); }
  private lent = false;
  private plain(): void { if (this.lent) { this.lent = false; void this.w.dress().catch(() => { /* as she is */ }); } for (const m of this.fancy) { m.n.ready(false); void this.w.life.wear(m.n, null).catch(() => { /* as they are */ }); } this.fancy.clear(); }
  private apart(): void { const { me } = this; for (const [i, { m }] of this.guests.entries()) { const { p } = m.n; m.n.ahead = false; p.doll.tune = null; p.stand(); const x = me.x + (i ? 0.95 : -0.95); p.put(this.p.grid.free(x, me.z) ? [x, me.z] : [me.x, me.z], 0); m.table = null; m.seat = null; m.tried = false; m.own = 0.5; } this.guests = []; }

  // ---------- one thing at a time ----------
  run(name: string, f: () => Promise<void>, all = true): void {
    if (this.on || this.w.busy) return; this.on = name; this.count++; const { w } = this; w.me.halt(); w.me.stand(); w.pins.root.classList.add('hush'); w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { this.skip?.(); return true; } }; this.box.hidden = !all; this.talk.hidden = this.row.hidden = true; void this.play(f, all);
  }
  private async play(f: () => Promise<void>, all: boolean): Promise<void> { try { if (all) await this.ready(); await f(); } catch (e) { if (e !== STOP) throw e; } finally { if (this.alive) await this.tidy(); } }
  private async ready(): Promise<void> { while (this.folk.size < HOSTS.length) await this.wait(0.2); }
  private async tidy(): Promise<void> {
    const { w, me } = this; this.quit = false; this.moves = []; this.waits.clear(); this.skip = null; this.box.querySelectorAll('.so-photo,.so-film,.so-dots,.so-flash,.so-week').forEach((e) => e.remove()); this.box.hidden = true; for (const o of this.made) this.g.drop(o); this.made = []; for (const q of [...this.came]) this.bye(q); w.extraLamps.length = 0; w.focus = null; w.grab = null; me.doll.tune = null; me.doll.lookAt(null); me.doll.give(null); me.doll.group.visible = true; me.pace = 2.65;
    const at = me.doll.group.position; if (me.sitting || !this.p.grid.free(at.x, at.z)) { const mid = this.h.now; const to = REST[mid]; me.stand(); me.put(to, 0); } else me.doll.pose = 'idle'; this.apart(); this.plain();
    for (const s of HOSTS) { const q = this.folk.get(s.id); if (!q) continue; q.doll.tune = null; q.doll.give(null); this.home(s.id); } if (this.was) { const t = this.was; this.was = null; w.setTime(t); }
    for (const id of this.changed) void this.folk.get(id)?.doll.dress(lookOf(id as Who), clothesOf(id as Who)); this.changed.clear(); w.pins.root.classList.remove('hush'); this.on = ''; this.after?.();
  }
  stop(): void { if (!this.on) return; sfx.pop(); const l = [...this.waits]; this.waits.clear(); if (l.length) for (const f of l) f(STOP); else this.quit = true; }
  private quit = false;
  /** Everything that takes time goes through here, so leaving works at any moment. */
  /** Thrown away with everything else when the scene ends. */
  keepMade(o: THREE.Object3D): void { this.made.push(o); }
  /** Clears away what the scene has set up so far. */
  clear(): void { for (const o of this.made) this.g.drop(o); this.made = []; }
  promise<T>(f: (done: (v: T) => void) => void): Promise<T> { if (this.quit) { this.quit = false; return Promise.reject(STOP as unknown as Error); } return new Promise((yes, no) => { this.waits.add(no); f((v) => { if (this.waits.delete(no)) yes(v); }); }); }
  wait(t: number): Promise<void> { return this.promise((done) => { this.each((dt) => { if ((t -= dt) > 0) return true; done(); return false; }); }); }
  each(f: (dt: number) => boolean): void { this.moves.push(f); }
  /** From 0 to 1 in this many seconds. */
  tween(t: number, f: (k: number) => void): Promise<void> { let a = 0; return this.promise((done) => { this.each((dt) => { a = Math.min(1, a + dt / t); f(a); if (a < 1) return true; done(); return false; }); }); }

  // ---------- pictures and words ----------
  look(at: Vec3, tall: number, o: Look = {}): void {
    const c = this.w.cam.aspect; const up = c < 0.8; const { slim, ...rest } = o; const f = { at: new THREE.Vector3(...at), tall, wide: o.wide ?? (up ? tall * 0.62 : tall), pitch: 12, ease: 4, ...rest }; this.w.focus = f; if (!up) return;
    // Upright: closer, and never above the top of the back wall. What is left over is floor.
    if (slim) { f.wide = slim[0]; f.at.x = slim[1]; } const T = Math.max(f.tall, f.wide / c); if (T > 3.4) f.pitch = Math.max(f.pitch, 15);
    const a = f.pitch * Math.PI / 180; const k = Math.tan(this.w.cam.fov * Math.PI / 360); const b = 2.8 + f.at.z; const top = this.h.top(f.at.x); if (top) f.at.y = Math.min(f.at.y, top - (T / 2 + b * (k * Math.cos(a) - Math.sin(a))) / (Math.cos(a) + k * Math.sin(a)) - 0.05);
  }
  free(): void { this.w.focus = null; }
  /** One short sentence with a face to it. It goes by itself, or with a tap. */
  async say(id: Sis | null, text: string, pics: string[] = [], secs = 0): Promise<void> {
    const s = HOSTS.find((q) => q.id === id); this.talk.innerHTML = `<i>${icon(s?.pic ?? 'so-signs')}</i><span>${s ? `<b>${s.name}</b>` : ''}${text}</span>`; this.talk.hidden = false; this.talk.style.animation = 'none'; void this.talk.offsetWidth; this.talk.style.animation = ''; if (s && pics.length) this.w.say(this.who(s.id), pics, 2.4); sfx.pop();
    await this.promise<void>((done) => { let t = secs || 1.5 + text.length * 0.045; this.skip = () => { this.skip = null; done(); }; this.each((dt) => { if ((t -= dt) > 0) return true; done(); return false; }); }); this.skip = null;
  }
  hush(): void { this.talk.hidden = true; }
  /** Something else has the screen for a while, such as the cooking. */
  quiet(on: boolean): void { this.box.hidden = on; if (on) return; const { w } = this; w.grab = { down: () => true, drag: () => {}, up: () => {}, tap: () => { this.skip?.(); return true; } }; w.pins.root.classList.add('hush'); w.hidePins(false); }
  /** Somebody who comes by for this scene only. Nothing when they are not on this device, or when she has gone in the meantime. */
  async visitor(look: Look2, wear: Outfit, at: Spot2, face: number): Promise<Person | null> { const run = this.count; const q = await Person.make(look, wear).catch(() => null); if (!q) return null; if (!this.alive || this.w.place !== this.p || !this.on || run !== this.count) { q.doll.dispose(); return null; } q.pace = 2.1; this.w.add(q); q.put(at, face); this.came.push(q); return q; }
  bye(q: Person | null): void { const i = q ? this.came.indexOf(q) : -1; if (i >= 0) { this.came.splice(i, 1); this.w.remove(q!); } }
  private came: Person[] = []; private count = 0;
  /** Buttons with pictures. The first tap counts, every other one is ignored. */
  async pick(l: Choice[]): Promise<string> {
    this.row.replaceChildren(); const id = await this.promise<string>((done) => { let gone = false; for (const c of l) { const b = document.createElement('button'); b.innerHTML = `${icon(c.pic)}<span>${c.label}</span>`; b.setAttribute('aria-label', c.label); b.className = `${c.hot ? 'hot' : ''} ${c.on ? 'on' : ''} ${c.ok ? 'ok' : ''}`; b.onclick = () => { if (gone) return; gone = true; sfx.tap(); done(c.id); }; this.row.append(b); } this.row.hidden = false; });
    this.row.hidden = true; return id;
  }
  /** Small squares that fill up as she makes something. */
  dots(l: string[], of: number): void { let e = this.box.querySelector('.so-dots'); if (!e) { e = document.createElement('div'); e.className = 'so-dots'; this.box.insertBefore(e, this.row); } e.innerHTML = Array.from({ length: of }, (_, i) => `<u class="${i === l.length ? 'now' : ''}">${l[i] ? icon(l[i]!) : ''}</u>`).join(''); }
  noDots(): void { this.box.querySelector('.so-dots')?.remove(); }
  extra(cls: string, html: string): HTMLElement { this.box.querySelector(`.${cls}`)?.remove(); const e = document.createElement('div'); e.className = cls; e.innerHTML = html; this.box.append(e); return e; }
  flash(): void { const e = this.extra('so-flash', ''); setTimeout(() => e.remove(), 650); }

  // ---------- people and things ----------
  make(parts: Part[], at: Vec3, ry = 0): THREE.Group { const o = this.g.make(parts); o.position.set(...at); o.rotation.y = ry * Math.PI / 180; this.made.push(o); return o; }
  walk(q: Person, to: Spot2, face?: number): Promise<void> { return this.promise((done) => { let t = 0; let ok = false; const end = (): void => { if (ok) return; ok = true; if (face !== undefined) q.faceAngle(face); done(); }; q.go(this.p.grid, to, end); this.each((dt) => { if (ok) return false; if ((t += dt) > 7) { q.put(to, face ?? 0); end(); return false; } return true; }); }); }
  put(id: Sis, at: Spot2, face = 0, pose: Person['doll']['pose'] = 'idle'): Person { const q = this.who(id); q.stand(); q.put(at, face); q.doll.pose = pose; return q; }
  sit(id: Sis, at: Vec3, face = 0, pose: Person['doll']['pose'] = 'sit'): Person { const q = this.who(id); q.sit(at, face, pose); return q; }
  /** On a step of the curved stairs, turned to the room. */
  step(q: Person, t: number, side = 0, face?: number): void { const s = onStairs(t, side); q.sit(s.at, face ?? s.face + 90 + (90 - s.face) * 0.2); q.doll.seated = false; q.doll.pose = 'idle'; }
  pose(l: Iterable<Person>, p: Person['doll']['pose']): void { for (const q of l) q.doll.pose = p; }
  async dress(id: Sis, o: Outfit): Promise<void> { this.changed.add(id); await this.who(id).doll.dress(lookOf(id as Who), o); }
  /** Up or down the curved stairs, one behind the other. */
  async climb(l: Person[], up: boolean): Promise<void> { await this.tween(2.5 + l.length * 0.35, (k) => l.forEach((q, i) => { const t = Math.min(1, Math.max(0, k * (1 + 0.14 * l.length) - 0.14 * i)); const s = onStairs(up ? t : 1 - t); if (t < 1) { q.sit(s.at, up ? s.face : s.face + 180, 'walk'); q.doll.seated = false; } else { q.sit(s.at, up ? s.face : s.face + 180); q.doll.seated = false; q.doll.pose = 'idle'; } })); }
  async blink(f: () => void): Promise<void> { let open = false; void this.w.blink(() => { f(); open = true; }); await this.promise<void>((done) => { this.each(() => { if (!open) return true; done(); return false; }); }); await this.wait(0.15); }
  time(t: TimeOfDay): void { const now = store.get().time; if (now === t) return; this.was ??= now; this.w.setTime(t); }
  confetti(at: Vec3, n = 60): void { this.g.fx.burst(at, { n, up: 3.2, out: 2.6, secs: 2.4, size: 0.09, fall: 1.4, cols: ['#c9b3f2', '#fff6e4', '#f0bf55', '#e9b6cf', '#a78be0'] }); }
}
/** Free floor in every room. */
export const REST: Record<ReturnType<House['at']>, Spot2> = { garden: [-17.6, 1.9], living: [-7.4, 1.7], foyer: [-0.9, 1.5], kitchen: [7.8, 1.6], dressing: [25.6, 1.5] };
