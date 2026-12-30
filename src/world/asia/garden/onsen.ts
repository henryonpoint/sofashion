import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Outfit } from '../../../game/outfit';
import type { Vec3 } from '../../../game/types';
import { store } from '../../../store';
import type { Frame } from '../../../view/poses';
import { near } from '../../bits';
import { rnd, upright, v3, type Kit } from '../../campus/kit';
import type { Neighbour } from '../../neighbours';
import type { Person } from '../../person';
import { B, C, S } from '../../rides/kit';
import type { World } from '../../world';
import { CHAIR, FOOT, FRIDGE, IN, POOL, PONG, rim, SHELF } from './baths';
import { lent, noShoes } from './inside';
import { robe, swim } from './robe';

/** A day at the hot springs. Everybody is always in a tied robe or a modest swimsuit (or in what they came in), and clothes only ever change behind the curtain. */
export class Bathers {
  mode: 'own' | 'robe' | 'swim' = 'own'; col = 2; private pool = new Set<Neighbour>(); private readonly worn: { again(): void; all(): void }; private busy = false;
  constructor(readonly k: Kit) { this.worn = lent(k.w, k.p, () => this.hers(), (_own, guy, i, n) => (n && this.pool.has(n) ? swim(guy) : noShoes(robe(guy, [0, 3, 1][i % 3]))), true); }
  private hers(): Outfit { const { me } = store; const guy = !!me.look.guy; const out = this.k.w.me.x > IN + 0.2 && !this.k.act; if (this.mode === 'swim') return swim(guy); const o = this.mode === 'robe' ? robe(guy, this.col) : me.outfit; return out ? o : noShoes(o); }
  /** Something else to wear, and `then` when nobody can see: the curtain is closed, and figures stay away until they are dressed. */
  change(mode: 'robe' | 'swim', then: () => void): void {
    if (this.busy) return; this.busy = true; const { w } = this.k; void w.blink(() => { this.mode = mode; this.pool.clear(); if (mode === 'swim') for (const m of w.life.meeting.mates) if (Math.hypot(m.n.p.x - w.me.x, m.n.p.z - w.me.z) < 7) this.pool.add(m.n); w.me.doll.group.visible = false; this.worn.again(); this.worn.all(); then(); }).finally(() => { this.busy = false; });
  }
  /** Dressed for the water; whoever comes later stays beside the pool in a robe. */
  bathes(q: Person): boolean { for (const n of this.pool) if (n.p === q) return true; return false; }
  /** In a robe already, or into one first. */
  robed(then: () => void): void { if (this.mode === 'robe') then(); else this.change('robe', then); }
}
type Spot3 = readonly [Vec3, number]; const free = (w: World): boolean => !w.busy;
/** Friends who came along take their places. */
function places(k: Kit, l: readonly Spot3[], tune: Person['doll']['tune'] = null, back?: (i: number) => [number, number], may: (q: Person) => boolean = () => true): { step(): void; end(): void; sat: Map<Person, Spot3> } {
  const sat = new Map<Person, Spot3>(); return { sat, step: () => k.guests.forEach((q, i) => { if (sat.has(q) || !may(q)) return; const s = l[i % l.length]!; sat.set(q, s); q.sit([...s[0]], s[1]); q.doll.tune = tune; }), end: () => { let i = 0; for (const [q, s] of sat) { q.stand(); q.doll.tune = null; q.doll.helmet(null); q.doll.give(null); q.put(near(k.p.grid, back ? back(i++) : [s[0][0], s[0][2] + 0.6]), 0); } sat.clear(); } };
}
/** A robe from the shelf. */
export function robes(k: Kit, b: Bathers): void {
  const { w, p, g } = k; p.on('robe', () => {
    if (!k.open({ view: { at: v3(SHELF.x + 0.1, upright() ? 0.95 : 0.85, -1.9), tall: upright() ? 2.5 : 2, wide: 1.2, pitch: 5, ease: 4 }, pals: [[SHELF.x - 1.2, -1.5, 20], [SHELF.x + 1.4, -1.5, -20]],
      knobs: [{ pic: 'ag-robe', label: 'Robe', big: true, tap: () => { b.col = (b.col + 1) % 4; sfx.shuffle(); b.change('robe', () => { g.fx.burst([w.me.x, 0.9, w.me.z + 0.3], { n: 12, up: 0.6, out: 0.7, size: 0.04, cols: ['#ffffff', '#ffd95e', '#9fd6e8'] }); w.me.act('cheer', 1.6); }); } }], end: () => { /* she keeps it on */ } })) return;
    w.me.put([SHELF.x + 0.1, -1.9], 0); if (b.mode === 'own') b.change('robe', () => { w.me.act('wave', 1.6); });
  });
}
// ---------- the foot bath ----------
export function footBath(k: Kit, b: Bathers, ripple: (x: number, z: number) => void): void {
  const { g, w, p } = k; const z = FOOT.z - FOOT.d / 2 - 0.17; const at = (x: number): Vec3 => [FOOT.x + x, 0.47, z]; const clogs = g.add(new THREE.Group()); for (const e of [-0.055, 0.055]) g.make([B(0.09, 0.025, 0.24, e, 0.035, 0, '#c99a62'), B(0.09, 0.035, 0.03, e, 0, 0.06, '#a5784c'), B(0.09, 0.035, 0.03, e, 0, -0.06, '#a5784c'), B(0.09, 0.012, 0.03, e, 0.058, -0.03, '#b8463f')], clogs); clogs.position.set(FOOT.x + 0.35, 0, FOOT.z + 0.78); clogs.visible = false; let soon = 2;
  p.each((dt) => { if ((soon -= dt) < 0) { soon = rnd(1.5, 3.5); ripple(FOOT.x + rnd(-1.1, 1.1), FOOT.z + rnd(-0.2, 0.3)); } });
  p.on('foot', () => b.robed(() => {
    let kick = 0; let n = 0; const tune = (f: Frame, t: number): void => { f.leg.forEach((l, i) => { l.p[1] = -0.2 + Math.sin(t * 1.6 + i * 2.4) * 0.02 + (kick > 0 ? Math.max(0, Math.sin(kick * 14 + i * 3.14)) * 0.12 : 0); l.p[2] = 0.27 + (kick > 0 ? Math.max(0, Math.sin(kick * 14 + i * 3.14)) * 0.08 : 0); }); }; const mates = places(k, [[at(-0.82), 14], [at(0.82), -14]], tune, (i) => [FOOT.x + (i ? 1 : -1) * 0.8, 0.5]);
    if (!k.open({ view: { at: v3(FOOT.x, upright() ? 0.95 : 0.8, z), tall: upright() ? 3.3 : 2.35, wide: 2.45, pitch: 14, ease: 4 }, pals: [[FOOT.x - 1, 0.3, 180], [FOOT.x + 1, 0.3, 180]],
      knobs: [{ pic: 'ag-kick', label: 'Splash', big: true, tap: () => { kick = 1; n = 0; sfx.splash(); } }, { pic: 'as-cup', label: 'Tea', tap: () => { if (w.me.doll.pose === 'eat') return; for (const [q, x] of [[w.me, 0], ...[...mates.sat].map(([q2, s]) => [q2, s[0][0] - FOOT.x])] as [Person, number][]) { const o = new THREE.Group(); g.make([{ s: 'cyl', d: [0.032, 0.075, 0.036], p: [0, -0.04, 0], c: '#6f97a6', n: 14 }, C(0.031, 0.004, 0, 0.03, 0, '#a9b45a', 14)], o); q.doll.give(o); q.sit(at(x), x < 0 ? 14 : x ? -14 : 0, 'eat'); g.later(4.4, () => { q.doll.give(null); if (k.act && q.sitting) { q.sit(at(x), x < 0 ? 14 : x ? -14 : 0); if (q === w.me) w.say(q, ['as-cup', 'heart'], 1.8); } }); } sfx.pick(); } }],
      down: (q) => { const f = w.floor(q, FOOT.y); if (f && Math.abs(f.x - FOOT.x) < FOOT.w / 2 && Math.abs(f.z - FOOT.z) < FOOT.d / 2) { ripple(f.x, f.z); tone(420, 700, 0.08, 0.06); } },
      step: (dt) => { mates.step(); if (kick > 0) { kick = Math.max(0, kick - dt * 0.8); if (1 - kick > n * 0.17) { n++; const x = FOOT.x + [0, -0.82, 0.82][n % (1 + mates.sat.size)]! + rnd(-0.1, 0.1); ripple(x, FOOT.z); g.fx.burst([x, 0.3, FOOT.z + 0.05], { n: 9, up: 1.5, out: 0.6, size: 0.035, cols: ['#ffffff', '#c5ebe8', '#8fd3d0'] }); if (n % 2) sfx.splash(); } } },
      end: () => { clogs.visible = false; mates.end(); w.me.stand(); w.me.doll.tune = null; w.me.doll.give(null); w.me.put([FOOT.x, 0.5], 0); } })) return; clogs.visible = true; sfx.pop(); w.me.sit(at(0), 0); w.me.doll.tune = tune;
  }));
}
// ---------- the big pool ----------
const towel = (k: Kit, c: string): THREE.Group => { const o = new THREE.Group(); k.g.make([B(0.2, 0.035, 0.15, 0, 0, 0, '#fdfbf4'), B(0.19, 0.032, 0.145, 0, 0.034, 0, '#f4efe2'), B(0.03, 0.07, 0.152, 0.05, 0, 0, c)], o); o.position.y = 0.25; o.rotation.x = -0.12; return o; };
export function hotPool(k: Kit, b: Bathers, ripple: (x: number, z: number) => void): void {
  const { g, w, p } = k; const Y = -0.43; const seat = (x: number, z: number): Vec3 => [POOL.x + x, Y, z]; const fruit: { o: THREE.Object3D; x: number; z: number; vx: number; vz: number; y: number; vy: number }[] = []; let t = 0; let soon = 1;
  p.each((dt) => { t += dt; if ((soon -= dt) < 0) { soon = rnd(1, 2.4); ripple(10.35, -3.75); ripple(POOL.x + rnd(-2, 2), rnd(-3.6, -1.6)); } for (const f of fruit) { f.vx *= Math.exp(-dt * 0.8); f.vz *= Math.exp(-dt * 0.8); const [nx, nz] = [f.x + f.vx * dt, f.z + f.vz * dt]; if (rim(nx, nz) < -0.35) { f.x = nx; f.z = nz; } else { f.vx *= -0.6; f.vz *= -0.6; } if (f.y > POOL.y || f.vy > 0) { f.vy -= 6 * dt; f.y += f.vy * dt; if (f.y <= POOL.y) { f.y = POOL.y; f.vy = 0; ripple(f.x, f.z); sfx.splash(); } } else f.y = POOL.y; f.o.position.set(f.x, f.y + 0.02 + Math.sin(t * 1.7 + f.x * 4) * 0.012, f.z); f.o.rotation.set(Math.sin(t + f.z) * 0.2, t * 0.2, Math.cos(t * 1.2 + f.x) * 0.2); } });
  const yuzu = (): void => { if (fruit.length >= 9) g.drop(fruit.shift()!.o); const o = g.make([S(0.085, 0.078, 0.085, 0, 0, 0, '#ffd23f', 14), S(0.02, 0.012, 0.02, 0, 0.078, 0, '#7f9a3a', 7), S(0.04, 0.006, 0.022, 0.035, 0.085, 0, '#6fae5c', 8)]); const s = fruit.length % 2 ? 1 : -1; fruit.push({ o, x: POOL.x + s * rnd(0.32, 0.75), z: rnd(-1.8, -1.35), vx: s * rnd(0, 0.12), vz: rnd(-0.1, 0.1), y: 0.9, vy: 0 }); sfx.pop(); };
  p.on('pool', () => {
    if (k.act || !free(w)) return; b.change('swim', () => {
      let sky = false; let on = false; let splash = 0; const HER = seat(0, -2.15); const calm = (f: Frame, tt: number): void => { f.arm.forEach((a, i) => { a.h = [0.24, 0.72 + Math.sin(tt * 0.9 + i) * 0.012, 0.16]; a.e = [0.9, -0.2, -0.6]; a.f = [-0.1, 0.05, 1]; a.n = [0, -1, 0]; }); if (splash > 0) { const u = Math.sin(splash * Math.PI * 3) * 0.5 + 0.5; f.arm.forEach((a) => { a.h = [0.2, 0.74 + u * 0.24, 0.26]; }); } if (sky) { f.r.head = [-0.22, 0, 0]; f.shut = Math.sin(tt * 0.4) > 0.2; } };
      const mates = places(k, [[seat(-0.98, -2.45), 16], [seat(0.98, -2.45), -16]], calm, (i) => [POOL.x + (i ? 1 : -1), 0.5], (q) => b.bathes(q)); const view = (): void => { w.focus = sky ? { at: v3(POOL.x, upright() ? 1.75 : 1.25, -2.4), tall: upright() ? 5.6 : 3.7, wide: 3, pitch: 5, ease: 2, clear: 5, far: 700 } : { at: v3(POOL.x, upright() ? 0.5 : 0.36, -2.15), tall: upright() ? 2.9 : 1.7, wide: 1.5, pitch: 13, ease: 3, clear: 3.2, far: 700 }; };
      if (!k.open({ view: { at: v3(POOL.x, upright() ? 0.5 : 0.36, -2.15), tall: upright() ? 2.9 : 1.7, wide: 1.5, pitch: 13, ease: 3, clear: 3.2, far: 700 }, pals: [[POOL.x - 2.7, 0.75, 150], [POOL.x + 2.7, 0.75, -150]],
        knobs: [{ pic: 'ag-kick', label: 'Splash', big: true, tap: () => { splash = 1; sfx.splash(); for (const e of [-0.3, 0.3]) { ripple(POOL.x + e, -1.8); g.fx.burst([POOL.x + e, 0.12, -1.8], { n: 12, up: 1.6, out: 0.8, size: 0.04, cols: ['#ffffff', '#c5ebe8', '#8fd3d0'] }); } for (const f of fruit) { f.vx += Math.sign(f.x - POOL.x || 1) * rnd(0.3, 0.8); f.vz += rnd(-0.4, 0.2); } } }, { pic: 'ag-yuzu', label: 'Yuzu', tap: yuzu }, { pic: 'ag-towel', label: 'Towel', tap: () => { on = !on; w.me.doll.helmet(on ? towel(k, '#4f8fae') : null); let i = 0; for (const q of mates.sat.keys()) q.doll.helmet(on ? towel(k, ['#b8463f', '#4f7358'][i++ % 2]!) : null); sfx.pop(); } }, { pic: 'ag-peaks', label: 'View', tap: () => { sky = !sky; sfx.pick(); view(); } }],
        down: (q) => { const f = w.floor(q, POOL.y); if (!f || rim(f.x, f.z) > -0.1) return; ripple(f.x, f.z); tone(380, 640, 0.09, 0.06); g.fx.burst([f.x, 0.08, f.z], { n: 5, up: 0.8, out: 0.3, size: 0.03, cols: ['#ffffff', '#c5ebe8'] }); }, drag: (q) => { if (splash > 0) return; const f = w.floor(q, POOL.y); if (f && rim(f.x, f.z) < -0.1 && Math.random() < 0.12) ripple(f.x, f.z); },
        step: (dt) => { mates.step(); splash = Math.max(0, splash - dt * 0.9); }, end: () => { mates.end(); w.me.doll.helmet(null); w.me.stand(); w.me.doll.tune = null; w.me.doll.group.visible = false; w.me.put([POOL.x, 0.6], 0); b.change('robe', () => { /* friends hide until their robes are on, too */ }); } })) { b.mode = 'robe'; return; }
      w.me.sit(HER, 0); w.me.doll.tune = calm;
    });
  });
}
// ---------- cold milk ----------
const MILK: [string, string, string][] = [['#fffaf0', '#5f8fd0', 'Milk'], ['#c99a72', '#8a5a40', 'Coffee'], ['#ffb0a0', '#e0604a', 'Strawberry']];
export function milk(k: Kit): void {
  const { g, w, p } = k; const AT: [number, number] = [FRIDGE.x + 0.05, -1.55]; p.on('milk', () => {
    let up = 0; const holds = new Map<Person, THREE.Group>(); const bottle = (i: number): THREE.Group => { const [c, cap] = MILK[i]!; const o = new THREE.Group(); g.make([C(0.036, 0.1, 0, -0.07, 0, c, 14), { s: 'cyl', d: [0.036, 0.045, 0.02], p: [0, 0.03, 0], c, n: 14 }, C(0.021, 0.02, 0, 0.075, 0, '#eef7fb', 12), B(0.04, 0.045, 0.002, 0, -0.04, 0.036, cap)], o); return o; };
    // One hand on the hip, the way everybody drinks it here.
    const tune = (f: Frame, t: number): void => { const [L, R] = f.arm; L.h = [0.2, 0.66, 0.02]; L.e = [1, 0, -0.35]; L.f = [-0.7, -0.5, 0.4]; L.n = [-0.8, -0.3, -0.3]; const s = Math.min(1, up > 0 ? (3.4 - up) * 2.2 : 0) * Math.min(1, up * 2.2); const y = s * s * (3 - 2 * s); R.h = [0.17 - y * 0.1, 0.76 + y * 0.15, 0.2]; R.e = [0.9, -0.6 + y * 0.5, -0.4]; R.f = [-0.4, 0.2, 0.9]; R.n = [-0.9, 0.1, -0.3]; f.r.head = [0.02 - y * 0.24, 0, 0]; f.r.spine = [-y * 0.06, 0, 0]; if (y > 0.8) f.shut = true; void t; };
    const take = (i: number): void => { if (up > 0) return; sfx.pick(); for (const [n, q] of [w.me, ...k.guests].entries()) { const o = bottle(n ? (i + n) % 3 : i); holds.set(q, o); q.doll.give(o); q.doll.tune = tune; } up = 3.4; g.later(0.6, () => { if (k.act) for (let j = 0; j < 3; j++) tone(210, 150, 0.09, 0.07, 'sine', j * 0.42); }); };
    if (!k.open({ view: { at: v3(FRIDGE.x + 0.1, upright() ? 0.95 : 0.85, -1.6), tall: upright() ? 2.6 : 1.95, wide: 1.5, pitch: 5, ease: 4 }, pals: [[AT[0] - 0.85, -1.5, 16], [AT[0] + 0.85, -1.5, -16]], knobs: MILK.map(([, , label], i) => ({ pic: ['ag-milk', 'ag-coffee', 'ag-berry'][i]!, label, tap: () => take(i) })),
      step: (dt) => { if (up > 0 && (up -= dt) <= 0) { up = 0; w.say(w.me, ['heart'], 1.6); sfx.sparkle(); } }, end: () => { for (const q of [w.me, ...holds.keys()]) { q.doll.tune = null; q.doll.give(null); } } })) return; w.me.put(AT, 0); w.me.act('wave', 1);
  });
}
// ---------- massage chair ----------
export function massage(k: Kit): void {
  const { g, w, p } = k; const { x, z } = CHAIR; const HER: Vec3 = [x, 0.5, z + 0.1]; const lights = [0, 1, 2].map((i) => { const o = g.make([S(0.025, 0.012, 0.025, 0, 0, 0, ['#8fe0c0', '#ffd27a', '#ff9fc0'][i]!, 10)]); o.position.set(x + 0.4, 0.795, z + 0.15 + i * 0.07); o.visible = false; return o; });
  p.on('chair', () => {
    let how = 0; let t = 0; let hum = 0; let say = 4; const tune = (f: Frame): void => {
      f.r.hips = [-0.16, 0, 0]; f.r.spine = [-0.02, 0, 0]; f.arm.forEach((a) => { a.h = [0.31, 0.655, 0.16]; a.e = [0.8, -0.2, -0.9]; a.f = [0, 0, 1]; a.n = [0, -1, 0]; }); if (how < 0) return;
      if (how === 0) { const u = Math.sin(t * 2.2); f.hip[1]! += 0.01 + u * 0.01; f.r.chest = [0.05 + u * 0.06, u * 0.03, Math.sin(t * 1.1) * 0.05]; f.r.head = [-0.02 - u * 0.05, 0, -Math.sin(t * 1.1) * 0.06]; f.shut = Math.sin(t * 0.7) > -0.3; } else if (how === 1) { const u = Math.sin(t * 26) * 0.012; f.hip[1]! += Math.abs(u); f.r.chest = [0.02 + u, 0, u * 0.5]; f.r.head = [u * 1.4, 0, u * 1.2]; } else { const u = Math.sin(t * 1.5); f.r.hips[2] = u * 0.07; f.r.chest = [0.03, 0, -u * 0.12]; f.r.head = [-0.03, 0, u * 0.12]; f.shut = u > 0; f.leg.forEach((l, i) => { l.p[1]! += Math.max(0, Math.sin(t * 1.5 + i * 3.14)) * 0.05; l.p[2]! += Math.max(0, Math.sin(t * 1.5 + i * 3.14)) * 0.05; }); }
    };
    const set = (i: number): void => { how = i; sfx.pop(); lights.forEach((o, j) => { o.visible = j === i; }); say = 2.5; };
    if (!k.open({ view: { at: v3(x, upright() ? 0.98 : 0.85, z), tall: upright() ? 2.6 : 1.95, wide: 1.4, pitch: 9, ease: 4 }, pals: [[x - 1.15, -1.5, 25], [x + 1.15, -1.5, -25]], knobs: [{ pic: 'ag-knead', label: 'Knead', tap: () => set(0) }, { pic: 'ag-tapping', label: 'Tapping', tap: () => set(1) }, { pic: 'ag-sway', label: 'Sway', tap: () => set(2) }],
      step: (dt) => { t += dt; if ((hum -= dt) < 0) { hum = how === 1 ? 0.24 : 0.8; tone(how === 1 ? 96 : 72, how === 1 ? 84 : 92, how === 1 ? 0.07 : 0.7, 0.035, 'triangle'); } if ((say -= dt) < 0) { say = 9; w.say(w.me, ['heart'], 1.8); } }, end: () => { lights.forEach((o) => { o.visible = false; }); w.me.stand(); w.me.doll.tune = null; w.me.put([x, -0.9], 0); } })) return; w.me.sit(HER, 0); w.me.doll.tune = tune; set(0);
  });
}
// ---------- table tennis ----------
/** She plays against whoever holds the phone: the ball comes over the net, a tap or a finger on the table sends it back. A missed ball only rolls away. */
export function pingpong(k: Kit): void {
  const { g, w, p } = k; const { x: X, z: Z, h: H, l } = PONG; const paddle = (c: string): THREE.Group => { const o = new THREE.Group(); g.make([S(0.078, 0.078, 0.016, 0, 0.1, 0, c, 20), S(0.086, 0.086, 0.007, 0, 0.1, 0, '#e0b27c', 20), B(0.028, 0.1, 0.018, 0, -0.06, 0, '#c98f60')], o); return o; }; const mine = g.add(new THREE.Group()); const near1 = paddle('#d8463c'); near1.scale.setScalar(1.3); mine.add(near1); mine.position.set(X + 0.2, H + 0.06, Z + l / 2 + 0.12); const ball = g.make([S(0.026, 0.026, 0.026, 0, 0, 0, '#ffb23f', 12)]); const rest = v3(X + 0.32, H + 0.026, Z + 0.7); ball.position.copy(rest); mine.rotation.set(-1.45, 0, 0.5); mine.position.set(X + 0.15, H + 0.02, Z + 0.72);
  p.on('pingpong', () => {
    const far = Z - l / 2 - 0.34; let who = 0; const team = (): Person[] => [w.me, ...k.guests.filter((q) => !q.walking).slice(0, 1)]; const F = { from: v3(0, 0, 0), to: v3(0, 0, 0), t: 0, T: 1, dir: 1, live: false, b: false }; let finger = 0; let aim = 0; let wait = 0.9; let run = 0; let swing = 0; let hit = 0; let handX = 0.2; const last = v3(0, 0, 0);
    const tuneOf = (i: number) => (f: Frame): void => { const on = who === i; const s = on ? swing : 0; const R = f.arm[1]; const u = Math.sin(s * Math.PI); f.r.spine = [0.16, on ? -0.1 + u * 0.25 : 0, 0]; f.r.head = [-0.06, 0, 0]; f.hip[1]! -= 0.02; R.h = [0.24 - (on ? handX * 0.1 : 0) - u * 0.12, 0.76 + u * 0.1, 0.2 + u * 0.1]; R.e = [0.9, -0.5, -0.6]; R.f = [-0.1, 0.5, 0.9]; R.n = [-0.7, 0, 0.7]; const L = f.arm[0]; L.h = [0.23, 0.7, 0.16]; L.e = [0.9, -0.3, -0.6]; L.f = [-0.2, 0, 1]; L.n = [-0.8, -0.3, 0]; };
    const fly = (from: THREE.Vector3, tx: number, dir: number): void => { F.from.copy(from); F.to.set(X + tx, H + 0.16, dir > 0 ? Z + l / 2 + 0.1 : far + 0.3); F.t = 0; F.T = Math.max(0.78, 1.12 - run * 0.02); F.dir = dir; F.live = true; F.b = false; tone(dir > 0 ? 900 : 1040, 700, 0.04, 0.12, 'triangle'); };
    const serve = (): void => { const l2 = team(); who = (who + 1) % l2.length; swing = 1; const q = l2[who]!; fly(v3(q.x - 0.15, H + 0.2, far + 0.3), rnd(-0.42, 0.42), 1); };
    const mate = k.guests.length > 0; const HER: [number, number] = [mate ? X - 0.36 : X, far]; const dress = new Set<Person>();
    if (!k.open({ view: { at: v3(X, upright() ? 0.88 : 0.8, Z - 0.3), tall: upright() ? 2.9 : 2, wide: 1.5, pitch: 20, ease: 4 }, pals: [[X + 0.4, far, 0], [X - 1.35, -0.1, 50]], knobs: [{ pic: 'ag-pong', label: 'Serve', big: true, gone: () => F.live, tap: () => { if (!F.live) { wait = 0; serve(); } } }],
      down: (q) => { const f = w.floor(q, H); if (f) { finger = Math.max(-0.7, Math.min(0.7, f.x - X)); hit = 0.35; } }, drag: (q) => { const f = w.floor(q, H); if (f) { aim = finger; finger = Math.max(-0.7, Math.min(0.7, f.x - X)); aim = finger - aim; } },
      step: (dt) => {
        team().forEach((q, i) => { if (dress.has(q)) return; dress.add(q); const o = paddle(i ? '#3f6fae' : '#d8463c'); o.position.y = 0.02; q.doll.give(o); q.doll.tune = tuneOf(i); if (i) q.put([X + 0.4, far], 0); });
        hit = Math.max(0, hit - dt); swing = Math.max(0, swing - dt * 3); mine.rotation.set(-0.5 - Math.sin(Math.min(1, hit / 0.35) * Math.PI) * 0.5, 0, finger * -0.4); mine.position.lerp(v3(X + finger, H + 0.02, Z + l / 2 + 0.16 - Math.sin(Math.min(1, hit / 0.35) * Math.PI) * 0.12), Math.min(1, dt * 14));
        if (!F.live) { if ((wait -= dt) < 0 && wait > -90) { wait = -99; serve(); } if (F.t > 0 && F.t < 3) { F.t += dt; ball.position.addScaledVector(last, dt); ball.position.y = Math.max(0.026, ball.position.y - dt * 1.4); last.multiplyScalar(Math.exp(-dt)); } return; }
        F.t += dt; const u = Math.min(1, F.t / F.T); const B1 = 0.62; const y0 = F.from.y; const pt = H + 0.026; const y = u < B1 ? (() => { const v = u / B1; return y0 + (pt - y0) * v + Math.sin(v * Math.PI) * 0.17; })() : (() => { const v = (u - B1) / (1 - B1); return pt + (F.to.y - pt) * v + Math.sin(v * Math.PI) * 0.09; })(); last.copy(ball.position); ball.position.set(F.from.x + (F.to.x - F.from.x) * u, y, F.from.z + (F.to.z - F.from.z) * u); last.subVectors(ball.position, last).divideScalar(Math.max(dt, 0.001)); if (!F.b && u >= B1) { F.b = true; tone(620, 520, 0.03, 0.1, 'triangle'); }
        if (F.dir < 0) { const l2 = team(); if (F.t < dt * 1.5) who = l2.length > 1 ? (F.to.x > X ? 1 : 0) : 0; const q = l2[who] ?? w.me; const tx = F.to.x - 0.12; q.put([q.x + Math.max(-dt * 1.6, Math.min(dt * 1.6, tx - q.x)), far], 0); handX = F.to.x - q.x; if (u > 0.82 && swing <= 0) swing = 1; if (u >= 1) fly(ball.position.clone(), rnd(-0.46, 0.46), 1); return; }
        if (u >= 1) { if (Math.abs(mine.position.x - ball.position.x) < 0.3) { run++; hit = 0.35; if (run % 5 === 0) { sfx.sparkle(); g.fx.burst([X, H + 0.35, Z], { n: 22, up: 1.2, out: 0.9, size: 0.045, cols: ['#ffd95e', '#ff9fc0', '#8fd3d0'] }); } fly(ball.position.clone(), Math.max(-0.5, Math.min(0.5, finger * 0.4 + aim * 3 + rnd(-0.25, 0.25))), -1); } else { F.live = false; F.t = 0.01; run = 0; wait = 1.7; last.y = 0; w.me.act('laugh', 1.2); } }
      }, end: () => { for (const q of dress) { q.doll.tune = null; q.doll.give(null); } ball.position.copy(rest); mine.rotation.set(-1.45, 0, 0.5); mine.position.set(X + 0.15, H + 0.02, Z + 0.72); w.me.put([X, far - 0.1], 0); } })) return; w.me.put(HER, 0); sfx.pop();
  });
}
