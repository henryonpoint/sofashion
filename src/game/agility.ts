/** The little course behind the pet shop: where things stand, and how a pet gets over, under and through them. Same places as in tools/more_rooms.py. */
export type Obstacle = 'hoop' | 'hurdle' | 'tunnel' | 'poles' | 'seesaw';
export const OBSTACLES: Obstacle[] = ['hoop', 'hurdle', 'tunnel', 'poles', 'seesaw'];
export type P2 = [number, number];
/** Both ends of each one, on the grass. A pet that comes near an end does the rest by itself. */
export const ENDS: Record<Obstacle, [P2, P2]> = { hoop: [[-2.46, -0.74], [-1.68, -1.19]], hurdle: [[-1.22, -0.55], [-0.24, -0.55]], tunnel: [[-1.06, -1.85], [1.06, -1.85]], poles: [[-2.28, 0.75], [-0.02, 0.75]], seesaw: [[0.12, -0.55], [2.08, -0.55]] };
export const PODIUM: P2 = [0.95, 0.75]; export const START: P2 = [-0.2, 1.3];
export interface Pose { x: number; z: number; y: number; /** Radians, the way it looks. */ ry: number; pose: 'run' | 'hop' | 'walk'; hide?: boolean; tip?: number }
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const SECS: Record<Obstacle, number> = { hoop: 0.75, hurdle: 0.75, tunnel: 1.15, poles: 1.9, seesaw: 1.8 };
/** Where the pet is at `k` (0-1) of an obstacle that it takes from end `from`. */
export function along(o: Obstacle, from: 0 | 1, k: number): Pose {
  const a = ENDS[o][from]; const b = ENDS[o][1 - from]!; const x = lerp(a[0], b[0], k); const z = lerp(a[1], b[1], k); const ry = Math.atan2(b[0] - a[0], b[1] - a[1]); const arc = Math.sin(Math.PI * k);
  if (o === 'hoop') return { x, z, y: arc * 0.36, ry, pose: 'hop' }; if (o === 'hurdle') return { x, z, y: arc * 0.42, ry, pose: 'hop' };
  if (o === 'tunnel') return { x, z, y: 0, ry, pose: 'run', hide: k > 0.14 && k < 0.86 };
  if (o === 'poles') { const wave = Math.sin(k * Math.PI * 5) * 0.21 * Math.min(1, Math.min(k, 1 - k) * 8); const s = Math.cos(k * Math.PI * 5) * 0.75; return { x, z: z + wave, y: 0, ry: ry - s * (b[0] > a[0] ? 1 : -1), pose: 'run' }; }
  // The board lies down at the end the pet steps on, and swings over once it is past the middle.
  const side = b[0] > a[0] ? 1 : -1; const t = Math.max(-1, Math.min(1, (k - 0.55) * 9)); const tip = -t * side * 0.29; const on = k > 0.1 && k < 0.9; return { x, z, y: on ? Math.max(0, 0.3 + Math.tan(tip) * (x - 1.1)) : 0, ry, pose: 'walk', tip };
}
/** The end that is close enough to jump in, or null. */
export function touches(o: Obstacle, x: number, z: number, r = 0.33): 0 | 1 | null { const [a, b] = ENDS[o]; const da = Math.hypot(a[0] - x, a[1] - z); const db = Math.hypot(b[0] - x, b[1] - z); return Math.min(da, db) > r ? null : da <= db ? 0 : 1; }
/** Keep a pet that walks along the grass from walking through poles and boards: slide around them. */
export function clear(x: number, z: number): P2 {
  for (const o of OBSTACLES) { const [a, b] = ENDS[o]; const wide = o === 'tunnel' ? 0.5 : 0.34; const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(dx, dz); const k = ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l); if (k < 0.16 || k > 0.84) continue; const [nx, nz] = [-dz / l, dx / l]; const off = (x - a[0]) * nx + (z - a[1]) * nz; if (Math.abs(off) < wide) { const push = (off < 0 ? -wide : wide) - off; x += nx * push; z += nz * push; } }
  return [Math.max(-3.1, Math.min(2.5, x)), Math.max(-2.5, Math.min(1.75, z))];
}
/** Corners to go round, a little past each end. */
const TURNS: P2[] = OBSTACLES.flatMap((o) => { const [a, b] = ENDS[o]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const u: P2 = [(b[0] - a[0]) / l * 0.12, (b[1] - a[1]) / l * 0.12]; return [[a[0] - u[0], a[1] - u[1]], [b[0] + u[0], b[1] + u[1]]] as P2[]; });
const cross = (a: P2, b: P2, c: P2): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Nothing stands on the straight line between two points. */
const open = (p: P2, q: P2): boolean => OBSTACLES.every((o) => { const [a, b] = ENDS[o]; const c: P2 = [a[0] + (b[0] - a[0]) * 0.06, a[1] + (b[1] - a[1]) * 0.06]; const d: P2 = [b[0] - (b[0] - a[0]) * 0.06, b[1] - (b[1] - a[1]) * 0.06]; return cross(p, q, c) * cross(p, q, d) >= 0 || cross(c, d, p) * cross(c, d, q) >= 0; });
/** Where to head for first on the shortest way round everything in between. */
export function via(x: number, z: number, gx: number, gz: number): P2 {
  const from: P2 = [x, z]; const goal: P2 = [gx, gz]; if (open(from, goal)) return goal; const far = (a: P2, b: P2): number => Math.hypot(a[0] - b[0], a[1] - b[1]); const cost = TURNS.map((t) => (open(t, goal) ? far(t, goal) : Infinity)); for (let n = 0; n < 4; n++) TURNS.forEach((t, i) => TURNS.forEach((s, j) => { if (i !== j && cost[j]! + far(t, s) < cost[i]! && open(t, s)) cost[i] = cost[j]! + far(t, s); }));
  let best = goal; let least = Infinity; TURNS.forEach((t, i) => { const c = far(from, t) + cost[i]!; if (c < least && far(from, t) > 0.03 && open(from, t)) { least = c; best = t; } }); return best;
}
/** A new order each time, never beginning where the last run ended. */
export function course(rnd: () => number = Math.random, last?: Obstacle): Obstacle[] { const l = [...OBSTACLES]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j]!, l[i]!]; } if (last && l[0] === last) l.push(l.shift()!); return l; }
/** Places for the biscuits, on open grass. */
export const SNACKS: P2[] = [[-2.9, 0.1], [-1.5, 0.1], [0.35, 0.25], [2.3, 0.15], [1.7, -1.35], [-1.3, -1.35], [-0.6, 1.35], [0.0, -1.15], [-2.3, -1.75], [1.9, 1.1]];
export const prize = (snacks: number): { word: string; coins: number } => ({ word: snacks > 5 ? 'All the snacks!' : snacks > 2 ? 'Super run!' : 'Well done!', coins: 10 });
