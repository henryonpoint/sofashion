/** What she is doing. `pinch` stands still, one arm up, holding something tiny (or something huge, far away) between two fingers. `float` is lying back on a ring or raft, `swim` face down in the water. `model` is her stance in the creator, one arm across holding the other. `hold` keeps one hand up with something in it; `lie` is on her back; `eat` brings what she holds to her mouth every second and a half. */
export type Pose = 'idle' | 'walk' | 'sit' | 'lie' | 'wave' | 'dance' | 'cheer' | 'hold' | 'phone' | 'work' | 'laugh' | 'model' | 'float' | 'swim' | 'pinch' | 'eat';
export const POSES: Pose[] = ['idle', 'walk', 'sit', 'lie', 'wave', 'dance', 'cheer', 'hold', 'phone', 'work', 'laugh'];

/**
 * One moment of a pose. Sides are [left, right]; x points outwards on both.
 * Legs: `p` how far the ankle is from standing, `r` foot tilt and turn, `k` where the knee points, `free` the foot follows the shin.
 * Arms: `h` where the wrist is (measured on a straight-standing body), `e` where the elbow points, `f` fingers, `n` palm.
 */
export interface Leg { p: number[]; r: number[]; k: number[]; free: boolean }
export interface Arm { h: number[]; e: number[]; f: number[]; n: number[]; lift?: number }
export interface Frame { hip: number[]; /** 1 on a seat: hips come down by the length of her legs. */ sit: number; lie: number; lift: number; shut: boolean; r: Record<'hips' | 'spine' | 'chest' | 'neck' | 'head', number[]>; leg: [Leg, Leg]; arm: [Arm, Arm] }
const F: Frame = { hip: [], sit: 0, lie: 0, lift: 0, shut: false, r: { hips: [], spine: [], chest: [], neck: [], head: [] }, leg: [{ p: [], r: [], k: [], free: false }, { p: [], r: [], k: [], free: false }], arm: [{ h: [], e: [], f: [], n: [] }, { h: [], e: [], f: [], n: [] }] };
const hang = (a: Arm): void => { a.h = [0.203, 0.585, 0.022]; a.e = [0.45, 0, -1]; a.f = [-0.01, -1, 0.17]; a.n = [-1, 0.05, 0.12]; a.lift = 0; };
/** Standing straight with her arms down. */
export function reset(): Frame {
  F.hip = [0, -0.004, 0]; F.sit = 0; F.lie = 0; F.lift = 0; F.shut = false; for (const k of ['hips', 'spine', 'chest', 'neck', 'head'] as const) F.r[k] = [0, 0, 0];
  for (const l of F.leg) { l.p = [0, 0, 0]; l.r = [0, 0]; l.k = [0.16, 0, 1]; l.free = false; } for (const a of F.arm) hang(a); return F;
}
const { sin, cos, abs, max, min, PI } = Math; const ss = (a: number, b: number, x: number): number => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number[], b: number[], k: number): number[] => a.map((x, i) => x + (b[i]! - x) * k);

/** Legs hanging from a seat, hands in her lap. The origin is the seat under her. */
function seat(f: Frame, t: number): void {
  f.sit = 1; f.hip = [0, -0.392, -0.03]; f.r.hips = [-0.06, 0, 0]; f.r.spine = [0.05, 0, 0]; f.r.chest = [0.02 + sin(t * 1.7) * 0.012, 0, 0]; f.r.head = [0.02 + sin(t * 0.8) * 0.02, sin(t * 0.5) * 0.08, sin(t * 0.6) * 0.03];
  f.leg.forEach((l, i) => { const w = sin(t * 1.5 + i * 2.2) * 0.5 + 0.5; l.p = [-0.018, -0.214 + w * w * 0.012, 0.205 + w * 0.026]; l.k = [0.05, 1, 0.55]; l.free = true; l.r = [-0.02 - w * 0.10, 0]; });
  f.arm.forEach((a, i) => { a.h = [0.098, 0.632 + i * 0.012, 0.178]; a.e = [0.9, -0.35, -0.6]; a.f = [-0.62, -0.22, 0.75]; a.n = [0.0, -1, -0.12]; });
}
/** At the wheel: `turn` is how far it is turned (1 is all the way to the left). `bar` holds handlebars with both feet on the board in front; `ride` sits behind somebody on a scooter and holds on. */
export interface Drive { turn: number; how: 'wheel' | 'bar' | 'ride' | 'car' | 'horse' | 'swing'; /** On a horse. */ saddle?: Saddle }
/** How the horse under her moves: part of the stride, how much trot, canter and jump there is, and how far its back tips (nose down). `girth` half the width of its back, `rein` where her hands rest, `knees` 1 for short stirrups, `free` lets one hand go: to pat (1) or wave (2). `aside`: both legs on the left, for long skirts. */
export interface Saddle { p: number; walk: number; trot: number; canter: number; air: number; pitch: number; roll: number; girth: number; knees?: number; free?: number; aside?: boolean; one?: boolean }
/** On horseback: ear, hip and heel in one line, heels down, hands quiet above the withers while everything below them moves. */
function mounted(f: Frame, t: number, d: Drive, o: Saddle): void {
  const T = PI * 2; const w = sin(o.p * T * 2 - 0.9) * o.walk; const post = o.trot * (0.5 - 0.5 * cos(o.p * T)); const c = cos(o.p * T - 1.9) * o.canter; const a = d.turn; const j = o.air;
  // Walk: hips go with the back. Trot: she rises every second beat. Canter: she stays close and swings with it. Over a jump she folds forward.
  f.sit = 1; f.hip = [0, -0.392 + 0.012 + post * 0.062 + j * 0.060 + o.canter * 0.012 + c * 0.008, -0.035 + w * 0.008 + post * 0.050 + c * 0.016 - j * 0.035]; const up = -o.pitch * 0.72;
  f.r.hips = [-0.04 + up * 0.5 + w * 0.030 + post * 0.10 - c * 0.075 + j * 0.42, 0, -o.roll * 0.4]; f.r.spine = [0.03 + up * 0.3 + post * 0.05 + c * 0.05 + j * 0.10, a * 0.06, -o.roll * 0.3]; f.r.chest = [0.01 + up * 0.2 + sin(t * 1.7) * 0.010 + c * 0.03 - j * 0.12, a * 0.08, -o.roll * 0.2]; f.r.neck = [0.0 - post * 0.06, 0, 0]; f.r.head = [0.02 - post * 0.05 - j * 0.28 + sin(t * 0.8) * 0.012 + w * 0.01, a * 0.20 + sin(t * 0.5) * 0.05, sin(t * 0.6) * 0.015];
  const k = o.knees ?? 0.4; const g = o.girth;
  if (o.aside) { f.r.hips[1] = 0.55; f.r.spine[1] = -0.25; f.r.chest[1] = -0.28; f.leg.forEach((l, i) => { l.p = i ? [-0.46, -0.27, 0.22] : [0.16, -0.32, 0.16]; l.k = i ? [-0.7, 0.8, 0.6] : [0.7, 0.7, 0.7]; l.r = [0.15, i ? -0.5 : 0.5]; l.free = false; }); }
  else f.leg.forEach((l, i) => { const e = sin(o.p * T * 2 + i) * 0.004 * (o.trot + o.canter); l.p = [g - 0.026, -0.330 + k * 0.03 + e, -0.012 + k * 0.030]; l.k = [0.85, 0.75, 1.7]; l.r = [-0.27 - post * 0.06 - j * 0.12, 0.30]; l.free = false; });
  // Hands follow the horse's mouth, not her own bobbing.
  const dy = -(post * 0.040 + j * 0.050) ; const dz = -post * 0.03 + j * 0.10; const nod = w * 0.008 + c * 0.018;
  f.arm.forEach((q, i) => { const s = i ? -a : a; q.h = [0.062, 0.700 + dy, 0.262 + dz + nod - max(0, s) * 0.030]; q.e = [0.55, -0.75, -0.75]; q.f = [-0.30, 0.10, 1]; q.n = [-0.92, -0.30, -0.12]; });
  const [L, R] = f.arm; if (o.one) { R.h = [0.150, 0.640 + dy, 0.100 + dz]; R.e = [0.9, -0.3, -0.8]; R.f = [-0.35, -0.55, 0.75]; R.n = [-0.6, -0.75, 0]; L.h[0] = 0.012; L.f = [-0.85, 0.05, 0.6]; L.n = [0.1, -1, 0]; }
  if (o.free === 1) { const p = sin(t * 5) * 0.025; f.r.spine = [0.20, 0, 0]; f.r.hips[0]! += 0.10; R.h = [0.110, 0.660 + p * 0.4, 0.300 + p]; R.e = [0.8, -0.3, -0.5]; R.f = [-0.1, -0.35, 1]; R.n = [-0.5, -0.9, -0.1]; }
  else if (o.free === 2) { const q = sin(t * 11); R.h = [0.335 + q * 0.035, 1.105, 0.075]; R.e = [0.8, -1, -0.1]; R.f = [0.12 + q * 0.42, 1, 0.05]; R.n = [0, 0, 1]; R.lift = 0.05; }
}
function drive(f: Frame, t: number, d: Drive): void {
  if (d.how === 'horse' && d.saddle) { mounted(f, t, d, d.saddle); return; }
  seat(f, t); const a = d.turn; f.r.chest = [0.01 + sin(t * 1.7) * 0.010, a * 0.05, 0]; f.r.head = [0.0 + sin(t * 0.8) * 0.012, a * 0.20 + sin(t * 0.5) * 0.04, -a * 0.03 + sin(t * 0.6) * 0.015];
  if (d.how === 'car') { f.leg.forEach((l, i) => { l.p = [-0.01, -0.105 + i * 0.004, 0.275 + i * 0.01]; l.k = [0.05, 1, 0.45]; l.r = [-0.12, 0.05]; l.free = false; }); return; }
  // On a swing: hands round the ropes, legs reach out on the way up and fold on the way back.
  if (d.how === 'swing') { f.r.spine = [-0.10 * a, 0, 0]; f.r.chest = [-0.06 * a, 0, 0]; f.r.head = [0.05 + 0.10 * a, sin(t * 0.5) * 0.08, 0]; f.leg.forEach((l, i) => { l.p = [-0.03, -0.235 + a * 0.10 + i * 0.006, 0.215 + a * 0.085]; l.k = [0.06, 1, 0.55]; l.r = [0.10 - a * 0.25, 0]; l.free = true; }); f.arm.forEach((q, i) => { q.h = [0.262, 0.900 + i * 0.03, 0.030 + a * 0.02]; q.e = [0.75, -0.9, -0.25]; q.f = [0.05, 1, 0.15]; q.n = [-0.9, 0.1, 0.3]; }); return; }
  if (d.how === 'wheel') {
    f.leg.forEach((l, i) => { l.p = [0.0, -0.10 + i * 0.006, 0.285 + i * 0.012]; l.k = [0.06, 1, 0.45]; l.r = [-0.22, 0.06]; l.free = false; });
    // Hands at ten and two, going round with the wheel.
    f.arm.forEach((q, i) => { const w = 0.30 + (i ? a : -a) * 0.80; const x = cos(w) * 0.128; const y = sin(w) * 0.128; q.h = [x + 0.012, 0.752 + y * 0.90, 0.252 + y * 0.42]; q.e = [0.95, -0.75, -0.35]; q.f = [-0.42, 0.42 + (i ? a : -a) * 0.3, 0.82]; q.n = [-0.72, -0.55, 0.30]; });
  } else if (d.how === 'bar') {
    f.r.spine = [0.07, 0, 0]; f.leg.forEach((l, i) => { l.p = [-0.03, -0.215 + i * 0.002, 0.235 + i * 0.03]; l.k = [0.10, 1, 0.55]; l.r = [0, 0.05]; l.free = false; });
    f.arm.forEach((q, i) => { const k = i ? -a : a; q.h = [0.205, 0.795, 0.235 - k * 0.055]; q.e = [0.8, -0.8, -0.5]; q.f = [-0.30, -0.10, 1]; q.n = [-0.15, -1, -0.1]; });
  } else {
    f.leg.forEach((l) => { l.p = [0.085, -0.190, 0.165]; l.k = [0.55, 1, 0.5]; l.r = [0, 0.2]; l.free = false; }); f.arm.forEach((q) => { q.h = [0.135, 0.700, 0.255]; q.e = [0.95, -0.4, -0.5]; q.f = [-0.55, -0.05, 0.85]; q.n = [-0.75, -0.2, -0.45]; });
  }
}
/** Both feet stay planted while her weight moves from one leg to the other. */
function stand(f: Frame, t: number, calm = 1): void {
  const w = sin(t * 0.42) + sin(t * 0.42 * 3) * 0.12; const k = max(-1, min(1, w * 1.7)) * calm; const br = sin(t * 1.9);
  f.hip = [k * 0.016, -0.006 - abs(k) * 0.004, 0]; f.r.hips = [0, -k * 0.05, k * 0.045]; f.r.spine = [0.0, 0, -k * 0.05]; f.r.chest = [br * 0.012 - 0.02, k * 0.05, -k * 0.012]; f.r.neck = [0.02, 0, k * 0.01]; f.r.head = [0.03 + sin(t * 0.9) * 0.014, 0.03 + sin(t * 0.55) * 0.05, 0.02 + k * 0.03 + sin(t * 0.7) * 0.012];
  const r = f.leg[k > 0 ? 1 : 0]!; const m = abs(k); r.p = [0.012 * m, 0, 0.026 * m]; r.k = [0.16 + 0.12 * m, 0, 1]; r.r = [0, 0.14 * m];
  f.arm.forEach((a, i) => { a.h = [0.203 + br * 0.0025, 0.588 + br * 0.003, 0.022 + sin(t * 0.8 + i) * 0.006]; });
}

/** Fill in one moment. t: her own clock, since: seconds in this pose, step: walking cycles, bulk: how thick her coat is. */
export function frame(f: Frame, pose: Pose, seated: boolean, t: number, since: number, step: number, bulk: number, at?: Drive | null): void {
  const [L, R] = f.arm; if (seated) { if (at) drive(f, t, at); else seat(f, t); } else if (pose !== 'walk' && pose !== 'lie' && pose !== 'swim') stand(f, t, pose === 'idle' ? 1 : 0.4);
  if (pose === 'idle' && !seated) {
    // now and then she rests a hand on her hip
    const c = (t % 17) / 17; const k = ss(0.35, 0.40, c) * (1 - ss(0.80, 0.85, c)); if (k > 0) { R.h = mix(R.h, [0.178, 0.628, 0.045], k); R.e = mix(R.e, [1, 0, -0.35], k); R.f = mix(R.f, [-0.72, -0.25, 0.55], k); R.n = mix(R.n, [-0.75, 0, -0.55], k); }
  }
  if (pose === 'walk') {
    // Heel down, roll over the foot, push off with the toes, swing through. `u` runs from one heel strike to the next; the foot is on the ground until STAND.
    const a = step * PI * 2; const s = cos(a); const side = sin(a); const STAND = 0.57; const A = 0.168;
    f.r.hips = [0.02, -s * 0.13, side * 0.035]; f.r.spine = [0.02, s * 0.08, -side * 0.035]; f.r.chest = [0.0, s * 0.13, -side * 0.012]; f.r.neck = [-0.02, -s * 0.05, 0]; f.r.head = [-0.01 + 0.012 * cos(a * 2 + 0.6), -s * 0.03, side * 0.014];
    let top = -0.003; // her hips ride as high as the leg she stands on allows
    f.leg.forEach((l, i) => {
      const u = (((step + i * 0.5) % 1) + 1) % 1; let y; let z; let r;
      if (u < STAND) { const k = u / STAND; const off = ss(0.62, 1, k); z = A * (1 - 2 * k); y = 0.046 * off * off + 0.010 * (1 - ss(0, 0.16, k)); r = 0.62 * off * off - 0.26 * (1 - ss(0, 0.18, k)); }
      else { const k = (u - STAND) / (1 - STAND); z = -A * cos(PI * k); y = 0.046 * (1 - k) ** 2 + 0.050 * max(0, sin(PI * min(1, k * 1.08))) ** 1.5 + 0.010 * k * k; r = 0.62 * (1 - ss(0, 0.55, k)) - 0.26 * ss(0.45, 1, k); }
      l.p = [-0.022, y, z - 0.006]; l.r = [r, -0.10]; l.k = [0.05, 0.05, 1]; if (u < STAND) { const h = 1.276 * (Math.sqrt(0.3805 ** 2 - z * z) + y - 0.380); top = -Math.log(Math.exp(-top * 160) + Math.exp(-h * 160)) / 160; }
    });
    f.hip = [side * 0.014, top, 0.002];
    // Loose arms, each with the opposite leg: they swing from the shoulder and the elbow gives a little going forward.
    f.arm.forEach((q, i) => { const w = cos(a - 0.22 + (i ? 0 : PI)); const fwd = max(0, w); const th = 0.04 + 0.44 * w; const give = 0.16 + 0.34 * fwd; const L = 0.352 - 0.020 * fwd;
      q.h = [0.190 - 0.022 * fwd, 0.925 - L * cos(th + give * 0.35), 0.002 + L * sin(th + give * 0.35)]; q.e = [0.30, 0, -1]; q.f = [-0.03, -cos(th + give), sin(th + give) + 0.05]; q.n = [-1, 0, 0.12]; });
  } else if (pose === 'sit' && !seated) seat(f, t);
  else if (pose === 'lie') {
    f.lie = 1; f.hip = [0, 0, 0]; f.r.neck = [0.16, 0, 0]; f.r.head = [0.14, 0.16 + sin(t * 0.4) * 0.05, 0.03]; f.r.chest = [sin(t * 1.4) * 0.012, 0, 0];
    f.leg[0].p = [0.01, 0.03, 0.02]; f.leg[1].p = [-0.005, 0.085, 0.10]; f.leg[1].k = [0.35, 0, 1]; f.leg.forEach((l) => { l.r = [0.35, 0.2]; });
    L.h = [0.235, 0.62, -0.03]; L.f = [0.05, -1, 0]; L.n = [-0.4, 0, -1]; R.h = [0.075, 0.70, 0.150 + sin(t * 1.4) * 0.003]; R.e = [1, -0.2, -0.3]; R.f = [-0.95, 0.1, 0.1]; R.n = [0, 0, -1];
  } else if (pose === 'float') {
    // Sitting low with her legs stretched out in front, arms resting on both sides.
    f.sit = 1; f.hip = [0, -0.372, -0.04]; f.r.hips = [-0.40, 0, 0]; f.r.spine = [0.12, 0, 0]; f.r.chest = [0.17 + sin(t * 1.5) * 0.012, 0, 0]; f.r.neck = [0.03, 0, 0]; f.r.head = [0.02, sin(t * 0.5) * 0.10, sin(t * 0.6) * 0.03];
    f.leg.forEach((l, i) => { const w = sin(t * 0.9 + i * 2.4) * 0.5 + 0.5; l.p = [0.0, 0.055 + w * 0.02, 0.36 - i * 0.02 - w * 0.01]; l.k = [0.1, 1, 0.3]; l.free = true; l.r = [0.25, 0.08]; });
    f.arm.forEach((a, i) => { a.h = [0.245, 0.60 + sin(t * 0.8 + i) * 0.006, 0.06]; a.e = [0.8, 0.1, -1]; a.f = [0.25, -0.35, 1]; a.n = [-0.1, -1, 0]; });
  } else if (pose === 'swim') {
    // Breaststroke: reach forward, sweep out, tuck in; her legs follow like a frog's.
    f.lie = -1; const c = (since * 0.62) % 1; const out = ss(0.18, 0.5, c) * (1 - ss(0.62, 0.86, c)); const tuck = ss(0.42, 0.62, c) * (1 - ss(0.7, 0.95, c)); const kick = ss(0.5, 0.7, c) * (1 - ss(0.74, 0.92, c));
    f.hip = [0, 0, 0]; f.r.hips = [0.08, 0, 0]; f.r.chest = [-0.16 - tuck * 0.10, 0, 0]; f.r.neck = [-0.32, 0, 0]; f.r.head = [-0.42 - tuck * 0.12, 0, 0];
    f.leg.forEach((l) => { l.p = [0.02 + kick * 0.10, 0.02 + kick * 0.16, -0.03 - kick * 0.09]; l.k = [0.3 + kick, 0, 1]; l.r = [0.9 - kick * 0.4, 0.2 + kick * 0.6]; });
    f.arm.forEach((a) => { a.h = [0.07 + out * 0.20 - tuck * 0.03, 1.20 - out * 0.20 - tuck * 0.18, 0.05 + tuck * 0.12]; a.e = [1, -0.2, -0.2]; a.f = [0.1 + out * 0.7, 1 - out * 0.5, 0]; a.n = [out * 0.6, -out * 0.4, 1]; });
  } else if (pose === 'wave') {
    const w = sin(since * 11) * ss(0.12, 0.35, since); f.r.head = [-0.02, 0.05, -0.09]; f.r.chest = [-0.03, 0, 0.05]; R.h = [0.335 + w * 0.035, 1.105, 0.075]; R.e = [0.8, -1, -0.1]; R.f = [0.12 + w * 0.42, 1, 0.05]; R.n = [0, 0, 1]; R.lift = 0.05;
  } else if (pose === 'dance') {
    const b = since * PI * 2 * 0.95; const s = sin(b); const k = 0.5 - 0.5 * cos(b * 2); const side = sin(b / 2);
    if (!seated) { f.hip = [s * 0.034, -0.012 - k * 0.030, 0]; f.r.hips = [0, s * 0.20, s * 0.12]; f.leg.forEach((l, i) => { const on = max(0, i ? s : -s); l.p = [0.018, 0.022 * on, 0]; l.r = [0.30 * on, 0.1]; l.k = [0.25, 0, 1]; }); }
    f.r.spine = [0.02, -s * 0.12, -s * 0.09]; f.r.chest = [0, -s * 0.14, -s * 0.07 + side * 0.03]; f.r.head = [0.04 * k, s * 0.12, s * 0.10];
    f.arm.forEach((q, i) => { const m = i ? -side : side; const u = 0.5 + 0.5 * m; q.h = [0.245 + 0.03 * u, 0.80 + 0.26 * u + 0.02 * k, 0.17 - 0.06 * u]; q.e = [1, -0.8 + 0.2 * u, -0.3]; q.f = [-0.15 + 0.2 * s, 0.6 + 0.4 * u, 0.7 - 0.5 * u]; q.n = [-0.8 * (1 - u) - 0.2, -0.2, 0.9 * u]; });
  } else if (pose === 'cheer') {
    const b = since * 7.5; const h = max(0, sin(b)); const c = max(0, -sin(b)); f.lift = 0.075 * h; if (!seated) { f.hip = [0, 0.075 * h - 0.030 * c, 0]; f.leg.forEach((l) => { l.p = [0.01, 0.062 * h, -0.015 * h]; l.r = [0.45 * h, 0.1]; l.k = [0.3, 0, 1]; }); }
    f.r.chest = [-0.07, 0, sin(b / 2) * 0.05]; f.r.head = [-0.10, 0, sin(b / 2) * 0.08]; f.shut = since > 0.2 && since % 2.4 < 1.1;
    f.arm.forEach((q, i) => { q.h = [0.300 + 0.02 * sin(b + i), 1.225 + 0.03 * h - 0.06 * c, 0.050]; q.e = [1, -0.5, 0]; q.f = [0.28, 1, 0.05]; q.n = [-0.2, 0, 1]; q.lift = 0.05; });
  } else if (pose === 'hold') { R.h = [0.165, 0.752 + sin(t * 1.9) * 0.003, 0.198]; R.e = [0.75, -0.7, -0.7]; R.f = [-0.35, 0.12, 1]; R.n = [-1, 0.1, -0.35]; f.r.head = [0.05, -0.05, f.r.head[2]!]; }
  else if (pose === 'eat') { const m = since % 1.5; const b = ss(0.45, 0.9, m) * (1 - ss(1.1, 1.45, m)); R.h = [0.15 - b * 0.085, 0.815 + b * 0.085, 0.225 - b * 0.02]; R.e = [0.85, -0.7, -0.4]; R.f = [-0.45, 0.35, 0.85]; R.n = [-0.9, 0.1, -0.4]; f.r.head = [0.03 + b * 0.10, -0.06, f.r.head[2]!]; }
  else if (pose === 'pinch') { f.r.head = [-0.16, -0.30, 0.06]; f.r.chest = [-0.03, 0, 0.05]; R.h = [0.468, 1.065, 0.075]; R.e = [0.6, -0.8, -0.5]; R.f = [0.45, -0.62, 0.20]; R.n = [-0.9, -0.2, 0.2]; R.lift = 0.05; L.h = [0.178, 0.628, 0.045]; L.e = [1, 0, -0.35]; L.f = [-0.72, -0.25, 0.55]; L.n = [-0.75, 0, -0.55]; }
  else if (pose === 'phone') {
    const tap = max(0, sin(t * 9)) * ss(0.2, 0.7, sin(t * 0.9)); f.r.neck = [0.12, 0, 0]; f.r.head = [0.16, -0.07, 0.05 + sin(t * 0.7) * 0.02]; R.h = [0.088, 0.812, 0.208]; R.e = [0.9, -0.9, -0.2]; R.f = [-0.45, 0.80, 0.35]; R.n = [-0.25, 0.45, -1];
    if (!seated) { L.h = [0.085, 0.745, 0.150 + tap * 0.004]; L.e = [1, -0.6, -0.2]; L.f = [-1, 0.05, 0.1]; L.n = [0, 0.4, -1]; }
  } else if (pose === 'work') {
    f.r.neck = [0.08, 0, 0]; f.r.head = [0.12 + sin(t * 0.8) * 0.03, sin(t * 0.6) * 0.16, 0.02]; f.r.spine = [0.05, 0, 0];
    f.arm.forEach((q, i) => { const y = seated ? 0.735 : 0.70; const b = t * 8.5 + i * 2; const p = max(0, sin(b)) * 0.016; q.h = [0.105 + sin(t * 2.3 + i) * 0.014, y + p, 0.238 + cos(t * 1.9 + i * 2) * 0.010]; q.e = [1, -0.6, -0.5]; q.f = [-0.35, -0.12 - p * 6, 1]; q.n = [0, -1, 0]; });
  } else if (pose === 'laugh') {
    const h = sin(since * 15) * (0.6 + 0.4 * sin(since * 2.4)); f.shut = since > 0.12; f.r.spine = [-0.05, 0, 0]; f.r.chest = [-0.06 + h * 0.018, 0, 0.03]; f.r.neck = [-0.04, 0, 0]; f.r.head = [-0.10 + h * 0.03, 0.06, 0.10]; if (!seated) f.hip[1]! += h * 0.004;
    R.h = [0.070, 0.955 + h * 0.004, 0.195]; R.e = [1, -0.9, 0]; R.f = [-0.55, 0.95, 0.0]; R.n = [-0.1, 0, -1]; L.h = [0.045, 0.70 + h * 0.003, 0.170]; L.e = [1, -0.3, 0.1]; L.f = [-1, 0.02, 0.15]; L.n = [0, 0, -1];
  }
  else if (pose === 'model') {
    const br = sin(t * 1.9); f.hip = [0, 0, 0]; f.r.hips = [0, 0, 0]; f.r.spine = [0, 0, 0]; f.r.neck = [0, 0, 0]; f.r.chest = [-0.006 * br, 0, 0]; f.leg.forEach((l) => { l.p = [0, 0, 0]; l.r = [0, 0]; });
    R.h = [-0.046 + bulk * 0.4, 0.722, 0.163 + bulk * 1.1]; R.e = [1, -0.9, -0.12]; R.f = [-1, 0.06, -0.34]; R.n = [0.34, -0.1, -1]; L.h = [0.196 + bulk * 1.1, 0.602, 0.040]; L.e = [0.4, 0, -1]; L.f = [0.02, -1, 0.14]; L.n = [-1, 0, 0.10]; return;
  }
  if (bulk) for (const q of f.arm) if (q.h[1]! < 0.72 && q.h[0]! > 0.15) q.h[0]! += bulk; else if (q.h[2]! > 0.12) q.h[2]! += bulk * 0.7;
}
