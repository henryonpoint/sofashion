import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import type { Part } from '../game/types';
import { behind } from '../game/homes';
import { store } from '../store';
import { buildProp } from '../view/build';
import { poster } from '../world/covers';
import { Fx } from '../world/fx';
import { carryOn, subwayStairs } from '../world/stairs';
import { Car } from '../world/traffic';
import type { PlaceCode } from '../world/world';

const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const cap = (c: string): Part[] => [{ s: 'ball', d: [0.07], c, n: 12 }, { s: 'cyl', d: [0.072, 0.02], p: [0, 0.06, 0], c: 'white', n: 12 }];
const flower = (c: string): Part[] => [{ s: 'cyl', d: [0.008, 0.26], c: 'leaf', n: 5 }, { s: 'flat', d: [0.16, 0.16, 0.03], p: [0, 0.3, 0], shape: 'flower', c, n: 4 }, { s: 'ball', d: [0.03, 0.03, 0.02], p: [0, 0.27, 0.02], c: 'yellow', n: 8 }];
const cone = (c: string): Part[] => [{ s: 'cone', d: [0.05, 0.15], e: [180, 0, 0], c: '#f0b46a', n: 12 }, { s: 'ball', d: [0.062], p: [0, 0.12, 0], c, n: 12 }, { s: 'ball', d: [0.05], p: [0, 0.21, 0], c: 'cream', n: 12 }, { s: 'ball', d: [0.014], p: [0, 0.305, 0], c: 'red', n: 6 }];
const donut = (c: string): Part[] => [{ s: 'torus', d: [0.065, 0.034], p: [0, 0.1, 0], c: '#e0a060', n: 16 }, { s: 'torus', d: [0.065, 0.032], p: [0, 0.1, 0.012], c, n: 16 }, { s: 'ball', d: [0.008], p: [0.05, 0.12, 0.04], c: 'white', n: 5 }, { s: 'ball', d: [0.008], p: [-0.04, 0.15, 0.04], c: 'yellow', n: 5 }, { s: 'ball', d: [0.008], p: [-0.05, 0.06, 0.04], c: 'sky', n: 5 }];
const cocoa: Part[] = [{ s: 'cyl', d: [0.05, 0.14, 0.065], c: 'red', n: 14 }, { s: 'box', d: [0.02, 0.1, 0.004], p: [0, 0.02, 0.06], c: 'white', r: 0 }, { s: 'cyl', d: [0.058, 0.01], p: [0, 0.135, 0], c: '#7a4632', n: 14 }, { s: 'box', d: [0.035, 0.03, 0.035], p: [0.015, 0.14, 0.01], c: 'white', r: 0.008 }, { s: 'box', d: [0.03, 0.03, 0.03], p: [-0.022, 0.138, -0.01], c: 'blush', r: 0.008 }];
let hats = 0; // How far the snow person has been dressed, kept while the game is open.

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const season = store.get().season; const own: THREE.Group[] = [];
  const add = (parts: Part[], x: number, y: number, z: number, col?: string[]): THREE.Group => { const o = buildProp({ parts, col }); o.position.set(x, y, z); root.add(o); own.push(o); return o; };
  const item = (use: string, col: string[]): THREE.Group => { const o = buildProp({ use, col }); root.add(o); own.push(o); return o; };
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); });

  subwayStairs(w, p, [13.7, 2.05], 'street'); // p.on('down') is in there
  carryOn(p, fx); // Whatever she bought is still in her hand.
  // Her newest magazine cover, as high as a house, on the fashion tower.
  const cover = poster(p, 2.4, 3.2); cover.mesh.position.set(-33.2, 5.8, -2.2); root.add(cover.mesh); void cover.show(0);
  // Her front door: with more than one home in the building she picks which one.
  p.on('go:home.door', () => { sfx.pop(); if (behind('street.home', store.get()).length > 1) w.sheet('homes'); else void w.go('home.door'); });

  // Traffic: two cars on the road in front, one crossing far down the side street.
  const cars = [{ o: item('car-round', ['#ff8f7a', '#fff0dc']), z: 7.1, v: 4.2, x: -20 }, { o: item('car-taxi', ['#ffc62e']), z: 7.1, v: 4.2, x: 24 }, { o: item('car-van', ['#9a8ae6', '#fff4f8']), z: -22, v: -3.2, x: 14 }];
  for (const c of cars) if (c.v < 0) c.o.rotation.y = Math.PI;
  const near = cars.filter((c) => c.z > 0).map((c) => new Car(c, 1.5, 0.75)); p.each((dt, t) => { for (const q of near) q.update(w, dt, near); for (const c of cars) { const far = c.z < 0; if (far) c.x += c.v * dt; const lim = far ? 12 : 70; const mid = far ? 5.75 : 14; if (c.x > mid + lim) c.x = mid - lim; if (c.x < mid - lim) c.x = mid + lim; c.o.position.set(c.x, Math.abs(Math.sin(t * 7 + c.v)) * 0.015, c.z); } });

  // The ambulance at the hospital: its two lights blink softly, with a small tune. Never a siren.
  const beacons = ['beacon0', 'beacon1'].map((id) => p.built.props.get(id)); let blink = 0; p.on('ambulance', (t) => { blink = 3.2; [523, 659, 784, 659, 784].forEach((f, i) => setTimeout(() => tone(f, f, 0.22, 0.05, 'triangle'), i * 190)); fx.jump(p.built.props.get('ambulance'), 0.05); fx.burst([t.at[0], 2.1, t.at[2]], { n: 14, up: 0.9, out: 0.8, cols: ['#ff9d94', '#ffe08a', '#fffaf4'] }); w.me.act('wave', 1.4); w.say(w.me, ['hp-ambulance', 'heart'], 1.6); });
  p.each((dt, t) => { if (blink <= 0) return; blink -= dt; beacons.forEach((o, i) => o?.scale.setScalar(blink > 0 ? 1 + 0.35 * Math.max(0, Math.sin(t * 11 + i * Math.PI)) : 1)); });

  // Birds that sail over the roofs.
  const flock = [0, 1, 2].map((i) => add([{ s: 'ball', d: [0.05, 0.05, 0.16], c: 'white', n: 8 }, { s: 'ball', d: [0.26, 0.015, 0.08], p: [0.24, 0.05, 0], c: '#e8ecfb', n: 8, g: 'r' }, { s: 'ball', d: [0.26, 0.015, 0.08], p: [-0.24, 0.05, 0], c: '#e8ecfb', n: 8, g: 'l' }], i, 9, -6));
  p.each((_, t) => flock.forEach((o, i) => { const k = ((t * 1.1 + i * 1.6 + 8) % 80) - 40; o.position.set(k, 7.6 + Math.sin(t * 0.7 + i) * 0.3 + i * 0.3, -4.5 - i * 0.7); o.rotation.y = Math.PI / 2; for (const c of o.children) if (c.userData.g) c.rotation.z = (c.userData.g === 'r' ? 1 : -1) * Math.sin(t * 9 + i * 2) * 0.5; }));

  // Pigeons by the corner: they scatter when she is near and come back later.
  const birds = [0, 1, 2, 3, 4].map((i) => ({ o: add([{ s: 'ball', d: [0.075, 0.07, 0.12], p: [0, 0.05, 0], c: ['#a9b8e8', '#f7f2f6', '#c9b8e8'][i % 3]!, n: 10 }, { s: 'ball', d: [0.045], p: [0, 0.14, 0.08], c: ['#7f8fd0', '#f7f2f6', '#9a86c8'][i % 3]!, n: 8 }, { s: 'cone', d: [0.015, 0.05], p: [0, 0.16, 0.13], e: [90, 0, 0], c: 'orange', n: 5 }, { s: 'ball', d: [0.05, 0.012, 0.09], p: [0, 0.1, -0.12], c: '#8a93c8', n: 6 }, { s: 'cyl', d: [0.006, 0.06], p: [0.03, 0, 0], c: 'orange', n: 4, mir: 'x' }], 0, 0, 0), x: 5.2 + i * 0.42, z: 0.2 + (i * 7 % 5) * 0.14, ry: i * 1.9, up: 0 }));
  let gone = 0; const scatter = (): void => { if (gone > 0) return; gone = 9; [0, 1, 2].forEach((i) => setTimeout(() => sfx.tap(), i * 70)); };
  p.each((dt, t) => {
    if (gone > 0) gone -= dt; else if (Math.hypot(w.me.x - 6, w.me.z - 0.4) < 1.1) scatter();
    birds.forEach((b, i) => { b.up += ((gone > 1.5 ? 1 : 0) - b.up) * (1 - Math.exp(-dt * (gone > 1.5 ? 2.2 : 1.2))); b.o.position.set(b.x + b.up * (i - 2) * 1.6, b.up * (6 + i), b.z - b.up * 3); b.o.rotation.y = b.ry; b.o.children[0]!.rotation.x = gone > 0 ? Math.sin(t * 30 + i) * 0.2 : Math.max(0, Math.sin(t * 2.6 + i * 2)) * 0.5; });
  });
  p.on('birds', (t) => { scatter(); fx.burst(fx.mid(t), { cols: ['#f7f2f6', '#a9b8e8'], n: 14, fall: 1.4, secs: 1.8 }); fx.secret('street-birds', fx.mid(t)); });

  // Painted wings: she steps in front, the wall glitters, a camera flashes.
  p.on('wings', (t) => { w.me.act('cheer', 2.6); w.focus = { at: new THREE.Vector3(t.at[0], 1.35, -2), tall: 3.3, wide: 2.8, pitch: 4 }; const c = ['#ff8fb8', '#ffb35c', '#ffd95e', '#7fd6b8', '#6fbdf5', '#cdb1ff']; for (const s of [-1, 1]) fx.burst([t.at[0] + s * 0.8, 1.7, -1.9], { cols: c, n: 24, fall: 1.6, secs: 1.9, up: 1.6 }); sfx.shuffle(); setTimeout(() => { sfx.snip(); w.say(w.me, ['t-camera', 'heart']); }, 700); const me = [w.me.x, w.me.z]; let n = 2.8; p.each((dt) => { if (n > 0 && ((n -= dt) <= 0 || Math.hypot(w.me.x - me[0]!, w.me.z - me[1]!) > 0.2)) { n = 0; w.focus = null; } }); });

  // The cart changes with the season; every treat is free.
  p.on('cart', (t) => {
    if (season === 'spring') { fx.hold({ parts: flower(pick(['hot', 'yellow', 'lilac', 'orange'])) }, 9, false); w.say(w.me, ['t-flowers', 'heart']); } else fx.hold({ parts: season === 'summer' ? cone(pick(['pink', 'mint', 'lilac', '#8a5a44'])) : season === 'autumn' ? donut(pick(['pink', '#7a4632', 'lilac'])) : cocoa }, 8);
    sfx.ding(); fx.burst([t.at[0], 1.4, t.at[2] + 0.5], { n: 12, up: 1.8 });
  });

  // Capsule machine: a surprise in a coloured ball.
  let out: THREE.Group | null = null; p.on('capsule', (t) => { fx.jump(p.built.props.get('capsule')); sfx.shuffle(); w.busy = true; setTimeout(() => { if (w.place !== p) return; w.busy = false; const c = pick(['#ff5a92', '#ffd95e', '#6fbdf5', '#7fd6b8', '#cdb1ff']); out?.removeFromParent(); out = null; fx.hold({ parts: cap(c) }, 5, false); fx.burst([t.at[0], 0.5, t.at[2] + 0.5], { cols: [c, '#ffffff'], n: 18 }); sfx.sparkle(); w.say(w.me, [pick(['t-duck', 't-cat', 't-crab', 'star', 't-gift', 't-shell', 't-donut']), 'heart']); }, 550); });
  p.on('mail', (t) => { const m = p.built.props.get('mailbox'); fx.jump(m); sfx.drop(); setTimeout(() => { sfx.sparkle(); fx.burst(fx.mid(t), { cols: ['#ff5a92', '#ffd0e2', '#ffffff'], n: 14 }); w.say(w.me, ['t-letter', 'heart']); }, 350); });
  p.on('cafe-seat', () => { sfx.pop(); w.me.sit([-2.6, 0.48, -0.79], 60); fx.hold({ use: 'boba', col: ['#ffd0e2', '#ff5a92'] }, 9); w.say(w.me, ['t-latte', 'heart']); });

  // Hydrant: a fan of water with a rainbow of drops.
  let water = 0; p.on('hydrant', (t) => { water = 2.6; sfx.splash(); fx.jump(p.built.props.get('hydrant')); fx.secret('street-hydrant', fx.mid(t)); });
  p.each((dt) => { if (water <= 0) return; water -= dt; fx.burst([9.9, 0.5, 2.0], { n: 5, up: 4.2, out: 1.6, cols: season === 'winter' ? ['#ffffff', '#dff0ff'] : ['#8fe0ff', '#bfeaff', '#ffffff', '#ffc2da', '#fff0a8'], secs: 1, size: 0.08 }); });

  // The cat on the window sill at home.
  const cat = add([{ s: 'ball', d: [0.17, 0.13, 0.13], c: '#f5a65a', n: 14 }, { s: 'ball', d: [0.115, 0.105, 0.1], p: [0.15, 0.13, 0.04], c: '#f5a65a', n: 14, g: 'head' }, { s: 'cone', d: [0.04, 0.08], p: [0.09, 0.3, 0.04], c: '#e0853c', n: 4, g: 'head' }, { s: 'cone', d: [0.04, 0.08], p: [0.21, 0.3, 0.04], c: '#e0853c', n: 4, g: 'head' }, { s: 'ball', d: [0.013, 0.016, 0.01], p: [0.11, 0.23, 0.135], c: 'ink', n: 6, g: 'head' }, { s: 'ball', d: [0.013, 0.016, 0.01], p: [0.19, 0.23, 0.135], c: 'ink', n: 6, g: 'head' }, { s: 'ball', d: [0.05, 0.03, 0.03], p: [0.15, 0.17, 0.12], c: 'cream', n: 8, g: 'head' }, { s: 'tube', d: [0.03], pts: [[-0.15, 0.06, 0.05], [-0.26, 0, 0.12], [-0.24, -0.16, 0.14], [-0.17, -0.24, 0.13]], c: '#e0853c', g: 'tail', n: 4 }], -22.05, 1.1, -2.02);
  let purr = 0; p.on('cat', (t) => { purr = 2; sfx.meow(); fx.jump(cat, 0.14); w.say(new THREE.Vector3(-22.05, 1.75, -2), ['heart']); fx.secret('street-cat', fx.mid(t)); });
  p.each((dt, t) => { purr = Math.max(0, purr - dt); for (const c of cat.children) if (c.userData.g === 'tail') c.rotation.z = Math.sin(t * (purr ? 7 : 1.6)) * 0.12; else if (c.userData.g === 'head') c.rotation.z = Math.sin(t * 0.8) * 0.05; });

  // A shop-window dress that changes colour when nobody is looking.
  let look = 0; const gowns = [['hot', '#ffd95e'], ['#7fd6b8', 'white'], ['violet', 'gold'], ['orange', 'pink'], ['#3f6fd8', 'white']];
  const gown = (): THREE.Group => add([{ s: 'cone', d: [0.3, 0.85], p: [0, 0.24, 0], c: 'a', n: 14 }, { s: 'cyl', d: [0.11, 0.38, 0.155], p: [0, 0.85, 0], c: 'a', n: 12 }, { s: 'flat', d: [0.3, 0.22, 0.05], p: [0, 0.95, 0.14], shape: 'bow', c: 'b', n: 5 }], -14.0, 0.66, -2.08, gowns[look]); let frock = gown();
  p.on('dummy', (t) => { look = (look + 1) % gowns.length; frock.removeFromParent(); frock = gown(); frock.rotation.y = 0; let s = 0; p.each((dt) => { if (s < 1) { s += dt * 1.4; frock.rotation.y = Math.min(1, s) * Math.PI * 2; } }); sfx.shuffle(); fx.burst([-14, 1.5, -1.7], { n: 20, fall: 2 }); fx.secret('street-dress', fx.mid(t)); });

  if (season === 'winter') {
    const o = add([{ s: 'ball', d: [0.42, 0.38, 0.4], c: '#f7faff', n: 18 }, { s: 'ball', d: [0.31, 0.28, 0.3], p: [0, 0.62, 0], c: '#ffffff', n: 16 }, { s: 'ball', d: [0.23, 0.22, 0.22], p: [0, 1.06, 0], c: '#ffffff', n: 16 }, { s: 'cone', d: [0.035, 0.2], p: [0, 1.18, 0.29], e: [90, 0, 0], c: 'orange', n: 8 }, { s: 'ball', d: [0.026], p: [0.085, 1.3, 0.18], c: 'ink', n: 8, mir: 'x' }, { s: 'ball', d: [0.045, 0.025, 0.02], p: [0.13, 1.19, 0.175], c: 'blush', n: 8, mir: 'x' }, { s: 'tube', d: [0.012], pts: [[-0.07, 1.17, 0.2], [0, 1.135, 0.215], [0.07, 1.17, 0.2]], c: 'ink', n: 4 }, { s: 'tube', d: [0.02], pts: [[0.26, 0.95, 0], [0.5, 1.12, 0.05], [0.66, 1.3, 0.04]], c: 'woodd', n: 3 }, { s: 'tube', d: [0.02], pts: [[-0.26, 0.95, 0], [-0.5, 1.02, 0.08], [-0.62, 0.85, 0.12]], c: 'woodd', n: 3 }, { s: 'ball', d: [0.025], p: [0, 0.72, 0.29], c: 'ink', n: 6, rep: [3, 0, 0.13, -0.01] }], -24.3, 0, 0.9);
    p.grid.block(-24.3, 0.9, 0.8, 0.7); const wear: Part[][] = [
      [{ s: 'torus', d: [0.235, 0.06], p: [0, 1.07, 0], e: [90, 0, 0], c: 'hot', n: 20 }, { s: 'box', d: [0.12, 0.34, 0.05], p: [0.13, 0.72, 0.29], e: [8, 0, 6], c: 'hot', r: 0.02 }, { s: 'box', d: [0.12, 0.04, 0.055], p: [0.13, 0.78, 0.295], c: 'yellow', r: 0 }],
      [{ s: 'cyl', d: [0.32, 0.03], p: [0, 1.4, 0], c: '#35285c', n: 20 }, { s: 'cyl', d: [0.2, 0.28], p: [0, 1.42, 0], c: '#35285c', n: 18 }, { s: 'cyl', d: [0.205, 0.07], p: [0, 1.44, 0], c: 'hot', n: 18 }, { s: 'flat', d: [0.16, 0.16, 0.03], p: [0.12, 1.49, 0.18], shape: 'flower', c: 'yellow', n: 4 }],
      [{ s: 'torus', d: [0.075, 0.014], p: [0.09, 1.325, 0.21], c: 'gold', n: 16, mir: 'x' }, { s: 'box', d: [0.05, 0.015, 0.015], p: [0, 1.32, 0.22], c: 'gold', r: 0 }],
      [{ s: 'ball', d: [0.07, 0.06, 0.07], p: [0.68, 1.26, 0.04], c: 'mint', n: 8 }, { s: 'ball', d: [0.07, 0.06, 0.07], p: [-0.64, 0.78, 0.13], c: 'mint', n: 8 }, { s: 'flat', d: [0.3, 0.2, 0.05], p: [0, 0.96, 0.27], shape: 'bow', c: 'yellow', n: 5 }],
    ];
    const bits = wear.map((q) => { const g = buildProp({ parts: q }); o.add(g); return g; }); const dress = (): void => bits.forEach((b, i) => { b.visible = i < hats; }); dress();
    p.on('snowman', () => { hats = hats >= wear.length ? 0 : hats + 1; dress(); fx.jump(o, 0.12); sfx.pop(); fx.burst([-24.3, 1.4, 1.1], { cols: ['#ffffff', '#dbe8fb'], n: 18 }); if (hats === wear.length) { sfx.sparkle(); w.me.act('cheer'); w.say(w.me, ['t-snowman', 'heart']); } });
  }
  if (season === 'autumn') {
    // A heap of leaves that flies up when she runs through it.
    const cols = ['#f0954a', '#dd6f4a', '#ffc94d', '#c9553f']; const heap = add(Array.from({ length: 60 }, (_, i): Part => { const r = Math.sqrt(i / 60) * 0.95; const a = i * 2.4; return { s: 'ball', d: [0.13, 0.025, 0.08], p: [Math.cos(a) * r, 0.42 * (1 - r * r) * 0.95, Math.sin(a) * r * 0.75], e: [(i * 37) % 40 - 20, i * 47, (i * 53) % 40 - 20], c: cols[i % 4]!, n: 6 }; }), -24.2, 0, 0.8);
    let full = 1; const kick = (): void => { full = 0; sfx.shuffle(); fx.burst([-24.2, 0.3, 0.8], { cols, n: 60, up: 3.4, out: 2.2, fall: 3, size: 0.15, secs: 2 }); };
    p.on('leaves', () => { kick(); w.me.act('cheer', 1.4); w.say(w.me, ['autumn', 'laugh']); }); p.each((dt) => { full = Math.min(1, full + dt * 0.22); heap.scale.set(1, Math.max(0.12, full), 1); if (full > 0.9 && w.me.walking && Math.hypot(w.me.x + 24.2, w.me.z - 0.8) < 0.6) kick(); });
  }
  if (season === 'spring') p.on('pick', (t) => { fx.hold({ parts: flower(pick(['hot', 'yellow', 'white', 'lilac'])) }, 10, false); sfx.pop(); fx.burst(fx.mid(t), { cols: ['#ffb7d2', '#ffe3ee'], n: 16, fall: 1.5, secs: 1.8 }); w.say(w.me, ['spring', 'heart']); });
  if (season === 'summer') {
    // A bubble machine on a little stand.
    const m = add([{ s: 'cyl', d: [0.2, 0.5, 0.16], c: 'mint', n: 14 }, { s: 'box', d: [0.42, 0.34, 0.34], p: [0, 0.5, 0], c: 'hot', r: 0.08 }, { s: 'torus', d: [0.11, 0.025], p: [0, 0.68, 0.19], c: 'yellow', n: 16 }, { s: 'ball', d: [0.05], p: [0.12, 0.84, 0], c: 'yellow', n: 8 }], -24.3, 0, 0.9); p.grid.block(-24.3, 0.9, 0.45, 0.45);
    let blow = 0; let wait = 0; p.on('bubbles', () => { blow = 3; sfx.pop(); fx.jump(m); w.me.act('dance', 2.8); w.say(w.me, ['t-bubbles', 'laugh']); });
    p.each((dt) => { blow = Math.max(0, blow - dt); if ((wait -= dt) < 0) { wait = blow ? 0.05 : 0.7; fx.burst([-24.3, 0.75, 1.15], { ring: true, n: 1, cols: ['#8fe0ff', '#ffc2da', '#cdb1ff', '#bff5e0'], up: 1.2, out: 1, fall: -0.15, secs: 3.4, size: 0.22 }); } });
  }
};
export default code;
