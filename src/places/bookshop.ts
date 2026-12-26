import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { someGuy } from '../game/guys';
import type { Part } from '../game/types';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import type { Person } from '../world/person';
import { store } from '../store';
import type { PlaceCode } from '../world/world';
import { Bits } from '../world/xcity';

const G = 2.5; const COVERS = ['#a8472f', '#c8553f', '#e8b04a', '#3f8f86', '#2f6f7a', '#5b4a86', '#d98aa0', '#f0e0c0', '#7a9a5e', '#8a4a5e', '#e8743b', '#4c74a0'];
/** A shelf of books: most stand, some lean, a few lie on each other. The numbers look thrown but never change. */
function shelf(x: number, y: number, z: number, w: number, high: number, seed: number): Part[] {
  const out: Part[] = []; let n = seed * 7.13; const die = (): number => Math.abs((Math.sin((n += 1.37) * 12.9898) * 43758.5453) % 1); let at = x - w / 2; const end = x + w / 2;
  while (at < end - 0.05) {
    const c = COVERS[Math.floor(die() * COVERS.length)]!; const q = die();
    if (q < 0.07 && at < end - 0.3) { let up = y; for (let i = 0; i < 3; i++) { const h = 0.04 + die() * 0.03; out.push({ s: 'box', r: 0, d: [0.24 - i * 0.02, h, 0.2], p: [at + 0.13, up, z], c: COVERS[Math.floor(die() * COVERS.length)]! }); up += h; } at += 0.27; continue; }
    if (q < 0.13) { at += 0.09; continue; } const b = 0.035 + die() * 0.05; const h = high * (0.62 + die() * 0.34); const tilt = q > 0.92 && at < end - 0.18; out.push({ s: 'box', r: 0, d: [b, h, 0.2], p: [at + b / 2 + (tilt ? 0.05 : 0), y, z - die() * 0.02], c, ...(tilt ? { e: [0, 0, 14] } : {}) }); if (b > 0.055) out.push({ s: 'box', r: 0, d: [b * 0.9, 0.018, 0.204], p: [at + b / 2, y + h * 0.72, z], c: '#f3dca0', ...(tilt ? { off: true } : {}) }); at += b + (tilt ? 0.12 : 0.004);
  }
  return out;
}
/** An open book to hold. */
const OPEN = (c: string): Part[] => [1, -1].flatMap((s): Part[] => [{ s: 'box', d: [0.15, 0.012, 0.21], p: [s * 0.075, 0, 0], c, e: [-60, 0, s * 12] }, { s: 'box', d: [0.14, 0.018, 0.195], p: [s * 0.072, 0.012, 0.008], c: '#fffaf0', e: [-60, 0, s * 12] }]);
const VEST: Part[] = [{ s: 'box', d: [0.24, 0.3, 0.02], p: [0, 0.5, 0.125], c: '#c8553f', r: 0.02, e: [-6, 0, 0] }, { s: 'flat', d: [0.1, 0.1, 0.012], p: [0, 0.66, 0.142], c: '#ffe9a8', shape: 'moon', n: 4 }];

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const bits = new Bits(p); const root = p.built.root; const join = cast(w, p); const season = store.get().season; let here = true; let busy = false; p.leave(() => { here = false; w.hidePins(false); });
  // Two floors: the steps rise in the strip behind the shelves, and the gallery lies behind its railing.
  p.ground((x, z) => (z > -1.66 || x < -1.9 ? 0 : x > 1.15 ? G : ((x + 1.9) / 3.05) * G));

  // ---------- books on every shelf ----------
  const all: Part[] = []; let k = 0; for (const x of [-4.3, -2.9]) for (let i = 0; i < 7; i++) all.push(...shelf(x, i * 0.48 + 0.045, -3.2, 1.24, 0.4, ++k)); for (let i = 0; i < 4; i++) all.push(...shelf(2.25, i * 0.48 + 0.045, -1.89, 1.94, 0.4, ++k)); for (let i = 0; i < 3; i++) all.push(...shelf(2.05, G + i * 0.5 + 0.045, -3.2, 1.34, 0.4, ++k));
  for (let j = 0; j < 5; j++) for (let i = 0; i < j; i++) if (!(j === 4 && i === 0)) all.push(...shelf(-1.9 + 0.62 * (j + 0.5) - 0.02, i * 0.48 + 0.045, -1.87, 0.52, 0.39, ++k)); bits.make(all);
  // The picture books on the round table, each with its own cover.
  const cover = (c: string, more: Part[]): Part[] => [{ s: 'box', d: [0.34, 0.36, 0.035], c, r: 0.008 }, { s: 'box', d: [0.32, 0.34, 0.03], p: [0.008, 0.01, -0.004], c: '#fffaf0' }, ...more]; const flat = (shape: Part['shape'], q: number, x: number, y: number, c: string, e = 0, d2 = q): Part => ({ s: 'flat', d: [q, d2, 0.01], p: [x, y, 0.022], c, shape, n: 6, e: [0, 0, e] }); const dot = (r: number, x: number, y: number, c: string, b = r): Part => ({ s: 'ball', d: [r, b, 0.01], p: [x, y - b, 0.02], c, n: 14 });
  const four = new THREE.Group(); four.position.set(0.75, 0.88, 0.75); root.add(four);
  [cover('#3b4a8c', [dot(0.09, 0.03, 0.22, '#ffe9a8'), flat('star', 0.05, -0.1, 0.29, '#fff3c4'), flat('star', 0.04, 0.12, 0.09, '#fff3c4'), { s: 'tube', d: [0.004, 1], pts: [[0.0, 0.13, 0.024], [-0.05, 0.08, 0.024], [-0.07, 0.03, 0.024]], c: '#fff5dc', n: 2 }]), cover('#fff4e6', [dot(0.07, 0.05, 0.12, '#e0344f'), { s: 'tube', d: [0.007, 1], pts: [[0.0, 0.08, 0.024], [-0.12, 0.07, 0.024], [-0.1, 0.2, 0.024], [0.02, 0.27, 0.024], [0.15, 0.24, 0.024]], c: '#e0344f', n: 4 }]), cover('#3f8f86', [{ s: 'box', d: [0.33, 0.09, 0.012], p: [0, 0.13, 0.018], c: '#c98a52', r: 0.004 }, dot(0.06, -0.09, 0.22, '#c98a52', 0.05), dot(0.015, -0.14, 0.225, '#3a2c40'), { s: 'box', d: [0.03, 0.09, 0.012], p: [-0.06, 0.05, 0.018], c: '#c98a52' }, { s: 'box', d: [0.03, 0.09, 0.012], p: [0.08, 0.05, 0.018], c: '#c98a52' }]), cover('#9fb2cb', [flat('half', 0.24, 0, 0.18, '#ffc62e', 0, 0.2), { s: 'box', d: [0.012, 0.13, 0.012], p: [0, 0.06, 0.018], c: '#8a5f42' }])]
    .forEach((q, i) => { const a = (i * 90 * Math.PI) / 180; const o = bits.make(q, four, [Math.sin(a) * 0.23, 0, Math.cos(a) * 0.23]); o.rotation.set(-0.2, a, 0, 'YXZ'); });
  // They turn slowly, so each one is in front for a while. While she looks, they wait.
  let spin = 0.0; p.each((dt) => { spin += dt * 0.22; four.rotation.y = spin; });

  // ---------- picture books and the journal ----------
  const CHAIR: [number, number, number] = [-3.17, 0.5, -0.27]; const face = (at: THREE.Vector3, tall: number, wide: number, yaw = 0): void => { w.focus = { at, tall, wide, yaw, pitch: 8, ease: 4 }; };
  let book: THREE.Group | null = null; const shut = (): void => { if (!here) return; w.focus = null; busy = false; w.me.doll.give(null); book = bits.drop(book); if (w.me.sitting) { w.me.stand(); w.me.put([-2.75, 0.45], 20); } };
  p.on('stories', () => {
    if (busy) return; busy = true; sfx.shuffle(); fx.jump(four, 0.1); fx.drop(); w.me.sit(CHAIR, 20); book = bits.make(OPEN('#c8553f')); w.me.doll.give(book); face(new THREE.Vector3(-3.1, 1.02, -0.2), 1.35, 1.2);
    w.sheet('books', { turn: () => { if (here) { fx.burst([-2.95, 1.0, 0.15], { n: 4, cols: ['#fffaf0', '#ffe9a8'], up: 0.9, out: 0.4, fall: 0.8, size: 0.04 }); } }, end: (n: number) => { if (here) { fx.burst([-3.0, 1.2, 0.1], { n: 26 }); w.say(w.me, [['moon', 'heart'], ['yarn', 'cat'], ['dog', 'laugh'], ['umbrella', 'heart']][n]!); } }, stop: shut });
  });
  p.on('journal', () => { if (busy) return; busy = true; sfx.shuffle(); fx.drop(); w.me.sit(CHAIR, 20); book = bits.make(OPEN('#e58aa6')); w.me.doll.give(book); face(new THREE.Vector3(-3.1, 1.02, -0.2), 1.35, 1.2); w.sheet('journal', { stop: shut }); });

  // ---------- the ladder ----------
  const ladder = p.built.props.get('ladder')!; const LEFT = -4.35; const RIGHT = -2.75; let lx = LEFT; let ride = 0; let from = LEFT; let goal = RIGHT;
  p.on('ladder', () => { if (ride || busy) return; busy = true; w.busy = true; from = lx; goal = lx < -3.5 ? RIGHT : LEFT; let on = false; const hop = (): void => { if (on || !here) return; on = true; ride = 0.001; sfx.pop(); }; w.me.go(p.grid, [lx, -2.1], hop); bits.later(2.4, hop); });
  p.each((dt) => {
    if (!ride) return; const was = ride; ride += dt; const up = Math.min(1, ride / 0.7); const q = Math.min(1, Math.max(0, (ride - 0.8) / 2.0)); const down = Math.min(1, Math.max(0, (ride - 3.7) / 0.5)); const e = q * q * (3 - 2 * q); lx = from + (goal - from) * e; ladder.position.x = lx; ladder.rotation.z = Math.sin(q * Math.PI) * 0.05 * Math.sign(from - goal);
    w.me.sit([lx, 0.92 * up * (1 - down), -2.42 + down * 0.3], Math.sign(goal - from) * 38, q > 0 && q < 1 ? 'cheer' : 'wave'); if (was < 0.8 && ride >= 0.8) { sfx.whoosh(); sfx.giggle(); }
    if (q > 0 && q < 1 && Math.floor(ride * 9) !== Math.floor(was * 9)) { sfx.tap(); fx.burst([lx + (Math.random() - 0.5) * 0.7, 1.2 + Math.random() * 1.7, -2.95], { n: 3, cols: COVERS, up: 0.7, out: 0.5, fall: 2, size: 0.07 }); }
    if (was < 2.8 && ride >= 2.8) { sfx.star(); fx.burst([lx, 2.2, -2.7], { n: 24 }); }
    if (down >= 1) { ride = 0; busy = false; w.busy = false; ladder.rotation.z = 0; w.me.stand(); w.me.put([lx, -2.1], 0); sfx.pop(); fx.hold({ parts: OPEN(COVERS[Math.floor(Math.random() * COVERS.length)]!), sc: 1 }, 10, false); w.say(w.me, [['laugh', 'book'], ['wow', 'heart'], ['s-wow', 'star']][Math.floor(Math.random() * 3)]!); }
  });

  // ---------- small things ----------
  const pot = p.built.props.get('pot')!; let pour = 0;
  p.on('tea', () => { if (pour) return; pour = 1.6; w.me.act('work', 1.5); sfx.water(); bits.later(1.6, () => { sfx.steam(); fx.hold({ parts: [{ s: 'cyl', d: [0.045, 0.075, 0.058], c: '#fff3df', n: 12, f: 'gloss' }, { s: 'cyl', d: [0.05, 0.005], p: [0, 0.07, 0], c: '#b5703c', n: 12 }, { s: 'torus', d: [0.024, 0.008], p: [0.065, 0.04, 0], c: '#fff3df', n: 9 }] }, 9); fx.burst([w.me.x, 1.1, w.me.z + 0.2], { n: 8, cols: ['#ffffff'], up: 0.5, out: 0.2, fall: -0.2, size: 0.09, secs: 1.6 }); }); });
  p.each((dt) => { if (!pour) return; pour = Math.max(0, pour - dt); const q = Math.sin(Math.min(1, (1.6 - pour) / 1.6) * Math.PI); pot.rotation.z = -q * 0.55; pot.position.y = 0.487 + q * 0.16; if (q > 0.7) fx.burst([-2.2, 0.62, -0.36], { n: 1, cols: ['#b5703c'], up: 0, out: 0.03, fall: 4, size: 0.03, secs: 0.3 }); });
  const cards = p.built.props.get('cards')!; let whirl = 0; p.each((dt) => { whirl *= Math.exp(-dt * 1.1); cards.rotation.y += whirl * dt; });
  p.on('cards', () => { whirl = 9; sfx.shuffle(); bits.later(1.1, () => { sfx.pick(); const s = (['heart', 'star', 'flower', 'moon', 'leaf'] as const)[Math.floor(Math.random() * 5)]!; fx.hold({ parts: [{ s: 'box', d: [0.24, 0.17, 0.008], c: '#fffaf0' }, { s: 'flat', d: [0.11, 0.11, 0.01], p: [0, 0.085, 0.008], c: COVERS[Math.floor(Math.random() * 7)]!, shape: s, n: 4 }] }, 9, false); w.say(w.me, ['letter', 'heart']); }); });
  const globe = bits.item('globe', root, 0); globe.position.set(2.9, G + 0.44, -2.75); let round = 0.3; p.each((dt) => { round = 0.3 + (round - 0.3) * Math.exp(-dt * 0.8); globe.rotation.y += round * dt; });
  p.on('globe', () => { round = 16; sfx.whoosh(); bits.later(1.5, () => { sfx.sparkle(); fx.burst([2.9, G + 0.9, -2.75], { n: 18, cols: ['#8fe0ff', '#ffe9a8', '#9be8cc'] }); w.say(w.me, [['wave', 'whale'], ['t-castle', 'heart'], ['k-plane', 'star'], ['winter', 'wow']][Math.floor(Math.random() * 4)]!); }); });
  // Four open books hang in the air over the shop. When she calls them, they fly a round.
  const flock = [0, 1, 2, 3].map((i) => { const o = new THREE.Group(); root.add(o); const c = COVERS[(i * 5 + 1) % 12]!; const wing = [1, -1].map((s) => bits.make([{ s: 'box', d: [0.25, 0.014, 0.32], p: [s * 0.125, 0, 0], c }, { s: 'box', d: [0.23, 0.02, 0.29], p: [s * 0.118, 0.014, 0], c: '#fffaf0' }], o)); return { o, wing }; }); let fly = 0; let far = 0;
  p.on('flock', () => { fly = 5; sfx.shuffle(); w.me.act('cheer', 1.8); });
  p.each((dt, t) => { fly = Math.max(0, fly - dt); far += (((fly > 0.6 ? 1 : 0) - far) * dt) * 1.8; if (fly && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) sfx.tap(); flock.forEach(({ o, wing }, i) => { const a = (i / 4) * 6.283 + t * (0.12 + far * 0.1) + far * (5 - fly) * 1.4; const r = 0.75 + far * 1.0 + (i % 2) * 0.25; o.position.set(-0.6 + Math.cos(a) * r, 3.05 + (i % 3) * 0.24 + Math.sin(t * 1.1 + i * 2) * 0.07 + far * Math.sin(a * 2) * 0.25, 0.65 + Math.sin(a) * r * 0.7); o.rotation.set(0.25, -a, 0); const f = 0.3 + Math.sin(t * (1.6 + far * 9) + i) * (0.13 + far * 0.4); wing[0]!.rotation.z = f; wing[1]!.rotation.z = -f; }); });
  // The red book: the shelf is a little door, and someone very small lives behind it.
  const nest = new THREE.Group(); nest.position.set(0.58, 0.05, -1.68); root.add(nest); bits.make([{ s: 'box', r: 0, d: [0.55, 0.42, 0.03], p: [0.28, 0, -0.01], c: '#26405f' }, ...shelf(0.28, 0, 0.03, 0.5, 0.39, 61).filter((q) => (q.p?.[0] ?? 0) < 0.2 || (q.p?.[0] ?? 0) > 0.3).map((q): Part => ({ ...q, d: [q.d[0]!, q.d[1]!, 0.07] })), { s: 'box', r: 0, d: [0.07, 0.37, 0.09], p: [0.25, 0, 0.04], c: '#e0344f' }, { s: 'flat', d: [0.04, 0.04, 0.01], p: [0.25, 0.26, 0.09], c: '#ffd95e', shape: 'star', n: 1 }], nest);
  bits.make([{ s: 'box', r: 0, d: [0.52, 0.4, 0.01], p: [0, 0, -0.2], c: '#f3c98a' }, { s: 'cyl', d: [0.16, 0.006], p: [0, 0, -0.06], c: '#c8553f', n: 16 }, { s: 'box', d: [0.13, 0.08, 0.1], p: [0.09, 0, -0.1], c: '#3f8f86', r: 0.02 }, { s: 'box', d: [0.13, 0.17, 0.04], p: [0.09, 0, -0.15], c: '#3f8f86', r: 0.02 }, { s: 'ball', d: [0.035, 0.045, 0.035], p: [0.09, 0.07, -0.08], c: '#b9a6b0', n: 9 }, { s: 'ball', d: [0.03, 0.027, 0.03], p: [0.09, 0.14, -0.07], c: '#b9a6b0', n: 9 }, ...[-1, 1].map((q): Part => ({ s: 'ball', d: [0.018, 0.018, 0.006], p: [0.09 + q * 0.026, 0.175, -0.075], c: '#f2b3c2', n: 8 })), ...[-1, 1].map((q): Part => ({ s: 'ball', d: [0.0045, 0.0045, 0.0045], p: [0.09 + q * 0.012, 0.165, -0.043], c: '#2a2028', n: 5 })), { s: 'ball', d: [0.005, 0.005, 0.005], p: [0.09, 0.155, -0.038], c: '#ff7fa8', n: 5 }, { s: 'box', r: 0, d: [0.05, 0.006, 0.035], p: [0.09, 0.115, -0.035], c: '#fffaf0', e: [-30, 0, 0] }, { s: 'cyl', d: [0.004, 0.13], p: [-0.06, 0, -0.12], c: 'gold', n: 5 }, { s: 'cone', d: [0.035, 0.04], p: [-0.06, 0.12, -0.12], c: '#ffe2a0', n: 10, g: 'glow' }, { s: 'box', r: 0, d: [0.11, 0.2, 0.03], p: [-0.18, 0, -0.17], c: '#b27a4c' }, ...[0, 1, 2].flatMap((j) => [0, 1, 2, 3].map((i): Part => ({ s: 'box', r: 0, d: [0.018, 0.045, 0.02], p: [-0.215 + i * 0.023, 0.01 + j * 0.063, -0.15], c: COVERS[(i * 5 + j * 3) % 12]! })))], root, [0.87, 0.05, -1.72]);
  let open = 0; p.on('red', () => { if (open) return; open = 6; sfx.door(); bits.later(0.7, () => { sfx.sparkle(); fx.secret('bookshop-mouse', [0.9, 0.5, -1.4]); }); bits.later(1.6, () => w.say(new THREE.Vector3(0.95, 0.5, -1.6), ['sorry', 'book', 'heart'])); });
  p.each((dt) => { open = Math.max(0, open - dt); const to = open > 0.9 ? -1.75 : 0; nest.rotation.y += (to - nest.rotation.y) * Math.min(1, dt * 4); });

  // ---------- people ----------
  let keeper: Person | null = null; let chat = 9;
  void join({ skin: 5, hair: 14, hairCol: 3, fringe: 0, eyeCol: 2 }, { top: { id: 'turtleneck', col: 1 }, bottom: { id: 'pleated-trousers', col: 0 }, shoes: { id: 'slim-loafers', col: 0 }, glasses: { id: 'reading-glasses', col: 0 } }, [2.95, -0.62], 0, (q) => { keeper = q; q.doll.group.add(bits.make(VEST)); bits.later(0.9, () => { q.act('wave', 1.6); w.say(q, ['t-book', 'heart']); }); });
  const guy = someGuy(season); void join(guy.look, guy.outfit, [-1.2, 1.3], -70, (q) => { q.sit([-1.7, 0.5, 0.77], -70); q.doll.give(bits.make(OPEN('#4c74a0'))); });
  p.each((dt) => { if (busy || (chat -= dt) > 0) return; chat = 11 + Math.random() * 9; if (keeper && Math.random() < 0.5) { keeper.act('work', 2.4); w.say(keeper, [['mug', 'book'], ['s-up', 'moon'], ['cat', 'heart']][Math.floor(Math.random() * 3)]!); } });
  // The shop's cat sleeps in front of the fire.
  void w.pets.add({ id: 'book-cat', kind: 'cat', name: '', col: 1, wear: [], ear: 0, tail: 1, along: false }, [-3.75, 0.03, 1.15], 60).then((a) => { if (a) a.rest = 'sleep'; });
};
export default code;
