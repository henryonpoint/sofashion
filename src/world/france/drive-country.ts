import type { Part, Season } from '../../game/types';
import { B, K0, S } from './drive-parts';
import { height, luck, type Scene } from './drive-kit';
import { bale, balls, basin, boxTree, chapel, cone, cottage, court, cypress, fence, gate, hedge, hives, jets, lamp3, mill, roundTree, stall, statue, well, wall, wing, bed, blooms, cheeses, loaves, parasol, cafe, GOLD, MARBLE } from './drive-pieces';

/** Lavender: the spikes, a lighter touch on top, the green below. */
const HUE: Record<Season, [string, string, string]> = { spring: ['#a98be6', '#c0a6f2', '#86b872'], summer: ['#8a5bd6', '#a97ce6', '#7fa874'], autumn: ['#a08fb8', '#b9a9c9', '#a9ac74'], winter: ['#dfe4f2', '#f4f7ff', '#b9ccc0'] };
export const PALACE = { x: -200, z: 176 }; export const FOUNTAIN = { x: -200, z: 231, r: 8 }; export const MILL = { x: -303, z: 383 };
/** A row of plants along z: a wavy ridge, cheap enough for a whole field. */
function ridge(s: Scene, x: number, z0: number, z1: number, w: number, h: number, side: string, top: string, seed: number): void {
  const r = luck(seed); const L = 3; let o = 1; for (let z = z0; z < z1 - 0.1; z += L) { const e = Math.min(z1, z + L); const q = 0.85 + r() * 0.3; const m = s.pile(x, z); const [a, b] = [height(x, z), height(x, e)]; const y = a + h * o; const Y = b + h * q; const t = w * 0.28; m.quad([x + w / 2, a, e], [x + w / 2, a, z], [x + t, y, z], [x + t, Y, e], side, 'sway').quad([x - w / 2, a, z], [x - w / 2, a, e], [x - t, Y, e], [x - t, y, z], side, 'sway').up([x - t, y, z], [x + t, y, z], [x + t, Y, e], [x - t, Y, e], top, 'sway'); o = q; }
}
const tuft = (c: readonly [string, string, string], n: number): Part[] => [S(0.5, 0.36, 0.5, 0, 0, 0, c[2], 6, { g: 'sway' }), ...Array.from({ length: n }, (_, i) => { const a = i * 2.4; const r = 0.13 * Math.sqrt(i); return K0(0.1, 0.52, Math.sin(a) * r * 1.4, 0.34 + (i % 3) * 0.05, Math.cos(a) * r * 1.4, i % 2 ? c[0] : c[1], 4, { e: [Math.cos(a) * r * 60, 0, -Math.sin(a) * r * 60], g: 'sway' }); })];
const tall = (c: string, mid: string): Part[] => [K0(0.06, 1.6, 0, 0, 0, '#7da85a', 3, { g: 'sway' }), K0(0.2, 0.75, 0, 0.6, 0.1, '#8fbf6a', 3, { e: [40, 60, 0], g: 'sway' }), K0(0.2, 0.75, 0, 0.8, 0.1, '#9ccb72', 3, { e: [40, 240, 0], g: 'sway' }), K0(0.46, 0.1, 0, 1.6, 0.02, c, 9, { e: [72, 0, 0], g: 'sway' }), K0(0.24, 0.12, 0, 1.6, 0.07, mid, 6, { e: [72, 0, 0], g: 'sway' })];

export function country(s: Scene, season: Season): void {
  const c = HUE[season]; const r = luck(5); const cold = season === 'winter'; const TUFT = (): Part[] => tuft(c, 11);
  // Lavender on both sides of the first road: long rows, real bushes close by.
  const blue = (x: number, z: number): boolean => s.free(x, z, -0.4) && (x < -352 || z < 226) && Math.hypot(x + 372, z - 172) > 10 && !(x > -372 && x < -360 && z > 238 && z < 252); for (let x = -452, i = 0; x < -322; x += 2.5, i++) for (let z = 146; z < 344; z += 3) { if (!blue(x, z)) continue; let e = z; while (e < 344 && blue(x, e)) e += 3; if (e - z > 5) { ridge(s, x, z, e, 2.05, 0.95, c[0], i % 3 ? c[0] : c[1], (x | 0) + z); for (let q = z + 0.4; q < e; q += 1.05) if (s.land.road(x, q) < 10) s.put('tuft', TUFT, x + (r() - 0.5) * 0.2, q, { fine: true, k: 0.95 + r() * 0.35, ry: r() * 360 }); } z = e; }
  // Poppies and daisies along the lane.
  const POP = season === 'winter' ? [] : season === 'autumn' ? ['#e8a13f', '#d9748c', '#fff4e0'] : ['#f0453a', '#fffaf0', '#ffd35e']; if (POP.length) for (const k of [-1, 1]) s.along('country', 4, 362, k * 6.1, 2.1, (q, i) => { if (s.land.road(q.x, q.z) < 1.4) return; s.put(`pop${i % 3}`, () => [0, 1, 2, 3, 4].flatMap((j): Part[] => { const [x, z, h] = [Math.sin(j * 2.4) * 0.5, Math.cos(j * 2.4) * 0.5, 0.35 + j % 3 * 0.12]; return [K0(0.05, h, x, 0, z, '#7fb56a', 3, { g: 'sway' }), S(0.12, 0.09, 0.12, x, h - 0.04, z, POP[(i + (j > 3 ? 1 : 0)) % 3]!, 5, { g: 'sway' })]; }), q.x + (r() - 0.5) * 1.2, q.z + (r() - 0.5) * 1.2, { fine: true, ry: r() * 360 }); });
  // Sunflowers inside the bend.
  if (!cold) { const col = season === 'spring' ? ['#ffe27a', '#b98a3a'] : season === 'autumn' ? ['#f0b03e', '#7a4a2a'] : ['#ffc928', '#7a4526']; for (let x = -264; x < -211; x += 2.3) for (let z = 286; z < 356; z += 1.75) if (s.free(x, z, 0.6)) s.put('sun', () => tall(col[0]!, col[1]!), x + (r() - 0.5) * 0.5, z + (r() - 0.5) * 0.4, { k: 0.85 + r() * 0.4, ry: r() * 40 - 20 }); } else for (let x = -262; x < -211; x += 2.6) ridge(s, x, 288, 352, 1.4, 0.3, '#d8c8a8', '#f4f7ff', x | 0);
  // Vines on their wires.
  const vine = season === 'autumn' ? ['#d98a4a', '#e8b04a'] : cold ? ['#a08a78', '#f4f7ff'] : ['#6fae5c', '#8cc46e']; for (let x = -346; x < -302; x += 3) { ridge(s, x, 316, 356, 0.9, 1.5, vine[0]!, vine[1]!, x | 0); for (let z = 316; z <= 356; z += 8) s.put('post', () => [B(0.12, 1.9, 0.12, 0, 0, 0, '#b98a5a')], x, z); if (!cold) for (let z = 317; z < 356; z += 1.7) s.put('grape', () => [K0(0.13, 0.34, 0, 0, 0, '#7a4fb0', 6, { e: [180, 0, 0] })], x + 0.44, z, { fine: true, y: 0.75 }); }
  for (let x = -262; x < -214; x += 3) { ridge(s, x, 384, 412, 0.9, 1.5, vine[0]!, vine[1]!, x | 0); }
  // The village: honey stone on both sides, the chapel behind, a well, a baker, a table in the sun.
  const len = s.length('country'); void len; let n = 0; for (const off of [8.7, -8.7]) s.along('country', 78, 146, off, 8.9, (q) => { n++; const i = n; if (off < 0 && (n === 11 || n === 12)) return; const w = 6.4 + (i % 3) * 0.8; const bx = q.x - Math.sin(q.ry * Math.PI / 180) * 3; const bz = q.z - Math.cos(q.ry * Math.PI / 180) * 3; if (!s.free(bx, bz, 1.4)) return; s.put(`cottage${i % 7}`, () => cottage(i % 7 + 1, w), q.x, q.z, { ry: q.ry }); });
  s.put('chapel', () => chapel, -331, 231, { ry: 10 }); s.put('well', () => well, -309, 262.8); s.put('bakery', () => stall('#e8a34e', '#c8935a', loaves), -303.5, 249.6, { ry: 18 });
  for (const [x, z] of [[-313.6, 263.5], [-304.8, 266.4]] as const) { s.put('cafe-r', () => cafe('#e8585f'), x, z, { fine: true }); }
  // The mill on its little hill. Its sails are made with the things that move.
  s.put('mill', () => mill(), MILL.x, MILL.z, { ry: 60 }); s.put('bales', () => bale, -288, 366, { ry: 30 }); for (const [x, z, a] of [[-296, 361, 80], [-312, 372, 20], [-256, 384, 100], [-228, 379, 10], [-236, 383, 70]] as const) s.put('bales', () => bale, x, z, { ry: a });
  s.put('hives', () => hives, -366, 246, { ry: 60 }); s.put('honey', () => stall('#ffb93e', '#c8935a', cheeses), -270, 272, { ry: 100 });
  // Cypresses, walls and round trees, everywhere a gap would be dull.
  s.along('country', 6, 74, -7.4, 11, (q, i) => { if (i % 4 === 3) return; s.put(`cyp${i % 3}`, () => cypress(5.5 + (i % 3) * 1.1), q.x, q.z); }); s.along('country', 40, 78, 7.2, 7, (q) => s.put('wall6', () => wall(6.4), q.x, q.z, { ry: q.ry }));
  s.along('country', 168, 352, -8, 9, (q, i) => { if (!s.free(q.x, q.z, 0.8)) return; if (i % 3 === 2) s.put(`round${i % 2}`, () => roundTree(i % 2), q.x, q.z, { k: 1 + r() * 0.3, ry: r() * 360 }); else s.put(`cyp${i % 3}`, () => cypress(5.5 + (i % 3) * 1.1), q.x, q.z, { k: 0.8 + r() * 0.3 }); });
  s.along('country', 150, 230, 7, 7, (q, i) => { if (s.free(q.x, q.z, 1.5)) s.put(i % 2 ? 'wall6' : 'hedge6', () => (i % 2 ? wall(6.4) : hedge(6)), q.x, q.z, { ry: q.ry }); });
  for (let i = 0; i < 150; i++) { const x = -455 + r() * 250; const z = 110 + r() * 340; if (s.land.road(x, z) < 26 || x > -372 && x < -318 && z < 235 || x < -374 && z > 145 && z < 350 || x > -350 && z > 312 && z < 360 || Math.hypot(x - MILL.x, z - MILL.z) < 16 || x > -266 && z > 380 && z < 416 || x > -250) continue; s.put(`round${i % 2}`, () => roundTree(i % 2), x, z, { k: 1.2 + r() * 0.7, ry: r() * 360 }); }
  for (const [x, z, a, k] of [[-405, 128, 20, 1.1], [-345, 400, 140, 1.1], [-420, 372, 60, 1.1], [-260, 428, 190, 1.2]] as const) s.put(`cottage${k > 1.15 ? 3 : 4}`, () => cottage(k > 1.15 ? 4 : 5), x, z, { ry: a, k });
}

export function versailles(s: Scene, season: Season): void {
  const { x: X, z: Z } = PALACE; const r = luck(17); void season;
  // The long avenue of clipped trees, with marble people in between.
  for (let z = 346, i = 0; z > 264; z -= 7.6, i++) for (const k of [-1, 1]) { if (!s.free(X + k * 9.6, z, 0.4)) continue; s.put('boxtree', () => boxTree, X + k * 9.6, z); if (i % 2 === 0) s.put(`statue${(i / 2 + (k > 0 ? 1 : 0)) % 2}`, () => statue((i / 2 + (k > 0 ? 1 : 0)) % 2), X + k * 8.4, z - 3.8, { ry: -k * 90 }); s.put('boxtree', () => boxTree, X + k * 16, z - 2); }
  s.along('palace', 104, 172, 9.6, 7.4, (q, i) => { s.put('boxtree', () => boxTree, q.x, q.z, { ry: q.ry }); if (i % 2) s.put('lamp3', () => lamp3, q.x + Math.sin(q.a) * 3.6, q.z + Math.cos(q.a) * 3.6, { ry: q.ry }); }); s.along('palace', 60, 172, -9.6, 7.4, (q) => { if (s.free(q.x, q.z, 0.4)) s.put('boxtree', () => boxTree, q.x, q.z, { ry: q.ry }); });
  // Palace, court and golden gate.
  s.floor(X - 48, Z - 2, X + 48, 250, 0.03, '#f0dfba', 'tile', 14); s.disc(X, FOUNTAIN.z, 14.5, 0.06, '#f8ecd0', 'tile'); const c = court(); s.put('court', () => c.a, X, Z); s.put('court-b', () => c.b, X, Z); const w = wing(26); for (const k of [-1, 1]) { s.put('wing', () => w.a, X + k * 26, Z + 1); s.put('wing-b', () => w.b, X + k * 26, Z + 1); s.put('wing', () => w.a, X + k * 41, Z + 14, { ry: -k * 90 }); s.put('wing-b', () => w.b, X + k * 41, Z + 14, { ry: -k * 90 }); }
  s.put('gate', () => gate, X, 212); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) s.put('fence', () => fence, X + k * (9.4 + i * 6), 212, { ry: k > 0 ? 0 : 180 }); for (let i = 0; i < 6; i++) s.pool(X - 30 + i * 12, Z + 5, 7, '#ffc46a', 0.4); for (const [a, b] of [[-14, 200], [14, 200], [-14, 188], [14, 188]] as const) { s.put('lamp3', () => lamp3, X + a, b); s.lamp(X + a, 4.6, b, 1.6, '#ffd28a', 6); }
  // The fountain with its gardens on both sides.
  s.put('basin', () => basin(FOUNTAIN.r), X, FOUNTAIN.z); s.put('jets', () => jets(FOUNTAIN.r), X, FOUNTAIN.z); s.pool(X, FOUNTAIN.z, 12, '#ffd9a0', 0.4, 0.62); s.lamp(X, 4.4, FOUNTAIN.z, 2.4, '#ffe2b0');
  for (const k of [-1, 1]) for (const [dx, z] of [[24, 222], [24, 238], [37, 222], [37, 238]] as const) { const x = X + k * dx; if (!s.free(x, z, 5)) continue; s.put(`bed${(dx + z) % 2}`, () => [...bed(10, 11, (dx + z) % 2), ...[-1, 1].flatMap((a): Part[] => [B(3, 0.3, 0.5, a * 2.6, 0.22, 0, 'hedge'), B(0.5, 0.3, 3, 0, 0.22, a * 2.8, 'hedge')])], x, z); for (const [a, b] of [[-6, -6.6], [6, -6.6], [-6, 6.6], [6, 6.6]] as const) if (s.free(x + a, z + b, 0.6)) s.put('cone', () => cone(), x + a, z + b); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.45; s.put('balls', () => balls, X + Math.sin(a) * 12.6, FOUNTAIN.z + Math.cos(a) * 12.6); }
  // Woods behind, and along the road to town.
  for (let i = 0; i < 120; i++) { const x = -262 + r() * 200; const z = 140 + r() * 200; if (s.land.road(x, z) < 16 || x > X - 52 && x < X + 52 && z > Z - 14 && z < 262 || Math.abs(x - X) < 20 || x < -214 && z > 270) continue; s.put(`round${i % 2}`, () => roundTree(i % 2), x, z, { k: 1.3 + r() * 0.8, ry: r() * 360 }); }
  s.put('flowers', () => stall('#f08fa8', '#6a9f7a', blooms), -96, 262, { ry: 28 }); s.put('par', () => parasol('#ff8fb0', '#fff8f2'), -99.4, 260.6, { ry: 0 }); void GOLD; void MARBLE;
}
