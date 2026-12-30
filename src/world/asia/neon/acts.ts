import * as THREE from 'three';
import { music } from '../../../audio/music';
import { sfx, tone } from '../../../audio/sfx';
import type { Part, TapDef } from '../../../game/types';
import { store } from '../../../store';
import { Dancer } from '../../club/moves';
import { v3, type Kit } from '../../campus/kit';
import { moveKnob } from '../../field/day';
import type { Person } from '../../person';
import { B, C, O, S, T, type Knob } from '../../rides/kit';
import type { City } from './city';
import type { Crossing } from './folk';
import { CREW, STAGE, type Life } from './life';
import type { Screens } from './screens';

const FRONT = -2.6; const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);
export interface Neon { k: Kit; cross: Crossing; city: City; screens: Screens; life: Life }

// ---------- across together ----------
/** She waits with everybody, the light turns, and she stands in the middle of it all. A wave runs from her through the crowd. */
export function crossing(n: Neon): void {
  const { k, cross } = n; const { w, p } = k; let waves = 0; let phase: 'wait' | 'go' | 'mid' = 'wait'; let blip = 0; let calm = 0;
  const wave = (): void => { if (calm > 0) return; calm = 1.5; waves++; cross.wave(w.me.x, w.me.z); w.me.act('wave', 1.8); for (const q of k.guests) q.act('wave', 1.8); [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.5, 0.05, 'triangle', i * 0.13)); k.g.fx.burst([w.me.x, 1.7, w.me.z], { n: 22, up: 2.2, out: 1.8, secs: 1.5 }); k.hud.count([0, 1, 2].map((i) => (i < waves ? 1 : 0)), 'heart'); if (waves === 3) { n.screens.pop(); sfx.star(); w.say(w.me, ['heart', 'people', 'heart']); if (store.once('neon:cross')) store.earn(5, 1); } };
  const mid: Knob[] = [{ pic: 'an-wave', label: 'Wave', big: true, tap: wave }, { pic: 'an-turn', label: 'Twirl', tap: () => { if (calm > 0) return; calm = 0.9; sfx.whoosh(); let t = 0; const d = w.me.doll.group; spin = (dt) => { t += dt / 0.8; d.rotation.y = Math.min(1, t) * Math.PI * 2; if (t >= 1) { d.rotation.y = 0; spin = null; w.me.act('cheer', 1); } }; } }];
  let spin: ((dt: number) => void) | null = null; let half = false;
  const walk = (): void => { phase = 'go'; w.me.pace = 2.1; w.me.go(p.grid, [0, -7.9], () => { if (!k.act) return; phase = 'mid'; w.me.faceAngle(0); w.me.act('cheer', 1.1); k.knobs(mid); k.hud.count([0, 0, 0], 'heart'); }); k.look({ at: v3(0, innerWidth < innerHeight ? 0.1 : 0.35, -7.9), tall: 7.4, wide: innerWidth < innerHeight ? 4.5 : 5.6, pitch: 25, ease: 1.6 }); };
  k.open({
    view: { at: v3(-0.4, 1.55, -4.6), tall: 6.4, wide: 4.6, pitch: 15, ease: 3 }, knobs: [], leave: 'Back', pals: [[-1.25, -7.6, 15], [1.25, -7.6, -15]],
    step: (dt) => { calm -= dt; spin?.(dt); if (phase === 'wait') { if ((blip -= dt) < 0) { blip = 0.7; tone(740, 740, 0.05, 0.022, 'sine'); } if (cross.light === 'walk') { cross.hold = true; walk(); } } else if ((blip -= dt) < 0) { blip = 1.15; half = !half; tone(half ? 988 : 784, half ? 784 : 988, 0.13, 0.016, 'sine'); } },
    end: () => { cross.hold = false; cross.t = Math.max(cross.t, 5); w.me.pace = 2.4; if (w.me.z < -4.8) w.me.go(p.grid, [0, -2.2], () => w.me.faceAngle(0)); },
  });
  cross.hold = true; w.me.pace = 2.4; w.me.go(p.grid, [-0.4, -4.45], () => { if (k.act && phase === 'wait') w.me.faceAngle(150); }); if (cross.light === 'walk') { if (cross.t > 3) cross.t = 3; } else cross.long = Math.min(cross.long, cross.t + 2.6);
}

// ---------- on the big screen ----------
/** The stripes are her runway: she walks to us, and every screen above shows her as she is right now. */
export function runway(n: Neon): void {
  const UP = innerWidth < innerHeight ? { at: v3(0, 3.5, -10.6), tall: 13.2 } : { at: v3(0, 4.3, -10.6), tall: 11.8 };
  const { k, cross, screens } = n; const { w, p } = k; let moving = true; let kind = 0; let count = 0; let calm = 0;
  const strut = (): void => { moving = true; w.me.halt(); w.me.put([0, -10.6], 0); w.me.pace = 1.35; w.me.doll.tune = null; k.look({ at: UP.at, tall: UP.tall, wide: 5.4, ease: 2 }); w.me.go(p.grid, [0, -6.6], () => { if (!k.act) return; moving = false; w.me.faceAngle(0); w.me.act('model', 30); screens.pop(); sfx.camera(); }); };
  const pose = (what: number): void => { if (moving || calm > 0) return; calm = 0.7; kind = what; count++; screens.pop(); sfx.camera(); const m = w.me; if (what === 0) m.act('model', 30); else if (what === 1) { m.act('pinch', 30); k.g.fx.burst([m.x + 0.2, 1.75, m.z + 0.2], { n: 12, cols: ['#ff4f86', '#ff9ec6'], up: 1.5, out: 0.7, secs: 1.4 }); w.say(m, ['heart'], 1.2); } else { m.act('cheer', 30); k.g.fx.burst([m.x, 1.7, m.z], { n: 18, up: 2, out: 1.4 }); } for (const q of k.guests) q.act(what === 1 ? 'pinch' : what === 0 ? 'model' : 'cheer', 2.6); if (count % 3 === 0) cross.wave(0, -5); if (count === 3) { sfx.applause(); if (store.once('neon:screen')) store.earn(5, 1); } };
  k.open({
    view: { at: UP.at, tall: UP.tall, wide: 5.4, pitch: 6, ease: 2.2 }, leave: 'Done', pals: [[-1.5, -7.6, 12], [1.5, -7.6, -12]],
    knobs: [{ pic: 'an-pose', label: 'Pose', tap: () => pose(0), lit: () => !moving && kind === 0 && count > 0 }, { pic: 'an-finger', label: 'Heart', tap: () => pose(1), lit: () => !moving && kind === 1 }, { pic: 'star', label: 'Star', tap: () => pose(2), lit: () => !moving && kind === 2 }, { pic: 'an-turn', label: 'Again', tap: () => { if (moving) return; sfx.pop(); strut(); } }],
    step: (dt) => { calm -= dt; }, end: () => { cross.still = false; w.me.pace = 2.4; w.me.halt(); w.me.act('idle', 0.01); w.me.go(p.grid, [0, -2.0], () => w.me.faceAngle(0)); },
  });
  cross.still = true; if (cross.light === 'walk') cross.turn('wait'); music.duck(1); strut();
}

// ---------- a drink from the machine ----------
interface Drink { pic: string; can: [string, string]; say: string }
const DRINKS: Drink[] = [{ pic: 'an-c0', can: ['#6fbf86', '#eefbe6'], say: 'heart' }, { pic: 'an-c1', can: ['#ffb08a', '#ff8f7a'], say: 'sun' }, { pic: 'an-c2', can: ['#b98a68', '#ffe9d2'], say: 'heart' }, { pic: 'an-c3', can: ['#fff6ea', '#8fd0b4'], say: 'star' }, { pic: 'an-c4', can: ['#ff9ec6', '#e8627f'], say: 'heart' }, { pic: 'an-c5', can: ['#ff8fa6', '#fffaf4'], say: 'star' }];
const can = ([a, b]: [string, string]): Part[] => [C(0.042, 0.15, 0, -0.06, 0, a, 12), C(0.0425, 0.05, 0, -0.02, 0, b, 12), C(0.036, 0.012, 0, 0.09, 0, '#dfe4f0', 12), C(0.036, 0.012, 0, -0.07, 0, '#dfe4f0', 12), O(0.012, 0.004, 0, 0.106, 0.008, '#b9c2d6', 8, { e: [90, 0, 0] })];
export function drinks(n: Neon): void {
  const { k } = n; const { w } = k; const g = k.g; const X = 4.55; let busy = false; let last = -1; const got = (): number[] => DRINKS.map((_, i) => (store.did(`neon:can:${i}`) ? 1 : 0)); let glow: THREE.Object3D | null = null; const cup = new Map<Person, THREE.Object3D>();
  const press = (): void => {
    if (busy) return; busy = true; g.fx.drop(); sfx.tap(); let i = Math.floor(Math.random() * 6); const fresh = got().map((q, j) => (q ? -1 : j)).filter((j) => j >= 0 && j !== last); if (fresh.length) i = fresh[Math.floor(Math.random() * fresh.length)]!; else if (i === last) i = (i + 1) % 6; last = i; const d = DRINKS[i]!;
    // A light runs over the cans, slower and slower, until it stays.
    glow ??= g.make([B(0.115, 0.23, 0.02, 0, 0, 0, '#ffe07a', { g: 'glow' })]); glow.visible = true; let t = 0; for (let s = 0; s < 11; s++) { t += 0.07 + s * 0.013; g.later(t, () => { if (!k.act || !glow) return; const c = s === 10 ? i : (s * 5 + i) % 18; glow.position.set(X - 0.32 + (c % 6) * 0.128, 0.96 + Math.floor(c / 6) * 0.31, FRONT + 0.5 + 0.37); tone(520 + s * 40, 520 + s * 40, 0.06, 0.03, 'triangle'); }); }
    g.later(t + 0.35, () => { sfx.drop(); g.fx.jump(k.p.built.props.get('drinks'), 0.04); const o = g.make(can(d.can)); o.scale.setScalar(1.5); o.position.set(X - 0.12, 0.36, FRONT + 0.95); o.rotation.z = Math.PI / 2; let u = 0; roll = (dt) => { u += dt / 0.7; const e = Math.min(1, u); o.position.set(X - 0.12 - e * 0.75, 0.36 + Math.sin(e * Math.PI) * 0.5 + e * 0.55, FRONT + 0.95 + e * 0.15); o.rotation.z = Math.PI / 2 * (1 - e) + e * Math.PI * 2; if (u >= 1) { roll = null; g.drop(o); take(i); } }; });
  };
  let roll: ((dt: number) => void) | null = null;
  const take = (i: number): void => {
    const d = DRINKS[i]!; if (glow) glow.visible = false; g.fx.hold({ parts: can(d.can), sc: 1.35 }, 26); sfx.sparkle(); w.say(w.me, [d.pic, d.say], 2.2); g.fx.burst([X - 0.8, 1.7, FRONT + 1.5], { n: 16, cols: [...d.can, '#fff6ea'], up: 1.6, out: 0.8 }); store.once(`neon:can:${i}`); k.hud.count(got(), 'an-can');
    k.guests.forEach((q, j) => { const old = cup.get(q); if (old) g.drop(old); const o = g.make(can(DRINKS[(i + j + 1) % 6]!.can), null); cup.set(q, o); q.doll.give(o as THREE.Group); q.act('hold', 2); }); if (got().every(Boolean)) g.fx.secret('neon-cans', [X, 1.6, FRONT + 1.4]); g.later(1.2, () => { busy = false; });
  };
  if (!k.open({ view: { at: v3(X - 0.36, 0.86, FRONT + 1.1), tall: 3.1, wide: 2.35, pitch: 5, ease: 3.4, clear: 2.9 }, knobs: [{ pic: 'an-can', label: 'Surprise', big: true, tap: press }], pals: [[X - 1.75, FRONT + 1.0, 30], [X + 2.05, FRONT + 1.2, -25]], step: (dt) => roll?.(dt), end: () => { if (glow) g.drop(glow); for (const [q, o] of cup) { q.doll.give(null); g.drop(o); } } })) return;
  w.me.put([X - 0.86, FRONT + 1.35], 22); k.hud.count(got(), 'an-can'); music.duck(0.5);
}

// ---------- the dance crew ----------
const SET = ['hands', 'step', 'star', 'kick', 'wave', 'spin'] as const; const BPS = 1.9;
/** Beat, bass and a little melody of our own. */
function groove(b: number): void {
  const bar = Math.floor(b / 4) % 4; const s = b % 4; const root = [45, 41, 48, 43][bar]!; const v = 0.9; tone(s % 2 ? 210 : 120, s % 2 ? 120 : 44, s % 2 ? 0.09 : 0.16, s % 2 ? 0.05 : 0.13, s % 2 ? 'triangle' : 'sine'); tone(5200, 4000, 0.03, 0.012 * v, 'square', 0.5 / BPS); tone(hz(root), hz(root), 0.2, 0.055, 'triangle'); tone(hz(root + 12), hz(root + 12), 0.12, 0.035, 'triangle', 0.5 / BPS);
  const l = [[76, 0, 79, 81], [77, 0, 76, 72], [79, 0, 84, 83], [79, 0, 74, 71]][bar]![s]!; if (l) { tone(hz(l), hz(l), 0.22, 0.032, 'square'); tone(hz(l + 7), hz(l + 7), 0.16, 0.012, 'triangle', 0.5 / BPS); }
}
export class Dance {
  readonly by = new Map<string, Dancer>(); beat = 0; private on = false; private was = -1;
  constructor(readonly n: Neon) {
    const { k, life } = n; for (const id of CREW) { const d = new Dancer(); d.lag = id === 'd1' ? 0 : 0.05; d.go('step'); this.by.set(id, d); }
    // They always practise a little, she only has to join.
    k.p.each((dt) => { this.beat += dt * BPS; CREW.forEach((id, i) => { const d = this.by.get(id)!; const q = life.crew.of(id)?.q; d.step(dt, this.beat); if (!q) return; if (q.doll.tune !== d.tune) q.doll.tune = d.tune; if (!q.walking) q.doll.group.rotation.y = d.turned * Math.PI * 2; if (!this.on && d.since >= 8) d.go(SET[(Math.floor(this.beat / 8) + (i ? 0 : 0)) % 6]!); }); const b = Math.floor(this.beat); if (b !== this.was) { this.was = b; if (this.on) { music.duck(1.2); groove(b); } } });
  }
  open(): void {
    const { k, screens } = this.n; const { w } = k; const g = k.g; const me = new Dancer(); const pals = new Map<Person, Dancer>(); let done = 0; let want = ''; let end = 0; let show = 1.2; let order: string[] = []; const crew = [...this.by.values()];
    const next = (): void => { if (!order.length) order = [...SET].sort(() => Math.random() - 0.5).filter((q) => q !== want); want = order.pop()!; crew[0]!.go(want); };
    const go = (id: string): void => {
      if (end > 0) return; me.go(id); for (const d of pals.values()) d.go(id); for (const d of crew) d.go(id); sfx.pop(); const same = id === want; done++; k.hud.count([0, 1, 2, 3, 4, 5].map((i) => (i < done ? 1 : 0)), 'star'); g.fx.burst([STAGE, 2.0, FRONT + 1.9], { n: same ? 18 : 12, up: 1.9, out: 1.5, secs: 1.2 }); if (!same) w.say(v3(STAGE - 1.35, 2.0, FRONT + 1.3), ['s-wow'], 1.3); show = 3.2; want = '';
      if (done >= 6) { end = 6.4; for (const d of [me, ...pals.values(), ...crew]) d.go('spin'); g.later(2.1, () => { for (const d of [me, ...pals.values(), ...crew]) d.go('jump'); sfx.applause(); screens.pop(); for (let i = 0; i < 4; i++) g.later(i * 0.6, () => g.fx.burst([STAGE - 1.8 + i * 1.2, 2.6, FRONT + 1.2], { n: 26, up: 2.6, out: 1.6, secs: 1.7 })); w.say(w.me, ['heart', 'an-dance', 'heart'], 2.4); if (store.once('neon:dance')) store.earn(10, 1); }); }
    };
    if (!k.open({
      view: { at: v3(STAGE, 1.3, FRONT + 1.6), tall: 5.6, wide: 4.1, pitch: 6, ease: 3, clear: 3.2 }, leave: 'Done', pals: [[STAGE - 1.05, FRONT + 2.4, 0], [STAGE + 1.6, FRONT + 2.3, 0]],
      knobs: (['hands', 'step', 'star', 'kick', 'wave'] as const).slice(0, innerWidth < 480 ? 4 : 5).map((id) => ({ pic: moveKnob(id), label: { hands: 'Sway', step: 'Clap', star: 'Star', kick: 'Kick', wave: 'Wave' }[id], tap: () => go(id), lit: () => want === id })),
      step: (dt) => {
        me.step(dt, this.beat); w.me.doll.group.rotation.y = me.turned * Math.PI * 2; for (const q of k.guests) { if (q.walking) continue; let d = pals.get(q); if (!d) { d = new Dancer(); d.lag = 0.06; d.go(me.id || 'hands'); pals.set(q, d); q.doll.tune = d.tune; } d.step(dt, this.beat); q.doll.group.rotation.y = d.turned * Math.PI * 2; }
        if (end > 0) { end -= dt; if (end <= 0) { done = 0; k.hud.count([0, 0, 0, 0, 0, 0], 'star'); show = 0.5; for (const d of [me, ...pals.values(), ...crew]) d.go('step'); } } else if (!want && (show -= dt) < 0) { next(); if (want === 'spin' || !['hands', 'step', 'star', 'kick', 'wave'].slice(0, innerWidth < 480 ? 4 : 5).includes(want)) next(); tone(1047, 1319, 0.12, 0.04, 'sine'); }
      },
      end: () => { this.on = false; w.me.doll.tune = null; for (const q of pals.keys()) { q.doll.tune = null; q.faceAngle(0); } w.me.faceAngle(0); },
    })) return;
    this.on = true; w.me.put([STAGE + 0.5, FRONT + 2.2], 0); me.go('step'); w.me.doll.tune = me.tune; k.hud.count([0, 0, 0, 0, 0, 0], 'star');
  }
}

// ---------- small things ----------
const cup = (c: string): Part[] => [C(0.05, 0.15, 0, -0.07, 0, c, 12, { d: [0.042, 0.15, 0.055] }), C(0.058, 0.018, 0, 0.08, 0, '#fffaf4', 12), T(0.007, [[0.01, 0.08, 0], [0.03, 0.19, 0.01]], '#ff7fae', 0), ...[0, 1, 2, 3, 4, 5, 6].map((i): Part => S(0.011, 0.011, 0.011, Math.sin(i * 0.9) * 0.034, -0.062 + (i % 2) * 0.018, Math.cos(i * 0.9) * 0.034, '#4a2a22', 5))];
const TEAS = [cup('#f2d3b0'), cup('#c9b4ea'), cup('#cfe6a8'), cup('#ffc4d2')];
export function little(n: Neon): { tea: () => void; cat: (t: TapDef) => void } {
  const { k, life } = n; const { w, p } = k; const { fx } = k.g; let tea = 0; let pour = false;
  const sell = (): void => { if (pour) return; pour = true; const q = life.crew.of('tea')?.q; w.me.faceAngle(-20); q?.face(w.me.x, w.me.z); q?.act('work', 1); w.say(w.me, ['an-tea'], 1.2); sfx.coffee(); k.g.later(1.2, () => { pour = false; fx.hold({ parts: TEAS[tea++ % TEAS.length]!, sc: 1.25 }, 30); sfx.sparkle(); w.say(w.me, ['an-tea', 'heart']); q?.act('wave', 1.4); if (store.once('neon:tea')) store.earn(3); }); };
  // The cat hums along: five notes from its headphones.
  let song = 0; const cat = p.built.props.get('cat'); const pet = (t: TapDef): void => { if (song > 0) { w.me.act('dance', 1.5); return; } song = 3; sfx.meow(); fx.jump(cat, 0.1); [0, 4, 7, 12, 9, 7, 4, 0].forEach((s, i) => tone(hz(69 + s), hz(69 + s), 0.24, 0.045, 'triangle', 0.5 + i * 0.25)); w.me.faceAngle(-15); w.me.act('dance', 2.6); w.say(new THREE.Vector3(t.at[0], 1.75, t.at[2]), ['music', 'heart'], 2.4); k.g.later(2.2, () => fx.secret('neon-cat', fx.mid(t))); }; p.each((dt, t) => { song = Math.max(0, song - dt); if (cat) cat.rotation.z = song > 0 ? Math.sin(t * 12) * 0.035 : 0; });
  // The figures in the lights for walking.
  const at: [number, number][] = [[-2.45, -3.55], [2.45, -4.45]]; const man = (x: number, z: number, y: number, c: string, go: boolean): Part[] => [S(0.045, 0.045, 0.01, x, y + 0.17, z + 0.185, c, 8, { g: 'glow' }), B(0.07, 0.11, 0.015, x, y + 0.07, z + 0.185, c, { g: 'glow' }), B(0.03, 0.09, 0.015, x - 0.02, y - 0.01, z + 0.185, c, { g: 'glow', e: [0, 0, go ? -24 : 0] }), B(0.03, 0.09, 0.015, x + 0.02, y - 0.01, z + 0.185, c, { g: 'glow', e: [0, 0, go ? 24 : 0] })];
  const green = k.g.make(at.flatMap(([x, z]) => man(x, z, 2.1, '#5fffb0', true))); const red = k.g.make(at.flatMap(([x, z]) => man(x, z, 2.42, '#ff7a86', false))); p.each(() => { const go = n.cross.light === 'walk'; green.visible = go; red.visible = !go; });
  n.city.passes.push(() => { if (Math.abs(w.me.x) < 7 && !w.busy) { tone(190, 240, 1.6, 0.02, 'sawtooth'); tone(880, 880, 0.3, 0.02, 'sine', 0.2); tone(1175, 1175, 0.4, 0.02, 'sine', 0.5); } });
  return { tea: sell, cat: pet };
}
