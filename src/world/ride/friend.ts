import * as THREE from 'three';
import { hoof, nicker } from '../../audio/horse';
import { sfx } from '../../audio/sfx';
import { dateOf, hash, lookOf } from '../../game/friends';
import { breedOf, tacked } from '../../game/horses';
import { beside, HOP, rideTalk, turnTo, type Pace, type RideState } from '../../game/riding';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';
import { ridingHelmet } from '../../view/horse/helmet';
import { HorseView } from '../../view/horse/index';
import { Rider } from '../../view/horse/ride';
import { detail, lod } from '../lod';
import { neighbour } from '../neighbours';
import type { Person } from '../person';
import { HOUSE, type Mount } from './mount';
import { longSkirt, round, type Trail } from './trail';

const D = 180 / Math.PI; const { sin, cos, hypot, min } = Math;
/** A friend on one of the stable's horses. `side`: 1 on her left, -1 on her right. */
interface Pal { id: string; q: Person; h: HorseView; who: Mount; s: RideState; pace: Pace; side: number; file: number; rider: Rider | null; cap: THREE.Mesh; aside: boolean; /** What they do now. */ mode: Trail['mode']; feet: boolean[]; top: THREE.Vector3; wait: number }
/** Friends who are with her take a horse too: they ride beside her, jump what she jumps, stand when she stands, get off when she does, and sit down with her. */
export class Pals {
  readonly l: Pal[] = []; private k = Math.floor(Math.random() * 7); private sayIn = 3.5; private was: string | null = null; private gone = false; private tick = 0;
  constructor(readonly t: Trail) {
    const { w, p } = t; t.pals = this; p.leave(() => { this.gone = true; lod.coarse = 1; for (const a of this.l) { a.rider?.dispose(); a.q.doll.helmet(null); a.h.dispose(); a.cap.geometry.dispose(); } }); const ids = w.life.meeting.with.slice(0, 2); if (!ids.length) return;
    const free = HOUSE.filter((m) => m.id !== t.who.id); ids.forEach((id, i) => void this.bring(id, free.splice(hash(id) % free.length, 1)[0]!, i ? 1 : -1)); w.life.bump('trailfriend'); t.also((dt, T) => this.step(dt, T)); if (import.meta.env.DEV) Object.assign(window, { pals: this });
  }
  get horses(): RideState[] { return this.l.map((a) => a.s); }
  private async bring(id: string, who: Mount, side: number): Promise<void> {
    const { t } = this; const { w } = t; const look = tacked(who.look); const [n, h] = await Promise.all([neighbour(id).catch(() => null), HorseView.make(look, true).catch(() => null)]); if (!n || !h || this.gone) { h?.dispose(); return; } const wear = w.life.wears(n, true); let sat = false; t.p.leave(() => { if (!sat) h.dispose(); });
    t.g.join(lookOf(n, dateOf()), wear, [0, 0], 0, (q) => {
      sat = true; const b = breedOf(who.look.breed); const at = this.spot(t.s, side, 0.2); const s: RideState = { x: at[0], z: at[1], a: t.s.a, v: 0, w: 0, air: 0, over: null }; t.g.root.add(h.group); h.ground = (x, z) => t.l.y(x, z); h.shine = 0.85; const cap = ridingHelmet(side < 0 ? '#4a3a5e' : '#2f4a4a', '#f0e2c8');
      const a: Pal = { id, q, h, who, s, pace: { walk: b.walk, trot: b.trot, canter: b.canter }, side, file: 0, rider: null, cap, aside: longSkirt(wear), mode: 'foot', feet: [], top: new THREE.Vector3(), wait: 0 }; this.l.push(a); if (t.mode === 'ride') this.up(a); else this.down(a); this.set(a, 0, 0); a.h.snap(); this.set(a, 0, 0);
    });
  }
  /** Next to a horse, on its left (1) or right (-1). */
  private spot(s: RideState, side: number, ahead: number, out = 2.05): Spot2 { const f = (k: number): Spot2 => [s.x + sin(s.a) * ahead + cos(s.a) * k * out, s.z + cos(s.a) * ahead - sin(s.a) * k * out]; const [a, b] = [f(side), f(-side)]; return this.t.dry(...a) || !this.t.dry(...b) ? a : b; }
  private up(a: Pal): void { const { q, h } = a; q.halt(); q.doll.give(null); q.sit([0, 0, 0], 0); q.doll.fresh(); q.update = () => { /* the horse carries them */ }; this.t.g.root.add(q.doll.group); const l = tacked(a.who.look); a.rider = new Rider(h, q.doll, l.leather, l.saddle === 'western'); a.rider.saddle.aside = a.aside; q.doll.helmet(a.cap); h.pose = 'idle'; h.lookAt(null); a.mode = 'ride'; const { s } = this.t; if (hypot(a.s.x - s.x, a.s.z - s.z) > 13) { const at = this.spot(s, a.side, 0.4); [a.s.x, a.s.z] = at; a.s.a = s.a; a.s.v = 0; h.snap(); } }
  private down(a: Pal): void { const { q } = a; a.rider?.dispose(); a.rider = null; q.doll.helmet(null); delete (q as Partial<Person>).update; this.t.w.scene.add(q.doll.group); q.doll.group.rotation.set(0, 0, 0); q.stand(); q.doll.fresh(); const { me } = this.t.w; let at = this.spot(a.s, a.side, 0.2, 0.95); if (hypot(at[0] - me.x, at[1] - me.z) > 7) at = [me.x + 1.1, me.z + 0.3]; q.put(at, Math.atan2(me.x - at[0], me.z - at[1]) * D); a.mode = 'foot'; a.h.pose = 'graze'; a.s.v = 0; }
  private seat(a: Pal, i: number): void { const { q } = a; const n = this.t.next[i]; if (!n) { a.mode = 'foot'; return; } if (n.stand) { q.stand(); q.put([n.p[0], n.p[2]], n.ry * D); } else { q.sit(n.p, n.ry * D); q.doll.fresh(); } a.mode = 'seat'; }
  /** The friend next to her now, for a picture of both. */
  close(): Spot2 | null { const { x, z } = this.t.at; const a = this.l.find((o) => { const q = this.at(o); return hypot(q[0] - x, q[1] - z) < 4.5; }); return a ? this.at(a) : null; }
  private at(a: Pal): Spot2 { const g = a.q.doll.group.position; return a.mode === 'ride' ? [a.s.x, a.s.z] : [g.x, g.z]; }
  wave(): void { for (const a of this.l) this.sign(a, 'wave'); }
  private sign(a: Pal, how: 'wave' | 'laugh'): void { if (a.mode === 'ride') { const r = a.rider; if (!r) return; r.saddle.free = how === 'wave' ? 2 : 1; this.t.g.later(1.8, () => { r.saddle.free = 0; }); } else if (a.mode === 'foot') a.q.act(how, 1.6); }
  /** A bite for everybody on the blanket. */
  snack(parts: Part[]): void { for (const a of this.l) if (a.mode === 'seat' && a.q.sitting) this.t.g.later(0.7 + Math.random() * 0.6, () => { if (a.mode !== 'seat') return; a.q.doll.give(this.t.g.make(parts, null)); a.q.doll.pose = 'eat'; this.t.g.later(3.4, () => { a.q.doll.give(null); if (a.mode === 'seat') a.q.doll.pose = 'sit'; }); }); }
  private say(v: THREE.Vector3, pics: string[], secs = 2): void { this.t.w.life.speak(v, pics, secs); }
  private step(dt: number, T: number): void {
    const { t } = this; lod.coarse = t.tall ? 1 : 1 + 0.2 * this.l.length; if (this.tick++ % 40 === 0) for (const a of this.l) detail(a.q.doll.group, false);
    this.l.forEach((a, i) => {
      if (a.mode !== t.mode && (t.mode !== 'seat' || t.next.length > i || a.mode === 'ride')) { if (t.mode === 'ride') this.up(a); else { if (a.mode === 'ride') this.down(a); if (t.mode === 'seat') this.seat(a, i); else if (a.mode === 'seat') { a.q.stand(); a.q.doll.fresh(); const { me } = t.w; a.q.put([me.x + 1, me.z + 0.5], 200); a.mode = 'foot'; } } }
      this.ride(a, dt, T); if (a.mode === 'foot') this.walk(a, dt); const g = a.q.doll.group.position; a.top.set(g.x, g.y + (a.mode === 'ride' ? 1.05 : a.mode === 'seat' && a.q.sitting ? 1.3 : 1.85), g.z);
    });
    t.eye.thrift = t.tall ? 0 : this.l.length * 0.5; if (dt) this.talk(dt);
  }
  private ride(a: Pal, dt: number, T: number): void {
    const { t } = this; const { s, h } = a; const her = t.s; const { l } = t; const d = hypot(s.x - her.x, s.z - her.z);
    // One behind the other over the bridge, between trees, and where the water is deep on their side.
    const [sx, sz] = [her.x + sin(her.a) * 1.5 + cos(her.a) * a.side * 2.05, her.z + cos(her.a) * 1.5 - sin(her.a) * a.side * 2.05]; let tight = l.narrow(her.x, her.z) || l.narrow(s.x, s.z) || !t.inside(sx, sz, 1) || (l.wet(sx, sz) > 0.35 && l.wet(sx, sz) > l.wet(her.x, her.z) + 0.15); if (!tight) t.land.trunks.at(sx, sz, (q) => { if (hypot(q.x - sx, q.z - sz) < q.r + 0.9) tight = true; }); a.file += ((tight ? 1 : 0) - a.file) * (1 - Math.exp(-dt * (tight ? 3 : 1.1)));
    if (dt && (a.mode === 'ride' || d > 9)) {
      if (d > 34 && t.eye.sees(s.x, s.z, 2, 120) < 0) { const at: Spot2 = [her.x - sin(her.a) * 11, her.z - cos(her.a) * 11]; if (t.dry(...at)) { [s.x, s.z] = at; s.a = her.a; s.v = her.v; h.snap(); } }
      const { jump } = beside(s, her, a.side, 1.3, a.file, min(dt, 0.05), a.pace, t.land); if (jump) { h.hop(HOP, Math.max(0.34, jump.h + 0.10)); t.g.later(HOP * 0.95, () => hoof(t.under(s.x, s.z), 0.7)); } if (a.mode !== 'ride') { h.pose = 'idle'; a.wait = 1.5; }
    } else if (dt) { s.v *= Math.exp(-dt * 5); if (s.v < 0.02) s.v = 0; s.w = 0; if (a.mode !== 'ride' && a.wait > 0 && (a.wait -= dt) <= 0) h.pose = 'graze'; }
    this.set(a, dt, T);
    h.steps.foot.forEach((f, i) => { if (f.hit && !a.feet[i] && s.v > 0.3) { const on = t.under(f.x, f.z); hoof(on, 0.12 + s.v * 0.06); t.onHoof(f.x, f.z, s.a, on, h.size); if (on === 'water') t.g.fx.burst([f.x, l.bed(f.x, f.z) + l.wet(f.x, f.z), f.z], { n: 5 + Math.round(s.v), up: 1.1 + s.v * 0.3, out: 0.6 + s.v * 0.22, fall: 7, secs: 0.55, size: 0.055, cols: ['#ffffff', '#d3f2f7', '#a9e2ec'] }); } a.feet[i] = f.hit; });
  }
  private set(a: Pal, dt: number, T: number): void { const { s, h } = a; h.group.position.set(s.x, h.group.position.y, s.z); h.group.rotation.y = s.a; h.speed = s.v; h.turn = s.w; h.update(dt, T); if (a.mode === 'ride') { a.rider?.update(dt, T); a.q.x = s.x; a.q.z = s.z; } }
  /** On their own feet: along with her, then standing by her. */
  private walk(a: Pal, dt: number): void {
    const { q } = a; const { t } = this; const { me } = t.w; const g = me.doll.group.position; const [dx, dz] = [g.x + sin(me.ry) * 1.25 + cos(me.ry) * a.side * 0.8 - q.x, g.z + cos(me.ry) * 1.25 - sin(me.ry) * a.side * 0.8 - q.z]; const d = hypot(dx, dz); const go = me.doll.pose === 'walk' ? d > 0.25 : q.doll.pose === 'walk' ? d > 0.4 && hypot(g.x - q.x, g.z - q.z) > 0.8 : hypot(g.x - q.x, g.z - q.z) > 2.2;
    if (!go) { if (q.doll.pose === 'walk') q.doll.pose = 'idle'; q.ry += turnTo(q.ry, Math.atan2(g.x - q.x, g.z - q.z)) * (1 - Math.exp(-dt * 4)); return; }
    const v = min(d, q.pace * (d > 4 ? 1.35 : d > 1 ? 1.12 : 1) * dt); let [x, z] = [q.x + dx / d * v, q.z + dz / d * v]; for (const o of [t.s, ...this.horses]) [x, z] = round(o, x, z); for (const o of [g, ...this.l.filter((b) => b !== a).map((b) => b.q)]) { const [e, f] = [x - o.x, z - o.z]; const n = hypot(e, f) || 1; if (n < 0.62) { x += e / n * (0.62 - n); z += f / n * (0.62 - n); } } t.land.trunks.at(x, z, (k) => { const [e, f] = [x - k.x, z - k.z]; const n = hypot(e, f) || 1; const deep = k.r + 0.24 - n; if (deep > 0) { x += e / n * deep; z += f / n * deep; } }); q.ry += turnTo(q.ry, Math.atan2(x - q.x, z - q.z)) * (1 - Math.exp(-dt * 8)); q.x = x; q.z = z; q.doll.pose = 'walk';
  }
  private talk(dt: number): void {
    const { t } = this; if (!this.l.length || t.w.busy || t.held) return; const near = t.near?.id ?? null; if (near && near !== this.was && this.sayIn < 7) this.sayIn = Math.min(this.sayIn, 0.8); this.was = near; if ((this.sayIn -= dt) > 0) return; const a = this.l[this.k % this.l.length]!; if (hypot(this.at(a)[0] - t.at.x, this.at(a)[1] - t.at.z) > 7) { this.sayIn = 1; return; } this.sayIn = 9 + Math.random() * 6;
    const c = rideTalk(this.k++, { ...(t.near && { near: t.near.icon }), night: store.get().time === 'night', season: store.get().season, fast: t.mode === 'ride' && t.s.v > t.pace.trot * 1.2, still: t.s.v < 0.2 }); this.say(a.top, c.pics); if (c.how === 'laugh') sfx.giggle(); else sfx.tap(); if (c.how !== 'talk') this.sign(a, c.how); else if (a.mode === 'ride' && Math.random() < 0.4) { this.sign(a, 'laugh'); nicker(); } t.g.later(2.1, () => { if (!t.w.busy) this.say(t.head(), c.answer, 1.7); });
  }
}
