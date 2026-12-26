import { garment, type Outfit, type Worn } from './outfit';
import type { Look } from './look';
import type { Season, Vec3 } from './types';

/** The water park: where its slides, pools and waves are, and how everything on them moves. Metres, as everywhere. No three, no React. */
const { sin, cos, abs, min, max, hypot, PI, exp, sign } = Math;
const clamp = (x: number, a: number, b: number): number => max(a, min(b, x));
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** A smooth line through points, walked by its length. */
export class Path {
  readonly len: number; private p: Vec3[] = []; private readonly step = 0.1;
  constructor(pts: readonly Vec3[], readonly closed = false) {
    const n = pts.length; const g = (i: number): Vec3 => (closed ? pts[((i % n) + n) % n]! : i < 0 ? add(pts[0]!, sub(pts[1]!, pts[0]!), -1) : i >= n ? add(pts[n - 1]!, sub(pts[n - 1]!, pts[n - 2]!), 1) : pts[i]!);
    const fine: Vec3[] = []; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24; fine.push([0, 1, 2].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t * t + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t * t * t)) as Vec3); } }
    fine.push(closed ? fine[0]! : pts[n - 1]!); let left = 0; let sum = 0; this.p.push(fine[0]!);
    for (let i = 1; i < fine.length; i++) { const a = fine[i - 1]!; const d = sub(fine[i]!, a); const l = hypot(...d); sum += l; while (left + this.step <= l) { left += this.step; this.p.push(add(a, d, left / l)); } left -= l; }
    this.len = closed ? sum : (this.p.length - 1) * this.step;
  }
  private wrap(s: number): number { return this.closed ? ((s % this.len) + this.len) % this.len : clamp(s, 0, this.len); }
  at(s: number): Vec3 { const q = this.wrap(s) / this.step; const i = min(this.p.length - 1, Math.floor(q)); const a = this.p[i]!; const b = this.p[i + 1] ?? (this.closed ? this.p[0]! : a); return add(a, sub(b, a), clamp(q - i, 0, 1)); }
  /** The way ahead, a little evened out. */
  dir(s: number, k = 0.35): Vec3 { return this.closed ? unit(sub(this.at(s + k), this.at(s - k))) : unit(sub(this.at(min(this.len, s + k)), this.at(max(0, s - k)))); }
  /** How sharply it turns, seen from above: 1 / radius, more than 0 to the left. */
  turn(s: number): number { const k = 0.6; const a = this.dir(s - k); const b = this.dir(s + k); const c = a[2] * b[0] - a[0] * b[2]; return c / (2 * k) / max(0.2, hypot(a[0], a[2]) * hypot(b[0], b[2])); }
  /** The spot on it closest to a point on the ground. */
  near(x: number, z: number): number { let best = 0; let q = Infinity; this.p.forEach((a, i) => { const d = hypot(a[0] - x, a[2] - z); if (d < q) { q = d; best = i * this.step; } }); return best; }
}
export interface Frame3 { p: Vec3; t: Vec3; up: Vec3; right: Vec3 }

export type SlideId = 'comet' | 'coral' | 'raft';
export interface SlideDef {
  id: SlideId; name: string; pts: Vec3[];
  /** Inside radius; how far the wall comes up on each side, in degrees from the bottom. */ r: number; wall: number;
  /** Where the walls close into a tunnel, as parts of the way. */ tunnel?: [number, number];
  /** How much it leans into its turns. */ bank: number;
  /** Fastest and slowest, metres a second. */ top: number; low: number;
  /** Outside and inside colors, and the stripe on the rim. */ cols: [string, string, string];
  /** Places along it that have a post under them. */ posts: number[];
  /** Where she comes out of the water. */ out: [number, number]; pool: PoolId;
  /** Seats: along, across and above the bottom. */ seats: Vec3[];
}
export const SLIDES: Record<SlideId, SlideDef> = {
  // Straight down with one small hop at the end.
  comet: { id: 'comet', name: 'Comet slide', r: 0.62, wall: 92, bank: 0, top: 6.6, low: 1.5, cols: ['#f4b63f', '#ffe3a0', '#fff6e2'], pool: 'fast', out: [20.6, -10.2], posts: [0.42, 0.62, 0.8], seats: [[0, 0, 0.03]],
    pts: [[7.5, 7.72, -12.1], [8.5, 7.66, -12.1], [9.5, 7.05, -12.1], [11, 5.05, -12.1], [12.5, 3.15, -12.1], [14, 1.75, -12.1], [15.4, 1.2, -12.1], [16.7, 1.0, -12.1], [18, 0.5, -12.1], [19.2, 0.14, -12.1]] },
  // Winding through the palms, partly a tunnel with lights.
  coral: { id: 'coral', name: 'Coral tube', r: 0.98, wall: 104, tunnel: [0.3, 0.7], bank: 0, top: 3.7, low: 1.7, cols: ['#e8674c', '#ffb59a', '#fff2e2'], pool: 'tube', out: [-14.6, -10.4], posts: [0.12, 0.27, 0.42, 0.56, 0.7, 0.84], seats: [[0, 0, 0.2]],
    pts: [[4.5, 7.75, -11.8], [3, 7.68, -11.8], [1, 7.2, -12.3], [-1.4, 6.5, -13.2], [-4, 5.8, -13.0], [-6.2, 5.05, -11.6], [-8.4, 4.3, -10.6], [-10.6, 3.45, -11.2], [-12.4, 2.6, -12.7], [-14.4, 1.65, -13.1], [-16.2, 0.8, -12.2], [-17.6, 0.2, -11.7], [-18.4, 0.1, -11.7]] },
  // Around the front of the tower in a round boat for two.
  raft: { id: 'raft', name: 'Raft ride', r: 1.5, wall: 72, bank: 0.42, top: 4.1, low: 2, cols: ['#1fa6a8', '#a6ece2', '#fff6e2'], pool: 'boat', out: [16.9, -5.9], posts: [0.06, 0.2, 0.33, 0.6, 0.76, 0.9], seats: [[-0.12, 0.4, 0.76], [-0.12, -0.4, 0.76]],
    pts: [[4.4, 5.3, -10.7], [3, 5.24, -10.7], [1.2, 5.0, -10.5], [-0.35, 4.62, -9.6], [-0.75, 4.25, -8.4], [0, 3.9, -7.25], [1.7, 3.55, -6.75], [4.2, 3.2, -6.85], [7, 2.7, -7.0], [9.8, 2.15, -6.75], [12.4, 1.6, -7.2], [14.8, 1.05, -8.0], [17, 0.5, -8.35], [19.2, 0.12, -8.3]] },
};
/** How high the raft rides in its slide, so that its round tube (0.86 m and 0.2 m) touches the walls and does not go through them. */
export const RAFT_UP = 0.36;
export const SLIDE_IDS = Object.keys(SLIDES) as SlideId[];
const ways = new Map<SlideId, Path>();
export const pathOf = (id: SlideId): Path => { let p = ways.get(id); if (!p) ways.set(id, p = new Path(SLIDES[id].pts)); return p; };
/** The slide at one spot: middle of the bottom, ahead, up and to the right, leaning into the turn. */
export function frameAt(id: SlideId, s: number): Frame3 {
  const p = pathOf(id); const t = p.dir(s); const r0 = unit(cross(t, [0, 1, 0])); const u0 = cross(r0, t); const d = SLIDES[id]; let k = 0; if (d.bank) { for (const o of [-0.8, -0.4, 0, 0.4, 0.8]) k += p.turn(s + o) / 5; k = clamp(-k * d.bank * 2, -0.42, 0.42) * smooth(0, 1.6, s) * smooth(p.len, p.len - 2, s); }
  // Turning left lifts the right-hand side.
  const c = cos(k); const e = sin(k); return { p: p.at(s), t, right: add([r0[0] * c, r0[1] * c, r0[2] * c], u0, -e), up: add([u0[0] * c, u0[1] * c, u0[2] * c], r0, e) };
}
/** How far the walls reach around, in degrees, at this part of the way (0 to 1). */
export const wallAt = (d: SlideDef, k: number): number => (d.tunnel ? d.wall + (180 - d.wall) * smooth(d.tunnel[0] - 0.02, d.tunnel[0], k) * smooth(d.tunnel[1] + 0.02, d.tunnel[1], k) : d.wall);
export const inTunnel = (d: SlideDef, k: number): boolean => !!d.tunnel && k > d.tunnel[0] && k < d.tunnel[1];
/** A spot inside the slide: `a` is how far up the right-hand wall, `h` above the surface. */
export const inside = (f: Frame3, r: number, a: number, h: number): Vec3 => add(add(add(f.p, f.up, r), f.right, sin(a) * (r - h)), f.up, -cos(a) * (r - h));

/** Someone on the way down: metres done, speed, how far up the wall and how fast that changes. */
export interface Rider { s: number; v: number; a: number; w: number }
export const START_RIDE: Rider = { s: 0.35, v: 0.6, a: 0, w: 0 };
export const MAX_LEAN = 1.02;
/** One moment further. `lean` is -1 to 1. Everyone always reaches the water. */
export function slip(id: SlideId, q: Rider, dt: number, lean = 0, gentle = false): Rider {
  const d = SLIDES[id]; const p = pathOf(id); const drop = -p.dir(q.s)[1]; const k = gentle ? 0.72 : 1; let v = q.v + (drop * 9.5 - 0.25 + (q.v < d.low ? 2.4 : 0) - q.v * abs(q.v) * 0.05) * dt; v = clamp(v, 0.3, d.top * k);
  const swing = id === 'coral' ? 1 : id === 'raft' ? 0.45 : 0.3; const push = v * v * p.turn(q.s) * 1.15; const w = (q.w + ((-6.4 * sin(q.a) + push * cos(q.a) * swing + clamp(lean, -1, 1) * 5.2 * swing) / d.r) * dt) * exp(-dt * 1.5); const most = id === 'coral' ? MAX_LEAN : 0.3; const a = clamp(q.a + w * dt, -most, most);
  return { s: min(p.len, q.s + v * dt), v, a, w: abs(a) >= most ? 0 : w };
}
/** The colored lights in the tunnel: metres along the way. */
export const lightsOf = (id: SlideId): number[] => { const d = SLIDES[id]; if (!d.tunnel) return []; const L = pathOf(id).len; const [a, b] = [d.tunnel[0] * L + 0.5, d.tunnel[1] * L - 0.4]; const n = Math.round((b - a) / 1.05); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
/** The way up: she is only seen on the first and the last steps. */
export const STAIRS: Vec3[] = [[4.05, 0, -8.95], [7.75, 2.6, -8.95], [8.0, 2.6, -9.65], [4.2, 5.2, -9.65], [4.0, 5.2, -8.95], [7.75, 7.6, -8.95]];

/* ---------- Pools ---------- */
export type PoolId = 'wave' | 'lagoon' | 'hot' | 'tube' | 'fast' | 'boat' | 'splash';
/** A pool with rounded corners: middle, half sizes, corner, depth. */
export interface PoolDef { x: number; z: number; w: number; d: number; r: number; deep: number }
export const POOLS: Record<PoolId, PoolDef> = {
  wave: { x: 10, z: -2.1, w: 5.4, d: 3.3, r: 0.5, deep: 1 }, lagoon: { x: -3.8, z: -3.62, w: 2.8, d: 0.98, r: 0.6, deep: 0.82 }, hot: { x: -9.7, z: -4.35, w: 1.12, d: 1.02, r: 1.0, deep: 0.55 },
  tube: { x: -18.6, z: -11.7, w: 3.1, d: 1.6, r: 1.1, deep: 0.8 }, fast: { x: 20.3, z: -12.1, w: 2.9, d: 1.3, r: 0.9, deep: 0.8 }, boat: { x: 20.3, z: -8.3, w: 2.7, d: 1.75, r: 1.1, deep: 0.8 }, splash: { x: 19.9, z: -2, w: 3.3, d: 2.8, r: 1.2, deep: 0.05 },
};
/** Metres inside the edge of a pool; less than 0 outside. */
export const within = (q: PoolDef, x: number, z: number): number => { const a = abs(x - q.x) - q.w + q.r; const b = abs(z - q.z) - q.d + q.r; return -(hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - q.r); };
/** The outline of a pool, `in_` metres inside its edge. */
export function outlineOf(q: PoolDef, in_ = 0, n = 7): [number, number][] { const out: [number, number][] = []; const r = max(0.02, q.r - in_); const [w, d] = [q.w - in_ - r, q.d - in_ - r]; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]] as const) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * PI / 180; out.push([q.x + sx * w + cos(a) * r, q.z + sz * d + sin(a) * r]); } return out; }

/** The lazy river: a loop with soft corners. Its front side runs to the right. */
export const RIVER = { x: -5.5, z: -4, a: 6.75, b: 3.45, half: 0.95, deep: 0.8, flow: 0.85 };
let loop: Path | null = null;
export const river = (): Path => (loop ??= new Path(Array.from({ length: 36 }, (_, i): Vec3 => { const t = PI / 2 - i * PI / 18; const e = 2 / 3.4; const c = cos(t); const s = sin(t); return [RIVER.x + RIVER.a * sign(c) * abs(c) ** e, 0, RIVER.z + RIVER.b * sign(s) * abs(s) ** e]; }), true));
/** How far from the middle of the river, for spots near it. */
export const offRiver = (x: number, z: number): number => { const a = river().at(river().near(x, z)); return hypot(a[0] - x, a[2] - z); };
/** Little bridges over it: along z at the front, along x on the right. `len`: half the way over, `top`: height of the deck. */
export const BRIDGES = [{ x: -8.7, z: RIVER.z + RIVER.b, along: 'z' as const, half: 0.72, len: 2.15, top: 1.12 }, { x: RIVER.x + RIVER.a, z: -3.7, along: 'x' as const, half: 0.72, len: 2.1, top: 1.12 }];
/** Height of a bridge here, or null beside it. Flat over the water, sloping at both ends. */
export function bridgeAt(x: number, z: number, more = 0): number | null { for (const b of BRIDGES) { const [u, v] = b.along === 'z' ? [z - b.z, x - b.x] : [x - b.x, z - b.z]; if (abs(v) <= b.half + more && abs(u) < b.len) return b.top * smooth(b.len, b.len * 0.38, abs(u)); } return null; }

/** What lies under her here: 'land', or which water. */
export type Wet = PoolId | 'river' | 'land';
export function waterAt(x: number, z: number): Wet { if (bridgeAt(x, z) !== null) return 'land'; for (const k of Object.keys(POOLS) as PoolId[]) if (within(POOLS[k], x, z) > 0) return k; return x > -13.6 && x < 2.6 && z > -8.8 && z < 0.8 && offRiver(x, z) < RIVER.half ? 'river' : 'land'; }
/** How deep the floor is. The wave pool slopes like a beach, the lagoon has steps on its left and front. */
export function depthAt(x: number, z: number, at: Wet = waterAt(x, z)): number {
  if (at === 'land') return 0; if (at === 'river') return RIVER.deep; const q = POOLS[at]; const e = within(q, x, z);
  if (at === 'wave') return q.deep * smooth(0.95, -2.3, z); if (at === 'splash') return 0; return q.deep * smooth(0, 0.7, e);
}
/** Pools she can walk into. The others are for landing, floating or sitting in. */
export const WADE: readonly Wet[] = ['land', 'wave', 'lagoon', 'splash'];

/* ---------- Waves ---------- */
export const WAVES = { n: 8, first: 2.4, every: 2.9, speed: 1.9, high: 0.46, wide: 0.72 }; const BACK = POOLS.wave.z - POOLS.wave.d;
export const wavesLast = WAVES.first + WAVES.n * WAVES.every + 5;
/** Height of the water in the wave pool, `t` seconds after the horn (less than 0: calm). */
export function waveAt(z: number, t: number): number { let h = 0; if (t < 0 || t > wavesLast) return 0; for (let i = 0; i < WAVES.n; i++) { const c = crest(i, t); if (c < BACK - 1.6 || c > 3) continue; const d = (z - c) / WAVES.wide; if (abs(d) < 3) h += WAVES.high * (0.8 + 0.2 * sin(i * 2.4)) * exp(-d * d) * smooth(BACK - 1.2, BACK + 1.2, c) * smooth(1.6, -0.6, c); } return h; }
const crest = (i: number, t: number): number => BACK - 1.2 + WAVES.speed * (t - WAVES.first - i * WAVES.every);
/** Seconds until the next wave is at z; less than 0 just after one went by. */
export function untilWave(z: number, t: number): number { let best = Infinity; for (let i = 0; i < WAVES.n; i++) { const s = (z - crest(i, t)) / WAVES.speed; if (abs(s) < abs(best)) best = s; } return best; }
/** Jumping or diving near a wave: always fine, and lovely when it is just right. */
export const timed = (secs: number): 'just right' | 'nice' | 'splash' => (abs(secs - 0.12) < 0.42 ? 'just right' : abs(secs) < 0.95 ? 'nice' : 'splash');

/* ---------- Music under her feet, water cannons, juice ---------- */
/** Fountains to step on, with their notes. */
export const JETS: { x: number; z: number; f: number; c: string }[] = [[17.5, -0.55, 523.25, '#ff8a73'], [18.6, -1.35, 587.33, '#ffc65a'], [19.8, -0.6, 659.25, '#8fdcb8'], [21.0, -1.35, 783.99, '#6fc8ee'], [22.1, -0.55, 880, '#c3a6f0'], [19.8, -2.35, 1046.5, '#ff9ec0']].map(([x, z, f, c]) => ({ x: x as number, z: z as number, f: f as number, c: c as string }));
export const CANNON: Vec3 = [17.35, 0.92, 0.35]; export const TARGETS: Vec3[] = [[17.6, 1.5, -4.3], [18.9, 2.2, -4.55], [20.9, 2.35, -4.55], [22.3, 1.6, -4.3]];
/** Where a jet of water is after t seconds, aimed to the side (`yaw`, 0 is straight back) and up. */
export const SHOT = 7.2; export const FALL = 6;
export const shotAt = (yaw: number, up: number, t: number): Vec3 => [CANNON[0] + sin(yaw) * cos(up) * SHOT * t, CANNON[1] + sin(up) * SHOT * t - FALL * t * t / 2, CANNON[2] - cos(yaw) * cos(up) * SHOT * t];
/** Which flower the jet hits, or -1. The flowers are big, so nearly right is right. */
export function hits(yaw: number, up: number): number { for (let t = 0.1; t < 2; t += 0.02) { const p = shotAt(yaw, up, t); if (p[1] < 0) return -1; for (let i = 0; i < TARGETS.length; i++) if (hypot(...sub(p, TARGETS[i]!)) < 0.5) return i; } return -1; }

export const FRUITS = [{ id: 'mango', name: 'Mango', c: '#ffb02e', w: 'Sunny' }, { id: 'berry', name: 'Strawberry', c: '#ff5470', w: 'Blushing' }, { id: 'lime', name: 'Lime', c: '#a9dc4f', w: 'Zesty' }, { id: 'coco', name: 'Coconut', c: '#fff4e2', w: 'Creamy' }, { id: 'blue', name: 'Blueberry', c: '#7a63c9', w: 'Midnight' }, { id: 'pine', name: 'Pineapple', c: '#ffe05c', w: 'Golden' }, { id: 'melon', name: 'Watermelon', c: '#ff7a86', w: 'Juicy' }, { id: 'kiwi', name: 'Kiwi', c: '#8cc63f', w: 'Jungle' }] as const;
const ENDS = ['wave', 'splash', 'breeze', 'lagoon', 'sunset', 'reef', 'cove', 'tide'] as const;
/** A name for a drink of up to three fruits, always the same for the same mix. */
export const drinkName = (l: readonly number[]): string => { const s = [...l].sort((a, b) => a - b); return s.length ? `${FRUITS[l[0]!]!.w} ${ENDS[s.reduce((a, b) => a * 3 + b, s.length) % ENDS.length]}` : ''; };

/* ---------- What she wears in the water ---------- */
/** Swimsuits from the shop, the ones she bought first. The surf suits are lent to anyone who does not own one. */
export function suits(has: (id: string, price: number) => boolean): Worn[] { const l = [...garment.values()].filter((g) => g.slot === 'dress' && g.price > 0 && (g.cut ?? g.id).includes('swim') && (isSurf(g.id) || has(g.id, g.price))); const own = (g: (typeof l)[number]): number => (has(g.id, g.price) ? 0 : 1); return l.sort((a, b) => own(a) - own(b)).flatMap((g) => g.cols.map((_, col) => ({ id: g.id, col }))); }
export const isSurf = (id: string): boolean => garment.get(id)?.cut === 'surf-swimsuit' || id === 'surf-swimsuit';
export const isSwim = (o: Outfit): boolean => { const g = o.dress && garment.get(o.dress.id); return !!g && (g.cut ?? g.id).includes('swim'); };
/** Her swim outfit: shoes, hat, bag and coat stay in the locker, a clip and small jewelry stay on. */
export const swimOutfit = (o: Outfit, suit: Worn, shades = false): Outfit => ({ dress: isSwim(o) ? o.dress! : suit, ...(o.clip && { clip: o.clip }), ...(o.jewelry && { jewelry: o.jewelry }), ...(shades && o.glasses && { glasses: o.glasses }) });
/** Long loose hair is tied up for the water; braids, buns and short hair stay as they are. */
export const swimLook = (l: Look): Look => (!l.guy && [1, 6, 12, 15, 16, 19].includes(l.hair) ? { ...l, hair: l.hair === 1 || l.hair === 12 ? 14 : 8 } : l);
/** In winter the park is under glass. */
export const underGlass = (s: Season): boolean => s === 'winter';
