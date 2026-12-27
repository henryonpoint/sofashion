import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { someGuy } from '../game/guys';
import type { Part } from '../game/types';
import { store } from '../store';
import { world as light } from '../view/material';
import { Cruise, WATER } from '../world/france/boat';
import { makeSeine } from '../world/france/seine';
import { lever, makeTower } from '../world/france/tower';
import type { Person } from '../world/person';
import { Play } from '../world/play';
import { B, C, Hud, many, S, snap, T, type Knob } from '../world/rides/kit';
import '../world/france/hud.css';
import type { PlaceCode } from '../world/world';

const NEAR = -4.95; const FAR = -16.6; const BX = 3.7; const BZ = 0.1;
/** What is in the basket: the picture on the button, and the thing itself, in her hand and on the cloth. */
const FOOD: [string, string, Part[]][] = [
  ['fe-bread', 'Baguette', [S(0.17, 0.035, 0.045, 0, 0, 0, '#e2ad66', 8), ...[-0.08, 0, 0.08].map((x) => S(0.012, 0.012, 0.036, x, 0.052, 0, '#fff0d0', 5))]],
  ['fe-cheese', 'Cheese', [{ s: 'cyl', d: [0.075, 0.05], c: '#fff0cf', n: 14 }, B(0.06, 0.052, 0.09, 0.03, 0.003, 0.02, '#ffd35e', { e: [0, 30, 0] })]],
  ['fe-berry', 'Berries', [C(0.07, 0.04, 0, 0, 0, '#c8935a', 9), ...[[0, 0, 0], [0.04, 0.02, 0], [-0.04, 0, 0.015], [0.01, -0.03, 0.02]].map(([x, z, y]) => S(0.026, 0.028, 0.026, x!, 0.03 + y!, z!, '#e8425a', 7))]],
  ['fe-lemonade', 'Lemonade', [{ s: 'cyl', d: [0.032, 0.11, 0.042], c: '#ffe27a', n: 12 }, C(0.044, 0.012, 0, 0.105, 0, '#fff6d8', 12), T(0.006, [[0, 0.02, 0], [0.02, 0.19, 0]], '#e8585f', 1)]],
];
const SLOTS: [number, number][] = [[-0.15, 0.35], [0.25, 0.4], [0.55, 0.2], [-0.05, 0.05]];

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const root = p.built.root; const tower = makeTower(14.8, { mirror: WATER }); tower.group.position.set(0, 0, -27); tower.group.rotation.y = 0; root.add(tower.group); p.leave(() => tower.dispose());
  const river = makeSeine(-75, 175, NEAR, FAR, WATER, 0.8, [[0, 0.95, 1.5, 0.95], [-12.4, 0.5, 0.3, 0.7], [-6.2, 0.5, 0.3, 0.7], [6.2, 0.5, 0.3, 0.7], [12.6, 0.5, 0.3, 0.7], [19, 0.5, 0.3, 0.6], [-20, 0.4, 1.6, 0.35], [27, 0.4, 2.4, 0.35]]); g.add(river); g.keep(river.material);
  // Over the bridge.
  p.ground((x, z) => { const t = (NEAR - z) / (NEAR - FAR); return Math.abs(x - 9) < 1.5 && t > 0 && t < 1 ? 1.5 * Math.sin(Math.PI * t) ** 0.85 : 0; });
  const photos = (urls: string[]): void => w.sheet('fr-river', { urls }); const cruise = new Cruise(g, river, tower, photos); p.on('boat', () => cruise.start()); const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone());
  const tall = (): boolean => w.stage.canvas.clientHeight > w.stage.canvas.clientWidth;

  // The lights: a few minutes of glitter now and then at night, whenever she touches the tower, and all the time while the lever upstairs is on.
  let next = 4; p.each((dt) => { tower.step(dt); if (lever.on) tower.glitter(1); if (light.uNight.value > 0.8 && (next -= dt) < 0) { next = 38; tower.glitter(11); } });
  p.on('iron', () => { tower.glitter(9); sfx.sparkle(); w.say(w.me, ['f-eiffel', 'heart'], 2.2); w.me.act('cheer', 1.6); });

  // Ducks, all in one go.
  const DUCKS = 5; const duck = many(g, [S(0.13, 0.085, 0.2, 0, -0.03, 0, '#fff6e6', 9), S(0.05, 0.05, 0.1, 0, 0.07, -0.19, '#f1dcc0', 7, { e: [30, 0, 0] }), C(0.04, 0.12, 0, 0.08, 0.13, '#3f8f6a', 7), S(0.065, 0.065, 0.07, 0, 0.17, 0.15, '#3f8f6a', 8), S(0.035, 0.014, 0.055, 0, 0.21, 0.235, '#ffb03a', 7), S(0.09, 0.05, 0.14, 0.075, 0.02, -0.03, '#d9b894', 7, { mir: 'x' })], DUCKS, [2, WATER, -7], 5); const d = Array.from({ length: DUCKS }, (_, i) => ({ x: 0.5 + i * 0.9, z: -6.3 - (i % 3) * 0.7, a: i, hop: 0 })); let crumbs: { x: number; z: number; t: number }[] = []; const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1.25, 1.25, 1.25);
  const bread = many(g, [B(0.07, 0.05, 0.07, 0, 0, 0, '#ffe2ae')], 8, [2, WATER, -7], 5);
  p.each((dt, t) => {
    d.forEach((q, i) => { const c = crumbs[i % Math.max(1, crumbs.length)]; const tx = c && c.t < 0 ? c.x : 2 + Math.sin(t * 0.13 + i * 1.9) * 3.4; const tz = c && c.t < 0 ? c.z : -6.9 + Math.sin(t * 0.19 + i * 2.3) * 0.9; const dx = tx - q.x; const dz = tz - q.z; const l = Math.hypot(dx, dz); const v = c && c.t < 0 ? 1.5 : 0.35; if (l > 0.12) { q.x += dx / l * v * dt; q.z += dz / l * v * dt; let a = Math.atan2(dx, dz) - q.a; a = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; q.a += a * Math.min(1, dt * 4); } if (c && c.t < 0 && l < 0.25) { crumbs.splice(crumbs.indexOf(c), 1); q.hop = 1; sfx.drop(); g.fx.burst([q.x, WATER + 0.1, q.z], { n: 6, up: 1.1, out: 0.7, cols: ['#ffffff', '#cdf0f6'], size: 0.05, secs: 0.5 }); }
      q.hop = Math.max(0, q.hop - dt * 1.6); duck.set(i, M.compose(V.set(q.x, WATER + 0.02 + Math.sin(t * 1.7 + i) * 0.015 + Math.sin(q.hop * Math.PI) * 0.14, q.z), Q.setFromEuler(E.set(q.hop > 0.5 ? 0.5 : 0, q.a, 0)), ONE)); }); duck.done();
    for (let i = 0; i < 8; i++) { const c = crumbs[i]; if (c) { c.t -= dt; const k = Math.max(0, c.t) / 0.6; bread.set(i, M.makeTranslation(c.x * (1 - k) + 2 * k, WATER + 0.02 + k * 1.7 + Math.sin(k * Math.PI) * 0.6, c.z * (1 - k) - 3.6 * k)); } else bread.set(i, M.makeScale(0, 0, 0)); } bread.done();
  });
  let fed = 0; p.on('ducks', () => { w.me.act('wave', 1.1); sfx.whoosh(); crumbs = [...crumbs, ...Array.from({ length: 3 }, (_, i) => ({ x: 1.2 + Math.random() * 2.4, z: -6.2 - Math.random() * 1.1, t: 0.6 + i * 0.12 }))].slice(-8); g.later(1.5, () => { for (const f of [0, 0.16, 0.42]) tone(520, 380, 0.09, 0.05, 'square', f); w.say(new THREE.Vector3(d[0]!.x, 0.3, d[0]!.z), ['heart'], 1.6); }); if (++fed === 3 && store.once('fr-ducks')) g.later(2, () => { store.earn(5, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2); }); });

  // Old prints: something new to look at every time, and one to take home.
  const PRINTS = [['f-eiffel', 'heart'], ['f-mill'], ['f-lavender', 'heart'], ['f-arc'], ['f-gown', 'heart'], ['fe-boat'], ['f-pyramid']]; let page = 0;
  p.on('books', () => { sfx.shuffle(); g.fx.burst([-12.6, 1.6, -3.9], { n: 9, up: 1.6, out: 0.9, fall: 1.6, cols: ['#fff4e0', '#f2c5a0', '#9fc7de'], size: 0.13, secs: 1.6 }); w.me.act('work', 1.1); const gift = !store.get().owned.includes('item:poster-paris'); g.later(1.1, () => { if (gift) { const s = store.get(); store.set({ owned: [...s.owned, 'item:poster-paris'] }); g.fx.hold({ use: 'poster-paris', sc: 0.42 }, 14, false); sfx.sparkle(); w.say(w.me, ['f-eiffel', 'home', 'heart'], 2.8); } else w.say(w.me, PRINTS[page++ % PRINTS.length]!, 2.2); }); });

  // A picnic: whatever she takes out of the basket lands on the cloth, and she has a taste of it.
  let eating = false; let had = new Set<number>(); const laid: (THREE.Object3D | null)[] = [null, null, null, null]; const bird = g.make([S(0.06, 0.055, 0.085, 0, 0.03, 0, '#b08a68', 9), S(0.045, 0.045, 0.045, 0, 0.1, 0.06, '#8a6246', 8), S(0.036, 0.03, 0.03, 0, 0.1, 0.082, '#fff0e0', 7), { s: 'cone', d: [0.012, 0.035], p: [0, 0.13, 0.11], e: [90, 0, 0], c: '#e8a040', n: 5 }, S(0.02, 0.012, 0.06, 0, 0.09, -0.1, '#8a6246', 6, { e: [20, 0, 0] })]); bird.visible = false; let bt = -1; let home: Person | null = null; void home;
  const up = (): void => { if (!eating) return; eating = false; hud.hide(); g.end(); w.busy = false; g.fx.drop(); w.me.stand(); w.me.put([BX - 0.5, BZ + 1.25], 0); laid.forEach((o, i) => { g.drop(o); laid[i] = null; }); bird.visible = false; bt = -1; };
  p.on('picnic', () => {
    eating = true; had = new Set(); w.busy = true; w.me.sit([BX - 0.55, 0.12, BZ + 0.05], 28); sfx.pop(); w.life.meeting.mates.slice(0, 1).forEach((m) => { if (!m.n.p.sitting) m.n.p.faceAngle(-30); });
    g.begin({ at: new THREE.Vector3(BX - (tall() ? 1.0 : 1.6), tall() ? 2.4 : 1.7, BZ), tall: tall() ? 8.2 : 5.6, wide: 3.9, yaw: 5, pitch: 8, ease: 4 });
    const knobs: Knob[] = FOOD.map(([pic, label, parts], i) => ({ pic, label, tap: () => {
      sfx.pop(); if (!laid[i]) { const o = g.make(parts); o.scale.setScalar(1.5); o.position.set(BX + SLOTS[i]![0], 0.06, BZ + SLOTS[i]![1]); laid[i] = o; g.fx.jump(o, 0.3); g.fx.burst([o.position.x, 0.15, o.position.z], { n: 7, up: 1.2, out: 0.6, size: 0.05 }); } g.fx.hold({ parts, sc: 1.15 }, 5.4); g.later(0.8, () => { if (eating) { if (i === 3) sfx.coffee(); else sfx.munch(); } }); had.add(i);
      if (had.size === 4 && bt < 0) g.later(2.4, () => { if (!eating) return; bt = 0; bird.visible = true; }); } }));
    hud.show(knobs, { pic: 'fe-off', label: 'Get up', tap: () => { sfx.pop(); up(); } });
  });
  p.leave(() => { if (eating) { hud.hide(); w.busy = false; } });
  // A sparrow comes for the crumbs of a full picnic.
  p.each((dt, t) => { if (bt < 0) return; const o = bt; bt += dt; const land = Math.min(1, bt / 1.2); const go = Math.max(0, bt - 4.2) / 1.2; bird.position.set(BX - 0.15 + (1 - land) * 2.5 - go * 3, 0.06 + (1 - land) * 1.8 + go * 2.4 + (land >= 1 && !go ? Math.abs(Math.sin(t * 7)) * 0.05 : 0), BZ + 0.36); bird.rotation.y = go ? -1.4 : land < 1 ? -1.6 : Math.sin(t * 2) * 0.8; if (o < 1.4 && bt >= 1.4) { tone(2400, 3100, 0.09, 0.04); tone(2600, 3300, 0.1, 0.04, 'sine', 0.16); w.me.doll.pose = 'laugh'; w.say(w.me, ['heart', 'laugh'], 2); g.later(2, () => { if (eating) w.me.doll.pose = 'sit'; }); if (store.once('fr-picnic')) { store.earn(5, 1); sfx.star(); } } if (go > 1) { bird.visible = false; bt = 60; } if (bt > 100) bt = 60; });

  // The photo everybody takes here.
  p.on('photo', () => { if (w.busy) return; w.busy = true; w.me.faceAngle(0); w.me.act('model', 4); g.begin({ at: new THREE.Vector3(-0.9, 5.1, 0.2), tall: tall() ? 13 : 9.6, wide: 4, pitch: 3, ease: 4 }); g.later(1.4, () => { w.me.doll.pose = 'cheer'; }); g.later(2.1, () => { const url = snap(w, { at: [-0.9, 5.3, 0.2], tall: 12.4, pitch: 3 }); sfx.camera(); w.busy = false; g.end(); w.me.act('laugh', 1.2); g.later(0.5, () => photos([url])); }); });

  // Who is here: the bookseller, and somebody with a view.
  const s = store.get().season; const man = someGuy(s); g.join({ ...man.look, beard: 2 }, man.outfit, [-14.9, -3.7], 20, (q) => { let n = 3; p.each((dt) => { if ((n -= dt) < 0 && !q.sitting) { n = 6 + Math.random() * 5; q.act(Math.random() < 0.6 ? 'work' : 'wave', 2.4); } }); });
  g.join({ skin: 6, hair: 7, tex: 2, hairCol: 1, eyeCol: 2, lipCol: 4 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 1 }, shoes: { id: 'ballet-flats', col: 1 } }, [20.6, -1.5], -90, (q) => { let n = 1; let i = 0; const at: [number, number][] = [[14.6, -1.2], [20.4, 2.2], [22.6, -2]]; p.each((dt) => { if (!q.walking && !q.sitting && (n -= dt) < 0) { n = 5 + Math.random() * 6; q.go(p.grid, at[i++ % 3]!); } }); });
  if (import.meta.env.DEV) Object.assign(window as unknown as Record<string, unknown>, { fe: { cruise, tower } });
};
export default code;
