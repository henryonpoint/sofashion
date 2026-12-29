import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { colorsOf, herPieces, toItem } from '../game/pieces';
import '../game/pieces-build';
import { STARTERS } from '../game/pieces-ideas';
import type { Part } from '../game/types';
import { store } from '../store';
import { carDef, CARS } from '../game/cars';
import { buildProp } from '../view/build';
import { buildTraffic } from '../view/cars';
import { world as light } from '../view/material';
import { Fx } from '../world/fx';
import { tower } from '../world/tower';
import { trail } from '../world/trail';
import { carryOn, subwayStairs } from '../world/stairs';
import { Car } from '../world/traffic';
import type { PlaceCode } from '../world/world';

const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const HUES = ['#ff5a92', '#ffd95e', '#6fc8ff', '#7fd6b8', '#c58bff', '#ff9d4d'];
/** A balloon on a string, the knot at the origin. */
const balloon = (kind: number, c: string, y = 0): Part[] => [
  { s: 'cone', d: [0.035, 0.05], p: [0, y - 0.03, 0], c, n: 6 },
  ...(kind === 1 ? [{ s: 'flat', d: [0.42, 0.42, 0.16], p: [0, y + 0.2, 0], shape: 'heart', c } as Part] : kind === 2 ? [{ s: 'flat', d: [0.46, 0.46, 0.15], p: [0, y + 0.22, 0], shape: 'star', c } as Part] : [{ s: 'ball', d: [0.19, 0.22, 0.19], p: [0, y, 0], c, n: 16 } as Part]),
  { s: 'ball', d: [0.03, 0.05, 0.02], p: [-0.08, y + 0.28, 0.15], e: [0, 0, -30], c: '#fff6fa', n: 6 },
];
const HORSE: Part[] = [
  { s: 'ball', d: [0.36, 0.19, 0.17], p: [0, 0.42, 0], c: 'gold', n: 16 }, { s: 'cap', d: [0.11, 0.5], p: [0.3, 0.55, 0], e: [0, 0, -28], c: 'gold', n: 10 }, { s: 'ball', d: [0.17, 0.1, 0.09], p: [0.47, 0.88, 0], e: [0, 0, -22], c: 'gold', n: 12 }, { s: 'cone', d: [0.03, 0.1], p: [0.38, 1.04, 0.04], c: 'gold', n: 5, mir: 'z' },
  { s: 'cap', d: [0.045, 0.42], p: [0.24, 0.12, 0.08], e: [0, 0, 28], c: 'gold', n: 6 }, { s: 'cap', d: [0.045, 0.42], p: [0.32, 0.14, -0.08], e: [0, 0, 50], c: 'gold', n: 6 }, { s: 'cap', d: [0.045, 0.42], p: [-0.28, 0.1, 0.08], e: [0, 0, -24], c: 'gold', n: 6 }, { s: 'cap', d: [0.045, 0.42], p: [-0.34, 0.12, -0.08], e: [0, 0, -40], c: 'gold', n: 6 },
  { s: 'tube', d: [0.05], pts: [[-0.34, 0.68, 0], [-0.52, 0.72, 0], [-0.6, 0.5, 0], [-0.56, 0.32, 0]], c: 'hot', n: 4 }, ...[0, 1, 2, 3].map((i): Part => ({ s: 'ball', d: [0.07, 0.08, 0.05], p: [0.17 + i * 0.055, 0.66 + i * 0.11, 0], c: 'hot', n: 8 })),
  { s: 'ball', d: [0.17, 0.08, 0.185], p: [-0.03, 0.7, 0], c: '#fff4f8', n: 12 }, { s: 'ball', d: [0.12, 0.08, 0.15], p: [-0.03, 0.75, 0], c: 'hot', n: 12 }, { s: 'ball', d: [0.018, 0.022, 0.015], p: [0.51, 0.99, 0.085], c: 'ink', n: 6, mir: 'z' },
];

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); trail(w, p, fx); const root = p.built.root; const season = store.get().season; const own: THREE.Group[] = []; const winter = season === 'winter';
  const add = (parts: Part[], x: number, y: number, z: number): THREE.Group => { const o = buildProp({ parts }); o.position.set(x, y, z); root.add(o); own.push(o); for (const c of o.children) if (c.userData.g === 'halo') c.renderOrder = 4; return o; };
  // The dream car in the window of the showroom: the light shape that traffic uses, shared, so nothing to free.
  const dream = CARS.find((c) => c.id === 'comet') ?? carDef('riviera'); const star = buildTraffic(dream.id, dream.look.a ?? '#d8342f'); star.position.set(35.15, 0.54, -3.6); star.rotation.y = 1.32; star.scale.setScalar(3.7 / dream.size[0]); p.built.root.add(star);
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); });
  const wait: { t: number; f: () => void }[] = []; const later = (t: number, f: () => void): void => { wait.push({ t, f }); };
  p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });

  subwayStairs(w, p, [-18.6, 2.05], 'avenue'); // p.on('down') is in there
  carryOn(p, fx); tower(w, p); // p.on('tower') is in there

  // The tram glides past on its strip of grass and rings when she is near.
  const body = '#ff8fb0'; const tram = add([
    { s: 'box', d: [7.4, 1.0, 1.7], p: [0, 0.35, 0], c: body, r: 0.25 }, { s: 'box', d: [7.2, 1.25, 1.6], p: [0, 1.2, 0], c: '#fff4ea', r: 0.3 }, { s: 'box', d: [6.9, 0.16, 1.5], p: [0, 2.42, 0], c: body, r: 0.08 }, { s: 'box', d: [7.46, 0.1, 1.74], p: [0, 1.12, 0], c: 'gold', r: 0.03 },
    ...[-2.7, -1.35, 1.35, 2.7].map((x): Part => ({ s: 'box', d: [1.05, 0.78, 1.64], p: [x, 1.4, 0], c: '#ffe2a0', r: 0.1, g: 'pane' })), { s: 'box', d: [0.12, 0.8, 1.3], p: [3.57, 1.38, 0], c: '#ffe2a0', r: 0.05, g: 'pane', mir: 'x' },
    ...[-0.36, 0.36].map((x): Part => ({ s: 'box', d: [0.64, 1.6, 1.66], p: [x, 0.55, 0], c: '#ffd0dc', r: 0.06 })), ...[-0.36, 0.36].map((x): Part => ({ s: 'box', d: [0.42, 0.9, 1.7], p: [x, 1.12, 0], c: '#ffe2a0', r: 0.06, g: 'pane' })),
    { s: 'flat', d: [0.5, 0.46, 0.06], p: [-2.0, 0.78, 0.86], shape: 'heart', c: '#fff4ea' }, { s: 'flat', d: [0.5, 0.46, 0.06], p: [2.0, 0.78, 0.86], shape: 'heart', c: '#fff4ea' },
    { s: 'ball', d: [0.06, 0.12, 0.14], p: [3.68, 0.62, 0.5], c: '#fff6cf', g: 'glow', n: 10, mir: 'z' }, { s: 'cyl', d: [0.26, 1.5], p: [2.3, -0.55, 0], e: [90, 0, 0], c: '#4b3a66', n: 14, mir: 'x' }, { s: 'box', d: [6.4, 0.2, 1.5], p: [0, 0.2, 0], c: '#4b3a66', r: 0.05 },
    { s: 'tube', d: [0.03], pts: [[-0.5, 2.55, 0], [0, 3.0, 0], [0.5, 2.55, 0]], c: '#4b3a66', n: 3 }, { s: 'box', d: [0.06, 0.05, 1.2], p: [0, 3.0, 0], c: '#4b3a66', r: 0 }, { s: 'halo', d: [2.6, 1.2], p: [0, 1.7, 1.0], c: '#ffb95e', g: 'halo', n: 16 }, { s: 'halo', d: [1.6, 0.9], p: [4.6, 0.12, 0.4], e: [-90, 0, 0], c: '#ffe9a8', g: 'halo', n: 14 },
  ], -46, 0, 5.55);
  const ride = { x: -34, z: 5.55, v: 4.4 }; const rail = new Car(ride, 3.8, 0.9); let rung = false; p.each((dt, t) => { rail.update(w, dt); if (ride.x > 78) { ride.x = -46; rung = false; } const tx = ride.x; tram.position.x = tx; tram.position.y = Math.sin(t * 9) * 0.008; tram.visible = tx < 70; if (!rung && tx > w.me.x - 6 && tx < w.me.x) { rung = true; sfx.ding(); later(0.22, sfx.ding); } });

  // Fountain: arcs of water that breathe, and sparkle where they land. In winter it is frozen and glitters.
  const FX = -3.75; const FZ = -5.1; const FK = 0.84; if (!winter) {
    const arc = (r0: number, y0: number, r1: number, y1: number, up: number, n: number, off: number, a: number): Part[] => Array.from({ length: n }, (_, i): Part => { const q = (i / n) * Math.PI * 2 + off; const s = Math.sin(q); const c = Math.cos(q); return { s: 'tube', d: [a], pts: [0, 0.25, 0.5, 0.75, 1].map((k) => { const r = r0 + (r1 - r0) * k; return [s * r, y0 + (y1 - y0) * k + up * 4 * k * (1 - k), c * r]; }), c: '#dff6ff', g: 'glass', n: 2 }; });
    const lo = add(arc(0.86, 1.42, 1.45, 0.52, 0.18, 12, 0, 0.03), FX, 0, FZ); const hi = add(arc(0.42, 2.14, 0.78, 1.42, 0.16, 8, 0.2, 0.024), FX, 0, FZ); const out = add(arc(1.6, 0.55, 0.95, 0.55, 0.95, 8, 0.39, 0.026), FX, 0, FZ); for (const o of [lo, hi, out]) o.scale.setScalar(FK);
    let gap = 0; p.each((dt, t) => {
      out.scale.y = FK * (1 + Math.sin(t * 1.3) * 0.18); lo.rotation.y = Math.sin(t * 0.6) * 0.06; hi.rotation.y = -t * 0.1; if (Math.abs(w.me.x - FX) > 9 || (gap -= dt) > 0) return; gap = 0.05; const a = Math.random() * 6.283; const near = Math.random() < 0.5;
      const r = (near ? 1.45 : 0.95) * FK; fx.burst([FX + Math.sin(a) * r, 0.47, FZ + Math.cos(a) * r], { n: 2, up: 1.1, out: 0.35, fall: 6, secs: 0.5, size: 0.055, cols: ['#ffffff', '#c9f0ff', '#a9e2ff'] });
    });
  } else {
    const ice = add([...Array.from({ length: 22 }, (_, i): Part => { const q = i * 2.399; const r = i % 2 ? 0.98 : 0.52; const y = i % 2 ? 1.42 : 2.1; const h = 0.18 + (i * 7 % 5) * 0.06; return { s: 'cone', d: [0.04, h], p: [Math.sin(q) * r, y - h, Math.cos(q) * r], e: [180, 0, 0], c: '#e4f6ff', n: 5 }; }), { s: 'cyl', d: [1.72, 0.03], p: [0, 0.52, 0], c: '#dff2ff', n: 28 }, { s: 'cyl', d: [0.88, 0.03], p: [0, 1.42, 0], c: '#dff2ff', n: 20 }], FX, 0, FZ); ice.scale.setScalar(FK);
    let gap = 0; p.each((dt) => { if (!ice || Math.abs(w.me.x - FX) > 9 || (gap -= dt) > 0) return; gap = 0.22; const a = Math.random() * 6.283; const r = Math.random() * 1.6; fx.burst([FX + Math.sin(a) * r, 0.6 + Math.random() * 1.6, FZ + Math.cos(a) * r * 0.8], { n: 1, up: 0.2, out: 0.1, fall: 0.1, secs: 1.1, size: 0.07, cols: ['#ffffff'] }); });
  }
  // A wish: the coin spins through the air.
  const coin = add([{ s: 'cyl', d: [0.09, 0.025], p: [0, -0.012, 0], c: 'gold', n: 16 }], 0, -5, 0); let fly = -1; const from = new THREE.Vector3();
  p.on('wish', () => { if (fly >= 0) return; w.me.act('wave', 1.2); sfx.pick(); from.copy(w.me.doll.group.position).add(new THREE.Vector3(0.15, 1.15, -0.2)); fly = 0; });
  p.each((dt) => {
    if (fly < 0) return; fly += dt * 1.15; const k = Math.min(1, fly); coin.position.set(from.x + (FX + 0.2 - from.x) * k, from.y + (0.6 - from.y) * k + Math.sin(k * Math.PI) * 1.3, from.z + (FZ + 1.05 - from.z) * k); coin.rotation.set(fly * 16, 0, fly * 4);
    if (fly >= 1) { fly = -1; coin.position.y = -5; if (winter) sfx.ding(); else sfx.splash(); const at: [number, number, number] = [FX + 0.2, 0.6, FZ + 1.1]; fx.burst(at, { n: 26, up: 2.8, out: 1, cols: ['#ffffff', '#bfeaff', '#ffd95e'] }); later(0.35, () => { sfx.sparkle(); fx.burst([FX, 3, FZ], { n: 30, up: 1.6, out: 1.8, fall: 1.6, secs: 2, cols: ['#ffd95e', '#fff3c4', '#ffc2da'] }); w.say(w.me, [pick(['star', 'heart', 's-cake', 't-cat', 't-dress', 's-sofa']), 'heart']); fx.secret('avenue-wish', [FX, 1.6, FZ + 1.6]); }); }
  });

  // The star in the pavement: a spotlight, flashes and paper stars.
  p.on('star', (t) => {
    w.me.act('cheer', 2.8); w.focus = { at: new THREE.Vector3(0, 1.45, 0), tall: 4.4, wide: 3, pitch: 6 }; sfx.star(); const me = [w.me.x, w.me.z] as const; let n = 3;
    [0.3, 0.7, 1.1, 1.6].forEach((s, i) => later(s, () => { sfx.snip(); fx.burst([i % 2 ? 1.2 : -1.2, 1.5 + (i % 3) * 0.4, 1.2], { n: 3, up: 0.1, out: 0.1, fall: 0, secs: 0.22, size: 0.7, cols: ['#ffffff'] }); })); for (const s of [-1, 1]) fx.burst([s * 1.1, 0.4, 0.4], { n: 34, up: 5.4, out: 1.1, fall: 4, secs: 2, cols: HUES }); w.say(w.me, ['t-camera', 'star']); fx.secret('avenue-star', fx.mid(t));
    p.each((dt) => { if (n > 0 && ((n -= dt) <= 0 || Math.hypot(w.me.x - me[0], w.me.z - me[1]) > 0.2)) { n = 0; w.focus = null; } });
  });

  // Balloons: a bunch over the cart, one for her, and after a while it sails away.
  const bunch = add(Array.from({ length: 9 }, (_, i): Part[] => { const a = i * 2.4; const r = 0.16 + 0.12 * Math.sqrt(i); const x = Math.sin(a) * r * 1.5; const y = 0.75 + Math.cos(a) * r * 1.1 + 0.2; return [...balloon(i % 3, HUES[i % 6]!, 0).map((q): Part => ({ ...q, p: [(q.p?.[0] ?? 0) + x, (q.p?.[1] ?? 0) + y, (q.p?.[2] ?? 0) + Math.cos(i * 1.7) * 0.2] })), { s: 'tube', d: [0.006], pts: [[0, 0, 0], [x * 0.5, y * 0.55, 0], [x, y - 0.03, 0]], c: '#fff4f8', n: 2 }]; }).flat(), 5.35, 2.35, -1.2);
  let give = 0; const gone: { o: THREE.Group; t: number }[] = []; let mine: Part[] | null = null; let left = 0;
  p.each((dt, t) => { bunch.rotation.z = Math.sin(t * 0.9) * 0.06; if (left > 0 && (left -= dt) <= 0 && mine) { const at = w.me.doll.group.position; gone.push({ o: add(mine, at.x + 0.3, at.y + 0.8, at.z), t: 0 }); mine = null; } for (const g of [...gone]) { g.t += dt; g.o.position.y += dt * (0.5 + g.t * 0.35); g.o.position.x += Math.sin(g.t * 1.6) * dt * 0.4; if (g.t > 9) { g.o.visible = false; gone.splice(gone.indexOf(g), 1); } } });
  p.on('balloon', () => { const c = HUES[give % 6]!; mine = [...balloon(give % 3, c, 0.95), { s: 'tube', d: [0.007], pts: [[0, 0, 0], [0.04, 0.4, 0], [-0.02, 0.7, 0], [0, 0.93, 0]], c: '#fff4f8', n: 4 }]; give++; fx.hold({ parts: mine }, 16, false); left = 15.9; sfx.pop(); later(0.12, sfx.sparkle); fx.burst([5, 2.6, -0.7], { n: 14, up: 1.8 }); w.say(w.me, ['s-balloon', 'heart']); });

  // The golden horse on its little carousel, and the stone that throws colours.
  const horse = add(HORSE, 3.75, 0.7, -4.7); horse.scale.setScalar(1.3); let gallop = 0;
  p.each((dt, t) => { gallop = Math.max(0, gallop - dt); horse.position.y = 0.62 + (Math.sin(t * (gallop ? 5 : 1.4)) + 1) * 0.12; horse.rotation.y = -0.3 + Math.sin(t * 0.4) * 0.3 + (gallop ? (4 - gallop) / 4 * Math.PI * 4 : 0); });
  p.on('horse', (t) => { gallop = 4; [0, 1, 2, 3, 4, 5].forEach((i) => later(i * 0.42, () => { if (i % 2) sfx.sparkle(); else sfx.ding(); fx.burst([3.75, 1.8, -4], { n: 14, up: 2.4, cols: ['#ffd95e', '#fff3c4', '#ff8fb8'] }); })); fx.secret('avenue-horse', fx.mid(t)); });
  p.on('gem', (t) => { sfx.sparkle(); w.me.act('laugh', 1.6); for (let i = 0; i < 3; i++) later(i * 0.2, () => fx.burst([-7.4, 1.7, -1.9], { n: 24, up: 1.4, out: 2.4, fall: 0.6, secs: 1.5, cols: HUES })); w.say(w.me, ['s-wow']); fx.secret('avenue-gem', fx.mid(t)); });

  // Her newest design stands in the window of the design studio, or one of theirs until she has made something.
  { const q = herPieces(store.get().pieces)[0]; const s = q ?? { ...STARTERS.find((k) => k.kind === 'armchair')!, id: 'pc-shown', name: '' }; const o = buildProp({ parts: toItem(s).parts, col: colorsOf(s) }); const b = new THREE.Box3().setFromObject(o); const z = b.getSize(new THREE.Vector3()); const m = b.getCenter(new THREE.Vector3()); const flat = s.kind === 'rug'; const k = Math.min(1.3 / z.x, 1.9 / (flat ? z.z : z.y), 1.35);
    const g = new THREE.Group(); o.position.set(-m.x, flat ? -m.y : -b.min.y, -m.z); g.add(o); g.scale.set(k, k, k * Math.min(1, 0.42 / k / (flat ? 0.42 / k : z.z))); if (flat) g.rotation.x = Math.PI / 2; g.position.set(8.38, flat ? 0.56 + z.z * k / 2 : toItem(s).place === 'floor' || toItem(s).place === 'small' ? 0.53 : 0.6 + (1.9 - z.y * k) / 2, -2.03); root.add(g); own.push(g); }

  // Warm puffs from the bakery chimneys, and the arcade's running lights.
  let puff = 0; p.each((dt) => { if (Math.abs(w.me.x + 17) > 9 || (puff -= dt) > 0) return; puff = 0.7; fx.burst([-14.45 + (Math.random() < 0.5 ? 0.3 : 0), 9.2, -3.6], { n: 1, up: 0.9, out: 0.15, fall: -0.1, secs: 3, size: 0.4, cols: light.uNight.value > 0.8 ? ['#8f86c8'] : ['#fff6f0'] }); });
  const rim: [number, number][] = []; for (let i = 0; i < 26; i++) rim.push([-3.6 + i * 0.288, 3.58], [-3.6 + i * 0.288, 4.12]); const sets = [0, 1, 2].map((k) => add(rim.filter((_, i) => (Math.floor(i / 2) + (i % 2)) % 3 === k).map(([x, y]): Part => ({ s: 'ball', d: [0.05], p: [x, y, 0], c: '#fff6cf', g: 'glow', n: 6 })), 19.2, 0, -1.17));
  p.each((_, t) => { const k = Math.floor(t * 5) % 3; sets.forEach((s, i) => { s.visible = i !== k; }); });
};
export default code;
