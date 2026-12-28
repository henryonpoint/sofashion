/** Riding across open country. Rules and numbers only: where the horse goes, how fast, and when it jumps. Metres, seconds, radians; an angle of 0 looks along +z. */
export interface RideState { x: number; z: number; a: number; /** Metres a second along `a`, and how fast it turns. */ v: number; w: number; /** In the air for this many more seconds. */ air: number; /** What it jumps over now. */ over: Log | null }
/** Where she wants to go: a direction in the world, and 0 to 1 how hard the stick is pushed. */
export interface Reins { a: number; m: number }
/** Something to jump. It lies across the direction `a`, is `w` wide and `h` high. */
export interface Log { x: number; z: number; a: number; w: number; h: number; /** One of a course. */ n?: number }
/** Something to go round: a tree, a rock, a table. */
export interface Trunk { x: number; z: number; r: number }
export interface Pace { walk: number; trot: number; canter: number }
export interface Land2 { /** Half the size of the country; close to the edge she is turned back softly. */ edge: number; trunks: Near; logs: readonly Log[]; /** How deep water is here, 0 for none. */ wet(x: number, z: number): number; /** How high the ground is. */ y(x: number, z: number): number }

const { sin, cos, PI, min, max, abs, hypot, sign } = Math; const TAU = PI * 2;
export const turnTo = (a: number, b: number): number => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
/** Round things by squares of eight metres, so that only the near ones are looked at. */
export class Near {
  private box = new Map<string, Trunk[]>();
  constructor(l: readonly Trunk[] = []) { for (const t of l) this.add(t); }
  add(t: Trunk): void { const k = `${Math.floor(t.x / 8)},${Math.floor(t.z / 8)}`; const b = this.box.get(k); if (b) b.push(t); else this.box.set(k, [t]); }
  at(x: number, z: number, f: (t: Trunk) => void): void { const [i, j] = [Math.floor(x / 8), Math.floor(z / 8)]; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const t of this.box.get(`${i + u},${j + v}`) ?? []) f(t); }
}
/** The speed she asks for: a little push is a walk, half is a trot, all the way a canter. Each gait has room, so it does not flicker between two. */
export function paceFor(m: number, p: Pace): number { return m < 0.08 ? 0 : m < 0.45 ? p.walk * (0.7 + 0.3 * min(1, (m - 0.08) / 0.3)) : m < 0.82 ? p.trot * (0.88 + 0.18 * (m - 0.45) / 0.37) : p.canter * (0.86 + 0.14 * (m - 0.82) / 0.18); }
export const HOP = 0.62;
/** A moment later. `jump` tells that it takes off now. */
export function ride(s: RideState, r: Reins, dt: number, pace: Pace, land: Land2): { jump: Log | null } {
  let want = r.m; let to = r.a; const flying = s.air > 0; if (flying) s.air = max(0, s.air - dt); if (!flying) s.over = null;
  // The edge of the country bends her way back in. It is never a wall.
  const far = hypot(s.x, s.z) / land.edge; if (far > 0.94 && want > 0) { const home = Math.atan2(-s.x, -s.z); const out = cos(turnTo(home, to)) < 0.2; if (out) to = home + (turnTo(home, to) > 0 ? 1.1 : -1.1) * max(0, 1 - (far - 0.94) / 0.05); }
  // Round what stands in the way, on the side that is nearer to where she looks.
  let push = 0; if (want > 0 || abs(s.v) > 0.3) { const look = 2.2 + abs(s.v) * 0.75; const [fx, fz] = [sin(s.a), cos(s.a)]; land.trunks.at(s.x, s.z, (t) => { const [dx, dz] = [t.x - s.x, t.z - s.z]; const ahead = dx * fx + dz * fz; const side = dx * fz - dz * fx; const room = t.r + 0.75; if (ahead < -0.4 || ahead > look || abs(side) > room) return; const k = (1 - ahead / look) * (1 - abs(side) / room * 0.6); if (k > abs(push)) push = (side > 0 ? -1 : 1) * k; }); }
  const d = turnTo(s.a, to); const v0 = abs(s.v); const wet = land.wet(s.x, s.z); let top = want > 0 ? paceFor(want, pace) : 0; top *= max(0.35, 1 - max(0, abs(d) - 0.5) * 0.42); if (wet > 0.05) top = min(top, pace.trot * 1.05);
  const [ux, uz] = [sin(s.a), cos(s.a)]; const up = (land.y(s.x + ux * 1.5, s.z + uz * 1.5) - land.y(s.x - ux * 1.5, s.z - uz * 1.5)) / 3; top *= 1 - max(-0.08, min(0.3, up * 0.7));
  if (!flying) { const quick = top > s.v ? 2.3 + (pace.canter - s.v) * 0.25 : 3.4; s.v += max(-quick * dt, min(quick * dt, top - s.v)); }
  // It turns on the spot when it stands, and in wider arcs the faster it goes.
  const most = 2.3 - 1.15 * min(1, v0 / pace.canter); const w = flying ? 0 : want > 0 ? max(-most, min(most, d * 3.2)) + push * (0.9 + v0 * 0.28) : 0; s.w += (w - s.w) * (1 - Math.exp(-dt * 7)); s.a = turnTo(0, s.a + s.w * dt);
  const [x0, z0] = [s.x, s.z]; s.x += sin(s.a) * s.v * dt; s.z += cos(s.a) * s.v * dt;
  // Never through anything: whatever is too close moves her gently aside.
  if (!flying) land.trunks.at(s.x, s.z, (t) => { const [dx, dz] = [s.x - t.x, s.z - t.z]; const q = hypot(dx, dz) || 1; const deep = t.r + 0.42 - q; if (deep > 0) { s.x += dx / q * deep; s.z += dz / q * deep; s.v = max(min(s.v, pace.walk), s.v - 6 * dt); } });
  // Logs: from a trot on it jumps, from a walk it steps over a low one or goes round.
  let jump: Log | null = null; if (!flying) for (const l of land.logs) { const dx = l.x - s.x; const dz = l.z - s.z; if (abs(dx) > 7 || abs(dz) > 7) continue; const across = sin(s.a) * sin(l.a) + cos(s.a) * cos(l.a); const dir = sign(across) || 1; const [lx, lz] = [sin(l.a) * dir, cos(l.a) * dir]; const ahead = dx * lx + dz * lz; const side = dx * lz - dz * lx;
    if (abs(side) > l.w / 2 + 0.35) continue; if (s.v > pace.walk * 1.25 && abs(across) > 0.45) { const lead = s.v * HOP * 0.5; if (ahead > 0.1 && ahead <= lead + s.v * dt && ahead > lead * 0.4) { jump = l; s.air = HOP; s.over = l; s.w = 0; } }
    // Too slow, or along it: slide to its end.
    else { const now = (s.x - l.x) * lx + (s.z - l.z) * lz; const before = (x0 - l.x) * lx + (z0 - l.z) * lz; if (abs(now) < 0.75 && abs(now) < abs(before)) { const e = (side > 0 ? -1 : 1); s.x = x0 + lz * e * max(0.7, s.v) * dt; s.z = z0 - lx * e * max(0.7, s.v) * dt; } } }
  const q = hypot(s.x, s.z); if (q > land.edge) { s.x *= land.edge / q; s.z *= land.edge / q; }
  return { jump };
}
/** The reins for going to a point by itself: slower when it is close. */
export function headTo(s: RideState, x: number, z: number, most = 0.7): Reins & { left: number } { const [dx, dz] = [x - s.x, z - s.z]; const left = hypot(dx, dz); return { a: Math.atan2(dx, dz), m: left < 0.8 ? 0 : min(most, 0.25 + left * 0.06), left }; }
