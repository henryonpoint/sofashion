/** The sums behind the amusement park: tracks, wheels, swings, little cars and fair games. Meters, seconds and radians; y is up. */
export type V3 = [x: number, y: number, z: number];
const { sin, cos, sqrt, min, max, abs, hypot, PI, atan2, floor } = Math; const clamp = (x: number, a: number, b: number): number => min(b, max(a, x)); const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const unit = (a: V3): V3 => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---------- tracks ----------
/** Where a car is: its place, which way it goes, and which way is up for the people in it. */
export interface Spot { p: V3; t: V3; u: V3 }
export interface TrackDef { /** A closed line through these points. */ pts: V3[]; /** First and last point of a loop, by number: there up is always towards its middle. */ loop?: [number, number]; /** Points between which a chain pulls slowly. */ lift: [number, number]; /** The last point of the station, which begins at point 0. */ out: number; pull: number; slow: number; top: number }
export interface Track { len: number; spots: Spot[]; /** Speed at every step of the line. */ v: number[]; /** Meters along: end of the station, start and end of the lift, the steepest place of the biggest drop, and the loop. */ out: number; lift: [number, number]; drop: number; loop: [number, number] | null; step: number }
const RINGS = 9; const R = 2.55; const LX = 18.2; const LY = 1.5; const LZ = -18.9;
export const COASTER: TrackDef = { pts: [[12, 1.1, -8.6], [15.5, 1.1, -8.6], [19, 1.1, -8.6], [24, 1.3, -9.6], [27.7, 1.6, -13], [28, 1.9, -18], [25, 2.5, -22], [20, 4.9, -22.8], [14.5, 8.2, -22.8], [10.4, 10.6, -22.7], [7.6, 11.1, -21.2], [8.1, 10.9, -19.4], [10.4, 9.7, -18.9], [13, 5, -18.9], [15.4, 1.9, -18.9],
  ...Array.from({ length: RINGS }, (_, i): V3 => { const a = i / (RINGS - 1) * 2 * PI; return [LX + R * sin(a), LY + R * (1 - cos(a)), LZ + 1.3 * i / (RINGS - 1)]; }), [21.4, 1.8, -17.5], [24, 2.9, -17], [25.6, 3.6, -15], [24.2, 3.4, -13.2], [21.4, 2.1, -13.1], [18.6, 3.5, -13.1], [15.8, 1.7, -13.1], [12.9, 2.6, -13.1], [10, 1.5, -12.9], [7.9, 1.2, -11], [9, 1.1, -8.8]],
  loop: [15, 15 + RINGS - 1], lift: [6, 10], out: 2, pull: 1.7, slow: 2.4, top: 9.4 };
export const FLUME: TrackDef = { pts: [[-16.5, 0.42, -9], [-16.5, 0.42, -11.5], [-16.5, 1, -13.6], [-16.5, 3.4, -17.5], [-16.5, 5.9, -21.2], [-15.5, 6.2, -23.3], [-13.6, 6.2, -23.7], [-12, 6.1, -22.4], [-11.6, 5.4, -20.4], [-11.6, 2.5, -16.4], [-11.6, 0.55, -13.2], [-11.6, 0.42, -11.2], [-11.7, 0.42, -8.8], [-12.9, 0.42, -6.9], [-15.1, 0.42, -6.9]], lift: [1, 4], out: 1, pull: 1.25, slow: 1.1, top: 7 };
/** How many steps a line is cut into. */
export const STEPS = 480;
const spline = (a: number, b: number, c: number, d: number, k: number): number => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
export function track(d: TrackDef): Track {
  const n = d.pts.length; const at = (i: number): V3 => d.pts[((i % n) + n) % n]!; const on = (u: number): V3 => { const i = floor(u); const k = u - i; return [0, 1, 2].map((j) => spline(at(i - 1)[j]!, at(i)[j]!, at(i + 1)[j]!, at(i + 2)[j]!, k)) as V3; };
  // Even steps along the line, whatever the distance between its points.
  const FINE = n * 60; const far = [0]; let last = on(0); for (let i = 1; i <= FINE; i++) { const q = on(i / 60); far.push(far[i - 1]! + hypot(...sub(q, last))); last = q; } const len = far[FINE]!; const step = len / STEPS; const mark = (i: number): number => far[i * 60]!;
  const P: V3[] = []; for (let i = 0, j = 0; i < STEPS; i++) { while (far[j + 1]! < i * step) j++; P.push(on((j + (i * step - far[j]!) / (far[j + 1]! - far[j]!)) / 60)); }
  const T = P.map((_, i) => unit(sub(P[(i + 1) % STEPS]!, P[(i + STEPS - 1) % STEPS]!)));
  // Speed: height turns into speed with easy gravity, the chain is slow, and the last meters brake softly.
  const lift: [number, number] = [mark(d.lift[0]), mark(d.lift[1])]; const out = mark(d.out); const high = max(...P.map((p) => p[1])); const v = P.map((p, i) => { const s = i * step; const run = sqrt(d.slow ** 2 + 2 * 3.9 * max(0, high - p[1])); if (s < lift[0]) return min(run, d.pull + 0.9 * smooth(0, 3, s) * smooth(lift[0], lift[0] - 3, s)); if (s < lift[1]) return d.pull; return min(d.top, d.pull + (run - d.pull) * smooth(lift[1], lift[1] + 5, s)) * (1 - 0.8 * smooth(len - 9, len - 0.5, s)); });
  const loop: [number, number] | null = d.loop ? [mark(d.loop[0]), mark(d.loop[1])] : null;
  // Up: leaning into turns, and towards the middle of a loop.
  let U = P.map((p, i): V3 => {
    const s = i * step; const a = T[(i + STEPS - 3) % STEPS]!; const b = T[(i + 3) % STEPS]!; const bend = sub(b, a).map((x) => x / (6 * step)) as V3; const w = v[i]! ** 2; const flat: V3 = [bend[0] * w, 9.8, bend[2] * w]; let u = flat;
    if (loop && s > loop[0] - 1 && s < loop[1] + 1) { const mid: V3 = [LX, LY + R, p[2]]; const k = smooth(loop[0] - 1, loop[0] + 1, s) * smooth(loop[1] + 1, loop[1] - 1, s); const q = unit(sub(mid, p)); u = [0, 1, 2].map((j) => flat[j]! / 9.8 * (1 - k) + q[j]! * k) as V3; }
    const t = T[i]!; const f = dot(u, t); return unit([u[0] - t[0] * f, u[1] - t[1] * f, u[2] - t[2] * f]);
  });
  for (let r = 0; r < 4; r++) U = U.map((_, i) => { const m: V3 = [0, 0, 0]; for (let j = -3; j <= 3; j++) { const q = U[(i + j + STEPS) % STEPS]!; for (let k = 0; k < 3; k++) m[k]! += q[k]!; } const t = T[i]!; const f = dot(m, t); return unit([m[0] - t[0] * f, m[1] - t[1] * f, m[2] - t[2] * f]); });
  let drop = 0; let steep = 0; for (let i = 0; i < STEPS; i++) if (i * step > lift[1] && T[i]![1] < steep) { steep = T[i]![1]; drop = i * step; }
  return { len, step, spots: P.map((p, i) => ({ p, t: T[i]!, u: U[i]! })), v, out, lift, drop, loop };
}
const wrap = (x: number, n: number): number => ((x % n) + n) % n;
/** The spot `s` meters along. */
export function along(k: Track, s: number): Spot {
  const u = wrap(s, k.len) / k.step; const i = floor(u) % STEPS; const f = u - floor(u); const a = k.spots[i]!; const b = k.spots[(i + 1) % STEPS]!; const m = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f]; const t = unit(m(a.t, b.t)); let q = m(a.u, b.u); const d = dot(q, t); q = unit([q[0] - t[0] * d, q[1] - t[1] * d, q[2] - t[2] * d]); return { p: m(a.p, b.p), t, u: q };
}
export const speed = (k: Track, s: number): number => { const u = wrap(s, k.len) / k.step; const i = floor(u) % STEPS; return k.v[i]! + (k.v[(i + 1) % STEPS]! - k.v[i]!) * (u - floor(u)); };
/** Across the car, to the right of whoever sits in it. */
export const side = (q: Spot): V3 => cross(q.t, q.u);

/** A train or boat going round: it waits at the station (s = 0), then goes once around. */
export interface Run { s: number; wait: number; v: number }
/** Moves it on. True when it has just come home. */
export function roll(k: Track, r: Run, dt: number, pause = 5): boolean {
  if (r.wait > 0) { r.wait -= dt; r.v = 0; return false; } const want = speed(k, r.s) * min(1, 0.25 + r.s / 2); r.v += (want - r.v) * min(1, dt * 7); r.s += max(0.25, r.v) * dt; if (r.s < k.len) return false; r.s = 0; r.v = 0; r.wait = pause; return true;
}

// ---------- the big wheel ----------
export const WHEEL = { r: 5.3, y: 7.9, n: 10, turn: 46 };
export interface Wheel { a: number; v: number; /** Asked to stop when gondola `mine` is at the top. */ ask: boolean; held: number; mine: number }
export const gondola = (w: Wheel, i: number): number => w.a + i / WHEEL.n * 2 * PI;
/** 1 at the very top, 0 at the bottom. */
export const height = (a: number): number => (1 - cos(a)) / 2;
/** Turns the wheel. a = 0 is the lowest place. While `ask`, it slows down and rests at the top for up to 14 seconds. */
export function turn(w: Wheel, dt: number): void {
  const full = 2 * PI / WHEEL.turn; const left = wrap(PI - gondola(w, w.mine), 2 * PI); let want = full; if (w.held > 0) { w.held -= dt; want = 0; if (!w.ask) w.held = 0; if (w.held <= 0) w.ask = false; } else if (w.ask && left < 0.3) { want = max(0.018, full * left / 0.3); if (left < 0.012) { w.held = 14; want = 0; } }
  w.v += (want - w.v) * min(1, dt * 3.2); w.a += w.v * dt;
}

// ---------- flying chairs ----------
export const SWING = { n: 10, arm: 2.15, chain: 2.7, top: 5.7, max: 1.45 };
export interface Swing { a: number; w: number; /** 0 still to 1 flying. */ want: number }
/** How far the chairs lean out at a speed: chain, weight and turning in balance. */
export function lean(w: number): number { let q = 0; for (let i = 0; i < 12; i++) q = q * 0.4 + 0.6 * Math.atan(w * w * (SWING.arm + SWING.chain * sin(q)) / 9.8); return q; }
export function spin(s: Swing, dt: number): void { s.w += (s.want * SWING.max - s.w) * min(1, dt * 0.55); s.a += s.w * dt; }

// ---------- carousel ----------
export const CAROUSEL = { r: 2.75, n: 8, turn: 15, lift: 0.2 };
/** Up and down of mount i, in meters. */
export const gallop = (a: number, i: number): number => sin(a * 5 + i * PI / 2) * CAROUSEL.lift;
/** Is mount i close enough to the golden ring, which hangs at angle `at`? */
export const near = (a: number, i: number, at: number): number => { const q = wrap(a + i / CAROUSEL.n * 2 * PI - at + PI, 2 * PI) - PI; return 1 - min(1, abs(q) / 0.42); };

// ---------- bumper cars ----------
export const ARENA = { w: 8.6, d: 5.2, r: 0.62 };
export interface Bumper { x: number; z: number; vx: number; vz: number; ry: number; /** A wobble after a bump that dies away. */ wob: number; aim: number; t: number }
export const bumpers = (n: number): Bumper[] => Array.from({ length: n }, (_, i) => ({ x: (i % 3 - 1) * 2.4, z: i < 3 ? 1.2 : -1.2, vx: 0, vz: 0, ry: i < 3 ? 0 : PI, wob: 0, aim: i * 1.7, t: i * 0.6 }));
/** One moment in the ring. `go` is where she steers (up to 1 long) for car 0, or null when nobody drives it. Gives how hard the bumps of this moment were, with the cars in it. */
export function drive(l: Bumper[], go: [number, number] | null, dt: number, chance: () => number = Math.random): { k: number; a: number; b: number; x: number; z: number }[] {
  const hits: { k: number; a: number; b: number; x: number; z: number }[] = []; const W = ARENA.w / 2 - ARENA.r; const D = ARENA.d / 2 - ARENA.r;
  l.forEach((c, i) => {
    let ax = 0; let az = 0; if (!i && go) [ax, az] = go; else { if ((c.t -= dt) < 0) { c.t = 1.2 + chance() * 1.6; const q = l[floor(chance() * l.length)]!; c.aim = q === c || chance() < 0.4 ? chance() * 2 * PI : atan2(q.x - c.x, q.z - c.z); } ax = sin(c.aim) * 0.62; az = cos(c.aim) * 0.62; }
    const m = hypot(ax, az); if (m > 1) { ax /= m; az /= m; } if (m > 0.08) { let d = atan2(ax, az) - c.ry; d = wrap(d + PI, 2 * PI) - PI; c.ry += d * min(1, dt * 4.2); const push = min(1, m) * max(0.25, cos(d)); c.vx += sin(c.ry) * push * 5.2 * dt; c.vz += cos(c.ry) * push * 5.2 * dt; }
    const f = Math.exp(-dt * 1.9); c.vx *= f; c.vz *= f; c.wob *= Math.exp(-dt * 3.4); c.x += c.vx * dt; c.z += c.vz * dt;
    for (const [k, v, lim] of [['x', 'vx', W], ['z', 'vz', D]] as const) if (abs(c[k]) > lim) { const h = abs(c[v]); c[k] = clamp(c[k], -lim, lim); c[v] *= -0.55; if (i || !go) { c.aim = atan2(-c.x, -c.z) + (chance() - 0.5); c.t = 1.5; } if (h > 0.5) { c.wob = min(1, h * 0.4); hits.push({ k: h * 0.6, a: i, b: -1, x: c.x, z: c.z }); } }
  });
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i]!; const b = l[j]!; let nx = b.x - a.x; let nz = b.z - a.z; const d = hypot(nx, nz) || 0.01; const over = 2 * ARENA.r - d; if (over <= 0) continue; nx /= d; nz /= d; a.x -= nx * over / 2; a.z -= nz * over / 2; b.x += nx * over / 2; b.z += nz * over / 2; const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) continue; const k = v * 0.85 + 0.35; a.vx -= nx * k; a.vz -= nz * k; b.vx += nx * k; b.vz += nz * k; a.wob = b.wob = min(1, 0.3 + v * 0.35); hits.push({ k: v, a: i, b: j, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }); }
  return hits;
}

// ---------- fair games: every try wins ----------
export type Size = 0 | 1 | 2;
/** Ring toss: three rows of pegs. A push of the finger becomes a throw that always comes down somewhere among them. */
export const PEGS: [x: number, z: number, row: number][] = [0, 1, 2].flatMap((r) => Array.from({ length: 4 - (r % 2) }, (_, i): [number, number, number] => [(i - (3 - r % 2) / 2) * 0.46, -0.1 - r * 0.38, r]));
export interface Toss { x: number; z: number; peg: number; T: number }
export function toss(x: number, dx: number, dy: number): Toss { const p = clamp((abs(dy) - 30) / 190, 0, 1); const z = 0.08 - p * 1.1; const tx = clamp(x + dx / max(60, abs(dy)) * 1.15, -0.85, 0.85); let peg = -1; let best = 0.17; PEGS.forEach(([a, b], i) => { const d = hypot(a - tx, (b - z) * 0.9); if (d < best) { best = d; peg = i; } }); return peg < 0 ? { x: tx, z, peg, T: 0.75 } : { x: PEGS[peg]![0], z: PEGS[peg]![1], peg, T: 0.75 }; }
export const ringPrize = (pegs: number[]): Size => { const n = pegs.reduce((q, i) => q + (i < 0 ? 0 : 1 + PEGS[i]![2] * 0.5), 0); return n >= 3.5 ? 2 : n >= 1 ? 1 : 0; };
/** High striker: a light runs up and down; the closer to the top when she swings, the higher the puck flies. */
export const light = (t: number): number => (1 - cos(t * 2.5)) / 2; export const strike = (k: number): number => 0.35 + 0.65 * clamp(k, 0, 1) ** 1.4; export const bellRings = (h: number): boolean => h > 0.93; export const strikePrize = (h: number): Size => (bellRings(h) ? 2 : h > 0.62 ? 1 : 0);
/** Water race: the target drifts from side to side; the jet fills her lane while it is on it, and a little even when it is not. */
export const target = (t: number): number => sin(t * 1.1) * 0.62 + sin(t * 2.3 + 1) * 0.3; export const pour = (aim: number, t: number, dt: number): number => { const d = abs(aim - target(t)); return dt * (0.03 + 0.125 * (1 - smooth(0.12, 0.5, d))); }; export const rival = (i: number, t: number): number => min(0.97, t * (0.071 + i * 0.012) + sin(t * 1.3 + i * 2) * 0.02);
export const racePrize = (place: number): Size => (place === 0 ? 2 : place === 1 ? 1 : 0);
/** Three things to choose from. A better try puts bigger ones on the table; things she has already come last. */
export function prizes(l: readonly (readonly string[])[], size: Size, has: (id: string) => boolean): string[] { const all = [...l[size]!, ...l.slice(0, size).reverse().flat(), ...l.slice(size + 1).flat()]; return [...all.filter((i) => !has(i)), ...all.filter(has)].slice(0, 3); }
/** Turning a stick in the sugar: how far round the finger went, never backwards. */
export function stir(last: number | null, x: number, y: number): [a: number, more: number] { const a = atan2(y, x); if (last === null) return [a, 0]; return [a, min(0.9, abs(wrap(a - last + PI, 2 * PI) - PI))]; }
