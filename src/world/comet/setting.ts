import * as THREE from 'three';
import { FOOD, petal } from '../../view/gourmet/food';
import { gourmet, gourmetClear, gourmetShade } from '../../view/gourmet/mat';
import { mix, Mold, smooth, step, TAU, type P3 } from '../../view/gourmet/mold';

/* Her own place at the table, made as finely as the food: one looks at it from close by. In millimetres, with the plate in the middle and the one who looks at +z. */
const { sin, cos, PI, abs } = Math; const GOLD = '#efbf62';
export type Drink = 'lemon' | 'elder' | 'berry' | 'tea';
/** Where her glass stands. */
export const GLASS: P3 = [136, 0, -150];

/** A soft shadow on the cloth: dark in the middle, nothing at the edge. */
const under = (s: Mold, x: number, z: number, rx: number, rz: number, ry = 0): void => s.at(x + 3, 0.6, z + 5, ry, () => s.surf(3, 28, (u, v) => [sin(v * TAU) * rx * [0, 0.62, 0.84, 1.12][Math.round(u * 3)]!, 0, cos(v * TAU) * rz * [0, 0.62, 0.84, 1.12][Math.round(u * 3)]!], '#000000', 'crumb', true));
/** The golden plate below all others, with a rim of small beads. */
function charger(m: Mold): void {
  m.turned([[0, 7.4], [60, 7.4], [118, 7.6], [124, 9], [136, 11.4], [141, 11], [142, 9.4], [128, 3], [110, 0.4]], (u) => mix('#b98238', '#d9a956', step(0.25, 0.6, u)), 'steel', 96);
  for (let i = 0; i < 84; i++) { const a = i / 84 * TAU; m.at(sin(a) * 138.5, 11, cos(a) * 138.5, 0, () => m.ball(2.3, 1.9, 2.3, '#f8dc9c', 'steel', 6)); }
}
/** A thin handle that gets wider towards its end, lying along z with the end at +z. */
function handle(m: Mold, from: number, to: number): void {
  m.surf(20, 8, (u, v) => { const a = v * TAU; const w = 2.1 + 2.9 * step(0.35, 1, u) + (u > 0.94 ? -(((u - 0.94) / 0.06) ** 2) * 4.6 : 0); return [cos(a) * w, 3.6 + sin(a) * (1.7 - 0.5 * u) + 2.2 * sin(u * PI), from + (to - from) * u]; }, GOLD, 'steel', true);
}
function fork(m: Mold): void {
  handle(m, -26, 94); m.surf(8, 8, (u, v) => { const a = v * TAU; const w = 2.2 + 9 * step(0, 0.8, u); return [cos(a) * w, 3.6 + sin(a) * 1.2 - 1.8 * sin(u * PI * 0.8), -24 - u * 26]; }, GOLD, 'steel', true);
  for (let i = 0; i < 4; i++) { const x = -8.4 + i * 5.6; m.tube(smooth([[x, 2.2, -48], [x, 2.6, -64], [x * 0.96, 5.6, -84]], 8), (t) => 1.75 - 1.1 * t, GOLD, 'steel', 6, 0.7); }
}
function knife(m: Mold): void {
  handle(m, -2, 94); m.surf(16, 8, (u, v) => { const a = v * TAU; const w = 6.6 * (u < 0.8 ? 0.45 + 0.55 * step(0, 0.3, u) : Math.sqrt(Math.max(0.01, 1 - ((u - 0.8) / 0.2) ** 2))); return [cos(a) * w + (u > 0.8 ? (u - 0.8) * 12 : 0), 3.4 + sin(a) * 1.0, 1 - u * 92]; }, '#f8dfa6', 'steel', true);
}
function spoon(m: Mold): void {
  handle(m, -30, 94); m.surf(9, 20, (u, v) => { const a = v * TAU; const r = u * (1 - 0.08 * cos(a)); return [sin(a) * r * 14, 6.4 - (1 - u * u) * 4.6, -52 + cos(a) * r * 23]; }, '#f8dfa6', 'steel', true);
}
/** A flower with round petals, open to the sky. */
function flower(m: Mold, r: number, a: string, b: string, turn: number): void {
  for (const [n, l, up, y, off] of [[6, r, 0.22, 2.4, 0], [5, r * 0.74, 0.62, 3.4, 0.5], [4, r * 0.46, 1.05, 4.4, 0.2]] as const) for (let i = 0; i < n; i++) m.at(0, y, 0, turn + (i + off) / n * 360, () => petal(m, l, l * 0.5, (u) => mix(a, b, u * 0.9), { up, cup: 0.42, tip: 1.55, n: 7, fin: 'cream' }));
  for (let i = 0; i < 9; i++) { const q = i * 2.4; const k = Math.sqrt(i / 9) * r * 0.15; m.at(sin(q) * k, 6.4 + r * 0.1, cos(q) * k, 0, () => m.ball(1.1, 1.2, 1.1, i % 2 ? '#ffd76a' : '#f2a93c', 'cream', 6)); }
}
function leaf(m: Mold, l: number, turn: number, c = '#5f9f62'): void { m.at(0, 1.2, 0, turn, () => petal(m, l, l * 0.24, (u, v) => mix(mix(c, '#a9d08a', u * 0.6), '#dcefb8', step(0.09, 0, abs(v - 0.5)) * 0.7), { up: 0.12, cup: 0.3, tip: 0.8, n: 8 })); }
/** A small loose bunch, lying on the cloth. */
function posy(m: Mold, s: Mold, x: number, z: number, turn: number, big = 1): void {
  under(s, x, z, 34 * big, 26 * big, turn); m.at(x, 0, z, turn, () => { for (const [l, a] of [[42, 100], [36, 62], [40, -112], [30, -70], [33, 10], [30, 178]] as const) leaf(m, l, a, a % 4 ? '#6fae72' : '#4f8f5c');
    m.at(0, 2, 0, 0, () => flower(m, 19, '#ffd9e2', '#f28fae', 12)); m.at(24, 0, 9, 0, () => flower(m, 13, '#fffaf0', '#ffe3cf', 40)); m.at(-23, 0, 6, 0, () => flower(m, 14, '#fff3f0', '#fbc0cb', 70)); m.at(-7, 1, -20, 0, () => flower(m, 11, '#e6dcff', '#b59bea', 20));
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; m.tube(smooth([[0, 2, 0], [sin(a) * 17, 9, cos(a) * 15], [sin(a) * 31, 11, cos(a) * 26]], 5), 0.45, '#8fbf7a', 'leaf', 4); m.at(sin(a) * 31, 11.5, cos(a) * 26, 0, () => m.ball(2.3, 2.3, 2.3, '#fffaf2', 'cream', 7)); } }, 0, 0, big);
}
/** Linen, folded long and held by a ring of gold with a small star. */
function napkin(m: Mold, s: Mold, x: number, z: number, turn: number, c: string, d: string): void {
  under(s, x, z, 40, 78, turn); m.at(x, 0, z, turn, () => {
    for (let k = 0; k < 3; k++) m.surf(26, 14, (u, v) => { const q = v * 2 - 1; const t = u * 2 - 1; const w = (33 - k * 5) * (0.42 + 0.58 * step(0, 0.75, abs(t)) ** 1.0); const f = 1 + 0.5 * cos(q * 7 + k) * (1 - 0.4 * abs(t)); return [q * w, 2.4 + k * 3 + f * 2.1 * (1.35 - abs(t)) - q ** 6 * (2 + k * 2.6), t * (74 - k * 4) + sin(q * 3 + k) * 2]; }, (u, v) => mix(mix(c, d, 0.5 + 0.5 * cos((v * 2 - 1) * 7 + k)), '#fff6ee', step(0.03, 0.0, Math.min(u, 1 - u)) * 0.7), 'cream');
    m.surf(24, 8, (u, v) => { const a = u * TAU; const b = v * TAU; const R = 1 + cos(b) * 0.1; return [cos(a) * 17.5 * R, 9.5 + sin(a) * 10 * R, sin(b) * 5]; }, GOLD, 'steel'); m.at(0, 19.6, 0, 18, () => FOOD.star!(m, 0, m, 0), 0, 0, 1.25); });
}
/** A small light in a cup of rosy glass. The flame is soft, never white. */
function light(m: Mold, c: Mold, s: Mold, x: number, z: number): void {
  under(s, x, z, 30, 30); m.at(x, 0, z, 0, () => { m.turned([[0, 11], [17, 11], [19.5, 10], [19.5, 3], [0, 3]], (u) => mix('#fff0da', '#ffc98f', u), 'cream', 24); m.turned([[22, 0.4], [26, 0.6], [26.6, 2.2], [22, 3]], GOLD, 'steel', 32); m.surf(12, 14, (u, v) => { const r = 6 * sin(PI * u ** 1.5) ** 0.9; return [sin(v * TAU) * r, 37 - u * 25, cos(v * TAU) * r]; }, (u) => mix('#ff9a3c', '#ffe08a', step(0.15, 0.7, u)), 'leaf', true); });
  c.at(x, 0, z, 0, () => { c.turned([[25.5, 27], [26.6, 26.6], [26.6, 22], [24.5, 14], [21, 3], [0, 2]], '#ffb7c0', 'glass', 36); });
}
/** A wheel of lemon, standing on the rim. */
function wheel(m: Mold, r: number, peel: string, meat: string): void {
  const face = (y: number, flip: boolean): void => m.surf(8, 40, (u, v) => { const a = v * TAU; return [sin(a) * u * r, y + (flip ? -1 : 1) * 0.5 * (1 - u), cos(a) * u * r]; }, (u, v) => { const seg = abs(((v * 8) % 1) - 0.5); const pith = Math.max(step(0.76, 0.82, u), step(0.42, 0.47, seg + (0.16 - u * 0.16)), step(0.12, 0.06, u)); return mix(mix(mix(meat, '#fff7c8', 0.3 + 0.25 * sin(v * 210 + u * 30)), '#fffbe6', pith), peel, step(0.9, 0.95, u)); }, 'moist', true);
  face(2.2, false); face(-2.2, true); m.surf(3, 40, (u, v) => { const a = v * TAU; const k = r + sin(u * PI) * 0.7; return [sin(a) * k, 2.2 - u * 4.4, cos(a) * k]; }, peel, 'moist', true);
}
const MIX: Record<Drink, { top: string; low: string }> = { lemon: { top: '#ffeb78', low: '#ffd23c' }, elder: { top: '#eaf6cf', low: '#cfe8a0' }, berry: { top: '#ffb3c6', low: '#e23a72' }, tea: { top: '#d98b3a', low: '#b9621f' } };
/** Tall, clear and full of ice, with something pretty on the rim and a striped straw. */
function tumbler(m: Mold, c: Mold, s: Mold, d: Drink): void {
  const H = 122; const R = 29; const { top, low } = MIX[d]; under(s, 0, 0, 34, 34); const wall = (y: number): number => R - 5.5 * (1 - y / H);
  m.turned([[0, 2.2], [27, 2.2], [31, 2.8], [31.6, 1.4], [31, 0.2]], GOLD, 'steel', 36);
  // The straw goes in behind the drink, so its lower half is seen through it.
  const straw: P3[] = Array.from({ length: 60 }, (_, i) => { const t = i / 59; return [-13 + t * 27, 10 + t * 152, -4 - t * 7]; }); const two = d === 'berry' ? '#ff86a8' : d === 'elder' ? '#8fc79a' : '#ff9fb4'; m.tube(straw, 3.1, (u, v) => ((u * 15 + v) % 1 < 0.5 ? rgb2(two) : rgb2('#fffaf2')), 'gloss', 10);
  const LEVEL = 92; c.turned([[0, LEVEL], [wall(LEVEL) - 3, LEVEL], [wall(LEVEL) - 1.8, LEVEL - 1.6], [wall(60) - 1.8, 60], [wall(30) - 1.8, 30], [wall(9) - 1.8, 10], [wall(9) - 5, 8], [0, 8]], (u) => mix(top, low, step(0.15, 0.95, u)), 'gloss', 40);
  // Ice: rounded cubes, some of them looking out at the top.
  for (const [x, y, z, a, b, k] of [[-9, 95, 5, 20, 14, 10.5], [10, 94, 6, 65, -18, 10], [1, 97, -10, 40, 30, 9.5], [8, 74, 9, 10, 40, 9.5], [-10, 70, 8, 50, 20, 9.5], [2, 52, 11, 30, 60, 9]] as const) for (const q of [m, c].slice(y > 90 ? 0 : 1, y > 90 ? 1 : 2)) q.at(x, y, z, a, () => q.ball(k, k, k, y > 90 ? '#e8f6fb' : '#ffffff', y > 90 ? 'jelly' : 'glass', 16, (p) => { const n = (e: number): number => Math.sign(e) * abs(e / k) ** 0.34 * k * 0.92; return [n(p[0]), n(p[1]), n(p[2])]; }), b, b * 0.6);
  // Bubbles climb along the glass.
  for (let i = 0; i < 46; i++) { const a = i * 2.39996; const y = 13 + ((i * 37) % 76); const r = wall(y) - 1.2; const k = 0.7 + (i % 4) * 0.32; m.at(sin(a) * r, y, cos(a) * r, 0, () => m.ball(k, k, k, '#fffdf2', 'pearl', 6)); }
  c.turned([[wall(H) - 1.6, H - 1], [wall(H) - 0.8, H], [wall(H), H - 1], [wall(90), 90], [wall(60), 60], [wall(30), 30], [wall(8), 8], [wall(4) - 1, 3], [0, 3]], '#eefaff', 'glass', 48); c.turned([[wall(H) - 1.9, H], [wall(H) - 0.4, H + 1.1], [wall(H) + 0.5, H - 0.6]], '#ffffff', 'gloss', 48);
  if (d === 'lemon') m.at(-19, H + 6, 15, -38, () => wheel(m, 19, '#ffc928', '#ffe066'), 90);
  if (d === 'elder') { m.at(-19, H + 5, 15, -38, () => wheel(m, 17, '#7fbf4d', '#cfe88f'), 90); m.at(2, 104, 8, 0, () => { for (let i = 0; i < 7; i++) { const a = i * 0.9; const r = i ? 9 : 0; m.at(sin(a) * r, 2 + (i ? 0 : 3), cos(a) * r, i * 50, () => { for (let k = 0; k < 5; k++) m.at(0, 0, 0, k * 72, () => petal(m, 4.6, 2.1, '#fffdf4', { up: 0.3, tip: 1.3, n: 3, fin: 'cream' })); m.ball(1.1, 1.1, 1.1, '#ffd65c', 'cream', 6); }); } }); }
  if (d === 'berry') { m.tube([[-32, H + 7, 14], [0, H + 5.5, 11], [32, H + 4, 8]], 0.9, GOLD, 'steel', 6); for (const [x, k] of [[-15, 0], [15, 1]] as const) m.at(x, H - 1.5, 11, 0, () => FOOD.raspberry!(m, k, c, 0), 0, 0, 1.12); m.at(0, H, 11, 0, () => FOOD.blueberry!(m, 0.3, c, 0), 0, 0, 1.1); m.at(-34, H + 7.2, 14.2, 0, () => FOOD.star!(m, 0, c, 0), 90, 0, 0.7); for (const a of [150, 205]) m.at(1, 103, -2, a, () => leaf(m, 21, 0, '#4fa05e'), -42); }
}
/** Tea in a cup of glass, with a star of anise and a tiny star of sugar on the saucer. */
function teacup(m: Mold, c: Mold, s: Mold): void {
  under(s, 0, 0, 52, 52); m.turned([[0, 4], [22, 4], [38, 5.4], [48, 8.4], [49.6, 8.2], [48, 6.4], [30, 1], [0, 0.6]], (u) => mix('#fffaf2', '#f6dfe2', step(0.2, 0.55, u)), 'china', 56); m.turned([[47.4, 8.7], [49.8, 9], [50, 7.8]], GOLD, 'steel', 56);
  const P: [number, number][] = [[39, 52], [38.4, 44], [35.5, 31], [29, 18], [20, 10], [0, 8]]; c.turned([[0, 41], [34.4, 41], [36.3, 40.2], [33.8, 30], [27.4, 18.6], [18.6, 11.6], [0, 10]], (u) => mix('#e39a45', '#b45c1c', step(0.1, 0.9, u)), 'gloss', 48);
  m.at(-4, 41.4, 6, 12, () => { for (let i = 0; i < 8; i++) m.at(0, 0, 0, i * 45, () => petal(m, 11, 2.6, (u) => mix('#7a3b1c', '#b0652f', u), { up: 0.12, cup: -0.3, tip: 0.9, n: 5, fin: 'moist' })); m.ball(2.2, 1.6, 2.2, '#e2a24a', 'gloss', 8); }); m.at(13, 41.4, -9, 0, () => FOOD.leafgold!(m, 0.4, c, 0), 0, 0, 0.7);
  c.turned([[37.8, 51], [38.4, 52.6], ...P], '#fff6e8', 'glass', 56); m.turned([[37.6, 52.2], [38.7, 53.2], [39.6, 52]], GOLD, 'steel', 56);
  m.tube(smooth([[33, 44, 14], [50, 46, 21], [56, 34, 24], [46, 22, 19.5], [30, 21, 13]], 22), 2.3, GOLD, 'steel', 8); m.at(-40, 9, 17, 30, () => { spoonlet(m); }, 0, 0, 0.62); m.at(20, 6, 38, 0, () => FOOD.star!(m, 0.3, c, 0), 0, 0, 0.9);
}
const spoonlet = (m: Mold): void => { m.at(0, 0, 0, 0, () => spoon(m)); };
const hexes = new Map<string, [number, number, number]>(); function rgb2(h: string): [number, number, number] { let c = hexes.get(h); if (!c) hexes.set(h, c = mix(h, h, 0)); return c; }

/** The soft shadows of `under`: strong in the middle, nothing at the edge. */
function fade(q: THREE.Mesh): void { const k = q.geometry.getAttribute('color'); for (let i = 0; i < k.count; i++) k.setW(i, [0.62, 0.5, 0.26, 0][Math.floor((i % 112) / 28)]!); }
/** Everything for her at the table but the food, standing on the cloth. Throw it away with `freeCreation`. */
export function setting(d: Drink | null, wide: boolean): THREE.Group {
  const m = new Mold(); const c = new Mold(); const s = new Mold(); under(s, 0, 0, 146, 146); charger(m);
  for (const [x, f] of [[-158, fork], [-181, fork], [158, knife], [181, spoon]] as const) { under(s, x, 4, 8, 96); m.at(x, 0, 0, 0, () => f(m), 0, 0, x === -181 ? 0.92 : 1); }
  if (d) { const at: P3 = d !== 'tea' ? GLASS : wide ? [164, 0, -152] : [116, 0, -166]; m.at(...at, 0, () => c.at(...at, 0, () => s.at(...at, 0, () => (d === 'tea' ? teacup(m, c, s) : tumbler(m, c, s, d))))); }
  posy(m, s, wide ? -168 : -112, wide ? -146 : -166, 24, wide ? 1 : 0.86); napkin(m, s, wide ? -236 : 52, wide ? 12 : 226, wide ? 6 : 74, '#f6b9c6', '#e98ba4'); if (!wide) light(m, c, s, -92, 214); else light(m, c, s, -232, -96);
  const g = new THREE.Group(); for (const [o, mat, n] of [[m, gourmet, 0], [s, gourmetShade, 1], [c, gourmetClear, 2]] as const) { if (o.empty) continue; const q = new THREE.Mesh(o.build(), mat); q.renderOrder = n; if (o === s) fade(q); g.add(q); }
  // A white plate with a golden star waits there until a dish comes.
  const e = new Mold(); e.turned([[0, 11], [68, 11], [80, 12.4], [102, 18], [118, 20.4], [121, 19.8], [114, 16], [78, 8.4], [0, 7.6]], (u) => mix('#fffdf8', '#f7ebe4', step(0.3, 0.6, u)), 'china', 72); e.turned([[117.6, 20.7], [120, 21.5], [122, 20], [119.6, 18.8]], '#e0ac52', 'steel', 72); e.at(0, 11, 0, 0, () => FOOD.star!(e, 0, e, 0), 0, 0, 3.4); const show = new THREE.Mesh(e.build(), gourmet); show.name = 'show'; g.add(show);
  if (d === 'tea') g.add(steam(wide ? [0.164, 0.05, -0.152] : [0.116, 0.05, -0.166]));
  return g;
}

/** Steam over the tea: a few soft clouds that rise, turn and fade. `drift` moves them. */
let puff: THREE.Texture | null = null;
function steam(at: P3): THREE.Group {
  if (!puff) { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d')!; const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(0.45, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); puff = new THREE.CanvasTexture(e); }
  const g = new THREE.Group(); g.name = 'steam'; g.position.set(...at); for (let i = 0; i < 5; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#fff7f0', transparent: true, depthWrite: false, opacity: 0 })); o.renderOrder = 4; g.add(o); } return g;
}
export function drift(set: THREE.Object3D, t: number): void {
  set.getObjectByName('steam')?.children.forEach((o, i) => { const k = (t * 0.32 + i / 5) % 1; o.position.set(sin(t * 1.1 + i * 2 + k * 4) * 0.012 * (0.3 + k), k * 0.11, cos(i * 2.6) * 0.008); o.scale.set(0.024 + k * 0.034, 0.036 + k * 0.05, 1); (o as THREE.Sprite).material.opacity = sin(k * PI) * 0.5; });
}
/** Lets go of what only the steam has. */
export function calm(set: THREE.Object3D): void { set.getObjectByName('steam')?.children.forEach((o) => (o as THREE.Sprite).material.dispose()); }

/** The present from the chef: a rosy shell with cream, on a plate like the night sky. */
export function treat(): THREE.Group {
  const m = new Mold(); const c = new Mold(); const s = new Mold(); m.turned([[0, 5.4], [70, 5.4], [84, 7], [104, 13], [119, 15.4], [122, 14.8], [116, 11], [80, 1.4], [60, 0]], (u) => mix('#232a63', '#3a3f86', step(0.35, 0.6, u)), 'starry', 80); m.turned([[118.6, 15.7], [121, 16.4], [123, 15], [120.6, 13.8]], '#e0ac52', 'steel', 80);
  s.at(0, 5.6, 0, 0, () => under(s, 0, 0, 42, 42)); m.at(0, 5.4, 0, 14, () => {
    const foot = (y: number): void => m.surf(3, 90, (u, v) => { const r = 32.4 + sin(v * TAU * 21) * 0.7 + sin(v * TAU * 34 + y) * 0.5 + sin(u * PI) * 1.4; return [sin(v * TAU) * r, y + u * 4, cos(v * TAU) * r]; }, '#f7a9c0', 'crumb', true);
    m.turned([[33, 9.4], [33, 5], [30, 1], [0, 0]], '#f290b0', 'cream', 48); foot(7.6); m.turned([[0, 21], [30, 20], [32.6, 16], [30, 11.4], [0, 11]], '#fff4e4', 'foam', 48); foot(19.6); m.turned([[0, 41], [12, 40.2], [22, 37], [29, 31.6], [32.4, 25.8], [32.4, 23]], (u) => mix('#fbb6ca', '#f290b0', u), 'cream', 48);
    for (let i = 0; i < 3; i++) m.at(sin(i * 2.1 + 0.4) * 12, 39.6, cos(i * 2.1 + 0.4) * 12, 0, () => m.ball(1.7, 1.7, 1.7, '#fff6e6', 'pearl', 8)); m.at(0, 40.6, 0, 0, () => FOOD.star!(m, 0.2, c, 0), 0, 0, 1.5); });
  for (const [x, z, r] of [[-62, 26, 13], [58, -34, 11]] as const) m.at(x, 6.4, z, 20, () => { flower(m, r, '#fff6f0', '#fbb7c8', 30); leaf(m, r * 1.7, 120); leaf(m, r * 1.6, -100); }); for (let i = 0; i < 26; i++) { const a = -0.5 + i * 0.085; const r = 58 + sin(i * 5) * 5; const k = 0.8 + (i % 4) * 0.35; m.at(sin(a) * r, 6 + k * 0.4, cos(a) * r, 0, () => m.ball(k, k, k, i % 3 ? '#e9b95c' : '#fff2d8', i % 3 ? 'gold' : 'pearl', 6)); }
  const g = new THREE.Group(); for (const [o, mat, n] of [[m, gourmet, 0], [s, gourmetShade, 1], [c, gourmetClear, 2]] as const) { if (o.empty) continue; const q = new THREE.Mesh(o.build(), mat); q.renderOrder = n; if (o === s) fade(q); g.add(q); } return g;
}

/** The little jug for the sauce: white china with a golden rim, a round belly and a lip to pour from (towards -x). */
export function jug(sauce: string): THREE.Group {
  const m = new Mold(); const lip = (v: number, r: number, y: number): P3 => { const a = v * TAU; const k = step(46, 72, y) * Math.max(0, -sin(a)) ** 5; return [sin(a) * r * (1 + k * 0.55), y + k * 5, cos(a) * r * (1 - k * 0.2)]; };
  m.turned([[0, 58], [17, 58], [18.6, 58.4]], sauce, 'gloss', 44, lip); m.turned([[18, 58], [20.4, 72], [21.8, 74], [22, 72], [20.6, 62], [23, 48], [29, 30], [30, 20], [26, 8], [18, 3], [18, 0], [0, 0]], (u) => mix('#fffdf8', '#f3e4de', step(0.4, 1, u)), 'china', 44, lip); m.turned([[20.3, 72.4], [21.6, 75.2], [22.9, 72.6]], '#e6b152', 'steel', 44, lip);
  m.turned([[29.4, 31], [30.6, 29.4], [30.4, 27.6]], '#e6b152', 'steel', 44); m.tube(smooth([[20, 66, 0], [36, 70, 0], [47, 58, 0], [44, 38, 0], [29, 26, 0]], 24), (t) => 3.2 - 0.9 * sin(t * PI), '#fffaf4', 'china', 10);
  const g = new THREE.Group(); g.add(new THREE.Mesh(m.build(), gourmet)); return g;
}
