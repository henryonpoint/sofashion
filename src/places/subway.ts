import * as THREE from 'three';
import { sfx, tone } from '../audio/sfx';
import { strum } from '../audio/tunes';
import { RIDE, stop, trip } from '../game/subway';
import type { Part, Vec3 } from '../game/types';
import type { Pet } from '../game/pets';
import { store } from '../store';
import { buildProp } from '../view/build';
import { cast } from '../world/cast';
import { Fx } from '../world/fx';
import type { Person } from '../world/person';
import type { PetActor } from '../world/pet';
import type { PlaceCode } from '../world/world';

const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, r = 0, more: Partial<Part> = {}): Part => ({ s: 'box', d: [w, h, d], p: [x, y, z], c, r, ...more });
const ball = (a: number, b: number, c: number, x: number, y: number, z: number, col: string, n = 10, more: Partial<Part> = {}): Part => ({ s: 'ball', d: [a, b, c], p: [x, y, z], c: col, n, ...more });
const flat = (shape: string, s: number, x: number, y: number, z: number, c: string, more: Partial<Part> = {}): Part => ({ s: 'flat', d: [s, s, 0.06], p: [x, y, z], shape, c, n: 5, ...more });
const cyl = (a: number, h: number, x: number, y: number, z: number, c: string, n = 10, more: Partial<Part> = {}): Part => ({ s: 'cyl', d: [a, h], p: [x, y, z], c, n, ...more });
const PINK = '#ff8fb8'; const CREAM = '#fff4ea'; const PURPLE = '#7a4fd0';
const SEATS = ['#7fd6c8', '#ffb35c', '#c58bff'];

/** The outside of the train, 14 m long. Its doors are at x -4.4, 0 and 4.4. */
function train(): Part[] {
  const p: Part[] = [box(14, 0.3, 2.1, 0, -0.32, 0, '#4b3a86'), box(14, 0.06, 2.1, 0, -0.03, 0, '#e8dcfa'), box(14, 2.6, 0.1, 0, 0, -1.0, CREAM), box(13.8, 0.36, 2.1, 0, 2.52, 0, PINK, 0.15), box(14, 0.14, 2.2, 0, 2.42, 0, 'gold'), box(13.6, 0.4, 0.5, 0, 0.1, -0.7, '#7fd6c8', 0.1), box(13.6, 0.5, 0.12, 0, 0.5, -0.9, '#7fd6c8', 0.05), box(13, 0.05, 0.3, 0, 2.38, -0.3, 'warm', 0, { g: 'glow' })];
  for (const s of [-1, 1]) p.push(box(0.12, 2.45, 2.1, s * 6.98, 0, 0, PINK, 0.05), box(0.1, 0.8, 1.4, s * 7.02, 1.3, 0, '#8fd8ff', 0.05), ball(0.08, 0.12, 0.12, s * 7.06, 0.5, 0.65, 'warm', 8, { g: 'glow' }), ball(0.08, 0.12, 0.12, s * 7.06, 0.5, -0.65, 'warm', 8, { g: 'glow' }));
  // The front skin, with a gap for every door.
  for (const [a, b] of [[-7, -5.05], [-3.75, -0.65], [0.65, 3.75], [5.05, 7]] as const) {
    const w = b - a; const m = (a + b) / 2; p.push(box(w, 1.02, 0.1, m, -0.25, 1.0, PINK), box(w, 0.5, 0.1, m, 1.98, 1.0, PINK), box(w, 0.12, 0.13, m, 0.72, 1.0, 'gold'), box(w - 0.16, 1.14, 0.04, m, 0.84, 0.98, '#bfeaff', 0, { g: 'glass' }), flat('heart', 0.36, m, 0.36, 1.07, CREAM));
    for (const x of [a + 0.06, m, b - 0.06]) p.push(box(0.12, 1.2, 0.11, x, 0.8, 1.0, PINK));
  }
  for (const x of [-4.4, 0, 4.4]) p.push(box(1.36, 0.4, 0.12, x, 2.08, 1.0, PURPLE), ball(0.05, 0.05, 0.03, x, 2.24, 1.08, 'warm', 8, { g: 'glow' }));
  for (const x of [-2.2, 2.2, -5.9, 5.9]) p.push(cyl(0.02, 2.4, x, 0, 0.2, 'gold', 6));
  return p;
}
/** Two leaves per door; `s` says which way they slide. */
const leaf = (s: number): Part[] => [-4.4, 0, 4.4].flatMap((x) => { const m = x + s * 0.325; return [box(0.64, 0.98, 0.07, m, 0, 1.0, CREAM, 0.02), box(0.64, 0.16, 0.07, m, 1.94, 1.0, CREAM), box(0.12, 1.0, 0.07, m - 0.26, 0.96, 1.0, CREAM), box(0.12, 1.0, 0.07, m + 0.26, 0.96, 1.0, CREAM), box(0.42, 0.98, 0.03, m, 0.97, 1.0, '#bfeaff', 0, { g: 'glass' }), flat('heart', 0.2, m, 0.5, 1.05, PINK)]; });

/** The carriage cut open, as in a doll house. */
function car(): Part[] {
  const p: Part[] = [box(13, 0.14, 2.3, 0, -0.14, 0, '#d9c8f7'), box(13, 0.05, 0.08, 0, -0.03, 1.12, 'gold'), box(13, 0.42, 0.14, 0, -0.56, 1.06, PINK), box(13, 0.06, 0.16, 0, -0.2, 1.07, CREAM), box(13, 0.92, 0.1, 0, 0, -1.05, '#ffd9e6'), box(13, 0.08, 0.2, 0, 0.9, -1.02, 'gold'), box(13, 0.52, 0.1, 0, 2.1, -1.05, '#ffd9e6'),
    box(13, 0.26, 2.4, 0, 2.6, 0, PINK, 0.12), box(13, 0.07, 2.44, 0, 2.56, 0, 'gold'), box(12.6, 0.05, 0.3, 0, 2.53, 0.3, 'warm', 0, { g: 'glow' }), box(12.8, 0.34, 0.5, 0, 0.08, -0.74, '#fff4f8', 0.04)];
  for (let i = -3; i <= 3; i++) { p.push(box(0.36, 1.2, 0.12, i * 1.9 + 0.95, 0.92, -1.05, '#ffd9e6'), box(0.46, 0.05, 0.13, i * 1.9 + 0.95, 1.5, -1.04, 'gold')); p.push(box(1.0, 0.3, 0.03, i * 1.9, 2.2, -0.98, CREAM), flat(['heart', 'flower', 'star', 'moon', 'cloud', 'bow', 'leaf'][i + 3]!, 0.24, i * 1.9 - 0.25, 2.35, -0.94, SEATS[(i + 6) % 3]!), box(0.4, 0.04, 0.02, i * 1.9 + 0.2, 2.38, -0.96, '#d9c8f7'), box(0.3, 0.04, 0.02, i * 1.9 + 0.15, 2.29, -0.96, '#d9c8f7')); }
  for (let i = -8; i < 8; i++) p.push(box(0.74, 0.14, 0.52, i * 0.78 + 0.39, 0.38, -0.72, SEATS[(i + 9) % 3]!, 0.05), box(0.74, 0.44, 0.12, i * 0.78 + 0.39, 0.5, -0.95, SEATS[(i + 9) % 3]!, 0.05));
  for (const x of [-5.4, -2.5, 2.7, 5.4]) p.push(cyl(0.022, 2.56, x, 0, -0.1, 'gold', 7)); p.push({ s: 'cyl', d: [0.018, 12.6], p: [-6.3, 2.36, 0.25], e: [0, 0, -90], c: 'gold', n: 6 });
  for (const x of [-4.6, 4.6]) p.push(box(2.4, 0.2, 0.3, x, -0.8, 0.7, '#4b3a86'), box(0.1, 0.5, 0.1, x, -0.6, 0.7, '#4b3a86')); p.push(box(1.6, 0.3, 0.6, 0, -0.86, 0.6, '#6a59a8', 0.06), box(1.1, 0.3, 0.6, 1.7, -0.82, 0.6, '#8d7cc8', 0.06), box(0.9, 0.3, 0.6, -1.7, -0.82, 0.6, '#8d7cc8', 0.06));
  p.push(box(0.9, 0.12, 0.9, -1.6, 2.84, 0, '#4b3a86'), { s: 'tube', d: [0.03], pts: [[-2.0, 2.94, 0], [-1.3, 3.25, 0], [-1.9, 3.6, 0]], c: '#4b3a86', n: 2 }, box(0.7, 0.04, 0.05, -1.9, 3.58, 0, '#4b3a86'), box(1.4, 0.18, 1.2, 1.2, 2.84, 0, '#ffb3cd', 0.06));
  return p;
}
const SHADE = [1.325, -0.33] as const;
const strap: Part[] = [box(0.045, 0.3, 0.02, 0, -0.3, 0, PURPLE), { s: 'torus', d: [0.085, 0.018], p: [0, -0.39, 0], c: CREAM, n: 14 }];
const wheel: Part[] = [cyl(0.36, 0.12, 0, 0, 0, '#574a9a', 20, { e: [90, 0, 0] }), cyl(0.3, 0.14, 0, 0, 0, '#dfe3f2', 18, { e: [90, 0, 0] }), box(0.5, 0.07, 0.03, 0, -0.035, 0.15, PURPLE), box(0.07, 0.5, 0.03, 0, -0.25, 0.15, PURPLE), ball(0.08, 0.08, 0.05, 0, -0.08, 0.15, 'gold', 8)];
const tote: Part[] = [box(0.6, 0.42, 0.42, 0, 0, 0, '#fff4e0', 0.05), box(0.62, 0.06, 0.44, 0, 0.38, 0, '#ff5a92', 0.02), { s: 'tube', d: [0.022], pts: [[-0.2, 0.4, 0.22], [-0.17, 0.2, 0.27], [0.17, 0.2, 0.27], [0.2, 0.4, 0.22]], c: '#ff5a92', n: 4 }];

/** Square black sunglasses, far too cool for a dog. */
const SHADES: Part[] = [box(0.36, 0.035, 0.03, 0, 0.05, 0, '#241a38'), ...[-1, 1].flatMap((k): Part[] => [box(0.14, 0.07, 0.03, k * 0.09, -0.02, 0, '#241a38'), box(0.1, 0.035, 0.03, k * 0.09, -0.055, 0, '#241a38'), box(0.03, 0.03, 0.034, k * 0.09 - 0.03, 0.01, 0.003, '#fff'), box(0.03, 0.03, 0.034, k * 0.09, -0.02, 0.003, '#fff')])];
/** Someone dancing, small and simple, seen for a second in the train alongside. */
const dancer = (x: number, skin: string, hair: string, wear: string, up: number): Part[] => [{ s: 'cone', d: [0.24, 0.75], p: [x, 0.55, 0], c: wear, n: 10 }, box(0.3, 0.36, 0.2, x, 0.95, 0, wear, 0.09), cyl(0.05, 0.55, x - 0.09, 0, 0, skin, 6), cyl(0.05, 0.55, x + 0.09, 0, 0, skin, 6), ball(0.2, 0.21, 0.19, x, 1.33, 0, skin, 12), ball(0.225, 0.18, 0.2, x, 1.5, -0.05, hair, 12), ball(0.1, 0.17, 0.1, x - 0.2, 1.3, -0.04, hair, 8), ball(0.1, 0.17, 0.1, x + 0.2, 1.3, -0.04, hair, 8), { s: 'cap', d: [0.045, 0.45], p: [x - 0.16, 1.2, 0], e: [0, 0, 24 + up * 20], c: skin, n: 6 }, { s: 'cap', d: [0.045, 0.45], p: [x + 0.16, 1.2, 0], e: [0, 0, -44 + up * 20], c: skin, n: 6 }, ball(0.02, 0.028, 0.01, x - 0.07, 1.48, 0.185, '#3b2350', 6), ball(0.02, 0.028, 0.01, x + 0.07, 1.48, 0.185, '#3b2350', 6), { s: 'torus', d: [0.05, 0.012, 180], p: [x, 1.44, 0.19], e: [0, 0, 180], c: '#c23a5e', n: 8 }];

const L = 18; type Use = { use: string; many: number[][]; col?: string[] };
/** What passes the windows, one loop of 18 m: things close by, things far away and the colour of the ground. */
function view(to: string): { near: (Part[] | Use)[]; far: (Part[] | Use)[]; land: string } {
  const tower = (x: number, w: number, h: number, c: string, z = 0, top = 0): Part[] => [box(w, h, 1.4, x, 0, z, c), box(w + 0.14, 0.16, 1.5, x, h, z, '#fff4ea'), ...Array.from({ length: Math.floor((h - 1) / 0.85) }, (_, j) => box(w * 0.2, 0.46, 0.05, x - w * 0.3, 0.9 + j * 0.85, z + 0.71, j % 3 ? '#fff0b8' : '#8fd0f8', 0, { g: 'pane', rep: [3, w * 0.3, 0, 0] })), ...(top === 1 ? [{ s: 'cone', d: [w * 0.4, 1.4], p: [x, h + 0.15, z], c: '#8d7cd8', n: 4, e: [0, 45, 0] } as Part] : top === 2 ? [cyl(0.5, 0.8, x, h + 0.6, z, '#e08a5a', 12), { s: 'cone', d: [0.6, 0.4], p: [x, h + 1.4, z], c: '#b5623a', n: 12 } as Part, ...[-0.3, 0.3].map((q) => cyl(0.03, 0.6, x + q, h, z, '#574a6b', 5))] : [])];
  const grand = (x: number, w: number, h: number, c: string, r: string): Part[] => [box(w, h, 1.4, x, 0, 0, c), box(w + 0.2, 0.2, 1.6, x, h - 0.1, 0, '#fff4ea'), box(w, 1.1, 1.1, x, h + 0.1, 0, r), ...[-0.3, 0, 0.3].flatMap((q): Part[] => [box(w * 0.2, 1.1, 0.06, x + q * w, 1.0, 0.71, '#ffe0a2', 0, { g: 'pane' }), { s: 'flat', d: [w * 0.2, w * 0.2, 0.06], p: [x + q * w, 2.1, 0.71], shape: 'half', c: '#ffe0a2', g: 'pane', n: 7 }, box(w * 0.16, 0.8, 0.06, x + q * w, 3.0, 0.71, '#ffe0a2', 0, { g: 'pane' })]), box(w + 0.1, 0.14, 1.5, x, 2.62, 0, 'gold')];
  if (to === 'park') return { land: '#a5dd8f', near: [{ use: 'tree-round', many: [[1, 0], [7.5, -0.6, 0, 1.2], [15.5, 0.2]] }, { use: 'tree-pine', many: [[4.2, -0.8], [12.4, -0.5, 0, 1.15]] }, { use: 'tulip-bed', many: [[2.8, 1.2, 0, 1.4], [9.4, 1.1, 0, 1.4], [13.8, 1.2, 0, 1.4]], col: ['#ff5a92', '#ffd95e', '#fff4f8'] }], far: [[-8, -2, 4, 10].map((x, i) => ball(4.6, 1.6 + (i % 2), 1.6, x + 1.5, -1.2, -1.5, i % 2 ? '#8fd487' : '#79c97f', 18)), [cyl(1.2, 0.1, 5.5, 5.2, 0, '#ff5a92', 14, { r: 0 }), ball(1.15, 1.3, 1.15, 5.5, 4.2, 0, '#ff8fb8', 16), ball(0.6, 1.32, 1.17, 5.5, 4.2, 0.02, '#ffd95e', 14), box(0.5, 0.36, 0.5, 5.5, 3.2, 0, '#b5794a', 0.04), cyl(0.012, 0.8, 5.28, 3.5, 0.2, '#7a4632', 4), cyl(0.012, 0.8, 5.72, 3.5, 0.2, '#7a4632', 4)]] };
  if (to === 'beach') return { land: '#ffe3ab', near: [{ use: 'tree-palm', many: [[1.5, 0], [8.4, -0.4, 60, 1.15], [14, 0.1, 140]] }, { use: 'beach-umbrella', many: [[4.6, 0.6]], col: ['#ff5a92', '#fff4f8'] }, { use: 'beach-umbrella', many: [[11.4, 0.5]], col: ['#ffb52e', '#fff4f8'] }, { use: 'surfboard', many: [[6.3, 0.7]] }], far: [[box(18, 0.1, 6, 0, -0.35, -0.5, '#4fb4ea'), box(18, 0.02, 0.24, 0, -0.24, 2.3, 'white'), ...[-6, 1.5, 7].flatMap((x, i): Part[] => [box(1.5, 0.3, 0.5, x, -0.2, -1 + i * 0.4, ['#ff5a92', '#ffffff', '#ffb52e'][i]!, 0.1), cyl(0.03, 2.3, x, 0, -1 + i * 0.4, '#7a4632', 5), { s: 'flat', d: [1.3, 1.9, 0.05], p: [x + 0.05, 1.2, -0.95 + i * 0.4], shape: 'sail', c: ['#fff4f8', '#ff8fb8', '#8fe0c8'][i]!, n: 3 }])]] };
  if (to === 'avenue') return { land: '#f0dfe8', near: [grand(0, 3.6, 4.2, '#ffd3dc', '#7384bd'), grand(6.2, 4.4, 3.8, '#ffe6bd', '#c4748c'), grand(12.4, 3.8, 4.4, '#c4dcf4', '#7384bd'), { use: 'tree-lights', many: [[3.1, 1.1], [9.4, 1.1], [15.4, 1.1]] }], far: [[...tower(-6, 3, 6.4, '#f3bcc4', 0, 1), ...tower(-1, 3.2, 7.2, '#c9b6ef', 0), { s: 'dome', d: [1.5, 1.6, 0.8, 90], p: [-1, 7.3, 0], c: '#7cc7b6', n: 16 }, ...tower(4.4, 3, 6.2, '#a5d3dd', 0, 1), ...tower(8.4, 2.8, 7.4, '#f6d9ad')]] };
  return { land: '#d9cfe6', near: [tower(0, 3, 3.2, '#ff9d8a', 0, 2), tower(4.6, 2.8, 4.2, '#ffd98a'), tower(9.4, 3.2, 3.4, '#8fcfd6', 0, 2), tower(14, 2.6, 4.6, '#cdb1ff'), { use: 'tree-round', many: [[2.4, 0.9], [7, 1], [11.8, 0.9], [16.2, 1]] }], far: [[...tower(-7, 2.6, 7, '#f3bcc4', 0, 1), ...tower(-3.4, 2.4, 8.2, '#b9c6f2'), ...tower(0.4, 2.8, 6.6, '#f6d9ad', 0, 2), ...tower(4.4, 2.4, 8.8, '#c9b6ef', 0, 1), ...tower(8, 2.6, 7.2, '#a5d3dd')]] };
}

const code: PlaceCode = (w, p) => {
  const fx = new Fx(w, p); const root = p.built.root; const own: THREE.Object3D[] = []; const stopIs = stop(trip.at); const join = cast(w, p);
  const add = (parts: Part[], at: Vec3 = [0, 0, 0], to: THREE.Object3D = root): THREE.Group => { const o = buildProp({ parts }); o.position.set(...at); to.add(o); own.push(o); for (const c of o.children) if (c.userData.g === 'halo') c.renderOrder = 4; return o; };
  p.leave(() => { for (const o of own) o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); w.hidePins(false); w.pets.hold = false; });
  const wait: { t: number; f: () => void }[] = []; const later = (t: number, f: () => void): void => { wait.push({ t, f }); };
  p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } });

  // Stairs to the street: she comes down them, and climbs back up. Everything about them is in `climb`, 0 at the bottom and 1 at the top.
  let way = -1; let climb = 1; p.ground((x, z) => (x < -6.2 && Math.abs(z + 0.05) < 1 ? Math.min(2.2, (-6.2 - x) * 0.8 + 0.12) : 0));
  const pace = (dt: number): void => { climb += way * dt * 0.62; const m = w.me; const k = Math.min(1, Math.max(0, climb)); m.x = -5.75 - k * 3.0; m.z = -0.05; m.faceAngle(way > 0 ? -90 : 90); m.doll.pose = 'walk'; };
  if (Math.abs(w.me.x + 5.75) < 0.01) pace(0); else way = 0;
  p.each((dt) => { if (!way) return; w.busy = true; pace(dt); if (way < 0 && climb <= 0) { way = 0; w.busy = false; w.me.put([-5.75, -0.05], 60); } else if (way > 0 && climb >= 1) { way = 0; void w.go(stopIs.to); } });
  p.on('up', () => { if (way) return; w.busy = true; climb = 0; way = 1; });

  // The train. It sits out of sight until it is called, then slides in with a rush of wind.
  const tr = add(train(), [40, 0, -2.95]); const [a, b] = [add(leaf(-1), [0, 0, 0], tr), add(leaf(1), [0, 0, 0], tr)]; const DOOR = -0.55; let doors = 0; let open = 0; let move: { t: number; T: number; from: number; to: number; out: boolean; then: () => void } | null = null; let aboard = false;
  const slide = (from: number, to: number, T: number, out: boolean, then: () => void): void => { move = { t: 0, T, from, to, out, then }; };
  p.each((dt, t) => {
    doors += Math.sign(open - doors) * Math.min(Math.abs(open - doors), dt * 2.2); const d = doors * doors * (3 - 2 * doors) * 0.62; a.position.x = -d; b.position.x = d;
    if (move) { move.t += dt; const k = Math.min(1, move.t / move.T); tr.position.x = move.from + (move.to - move.from) * (move.out ? k * k * k : 1 - (1 - k) ** 3); tr.position.y = Math.sin(t * 40) * 0.006 * (move.out ? k : 1 - k); if (k === 1) { const f = move.then; move = null; f(); } }
    if (aboard) { w.me.x = tr.position.x; w.me.z = -3.0; }
    tr.visible = Math.abs(tr.position.x) < 30;
  });
  // Now and then one passes through on its own, so the station feels alive.
  let idle = 5; p.each((dt) => { if (busy || (idle -= dt) > 0) return; idle = 26 + Math.random() * 14; sfx.whoosh(); slide(34, -34, 5, false, () => { tr.position.x = 40; }); if (move) move.out = false; });
  let busy = false; p.each(() => { if (busy) { w.busy = true; w.hidePins(true); } });
  p.on('map', () => { if (busy) return; w.sheet('route', { at: stopIs.id, ride: (to: string) => ride(to) }); });

  function ride(to: string): void {
    if (busy) return; busy = true; move = null; tr.position.x = 34; const m = w.me; const halt = (): boolean => w.place !== p; m.go(p.grid, [DOOR, -0.75], () => m.faceAngle(180)); sfx.whoosh();
    w.pets.hold = true; w.busy = true; w.hidePins(true); w.focus = { at: new THREE.Vector3(DOOR, 1.7, 0), tall: 5.2, wide: 3.6, pitch: 9, ease: 2 };
    w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { skip(); return true; } };
    slide(30, DOOR, 2.6, false, () => { open = 1; sfx.ding(); later(0.16, sfx.ding); w.say(m, [stop(to).icon]); later(0.5, () => { m.go(p.grid, [DOOR, -0.8], () => { stepOn = 0; }); }); });
    // Straight across the gap: the platform's edge is the end of the walking area, so this step is done by hand.
    let stepOn = -1; let left = false; p.each((dt) => { if (stepOn < 0 || left) return; stepOn += dt; w.busy = true; m.doll.pose = 'walk'; m.faceAngle(180); m.x = DOOR; m.z = -0.8 - Math.min(1, stepOn / 1.05) * 2.2; if (stepOn < 1.05) return; left = true; aboard = true; m.doll.pose = 'idle'; m.faceAngle(0); open = 0; w.pets.mine.forEach((q, i) => q.put([DOOR + 0.5 + i * 0.4, 0.01, -2.7], 0)); later(0.55, () => { slide(tr.position.x, 34, 3, true, () => {}); later(1.2, board); }); });
    let gone = false; const board = (): void => { if (gone || halt()) return; gone = true; void w.blink(() => { aboard = false; inside(to); }); };
    const skip = (): void => { if (gone) return; gone = true; sfx.tap(); void w.go(stop(to).to); };
  }

  // ---------------------------------------------------------------- the ride
  let friends: Person[] = [];
  function inside(to: string): void {
    const Y = -20; const g = new THREE.Group(); g.position.y = Y; root.add(g); const night = store.get().time === 'night'; const dusk = store.get().time === 'sunset'; const seen = view(to); const cabin = new THREE.Group(); g.add(cabin); add(car(), [0, 0, 0], cabin);
    const straps = [-3.6, -2.95, -1.15, -0.5, 1.5, 2.1, 3.4, 4.0].map((x) => add(strap, [x, 2.37, 0.25], cabin)); const wheels = [-5.3, -3.9, 3.9, 5.3].map((x) => add(wheel, [x, -0.98, 1.0], g));
    add([box(44, 0.1, 0.1, 0, -1.42, 1.0, '#dfe3f2'), box(44, 0.08, 3, 0, -1.7, 1.0, '#9a8bc4'), box(44, 3, 0.2, 0, -4.7, 2.6, '#8576b0'), box(44, 2.2, 0.1, 0, -2.6, -1.6, '#57489a')], [0, 0, 0], g); const ties = add([box(0.26, 0.09, 1.6, -22, -1.52, 1.1, '#b5794a', 0, { rep: [49, 0.92, 0, 0] })], [0, 0, 0], g);
    // Sky, land and two layers of scenery, each drawn twice and looped.
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30, 1, 1), new THREE.MeshBasicMaterial({ vertexColors: true })); const [top, low] = (night ? ['#2e2c78', '#8a6fd0'] : dusk ? ['#8f8fe8', '#ffc79a'] : ['#6fc4ff', '#e6f8ff']).map((c) => new THREE.Color(c)) as [THREE.Color, THREE.Color]; sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute([top, top, low, low].flatMap((c) => [c.r, c.g, c.b]), 3)); sky.position.set(0, 9, -16); g.add(sky); own.push(sky); p.leave(() => sky.material.dispose());
    add([box(80, 0.2, 13, 0, -1.7, -8.5, seen.land)], [0, 0, 0], g); const layer = (l: (Part[] | Use)[], z: number): THREE.Group => { const o = new THREE.Group(); o.position.set(0, -1.5, z); g.add(o); for (const k of [-L, 0, L]) for (const q of l) { const e = buildProp(Array.isArray(q) ? { parts: q } : { use: q.use, ...(q.col ? { col: q.col } : {}) }); own.push(e); if (Array.isArray(q)) { e.position.x = k; o.add(e); } else for (const [i, m] of q.many.entries()) { const c = i ? e.clone() : e; c.position.set(m[0]! + k, 0, m[1]!); c.rotation.y = (m[2] ?? 0) * Math.PI / 180; c.scale.setScalar(m[3] ?? 1); o.add(c); } } return o; };
    const near = layer(seen.near, -5.5); const cloud = night ? '#6f63c4' : dusk ? '#ffe3d0' : '#ffffff'; const far = layer([...seen.far, [[-6.5, 7.6, 3], [-1, 9, 2.2], [3.6, 7.2, 2.6], [8, 8.8, 1.8]].map(([x, y, k]) => ({ s: 'flat', d: [k!, k! * 0.55, 0.3], p: [x!, y!, -3], shape: 'cloud', c: cloud, n: 5 } as Part))], -10.5);
    // The tunnel, with rings of light, and the train alongside where a party is going on.
    const V = 11; const len = RIDE.light * V + 4; const tun: Part[] = [box(len + 20, 9, 0.3, len / 2 - 16, -1.6, -3.2, '#4a3d86'), box(1.0, 9.4, 0.8, len - 6, -1.6, -2.9, '#c9b6ef'), box(0.5, 9.4, 0.9, len - 5.2, -1.6, -2.9, '#fff4ea')]; for (let x = -20; x < len - 6; x += 3.3) tun.push(box(0.5, 9, 0.12, x, -1.6, -3.0, '#5d4da0'), ball(0.13, 0.13, 0.1, x + 1.65, 2.0, -3.0, ['#ffd95e', '#ff8fd0', '#8fe0ff'][Math.round(x / 3.3 + 30) % 3]!, 10, { g: 'glow' }), { s: 'halo', d: [1.0], p: [x + 1.65, 2.1, -2.8], c: '#ffb95e', g: 'halo', n: 14 }, box(1.9, 0.12, 0.06, x + 1.65, 0.7, -3.0, '#7fd6c8')); const tunnel = add(tun, [0, 0, 0], g);
    const party = add([box(9, 0.75, 0.12, 0, -0.3, 0.45, '#ffb52e', 0.04), box(9, 0.6, 1.2, 0, 2.15, 0, '#ff9d4d', 0.12), box(9, 2.3, 0.1, 0, 0, -0.5, '#8a3fb0'), box(9, 0.2, 1.0, 0, -0.4, 0, '#574a9a'), ...[-4.45, -2.2, 0, 2.2, 4.45].map((x) => box(0.16, 1.8, 0.12, x, 0.4, 0.45, '#ff9d4d')), ...Array.from({ length: 16 }, (_, i) => ball(0.05, 0.05, 0.05, -4.2 + i * 0.56, 1.95 - Math.abs(Math.sin(i * 0.78)) * 0.16, 0.36, ['#ff5a92', '#ffd95e', '#8fe0ff', '#9be8cc'][i % 4]!, 6, { g: 'glow' })), ball(0.24, 0.24, 0.24, 0.1, 1.62, 0, '#e8f2ff', 10, { g: 'glow' }), { s: 'halo', d: [1.6], p: [0.1, 1.85, 0.2], c: '#d08fff', g: 'halo', n: 16 }, ball(0.2, 0.24, 0.2, -3.9, 1.5, 0, '#ff5a92', 10), ball(0.2, 0.24, 0.2, 3.9, 1.45, 0, '#8fe0ff', 10)], [-30, 0, -2.2], g);
    const crowd = [add([...dancer(-3.2, '#f3c49c', '#ff9ec4', '#7fd6c8', 0), ...dancer(-0.9, '#8a5636', '#2b1d1f', '#ffd95e', 1), ...dancer(1.7, '#ffdcc0', '#f3d794', '#ff5a92', 0)], [0, 0, 0], party), add([...dancer(-2.0, '#c98d5e', '#452a20', '#c58bff', 1), ...dancer(0.8, '#ffdcc0', '#b5472c', '#8fd3ff', 0), ...dancer(3.0, '#6a4028', '#1c1a24', '#ff9d4d', 1)], [0, 0, 0], party)];
    // Seats for everyone. Her own pets ride along on the floor.
    const me = w.me; me.sit([-0.35, Y + 0.51, -0.5], 6); w.pets.mine.forEach((q, i) => { q.put([-0.95 + i * 1.15, Y + 0.01, 0.35], 20 - i * 40); q.rest = 'sit'; }); const bag = add(tote, [0.55, 0.52, -0.66], cabin); const cool = add(SHADES, [0.55, 9, -0.35], cabin); cool.scale.setScalar(1.22); cool.visible = false; let dog: PetActor | null = null; const rex: Pet = { id: 'train-dog', kind: 'dog', name: 'Biscuit', col: 0, wear: ['collar:0'], ear: 0, tail: 1, along: true };
    void w.pets.add(rex, [0.55, Y + 0.62, -0.7], 0).then((q) => { if (!q) return; dog = q; q.rest = 'sit'; q.doll.lookAt(new THREE.Vector3(0.6, Y + 1.3, 5)); });
    const [reader, pole] = friends; reader?.sit([1.35, Y + 0.51, -0.5], -8); if (pole) { pole.put([-2.15, 0.5], 30); pole.doll.pose = 'phone'; }
    if (import.meta.env.DEV) Object.assign(window, { ride: (v: number) => { t = v; } });
    w.focus = { at: new THREE.Vector3(0.35, Y + 1.45, 0), tall: 4.6, wide: 3.1, pitch: 5, ease: 60 }; w.busy = true; let t = 0; let step = 0; let done = false; const end = (): void => { if (done) return; done = true; void w.go(stop(to).to); };
    w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => { sfx.tap(); end(); return true; } };
    p.each((dt) => {
      const slow = Math.min(1, Math.max(0.15, (RIDE.end + 0.6 - t) / 1.4)); t += dt; const x = t * V; cabin.position.y = Math.sin(t * 9) * 0.012; cabin.rotation.z = Math.sin(t * 2.1) * 0.004; ties.position.x = -((t * V * slow) % 0.92); for (const q of wheels) q.rotation.z = -x / 0.36 * 0.5; straps.forEach((q, i) => { q.rotation.z = Math.sin(t * 3.1 + i * 0.35) * 0.2; });
      tunnel.position.x = -x; near.position.x = L / 2 - ((x * 0.55) % L); far.position.x = L / 2 - ((x * 0.16) % L); const q = (t - RIDE.party) / 2.5; party.visible = q > 0 && q < 1; party.position.x = -13 + q * 26; crowd[0]!.position.y = Math.abs(Math.sin(t * 9)) * 0.13; crowd[1]!.position.y = Math.abs(Math.cos(t * 9)) * 0.13;
      if (pole) { pole.z = 0.35; pole.x = -2.15; pole.doll.group.position.y = Y; } if (step === 0 && t > RIDE.party + 0.7) { step = 1; [0, 1, 2, 3].forEach((i) => later(i * 0.2, () => tone([523, 659, 784, 1047][i]!, [523, 659, 784, 1047][i]!, 0.18, 0.07, 'triangle'))); w.say(me, ['s-notes', 'laugh']); }
      if (step === 1 && t > RIDE.light) { step = 2; sfx.whoosh(); }
      // Out in the sun, the dog puts its sunglasses on.
      if (step === 2 && t > RIDE.dog) { step = 3; cool.visible = true; later(1.0, () => { if (dog) dog.doll.joy = 3; fx.jump(bag, 0.1); sfx.woof(); fx.burst([0.55, Y + 1.35, -0.25], { n: 14, up: 1.6, cols: ['#ffd95e', '#fff3c4'] }); w.say(new THREE.Vector3(0.62, Y + 1.72, -0.5), ['s-shades', 'star'], 2.2); }); later(1.7, sfx.giggle); }
      dog?.doll.group.scale.setScalar(1.5); if (cool.visible) { const k = Math.min(1, (t - RIDE.dog) / 1.0); cool.position.y = SHADE[0] + (1 - k) * 1.1; cool.position.z = SHADE[1]; }
      if (step === 3 && t > RIDE.dog + 2.4) { step = 4; w.say(me, ['laugh', 'heart']); }
      if (step === 4 && t > RIDE.end - 0.8) { step = 5; sfx.ding(); later(0.2, sfx.ding); w.say(me, [stop(to).icon]); } if (t > RIDE.end) end();
    });
  }

  // People waiting, and someone with a guitar.
  void join({ skin: 4, hair: 11, hairCol: 2, eyeCol: 1, fringe: 3 }, { top: { id: 'stripe-tee', col: 0 }, bottom: { id: 'wide-trousers', col: 0 }, shoes: { id: 'sneakers', col: 0 }, hat: { id: 'beret', col: 0 } }, [6.35, -0.15], 10, (q) => { const o = buildProp({ use: 'guitar' }); o.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.scale(0.62, 0.62, 0.62); m.geometry.rotateZ(1.1); m.geometry.translate(0.28, -0.1, 0.1); } }); own.push(o); q.doll.give(o); q.doll.pose = 'hold'; band = q; });
  void join({ skin: 9, hair: 2, hairCol: 10, fringe: 1, eyeCol: 3 }, { dress: { id: 'sweater-dress', col: 0 }, shoes: { id: 'ankle-boots', col: 0 }, glasses: { id: 'round-shades', col: 0 } }, [2.95, 0.15], -10, (q) => { friends[0] = q; q.doll.pose = 'phone'; });
  void join({ skin: 2, hair: 8, hairCol: 7, fringe: 2, eyeCol: 5 }, { top: { id: 'cardigan-set', col: 1 }, bottom: { id: 'pleated-skirt', col: 0 }, shoes: { id: 'ballet-flats', col: 0 }, bag: { id: 'tote', col: 0 } }, [-3.9, 0.35], 60, (q) => { friends[1] = q; });
  let band: Person | null = null; let song = 0; let beat = 0; p.each((dt, t) => { if (band && !busy) { band.ry = 0.17 + Math.sin(t * 2.4) * 0.09; if (Math.floor(t / 1.8) !== beat) { beat = Math.floor(t / 1.8); if (beat % 2 === 0 || song > 0) fx.burst([6.6, 1.3, 0.1], { n: 2, up: 1.3, out: 0.4, fall: 0.3, secs: 1.4, size: 0.12, cols: ['#ff8fb8', '#c58bff', '#ffd95e'] }); } } song = Math.max(0, song - dt); });
  p.on('busker', () => { song = 5; w.me.act('dance', 5); for (let i = 0; i < 7; i++) later(i * 0.7, () => { strum(i); fx.burst([6.6, 1.4, 0.2], { n: 5, up: 2, out: 0.8, fall: 0.8, secs: 1.6, size: 0.13, cols: ['#ff8fb8', '#c58bff', '#ffd95e', '#7fd6c8'] }); }); if (band) w.say(band, ['s-notes', 'heart'], 3.5); if (store.once('busker')) later(4.6, () => { store.earn(5); sfx.coin(); w.say(w.me, ['coin']); }); });
  let bite = 0; p.on('snack', () => { const use = ['popcorn', 'boba', 'cupcake'][bite++ % 3]!; fx.jump(p.built.props.get('vend'), 0.05); sfx.drop(); later(0.45, () => { sfx.pop(); fx.hold({ use, sc: 0.8 }, 9); }); });
  // The mosaics play a chord, and one of them blinks.
  p.on('tiles', (t) => { [392, 494, 587, 784, 988].forEach((f, i) => later(i * 0.11, () => { tone(f, f, 0.5, 0.08, 'triangle'); fx.burst([-3.0 + i * 0.5, 1.6 + (i % 2) * 0.8, -4.1], { n: 8, up: 0.9, out: 0.7, fall: 0.6, cols: ['#ffd95e', '#6fcf8f', '#ff8fb8', '#fff3c4'] }); })); fx.secret('subway-tiles', fx.mid(t)); });
};
export default code;
