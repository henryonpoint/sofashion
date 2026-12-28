/**
 * How a horse steps. Numbers only, no pictures: where each hoof is, and how the body rocks above them.
 * A hoof on the ground stays exactly where it was put down until it leaves again, so feet never slide: not in a turn, not while speeding up, not on a hill.
 * Legs are in the order front left, front right, hind left, hind right.
 */
export type GaitName = 'stand' | 'walk' | 'trot' | 'canter';
interface Gait { /** When each hoof lands, as a part of the stride. */ off: readonly number[]; /** How long it stays down. */ duty: number; /** Metres for a whole stride: at rest, and per metre a second. */ len: number; per: number; /** How high front and hind hooves come. */ up: readonly [number, number]; /** How far the knee folds, in radians. */ fold: number }
export const GAITS: Record<Exclude<GaitName, 'stand'>, Gait> = {
  // Four even beats: hind left, front left, hind right, front right.
  walk: { off: [0.25, 0.75, 0, 0.5], duty: 0.63, len: 0.80, per: 0.36, up: [0.085, 0.060], fold: 0.95 },
  // Two beats: diagonal pairs, with a moment in the air between them.
  trot: { off: [0.5, 0, 0, 0.5], duty: 0.40, len: 1.10, per: 0.30, up: [0.170, 0.120], fold: 1.45 },
  // Three beats: hind right, then hind left with front right, then the leading front left; then all four in the air.
  canter: { off: [0.47, 0.24, 0.22, 0], duty: 0.29, len: 1.55, per: 0.27, up: [0.200, 0.150], fold: 1.65 },
};
/** Speeds where she changes from walk to trot and from trot to canter; a little lower on the way down. */
export const TROT = 1.95; export const CANTER = 4.1;
export const gaitAt = (v: number, now: GaitName = 'stand'): GaitName => { const e = 0.25; const s = Math.abs(v); return s < 0.12 ? 'stand' : s < TROT - (now === 'trot' ? e : 0) && now !== 'canter' ? 'walk' : s < TROT - e ? 'walk' : s < CANTER - (now === 'canter' ? e * 1.6 : 0) ? 'trot' : 'canter'; };

export interface Hoof {
  /** Where the toe is in the world. */ x: number; y: number; z: number; /** Tilt of the hoof: above 0 the heel is up. */ tip: number; /** How far the knee is folded, 0 to 1. */ fold: number;
  /** Weight on this leg, 0 to 1. */ load: number; /** In the air: 0 to 1 of the way; on the ground: -1. */ k: number; /** Just landed, this very moment. */ hit: boolean;
}
export interface Rock { /** Up and down, nose down, rolling, and side to side. */ y: number; pitch: number; roll: number; yaw: number; /** Neck and head: nose down. */ nod: number; /** Bend of the back, hind part against the front. */ bend: number }
const { sin, cos, PI, max, min, abs, hypot } = Math; const TAU = PI * 2;
export const ss = (a: number, b: number, x: number): number => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mod = (v: number): number => ((v % 1) + 1) % 1;
const near = (a: number, b: number, k: number): number => a + (b - a) * k;
/** The hoof tips over its toe as it leaves the ground. */ const LEAVE = 0.72;

export class Steps {
  /** Part of the stride, 0 to 1. Counting starts when a hind leg lands. */
  phase = 0; gait: GaitName = 'stand';
  readonly foot: Hoof[] = Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, tip: 0, fold: 0, load: 1, k: -1, hit: false }));
  readonly rock: Rock = { y: 0, pitch: 0, roll: 0, yaw: 0, nod: 0, bend: 0 };
  /** How much of each gait there is in the movement now. */ readonly mix = { walk: 0, trot: 0, canter: 0 };
  private from = Array.from({ length: 4 }, () => [0, 0, 0]); private was = [0, 0, 0, 0]; private off = [0.25, 0.75, 0, 0.5]; private duty = 0.63; private len = 1; private up = [0.08, 0.06]; private foldy = 0.95; private wait = 0; private fresh = true;
  /** `rest`: where the toes stand below a horse that looks along +z, [x, z] each. `size` scales the steps. */
  constructor(private rest: readonly (readonly [number, number])[], private size = 1) {}
  /** All four hooves under the body at once, after a jump to somewhere else. */
  place(): void { this.fresh = true; }
  private home(i: number, x: number, z: number, a: number): [number, number] { const [u = 0, w = 0] = this.rest[i]!; return [x + u * cos(a) + w * sin(a), z - u * sin(a) + w * cos(a)]; }
  /** A moment later. The body is at x, z, looks along `a`, moves with `v` metres a second and turns by `w` radians a second. */
  update(dt: number, x: number, z: number, a: number, v: number, w: number, ground: (x: number, z: number) => number, air = 0): void {
    const F = this.foot; for (const f of F) f.hit = false;
    // Suddenly somewhere else: no leg stretches back to where it stood.
    if (!this.fresh) { const [hx, hz] = this.home(0, x, z, a); if (hypot(F[0]!.x - hx, F[0]!.z - hz) > 2.4 * this.size) this.fresh = true; }
    if (this.fresh) { this.fresh = false; F.forEach((f, i) => { [f.x, f.z] = this.home(i, x, z, a); f.y = ground(f.x, f.z); f.k = -1; f.tip = f.fold = 0; f.load = 1; this.from[i] = [f.x, f.y, f.z]; }); }
    this.gait = gaitAt(v, this.gait); const g = this.gait; const s = abs(v) / this.size; const q = 1 - Math.exp(-dt * 7);
    for (const n of ['walk', 'trot', 'canter'] as const) this.mix[n] = near(this.mix[n], g === n ? 1 : 0, q);
    if (g !== 'stand') {
      const G = GAITS[g]; const start = this.wait > 0.15; this.wait = 0;
      if (start) { this.off = [...G.off]; this.duty = G.duty; this.len = (G.len + G.per * s) * this.size; this.up = [...G.up]; this.foldy = G.fold; this.phase = v < 0 ? 0.6 : 0.60; F.forEach((_, i) => { this.was[i] = mod(this.phase - this.off[i]!); }); }
      const k = 1 - Math.exp(-dt * 6); for (let i = 0; i < 4; i++) { let d = mod(G.off[i]! - this.off[i]!); if (d > 0.5) d -= 1; this.off[i] = mod(this.off[i]! + d * k); } this.duty = near(this.duty, G.duty, k); this.len = near(this.len, (G.len + G.per * s) * this.size, k); this.up = this.up.map((u, i) => near(u, G.up[i as 0 | 1], k)); this.foldy = near(this.foldy, G.fold, k);
      const f = max(0.45, abs(v)) / this.len; const back = v < 0 ? -1 : 1; this.phase = mod(this.phase + f * dt); const duty = this.duty; const stay = duty / f; const swing = (1 - duty) / f;
      F.forEach((h, i) => {
        const p = mod(this.phase - this.off[i]!); const old = this.was[i]!; this.was[i] = p; const wrapped = p < old - 0.5; const hind = i > 1 ? 1 : 0;
        if (h.k < 0) { // On the ground. It leaves when its time is over, or when the body has gone too far.
          const [hx, hz] = this.home(i, x, z, a); const far = hypot(h.x - hx, h.z - hz); if ((p >= duty && p < 0.93) || far > 0.62 * this.size) { h.k = 0; this.from[i] = [h.x, h.y, h.z]; } else { const u = min(1, p / duty); h.tip = 0.62 * ss(LEAVE, 1, u) ** 1.4 * (0.6 + 0.4 * min(1, s / 3)); h.fold = 0; h.load = sin(min(1, u * 1.05 + 0.02) * PI) ** 0.6; }
        }
        if (h.k >= 0) {
          const aim = p >= duty ? (p - duty) / (1 - duty) : wrapped || p < duty ? 1 : h.k; const k0 = h.k; h.k = min(1, max(k0, aim)); if (h.k - k0 > 0.34 && k0 < 0.6) h.k = k0 + 0.34; const u = h.k; const left = (1 - u) * swing; const am = a + w * left; const reach = v * (left + stay * 0.5); const [tx, tz] = this.home(i, x + sin(a + w * left * 0.5) * reach, z + cos(a + w * left * 0.5) * reach, am);
          const [ax = 0, ay = 0, az = 0] = this.from[i]!; const e = near(ss(0, 1, u), u, 0.25); const ty = ground(tx, tz); h.x = near(ax, tx, e); h.z = near(az, tz, e); const H = this.up[hind]! * this.size * (0.6 + 0.4 * min(1, s)); h.y = near(ay, ty, e) + H * (sin(PI * u ** 0.85) ** 1.15);
          h.tip = back > 0 ? near(near(0.62, 1.30 * (0.55 + 0.45 * this.foldy / 1.6), ss(0, 0.26, u)), -0.16 * (1 - ss(0.9, 1, u)), ss(0.24, 0.80, u)) : 0.5 * sin(PI * u); h.fold = this.foldy * sin(PI * min(1, u ** 0.80 * 1.06)) ** 1.25; h.load = 0;
          if (u >= 1) { h.k = -1; h.x = tx; h.z = tz; h.y = ty; h.tip = 0; h.fold = 0; h.hit = true; this.from[i] = [tx, ty, tz]; }
        }
      });
    } else {
      // Standing: a leg that is left behind steps under her, one at a time.
      this.wait += dt; let busy = 0; F.forEach((h, i) => { if (h.k < 0) { h.tip = near(h.tip, 0, 1 - Math.exp(-dt * 12)); h.load = near(h.load, 1, 1 - Math.exp(-dt * 8)); return; } busy++; const [tx, tz] = this.home(i, x, z, a); h.k = min(1, h.k + dt / 0.36); const u = h.k; const e = ss(0, 1, u); const [ax = 0, ay = 0, az = 0] = this.from[i]!; const ty = ground(tx, tz); h.x = near(ax, tx, e); h.z = near(az, tz, e); h.y = near(ay, ty, e) + 0.055 * sin(PI * u); h.tip = 0.55 * sin(PI * min(1, u * 1.1)); h.fold = 0.6 * sin(PI * u); h.load = 0; if (u >= 1) { h.k = -1; h.x = tx; h.z = tz; h.y = ty; h.tip = h.fold = 0; h.hit = true; } });
      if (busy < 1) { let far = 0.055; let who = -1; F.forEach((h, i) => { const [tx, tz] = this.home(i, x, z, a); const d = hypot(h.x - tx, h.z - tz); if (d > far) { far = d; who = i; } }); if (who >= 0) { const h = F[who]!; h.k = 0; this.from[who] = [h.x, h.y, h.z]; } }
    }
    void air; this.sway(v, w, q);
  }
  /** How the body answers the legs. */
  private sway(v: number, w: number, q: number): void {
    const m = this.mix; const p = this.phase * TAU; const R = this.rock; const wk = m.walk * min(1, abs(v) / 0.8); const t = m.trot; const c = m.canter; const D = this.duty * PI; void q;
    // Walk: the head dips as each hind leg swings through. Trot: down in the middle of each beat, up in between. Canter: rocks once a stride, highest when all four are in the air.
    R.y = -0.010 * wk * cos(p * 2 - 0.9) - 0.034 * t * cos(p * 2 - 2 * D) - 0.055 * c * cos(p - 2.35);
    R.pitch = 0.010 * wk * cos(p * 2) + 0.004 * t * cos(p * 2) - 0.105 * c * cos(p - 0.45);
    R.roll = 0.030 * wk * sin(p) + 0.012 * t * sin(p) + 0.02 * c * sin(p + 0.6) - max(-0.16, min(0.16, w * v * 0.022));
    R.yaw = 0.022 * wk * cos(p + 0.6) + 0.006 * t * cos(p); R.bend = -0.035 * wk * cos(p) + max(-0.22, min(0.22, w * 0.16));
    R.nod = 0.075 * wk * cos(p * 2 - 2.5) + 0.018 * t * cos(p * 2 - 2 * D + 0.8) + 0.13 * c * cos(p - 1.0);
  }
}
