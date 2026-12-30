import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { Part, Spot2 } from '../../game/types';
import { store } from '../../store';

import type { Pose } from '../../view/doll';
import { studied } from '../studied';
import { B, C, F, O, S, snap, T, type Knob } from '../rides/kit';
import type { Crew, Fellow } from './crew';
import { any, low, upright, v3, type Kit } from './kit';

/** Pictures that belong together. The others are not wrong, they only make a funny sentence. */
const PAIRS: readonly (readonly [string, string])[] = [['t-spyglass', 's-moon'], ['cu-acorn', 'cu-squirrel'], ['s-notes', 's-guitar'], ['cu-dean', 'x-ch-fish'], ['t-flowers', 'cu-can'], ['t-snowman', 'cu-flake'], ['umbrella', 'day-rain'], ['t-book', 'cu-library'], ['t-paint', 'x-ch-brush'], ['s-star', 'k-scope'], ['t-shell', 't-surf'], ['t-bird', 'cu-leaf']];
const NAMES: Record<string, string> = { 's-moon': 'Moon', 'cu-squirrel': 'Squirrel', 's-guitar': 'Guitar', 'x-ch-fish': 'Fish', 'cu-can': 'Water', 'cu-flake': 'Snow', 'day-rain': 'Rain', 'cu-library': 'Library', 'x-ch-brush': 'Brush', 'k-scope': 'Telescope', 't-surf': 'Waves', 'cu-leaf': 'Tree' };
const CARD = v3(-4.9, 1.62, -1.75);

/** A blanket, three friends, one book: riddles made of pictures, and a snack. */
export function picnic(k: Kit, crew: Crew): void {
  const { g, w } = k; let n = 0; let deck: (readonly [string, string])[] = []; let lock = false; let bite = 0;
  const cookie: Part[] = [C(0.055, 0.018, 0, 0, 0, '#d9a25c', 12), ...[[0.02, 0.02], [-0.025, 0.01], [0, -0.03]].map(([x, z]): Part => S(0.009, 0.007, 0.009, x!, 0.014, z!, '#5a3524', 5))];
  const ask = (): void => {
    lock = false; if (n >= 4) { finish(); return; } if (crew.who('p1', 'p2', 'p3').length < 3) { g.later(0.4, ask); return; /* somebody is still on the way */ } const [q, a] = deck[n]!; const f = crew.of(['p1', 'p2', 'p3', 'p2'][n]!); if (f?.q) { f.q.doll.pose = 'hold'; w.say(f.q, [q, '+', '?'], 60); for (const o of crew.who('p1', 'p2', 'p3')) o.doll.lookAt(v3(f.q.x, 1, f.q.z)); w.me.doll.lookAt(v3(f.q.x, 1, f.q.z)); }
    const l = [a]; while (l.length < 3) { const o = any(PAIRS)[1]; if (!l.includes(o)) l.push(o); } l.sort(() => Math.random() - 0.5);
    k.knobs([snack, ...l.map((o): Knob => ({ pic: o, label: NAMES[o] ?? o, big: !upright(), tap: () => pick(q, a, o) }))]);
  };
  const pick = (q: string, a: string, o: string): void => { if (lock) return; lock = true; const all = crew.who('p1', 'p2', 'p3'); const f = crew.of(['p1', 'p2', 'p3', 'p2'][n]!)?.q; if (f) w.say(f, [q, '+', o, ...(o === a ? ['heart'] : ['s-wow'])], 1.8);
    if (o === a) { n++; sfx.sparkle(); w.me.doll.pose = 'cheer'; for (const p of all) p.doll.pose = 'cheer'; g.fx.burst(CARD, { n: 22, up: 1.6, out: 1.4 }); k.hud.count([0, 1, 2, 3].map((i) => (i < n ? 1 : 0)), 't-book'); g.later(1.5, () => { rest(); ask(); }); } else { sfx.giggle(); w.me.doll.pose = 'laugh'; for (const p of all) p.doll.pose = 'laugh'; g.later(1.7, () => { rest(); ask(); }); } };
  const rest = (): void => { w.me.doll.pose = 'float'; for (const p of crew.who('p1', 'p2', 'p3')) p.doll.pose = 'float'; };
  const finish = (): void => { lock = true; sfx.star(); studied(6); crew.all4('cheer', 2, [-4.9, -1.7], 5); w.me.doll.pose = 'cheer'; w.say(w.me, ['t-book', 'heart', 's-star'], 2.4); g.fx.burst([-4.9, 1.2, -1.5], { n: 50, up: 3, out: 2.2, secs: 1.5 }); k.knobs([snack]); g.later(2.2, rest); };
  const snack: Knob = { pic: 'cu-cookie', label: 'Snack', tap: () => { if (bite > 0) return; bite = 2.2; sfx.pick(); const o = g.make(cookie, null); w.me.doll.give(o); w.me.doll.pose = 'eat'; for (const t of [0.5, 1.1, 1.7]) g.later(t, () => sfx.munch()); g.later(2.1, () => { w.me.doll.give(null); g.drop(o); if (!lock) w.me.doll.pose = 'float'; }); } };
  k.p.each((dt) => { bite -= dt; });
  k.p.on('picnic', () => {
    if (!k.open({ view: { at: v3(-4.9, upright() ? 0.72 : 0.62, -1.6), tall: upright() ? 4.4 : 3.1, wide: 3.1, pitch: 15, ease: 4, clear: 2.6 }, leave: 'Bye', pals: [[-5.6, -3.5, 0], [-3.9, -3.6, 0]], knobs: [snack], end: () => { for (const p of crew.who('p1', 'p2', 'p3')) { p.doll.lookAt(null); p.doll.pose = 'float'; } for (const f of ['p1', 'p2', 'p3']) { const q = crew.of(f); if (q) { q.busy = false; q.left = 1; } } w.me.doll.give(null); w.me.put([-4.9, -0.3], 0); w.say(w.me, ['heart'], 0.1); } })) return;
    n = 0; bite = 0; deck = [...PAIRS].sort(() => Math.random() - 0.5); for (const f of ['p1', 'p2', 'p3']) { const q = crew.of(f); if (q) { q.busy = true; q.q!.doll.pose = 'wave'; } } w.me.doll.tune = low; w.me.sit([-4.45, 0.03, -2.2], -14, 'float'); sfx.pop(); k.hud.count([0, 0, 0, 0], 't-book'); g.later(1.2, () => { rest(); ask(); });
  });
}

/** In winter the same lawn has a snowman, and she finishes it. */
export function snowman(k: Kit, crew: Crew): void {
  const { g, w } = k; const AT: Spot2 = [-4.9, -1.7]; const box = g.add(new THREE.Group()); box.position.set(AT[0], 0, AT[1]); let size = [0, 0, 0]; let part = 0; let roll = 0; const look = { hat: 0, scarf: 0, face: 0 }; let made: THREE.Object3D[] = []; const FULL = [0.44, 0.32, 0.23]; const Y = [0, 0.74, 1.24]; const balls = FULL.map((r) => { const o = g.make([S(r, r, r, 0, 0, 0, '#ffffff', 18)], box); o.visible = false; return o; });
  const COL = ['#8e2f4f', '#7d63b8', '#3f7f6b', '#e8b04a'];
  const dressUp = (): void => {
    for (const o of made) g.drop(o); const c = COL[look.scarf]!; const h = Y[2]! + 0.02; const eyes: Part[] = [S(0.026, 0.026, 0.02, 0.075, h + 0.25, 0.205, '#3b2350', 7, { mir: 'x' }), { s: 'cone', d: [0.035, 0.2], p: [0, h + 0.1, 0.29], e: [90, 0, 0], c: '#f0883e', n: 9 }, ...[-2, -1, 0, 1, 2].map((i) => S(0.014, 0.014, 0.012, i * 0.035, h + 0.10 + i * i * 0.007, 0.205 - Math.abs(i) * 0.006, '#3b2350', 5)), ...[0, 1, 2].map((i) => S(0.026, 0.026, 0.02, 0, 0.84 + i * 0.13, 0.305 - Math.abs(i - 1) * 0.02, '#3b2350', 7))];
    const hat: Part[] = look.hat === 0 ? [C(0.24, 0.03, 0, h + 0.4, 0, '#3b3356', 20), C(0.155, 0.24, 0, h + 0.42, 0, '#3b3356', 18, { d: [0.155, 0.24, 0.165] }), C(0.162, 0.05, 0, h + 0.44, 0, '#e8b04a', 18)] : look.hat === 1 ? [{ s: 'dome', d: [0.215, 0.22, 0.215], p: [0, h + 0.31, 0], c, n: 18 }, O(0.2, 0.045, 0, h + 0.33, 0, '#fff6ec', 18, { e: [90, 0, 0] }), S(0.07, 0.07, 0.07, 0, h + 0.5, 0, '#fff6ec', 9)] : [C(0.16, 0.05, 0, h + 0.42, 0, '#4b3a66', 14), B(0.44, 0.03, 0.44, 0, h + 0.48, 0, '#4b3a66', { e: [0, 20, 0], r: 0.004 }), T(0.008, [[0, h + 0.51, 0], [0.2, h + 0.5, 0.12], [0.22, h + 0.32, 0.14]], '#e8b04a', 2), S(0.025, 0.04, 0.025, 0.22, h + 0.25, 0.14, '#e8b04a', 7)];
    const scarf: Part[] = [O(0.2, 0.06, 0, h, 0, c, 20, { e: [90, 0, 0] }), B(0.12, 0.34, 0.05, 0.1, h - 0.34, 0.27, c, { e: [-8, 0, 6], r: 0.02 }), B(0.125, 0.05, 0.055, 0.105, h - 0.26, 0.275, '#f7ecd8', { e: [-8, 0, 6] })]; const arms: Part[] = [T(0.018, [[0.28, 1.02, 0], [0.55, 1.2, 0.04], [0.66, 1.4, 0.05]], '#7a5a44', 2, { mir: 'x' }), T(0.013, [[0.56, 1.21, 0.04], [0.7, 1.22, 0.05]], '#7a5a44', 1, { mir: 'x' })];
    made = [g.make([...eyes, ...arms], box), g.make(hat, box), g.make(scarf, box)]; g.fx.jump(made[1], 0.3); };
  const step = (dt: number, t: number): void => {
    if (part < 3) { const b = balls[part]!; b.visible = true; const r = FULL[part]!; if (roll > 0) { size[part] = Math.min(1, size[part]! + dt * 0.62 * Math.min(1, roll)); if (roll < 1) roll -= dt * 0.9; if (Math.random() < dt * 9) { g.fx.burst([w.me.x + 0.5, 0.15, w.me.z + 0.1], { n: 4, cols: ['#ffffff', '#e2effa'], up: 0.7, out: 0.6, size: 0.06, secs: 0.6 }); sfx.brush(); } }
      const s = Math.max(0.16, size[part]!); const a = size[part]! * 7; const x = -1.9 + Math.sin(a) * 0.35 + size[part]! * 0.5; b.scale.setScalar(s); b.position.set(x, 0, 0.55); b.rotation.set(0, 0, 0); b.children.forEach((q) => { q.position.y = r; (q as THREE.Mesh).rotation.x = a * 1.4; q.position.y = 0; q.rotation.x = 0; }); w.me.doll.group.position.set(AT[0] + x - 0.42 - s * r, 0, AT[1] + 0.6); w.me.x = AT[0] + x - 0.42 - s * r; w.me.z = AT[1] + 0.6; w.me.doll.pose = roll > 0 ? 'work' : 'idle'; w.me.doll.group.rotation.y = 1.45; k.hud.meter(size[part]!);
      if (size[part]! >= 1) { const i = part; part++; roll = 0; sfx.pop(); const from = b.position.clone(); let u = 0; const go = (): void => { u = Math.min(1, u + 1 / 24); b.position.lerpVectors(from, v3(0, Y[i]!, 0), u); b.position.y += Math.sin(u * Math.PI) * 0.7; if (u < 1) g.later(0.02, go); else { sfx.drop(); g.fx.jump(b, 0.16); g.fx.burst([AT[0], Y[i]! + 0.3, AT[1]], { n: 20, cols: ['#ffffff', '#e2effa'], up: 1.2, out: 1.2 }); if (part === 3) finish(); } }; go(); } }
    else { k.hud.meter(null); box.rotation.z = Math.sin(t * 1.8) * 0.012; }
  };
  const finish = (): void => { w.me.put([AT[0] - 1.05, AT[1] + 0.35], 40); dressUp(); sfx.star(); w.me.act('cheer', 1.6); crew.all4('cheer', 1.6, AT, 7); k.knobs(dress()); if (store.once('campus:snowman')) store.earn(5, 0); };
  const dress = (): Knob[] => [{ pic: 'hat', label: 'Hat', big: true, tap: () => { look.hat = (look.hat + 1) % 3; sfx.pop(); dressUp(); } }, { pic: 'cu-scarf', label: 'Scarf', big: true, tap: () => { look.scarf = (look.scarf + 1) % 4; sfx.pop(); dressUp(); } }, { pic: 'heart', label: 'Hug', tap: () => { w.me.put([AT[0] - 0.62, AT[1] + 0.2], 78); w.me.act('hold', 1.6); sfx.giggle(); w.say(v3(AT[0], 2.25, AT[1]), ['heart'], 1.6); } }];
  k.p.on('snowman', () => {
    if (!k.open({ view: { at: v3(AT[0] - 0.6, upright() ? 0.95 : 1.05, AT[1]), tall: upright() ? 4.6 : 3.2, wide: 2.9, pitch: 9, ease: 4, clear: 3 }, knobs: [], drag: (_, dx, dy) => { if (part < 3) roll = Math.min(1, roll + Math.hypot(dx, dy) * 0.02); }, step, end: () => { if (part < 3) balls.forEach((b, i) => { b.visible = i < part; }); w.me.put([AT[0] - 1.0, AT[1] + 0.8], 30); roll = 0; } })) return;
    if (part >= 3) finish(); else k.knobs([{ pic: 'cu-ball', label: 'Roll', big: true, hold: (on) => { roll = on ? 1 : 0; } }]);
  });
}

const cup = (c: string, top: string, more: Part[] = []): Part[] => [C(0.037, 0.12, 0, -0.03, 0, '#fff6ec', 12, { d: [0.037, 0.12, 0.05] }), C(0.047, 0.045, 0, 0.005, 0, c, 12, { d: [0.047, 0.045, 0.049] }), C(0.046, 0.012, 0, 0.082, 0, top, 12), ...more];
const DRINKS: readonly { pic: string; name: string; parts: Part[] }[] = [
  { pic: 't-cocoa', name: 'Cocoa', parts: cup('#8e2f4f', '#7a4a34', [S(0.018, 0.014, 0.018, 0.012, 0.09, 0.01, '#ffffff', 6), S(0.017, 0.013, 0.017, -0.016, 0.09, -0.008, '#ffd3e2', 6)]) },
  { pic: 't-latte', name: 'Leaf latte', parts: cup('#e8b04a', '#d9a878', [F('leaf', 0.05, 0.05, 0.004, 0, 0.097, 0, '#fff6ec', 2, { e: [-90, 0, 0] })]) },
  { pic: 'cu-cider', name: 'Hot apple', parts: cup('#c9503f', '#e0954a', [C(0.03, 0.006, 0.01, 0.092, 0.005, '#f7dc8a', 10), T(0.006, [[-0.02, 0.07, -0.01], [-0.035, 0.17, -0.02]], '#8a5a3a', 1)]) },
];
export const waffle = (top: Part[]): Part[] => [B(0.15, 0.025, 0.12, 0, 0, 0, '#e8b060', { r: 0.008, e: [60, 0, 0] }), ...[-1, 0, 1].map((i) => B(0.012, 0.034, 0.12, i * 0.045, 0, 0, '#c9853a', { e: [60, 0, 0] })), B(0.12, 0.07, 0.01, 0, -0.06, 0.055, '#fff6ec', { r: 0.003 }), ...top];
const WAFFLES: typeof DRINKS = [
  { pic: 's-strawberry', name: 'Berries', parts: waffle([S(0.022, 0.024, 0.02, -0.03, 0.045, 0.02, '#e2435a', 7), S(0.022, 0.024, 0.02, 0.03, 0.04, 0.02, '#e2435a', 7), S(0.03, 0.02, 0.025, 0, 0.05, 0.0, '#ffffff', 8)]) },
  { pic: 's-choc', name: 'Chocolate', parts: waffle([S(0.05, 0.014, 0.035, 0, 0.045, 0.01, '#5a3524', 9), S(0.02, 0.018, 0.02, 0, 0.066, 0.01, '#ffffff', 7)]) },
  { pic: 'cu-leaf', name: 'Maple', parts: waffle([S(0.05, 0.012, 0.035, 0, 0.045, 0.01, '#d98a2e', 9), B(0.03, 0.016, 0.03, 0, 0.06, 0.01, '#ffe9a0', { r: 0.004 })]) },
];
type Dish = (typeof DRINKS)[number];
/** Somebody behind a counter makes one of three things for her. */
export function counter(k: Kit, crew: Crew, act: string, menu: readonly { pic: string; name: string; parts: Part[] }[], who: string, at: THREE.Vector3, stand: Spot2, out: THREE.Vector3, price: number, sound: () => void = sfx.steam): void {
  const { g, w } = k;
  k.p.on(act, () => {
      let making = false; const order = (m: Dish): void => { if (making) return; const s = store.get(); if (s.coins < price && !s.free) { sfx.nope(); w.say(w.me, ['coin', '?'], 1.6); return; } making = true; if (!s.free) store.set({ coins: s.coins - price }); sfx.coin(); const f = crew.of(who); f?.q?.act('work', 2.2); sound(); for (const t of [0.4, 0.8, 1.2, 1.6]) g.later(t, () => g.fx.burst(out, { n: 6, cols: ['#ffffff', '#fff3e4'], up: 0.8, out: 0.25, fall: -0.4, size: 0.12, secs: 1.1, soft: true }));
        g.later(2.1, () => { sfx.ding(); f?.q?.act('wave', 1.4); if (f?.q) w.say(f.q, [m.pic, 'heart'], 1.8); k.close(); g.fx.hold({ parts: m.parts, sc: 1.35 }, 14, true); g.fx.burst(v3(w.me.x + 0.2, 1.1, w.me.z + 0.2), { n: 14, up: 1, out: 0.7, cols: ['#ffd95e', '#ffffff', '#ffb3cf'] }); w.say(w.me, [m.pic, 'heart'], 2.2); }); };
      if (!k.open({ view: { at, tall: upright() ? 4.4 : 3.2, wide: 2.7, pitch: 7, ease: 4.5, clear: 2.2 }, leave: 'Later', pals: [[stand[0] - 1.05, stand[1] + 0.05, 180], [stand[0] - 1.9, stand[1] + 0.1, 150]], knobs: menu.map((m, i): Knob => ({ pic: m.pic, label: m.name, big: i === 1, gone: () => making, tap: () => order(m) })) })) return;
      w.me.put(stand, 180); const q = crew.of(who)?.q; q?.act('wave', 1.4); if (q) w.say(q, ['heart', '?'], 1.4); });
}
/** Something warm from the cart and something sweet from the truck. */
export function treats(k: Kit, crew: Crew): void {
  counter(k, crew, 'coffee', DRINKS, 'cart', v3(10.6, 1.35, 0.9), [10.2, 1.95], v3(9.97, 1.45, 1.0), 4, sfx.coffee); counter(k, crew, 'waffle', WAFFLES, 'truck', v3(24.2, 1.35, -1.4), [23.9, -0.6], v3(24.2, 1.75, -1.1), 5);
}

/** A picture by the crest, with everybody who has time. */
export function photo(k: Kit, crew: Crew): void {
  const { g, w } = k; const POSES: readonly Pose[] = ['cheer', 'wave', 'model', 'laugh']; const PIC = ['s-up', 'fe-wave', 'fi-pose', 's-heart']; let pose = 0; let pals: Fellow[] = []; let wait = false;
  const AT: Spot2 = [34.3, 1.05]; const all = (q: Pose): void => { w.me.doll.pose = q; for (const p of k.guests) if (!p.walking) p.doll.pose = q; for (const f of pals) if (f.q && !f.q.walking) f.q.doll.pose = q; };
  k.p.on('photo', () => {
    if (!k.open({ view: { at: v3(34.3, upright() ? 1.35 : 1.25, 0.6), tall: upright() ? 5.6 : 3.7, wide: 4.3, pitch: 5, ease: 4, clear: 5 }, pals: [[AT[0] - 0.82, AT[1] + 0.02, 0], [AT[0] + 0.82, AT[1] + 0.05, 0]],
      knobs: [{ pic: 'fi-pose', label: 'Pose', tap: () => { pose = (pose + 1) % POSES.length; sfx.pop(); all(POSES[pose]!); } }, { pic: 'camera', label: 'Photo', big: true, tap: () => { if (wait) return; wait = true; [3, 2, 1].forEach((n, i) => g.later(i * 0.62, () => { sfx.tap(); w.say(v3(34.3, 2.75, 0.4), [String(n)], 0.55); })); g.later(1.9, () => { all(POSES[pose]!); const url = snap(w, { at: [34.3, 1.35, 0.6], tall: 3.5, wide: 2.7, pitch: 5, clear: 5 }); sfx.camera(); k.close(); w.me.act('laugh', 1); store.once('campus:photo'); g.later(0.5, () => w.sheet('fr-river', { urls: [url] })); }); } }, { pic: PIC[1]!, label: 'Friends', gone: () => pals.length > 0, tap: call }],
      step: () => { if (!wait && Math.random() < 0.004) for (const p of k.guests) if (!p.walking) p.doll.pose = POSES[pose]!; if (!wait && Math.random() < 0.004) for (const f of pals) if (f.q && !f.q.walking) f.q.doll.pose = POSES[pose]!; }, end: () => { for (const p of k.guests) p.doll.pose = 'idle'; crew.back(pals); pals = []; w.me.doll.pose = 'idle'; } })) return;
    wait = false; pose = 0; w.me.put(AT, 0); all('cheer'); call();
  });
  const call = (): void => { const mine = Math.min(2, w.life.meeting.mates.filter((m) => !m.hi).length); pals = crew.gather(3, AT); pals.forEach((f, j) => { const i = Math.min(2, j + mine); const s: Spot2 = [AT[0] + [-0.82, 0.82, -1.6][i]!, AT[1] + [0.02, 0.05, -0.05][i]!]; crew.hold(f, false); f.q!.pace = 2.6; f.q!.go(k.p.grid, s, () => { f.q!.pace = 1.6; f.q!.faceAngle(0); f.q!.doll.pose = POSES[pose]!; }); }); if (pals.length) sfx.giggle(); };
}
