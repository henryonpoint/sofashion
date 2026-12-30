import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Part, Season, Spot2, Vec3 } from '../../game/types';
import { store } from '../../store';
import { near } from '../bits';
import type { PetActor } from '../pet';
import { C, many, S, T } from '../rides/kit';
import type { Crew } from './crew';
import { DEAN, DEAN_SIZE } from './dean';
import { any, low, rnd, upright, v3, type Kit } from './kit';

const FUR = '#a8603c'; const LIGHT = '#e8b98a'; const DARK = '#8a4a2e';
const BODY: Part[] = [S(0.075, 0.095, 0.08, 0, 0.03, -0.01, FUR, 9), S(0.05, 0.065, 0.03, 0, 0.05, 0.055, '#fbe8d0', 7), S(0.062, 0.058, 0.066, 0, 0.19, 0.045, FUR, 9), S(0.034, 0.026, 0.03, 0, 0.2, 0.098, LIGHT, 7), S(0.012, 0.01, 0.01, 0, 0.225, 0.126, '#4a2a22', 5), S(0.016, 0.03, 0.012, 0.035, 0.285, 0.03, DARK, 5, { mir: 'x' }), S(0.012, 0.014, 0.008, 0.032, 0.236, 0.094, '#2a1a1c', 5, { mir: 'x' }), S(0.035, 0.03, 0.05, 0.055, 0.0, 0.01, FUR, 6, { mir: 'x' }), T(0.014, [[0.05, 0.15, 0.03], [0.045, 0.12, 0.09], [0.012, 0.14, 0.1]], FUR, 1, { mir: 'x' })];
const TAIL: Part[] = [S(0.045, 0.06, 0.05, 0, 0.02, -0.02, FUR, 7), S(0.058, 0.09, 0.055, 0, 0.1, -0.055, FUR, 8), S(0.062, 0.07, 0.06, 0, 0.22, -0.07, LIGHT, 8), S(0.045, 0.04, 0.045, 0, 0.32, -0.035, LIGHT, 7)];
const NUT: Part[] = [S(0.032, 0.042, 0.032, 0, 0, 0, '#c98a45', 7), C(0.036, 0.022, 0, 0.055, 0, '#7a5232', 8, { d: [0.036, 0.022, 0.024] }), C(0.006, 0.02, 0, 0.076, 0, '#7a5232', 5)];
interface Squirrel { x: number; y: number; z: number; ry: number; to: Spot2 | null; then: (() => void) | null; eat: number; wait: number; up: number; hop: number; home: Spot2; nut: Nut | null; on: number }
interface Nut { o: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; t: number; free: boolean }
const DEN: Spot2 = [12.4, -5.0]; const ME: Spot2 = [11.3, -4.5];

/** Dean, the fat old cat of the university, and the squirrels under the oak. */
export class Animals {
  dean: PetActor | null = null; private busy = false; private left = 6; private sun = 0; private up = false; private readonly sq: Squirrel[] = []; private nuts: Nut[] = []; private fed = 0; private still = false; private calm = 0; private brave: Squirrel | null = null; private body: ReturnType<typeof many>; private tail: ReturnType<typeof many>; private rub = 0; private love = 0;
  constructor(readonly k: Kit, readonly crew: Crew, readonly season: Season) {
    const { w, p } = k; this.body = many(k.g, BODY, 5, [DEN[0], 1, DEN[1]], 9); this.tail = many(k.g, TAIL, 5, [DEN[0], 1, DEN[1]], 9);
    for (let i = 0; i < 5; i++) { const home: Spot2 = [DEN[0] + [-1.1, 0.4, 1.7, 2.3, 0.9][i]!, DEN[1] + [-1.5, -0.9, -0.3, -1.6, 0.6][i]!]; this.sq.push({ x: home[0], y: 0, z: home[1], ry: rnd(-1, 1), to: null, then: null, eat: 0, wait: rnd(0, 4), up: 1, hop: 0, home, nut: null, on: 0 }); }
    p.each((dt, t) => { this.squirrels(dt, t); this.stroll(dt); }); p.on('squirrels', () => this.feed());
    w.pets.onTap = (a) => { if (a === this.dean) this.pet(); else w.pets.hello(a); };
  }

  // ---------- Dean ----------
  private coming = false;
  /** At night he sleeps by the fire in the library, by day he is here. */
  private daily(): void {
    const { w } = this.k; const night = store.get().time === 'night'; if (this.dean && night && !this.busy && !this.up) { w.pets.remove(this.dean); this.dean = null; }
    if (this.dean || night || this.coming) return; this.coming = true;
    void w.pets.add({ id: 'dean', ...DEAN, along: false }, [-1.9, 3.3], 40).then((a) => { this.coming = false; if (!a) return; this.dean = a; a.rest = 'sit'; const s = a.doll.group.scale; s.set(s.x * DEAN_SIZE[0], s.y * DEAN_SIZE[1], s.z * DEAN_SIZE[2]); }).catch(() => { this.coming = true; /* asleep somewhere */ });
  }
  private stroll(dt: number): void {
    this.daily(); const a = this.dean; if (!a || this.busy || this.up) return; const { w, p } = this.k;
    if ((this.sun -= dt) < 0) { this.sun = 1.2; for (const f of this.crew.all) if (f.q && !f.busy && !f.away && f.hi < 4 && a.moving && Math.hypot(f.q.x - a.x, f.q.z - a.z) < 1.9) { f.hi = 22; f.left = 2.4; f.q.doll.lookAt(v3(a.x, 0.3, a.z)); if (!f.q.sitting && !f.q.walking) { f.q.face(a.x, a.z); f.q.act('wave', 1.6); } w.say(f.q, ['cu-dean', 'heart'], 1.8); } }
    if (a.moving || a.playing || (this.left -= dt) > 0) return; this.left = rnd(8, 18); a.rest = any(['sit', 'sit', 'lie', 'sleep'] as const);
    const to = any<Spot2>([[-1.9, 3.3], [2.4, -1.4], [-6.2, -0.9], [9.6, 2.4], [-14.0, 2.6], [17.2, 2.5], [-20.2, -8.4], [3.4, 2.4], [22.4, -4.4]].filter((q) => Math.hypot(q[0]! - a.x, q[1]! - a.z) < 22) as Spot2[]); a.go(p.grid, near(p.grid, to), 0.75, () => { if (Math.random() < 0.4) a.act({ pose: 'roll', secs: 1.8 }); });
  }
  /** He looks out of the leaves. */
  async pop(at: Vec3): Promise<PetActor | null> { const a = this.dean; if (!a) return null; this.up = true; a.put([at[0], at[1] - 0.1, at[2]], 10); a.rest = 'sit'; a.act({ pose: 'shake', secs: 0.9, begin: () => sfx.meow() }, { pose: 'sit', secs: 2 }); return a; }
  down(): void { if (!this.up || !this.dean) return; this.up = false; const a = this.dean; a.put(near(this.k.p.grid, [a.x + 1.4, a.z + 1]), 30); this.left = 4; }
  private pet(): void {
    const { k } = this; const a = this.dean; const { w } = k; if (!a || k.act || w.busy || this.up) return; this.busy = true; a.stop(); a.rest = 'sit';
    const at = near(k.p.grid, [a.x - 0.62, a.z + 0.05]); w.me.go(k.p.grid, at, () => {
      if (!k.open({ view: { at: v3(a.x - 0.26, upright() ? 0.42 : 0.44, a.z), tall: upright() ? 2.5 : 1.75, wide: 1.5, pitch: 9, ease: 4, clear: 1.6 },
        knobs: [{ pic: 'cu-biscuit', label: 'Biscuit', tap: () => { if (a.playing && a.doll.pose === 'eat') return; a.act({ pose: 'beg', secs: 0.8, begin: () => sfx.meow() }, { pose: 'eat', secs: 1.6, begin: () => sfx.munch() }, { pose: 'sit', secs: 0.5 }); this.love += 0.2; } }, { pic: 'x-cl-hand', label: 'Stroke', big: true, hold: (on) => { this.rub = on ? 1 : 0; } }, { pic: 'x-cl-five', label: 'High five', tap: () => { if (a.playing) return; a.act({ pose: 'shake', secs: 1.2, begin: () => { sfx.mew(); k.g.fx.burst(v3(a.x, 0.6, a.z), { n: 14, up: 1, out: 0.8 }); } }); this.love += 0.15; } }],
        drag: (_, dx, dy) => { this.love += Math.hypot(dx, dy) * 0.0009; this.rub = Math.max(this.rub, 0.35); },
        step: (dt) => { if (this.rub > 0) { if (this.rub < 1) this.rub -= dt; this.love += dt * 0.28; if (!a.playing) { a.act({ pose: 'petted', secs: 0.8 }); w.me.doll.pose = 'work'; sfx.purr(); } } else if (w.me.doll.pose === 'work') w.me.doll.pose = 'float';
          if (this.love >= 1) { this.love = -0.25; a.act({ pose: 'roll', secs: 2 }, { pose: 'hop', secs: 0.7 }); sfx.purr(); sfx.sparkle(); w.say(a.top, ['heart', 'heart', 'heart'], 2.2); this.crew.all4('cheer', 1.4, [a.x, a.z], 7); w.life.bump('dean'); if (store.once('campus:dean')) store.earn(5, 0); } k.hud.meter(Math.max(0, this.love)); },
        end: () => { this.busy = false; this.rub = 0; this.left = 3; w.me.doll.lookAt(null); w.me.put(near(k.p.grid, [a.x - 0.62, a.z + 0.1]), 40); } })) { this.busy = false; return; }
      this.love = 0; w.me.doll.tune = (F, t) => { low(F); if (w.me.doll.pose === 'work') F.arm.forEach((q, i) => { q.h = [0.05 + i * 0.04, 0.73 + Math.sin(t * 5 + i) * 0.012, 0.34 + Math.sin(t * 5 + i * 1.5) * 0.035]; }); }; w.me.sit([a.x - 0.56, 0.03, a.z - 0.16], 42, 'float'); w.me.doll.lookAt(v3(a.x, 0.35, a.z)); a.face(w.me.x + 0.3, w.me.z + 0.9); sfx.meow(); w.say(a.top, ['cu-dean', 'heart'], 1.8); });
    // Sent somewhere else on the way: he goes on with his day.
    k.g.later(7, () => { if (!k.act) this.busy = false; });
  }

  // ---------- Squirrels ----------
  private readonly M = new THREE.Matrix4(); private readonly R = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(); private readonly P = v3(0, 0, 0); private readonly ONE = v3(1.25, 1.25, 1.25);
  private squirrels(dt: number, t: number): void {
    const { w, g } = this.k; const running = this.k.act !== null && this.fedOn;
    this.sq.forEach((s, i) => {
      if (s.on > 0) { // up on her head
        s.on += dt; const o = w.me.doll.group.position; const u = Math.min(1, s.on / 0.7); s.x = o.x + (1 - u) * 0.3; s.z = o.z + 0.02 + (1 - u) * 0.2; s.y = u * 1.62 + (u < 1 ? 0 : Math.sin(t * 2.4) * 0.006); s.ry = 0.35; s.up = 1; s.hop = 0;
      } else if (s.to) { const dx = s.to[0] - s.x; const dz = s.to[1] - s.z; const d = Math.hypot(dx, dz); const v = (running ? 2.6 : 1.7) * dt; s.ry = Math.atan2(dx, dz); s.up = Math.max(0, s.up - dt * 6); s.hop += dt * 9; s.y = Math.abs(Math.sin(s.hop)) * 0.09; if (d < v) { s.x = s.to[0]; s.z = s.to[1]; s.to = null; s.y = 0; const f = s.then; s.then = null; f?.(); } else { s.x += dx / d * v; s.z += dz / d * v; } }
      else { s.up = Math.min(1, s.up + dt * 5); s.eat = Math.max(0, s.eat - dt); if (s.eat <= 0 && s.nut) { g.drop(s.nut.o); s.nut = null; } if (!running && (s.wait -= dt) < 0) { s.wait = rnd(2, 6); const shy = Math.hypot(w.me.x - s.x, w.me.z - s.z) < 1.4; s.to = shy ? [s.x + (s.x < w.me.x ? -1 : 1) * 1.2, s.home[1] - 0.4] : [s.home[0] + rnd(-0.8, 0.8), s.home[1] + rnd(-0.5, 0.5)]; } }
      this.Q.setFromEuler(this.E.set((1 - s.up) * 0.95 + (s.eat > 0 ? Math.sin(t * 22) * 0.05 : 0), s.ry, 0, 'YXZ')); this.M.compose(this.P.set(s.x, s.y, s.z), this.Q, this.ONE); this.body.set(i, this.M);
      this.R.makeRotationX(-0.25 + Math.sin(t * 3 + i * 2) * 0.12 - (1 - s.up) * 1.1); this.R.setPosition(0, 0.02, -0.06); this.tail.set(i, this.M.multiply(this.R));
      if (s.nut && s.eat > 0) s.nut.o.position.set(s.x + Math.sin(s.ry) * 0.14, s.y + 0.17, s.z + Math.cos(s.ry) * 0.14);
    }); this.body.done(); this.tail.done();
    for (const n of this.nuts) if (n.t < 1) { n.t = Math.min(1, n.t + dt * 1.9); n.o.position.lerpVectors(n.from, n.to, n.t); n.o.position.y += Math.sin(n.t * Math.PI) * 0.7; n.o.rotation.x = n.t * 9; if (n.t >= 1) { n.o.rotation.x = 1.3; sfx.tap(); } }
    for (const n of [...this.nuts]) if (n.t >= 1 && n.free) { const s = this.sq.filter((q) => q.eat <= 0 && !q.nut && q.on === 0 && q !== this.brave && !q.then).sort((a, b) => Math.hypot(a.x - n.to.x, a.z - n.to.z) - Math.hypot(b.x - n.to.x, b.z - n.to.z))[0]; if (!s) continue; n.free = false; s.to = [n.to.x, n.to.z + 0.02]; s.then = () => { this.nuts = this.nuts.filter((q) => q !== n); s.nut = n; n.o.rotation.x = 0; s.eat = rnd(2.2, 3.2); s.ry = Math.atan2(w.me.x - s.x, w.me.z + 1.4 - s.z); sfx.munch(); this.fed++; if (this.fed % 2 === 0) w.say(v3(s.x, 0.62, s.z), ['cu-acorn', 'heart'], 1.4); }; }
  }
  private fedOn = false;
  private feed(): void {
    const { k } = this; const { w, g } = k; if (k.act) return; let ready = 0;
    const toss = (x: number, z: number): void => { if (ready > 0 || this.nuts.length > 6 || this.brave?.on) return; ready = 0.28; this.calm = 0; const o = g.make(NUT); const from = w.me.doll.palm(v3(0, 0, 0)); o.position.copy(from); w.me.act('hold', 0.6); w.me.face(x, z); sfx.whoosh(); this.nuts.push({ o, from, to: v3(Math.min(15, Math.max(10.4, x)), 0.0, Math.min(-3.7, Math.max(-6.6, z))), t: 0, free: true }); };
    if (!k.open({ view: { at: v3(12.4, upright() ? 0.8 : 0.95, -4.9), tall: upright() ? 4.6 : 3.1, wide: 2.9, pitch: 13, ease: 4, clear: 2.4 },
      knobs: [{ pic: 'cu-acorn', label: 'Toss', big: true, tap: () => toss(rnd(11.9, 14.2), rnd(-5.9, -4.1)) }, { pic: 'x-cl-hand', label: 'Keep still', hold: (on) => { this.still = on; if (on) { w.me.doll.pose = 'hold'; } else if (!this.brave?.on) { this.calm = 0; w.me.doll.pose = 'idle'; if (this.brave) { this.brave.then = null; this.brave.to = [...this.brave.home]; this.brave = null; } } } }],
      flick: (_x, _y, _s, p) => { const q = w.floor(p); if (q) toss(q.x, q.z); },
      step: (dt) => { ready -= dt; if (this.still && !this.brave?.on) { this.calm += dt; w.me.doll.pose = 'hold'; if (this.calm > 0.5 && !this.brave) { const s = this.sq.find((q) => q.eat <= 0 && !q.nut && !q.then); if (s) { this.brave = s; s.to = [w.me.x + 1.2, w.me.z + 0.15]; s.then = () => { s.ry = -1.4; }; } } if (this.calm > 2.4 && this.brave && !this.brave.to) { const s = this.brave; s.to = [w.me.x + 0.3, w.me.z + 0.2]; s.then = () => { s.on = 0.001; sfx.sparkle(); g.later(0.8, () => { sfx.giggle(); w.me.doll.pose = 'laugh'; w.say(v3(w.me.x, 2.35, w.me.z), ['cu-squirrel', 'heart', 's-wow'], 2.4); this.crew.all4('laugh', 1.6, ME, 7); if (store.once('campus:squirrel')) store.earn(5, 0); }); g.later(5.5, () => this.off()); }; } k.hud.meter(Math.min(1, this.calm / 2.6)); } else k.hud.meter(null); },
      end: () => { this.fedOn = false; this.still = false; this.off(); for (const n of this.nuts) g.drop(n.o); this.nuts = []; for (const s of this.sq) { if (s.then) { s.then = null; s.to = null; } } this.brave = null; } })) return;
    this.fedOn = true; this.fed = 0; this.calm = 0; w.me.put(ME, 70); for (const s of this.sq) s.ry = Math.atan2(ME[0] - s.x, ME[1] - s.z);
  }
  private off(): void { const s = this.brave; if (!s) return; this.brave = null; this.calm = 0; if (s.on > 0) { s.on = 0; s.y = 0; s.x += 0.4; s.to = [...s.home]; this.k.w.me.doll.pose = 'idle'; } }
}
