import * as THREE from 'three';
import { MAX_LAMPS, world } from '../../../view/material';
import { Steps, ss } from '../../../view/horse/gait';
import { CHEST, EARL, EARR, HEAD, JAW, LEG, NB, NECK1, NECK2, ROOT, sculpt, TAIL1, TAIL2, type Joint, type Spec } from './shape';

/** How wild animals move and how they are painted. One kind of animal is one draw, however many stand there: every animal has a row in a small table with its bones. */
const { sin, cos, atan2, acos, hypot, PI, max, min, abs, exp } = Math; const near = (a: number, b: number, k: number): number => a + (b - a) * k; const clamp = (v: number, a: number, b: number): number => min(b, max(a, v));
const WIDE = NB * 3 + 1;
const VERT = /* glsl */ `
attribute vec3 aB, aW, aC, aI; attribute float aR; uniform highp sampler2D uB; varying vec3 vR, vN, vW, vC, vI; varying vec4 vX;
void main() { int r = int(aR + .5); vec4 q = vec4(position, 1.); vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.);
  for (int i = 0; i < 3; i++) { float w = aW[i]; if (w <= 0.) continue; int o = int(aB[i] + .5) * 3; a += texelFetch(uB, ivec2(o, r), 0) * w; b += texelFetch(uB, ivec2(o + 1, r), 0) * w; c += texelFetch(uB, ivec2(o + 2, r), 0) * w; }
  vX = texelFetch(uB, ivec2(${NB * 3}, r), 0); vec3 p = vec3(dot(a, q), dot(b, q), dot(c, q)); vR = position; vN = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)); vW = p; vC = aC; vI = aI; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAG = /* glsl */ `
uniform vec3 uAmbient, uShade, uSun, uHazeCol, uHaze, uRound, uCoat; uniform float uSnow, uFur, uTime; uniform vec4 uLampPos[${MAX_LAMPS}]; uniform vec3 uLampCol[${MAX_LAMPS}]; uniform vec4 uM[18]; uniform vec3 uMr[18], uMc[18]; uniform int uMn;
varying vec3 vR, vN, vW, vC, vI; varying vec4 vX;
#define S smoothstep
float h1(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  float kind = floor(vI.x + .5); vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); if (dot(n, v) < -.15) n = -n; vec3 r = vec3(abs(vR.x), vR.yz); float wob = n3(vR * uFur * .16) - .5; vec3 c = uCoat; float gloss = 0., flat_ = 0.;
  if (kind < .5 || kind == 3. || kind == 4.) {
    for (int i = 0; i < 18; i++) { if (i >= uMn) break; vec3 d = (r - uM[i].xyz) / uMr[i]; float e = length(d) + wob * .16; c = mix(c, uMc[i], S(1. + uM[i].w, 1. - uM[i].w, e)); }
    float leg = S(.25, .0, abs(vN.y)) ; vec3 g = vR * uFur * vec3(1., .42, .30); float f = n3(g) * .55 + n3(g * 2.6 + 4.) * .45; float k = 1. - S(.35, 1.1, length(fwidth(g))); c *= mix(1., .80 + .40 * f, .35 + .65 * k); c *= 1. + wob * .14;
    if (kind == 3.) { if (vC.x < .999) { c = mix(c, vC, .85); c *= mix(.72, 1.12, vI.y); } else c *= mix(.97, 1.14, vI.y); c *= .93 + .14 * vI.z; }
    if (kind == 4.) c = mix(c * .82, mix(c, vec3(.86, .72, .66), .45), vI.y);
  } else if (kind == 1.) { float lid = vX.z; c = vC; float hi = pow(max(0., dot(reflect(-v, n), normalize(vec3(.35, .8, .6)))), 40.); c = mix(c * .45, c * 1.5, S(.2, -.5, n.y) * .6) ; c += hi * 1.4 + pow(1. - max(0., dot(n, v)), 3.) * .25; flat_ = .6; if (lid > .5) { c = uCoat * .42; flat_ = 0.; } }
  else { c = vC * (kind == 2. ? .92 + .12 * n3(vR * vec3(60., 160., 60.)) : .92 + .12 * n3(vR * 40.)); gloss = kind == 2. ? .35 : .0; if (kind == 5.) c *= .86 + .14 * vI.y; }
  c *= vX.x; if (kind != 1.) { float s = uSnow * vX.y * S(.62, .92, normalize(vN).y + (n3(vR * uFur * .5) - .5) * .5); c = mix(c, vec3(.96, .98, 1.), s * .85); }
  float l = dot(n, uSun) * .5 + .5; vec3 lit = mix(mix(vec3(1.), uShade, .8) * vec3(.93, .90, .93), vec3(1.05, 1.03, 1.), S(.22, .74, l)) * uAmbient; lit *= .80 + .20 * S(-.7, .5, n.y); vec3 glow = vec3(0.);
  for (int i = 0; i < ${MAX_LAMPS}; i++) { vec3 d = uLampPos[i].xyz - vW; float q = clamp(1. - dot(d, d) / (uLampPos[i].w * uLampPos[i].w), 0., 1.); glow += uLampCol[i] * q * q * (.62 + .38 * dot(n, normalize(d))); }
  lit = mix(lit, max(lit, uAmbient), flat_); vec3 o = c * (lit + glow); float nv = max(0., dot(n, v)); o += (kind == 1. ? 0. : 1.) * pow(1. - nv, 3.) * (.05 + c * .35) * uAmbient * (.35 + .65 * l); o += gloss * pow(max(0., dot(n, normalize(uSun + v))), 24.) * .5 * uAmbient;
  gl_FragColor = vec4(mix(o, uHazeCol, S(0., 1., (mix(-vW.z, distance(vW.xz, uRound.xy), uRound.z) - uHaze.x) / uHaze.y) * uHaze.z), 1.);
}`;

export type Mood = 'stand' | 'graze' | 'alert' | 'call' | 'sniff';
/** How one kind carries itself. `neck`: turns of lower neck, upper neck and head for each mood, nose down is above 0. */
export interface Manner { neck: Record<Exclude<Mood, 'graze'>, readonly [number, number, number]>; tail?: number; /** Its size against a horse, for its steps. */ size: number; scale?: number; /** Rolls more from side to side. */ roll?: number; }
const m1 = new THREE.Matrix4(); const m2 = new THREE.Matrix4(); const eu = new THREE.Euler(); const q1 = new THREE.Quaternion(); const v1 = new THREE.Vector3(); const v2 = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1);
/** About x: the lower end of a leg goes back for angles above 0. */ const rot = (y: number, z: number, a: number): [number, number] => [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
const wrap = (a: number): number => atan2(sin(a), cos(a));

/** Anything a `Kind` can draw. */ export interface Mover { readonly mid: THREE.Vector3; x: number; z: number; up: number; hidden: boolean; update(dt: number, t: number): void; row(a: Float32Array, o: number): void }
/** One animal. Whoever leads it sets `x`, `z`, `ry`, `v` (metres a second) and its mood; legs, back, neck, ears and tail follow. */
export class Beast implements Mover {
  x = 0; z = 0; y = 0; ry = 0; v = 0; turn = 0; mood: Mood = 'stand'; /** 0 stands, 1 lies on the ground. */ lie = 0; want = 0; scale: number; /** Darker below 1. */ tint = 1; snow = 1; hidden = false; /** Lifted off the ground, and tilted: for a leap or a slide. */ up = 0; tilt = 0; tuck = 0; /** Looks at a point. */ look: THREE.Vector3 | null = null; /** Mouth, 0 to 1. */ jaw = 0; goal: [number, number][] = []; pace = 1; then: (() => void) | null = null; /** For whoever leads it. */ t = Math.random() * 9; tag = '';
  readonly bone = Array.from({ length: NB }, () => new THREE.Matrix4()); readonly steps: Steps; private n = [0, 0, 0]; private yaw = 0; private pit = 0; private lid = 0; private blink = Math.random() * 4; private ear = [0, 0]; private earT = Math.random() * 3; private slope = 0; private bow = 0; private seed = Math.random() * 60; private first = true; readonly mid = new THREE.Vector3(); private belly: number; private eat: readonly [number, number, number]; private bowed: number; private far: number; private gz = 0;
  constructor(readonly s: Spec, readonly how: Manner, readonly ground: (x: number, z: number) => number) { this.scale = how.scale ?? 1; this.steps = new Steps([[s.fore[4]![0], s.fore[4]![2]], [-s.fore[4]![0], s.fore[4]![2]], [s.hind[4]![0], s.hind[4]![2]], [-s.hind[4]![0], s.hind[4]![2]]].map(([a, b]) => [a! * this.scale, b! * this.scale] as const), how.size * this.scale); this.belly = min(...s.body.map((n) => n[1] - n[3])) * 1.08;
    // The neck goes down until the mouth is in the grass; if that is not enough the front bows, and then the neck reaches out.
    const [N0, N2, N3, N4] = [s.neck[0]!, s.neck[Math.floor((s.neck.length - 1) / 2) || 1]!, s.head[0]!, s.head[s.head.length - 1]!]; const dir = (p: readonly number[], q: readonly number[]): number => atan2(q[1]! - p[1]!, q[0]! - p[0]!); const len = (p: readonly number[], q: readonly number[]): number => hypot(q[1]! - p[1]!, q[0]! - p[0]!); const nd = dir(N0, N3); const hd = dir(N3, N4); let down = 0.05; let bow = 0; let far = 0;
    const y = (): number => N0[1] - bow * (N0[0] - s.hind[0]![2]) - sin(down) * (len(N0, N2) + len(N2, N3)) * (1 + far) - sin(max(down, 0.75) + 0.12) * len(N3, N4) - N4[3] * 0.6; while (down < 1.05 && y() > 0) down += 0.03; while (bow < 0.17 && y() > 0) bow += 0.01; while (far < 0.4 && y() > 0) far += 0.02;
    const a = nd + down - bow; this.eat = [a * 0.58, a * 0.42, hd + max(down, 0.75) + 0.12 - bow - a]; this.bowed = bow; this.far = far * len(N0, N3); }
  put(x: number, z: number, ry: number): this { this.x = x; this.z = z; this.ry = ry; this.goal = []; this.v = 0; this.steps.place(); this.first = true; return this; }
  /** Walks along these points; `then` runs at the end. */
  walk(l: [number, number][], pace = 1, then?: () => void): void { this.goal = [...l]; this.pace = pace; this.then = then ?? null; this.want = 0; }
  private lead(dt: number): void {
    const g = this.goal[0]; if (!g) { this.v = near(this.v, 0, 1 - exp(-dt * 5)); if (abs(this.v) < 0.03) this.v = 0; this.turn = near(this.turn, 0, 1 - exp(-dt * 6)); } else if (this.lie < 0.1) {
      const [dx, dz] = [g[0] - this.x, g[1] - this.z]; const d = hypot(dx, dz); const off = wrap(atan2(dx, dz) - this.ry); const last = this.goal.length === 1; if (d < max(0.35, this.pace * 0.3)) { this.goal.shift(); if (!this.goal.length) { const f = this.then; this.then = null; f?.(); } } const top = this.pace * (abs(off) > 1 ? 0.35 : 1) * (last ? clamp(d / (0.4 + this.pace * 0.4), 0.3, 1) : 1); this.v = near(this.v, top, 1 - exp(-dt * 2.6)); this.turn = near(this.turn, clamp(off * 2.2, -1.1, 1.1) * clamp(0.5 + this.pace * 0.35, 0.6, 2), 1 - exp(-dt * 5));
    }
    this.ry += this.turn * dt; this.x += sin(this.ry) * this.v * dt; this.z += cos(this.ry) * this.v * dt;
  }
  private joint(i: number, up: number, p: readonly [number, number, number], x: number, y: number, z = 0): void { eu.set(x, y, z, 'YXZ'); m1.compose(v1.set(...p), q1.setFromEuler(eu), ONE).multiply(m2.makeTranslation(-p[0], -p[1], -p[2])); this.bone[i]!.multiplyMatrices(this.bone[up]!, m1); }
  update(dt: number, t: number): void {
    const { s, how, bone: B } = this; const T = t + this.seed; if (dt > 0) this.lead(dt); const k = this.first ? 1 : 1 - exp(-dt * 3.2); const K = this.scale; this.lie = this.first ? this.want : clamp(this.lie + Math.sign(this.want - this.lie) * dt * 0.6, min(this.lie, this.want), max(this.lie, this.want)); const lie = ss(0, 1, this.lie);
    const hz = s.hind[4]![2] * K; const fz = s.fore[4]![2] * K; const g1 = this.ground(this.x + sin(this.ry) * fz, this.z + cos(this.ry) * fz); const g2 = this.ground(this.x + sin(this.ry) * hz, this.z + cos(this.ry) * hz); const gy = near(g2, g1, -hz / (fz - hz)); this.y = this.first ? gy : near(this.y, gy, 1 - exp(-dt * 14)); this.slope = near(this.slope, atan2(g2 - g1, fz - hz), k);
    this.steps.update(dt, this.x, this.z, this.ry, this.v, this.turn, this.ground); const R = this.steps.rock; const mv = clamp(abs(this.v) * 2, 0, 1); const Z = how.size;
    // Back.
    const hip = s.hind[0]![1];  this.gz = near(this.gz, this.mood === 'graze' ? 1 - lie : 0, this.first ? 1 : 1 - exp(-dt * 1.7)); this.bow = this.bowed * this.gz; const pitch = this.slope + R.pitch + this.tilt + this.bow; const drop = this.belly * lie; eu.set(pitch, R.yaw, R.roll * (how.roll ?? 1) + sin(T * 0.4) * 0.006, 'YXZ'); m1.compose(v1.set(0, hip * 0.9 + R.y * Z - drop + this.up / K, 0), q1.setFromEuler(eu), ONE).multiply(m2.makeTranslation(0, -hip * 0.9, 0)); B[ROOT]!.copy(m1); const bend = clamp(R.bend + this.turn * 0.12, -0.3, 0.3); this.joint(CHEST, ROOT, [0, hip * 0.9, s.split], lie * 0.03 - this.tuck * 0.25, bend);
    // Neck and head.
    const M = this.mood === 'graze' ? this.eat : how.neck[this.mood]; for (let i = 0; i < 3; i++) this.n[i] = near(this.n[i]!, M[i]!, this.first ? 1 : 1 - exp(-dt * (this.mood === 'graze' ? 1.7 : 3))); let yaw = this.turn * 0.35; let pit = 0; if (this.look) { const [dx, dz] = [this.look.x - this.x, this.look.z - this.z]; const o = wrap(atan2(dx, dz) - this.ry); yaw = clamp(abs(o) < 2.6 ? o : 0, -1.25, 1.25); pit = clamp(-atan2(this.look.y - this.y - 1.4 * K, hypot(dx, dz)) * 0.6, -0.4, 0.4); } else if (this.mood === 'graze') yaw = sin(T * 0.33) * 0.3; else if (!mv) yaw = sin(T * 0.21) * 0.25 + sin(T * 0.53) * 0.1;
    this.yaw = near(this.yaw, yaw, this.first ? 1 : 1 - exp(-dt * 2.6)); this.pit = near(this.pit, pit, k); const nod = R.nod - pitch * 0.5; const br = sin(T * 1.3) * 0.008; const crop = this.mood === 'graze' ? sin(T * 2.6) * 0.035 * max(0, sin(T * 0.7) + 0.4) : 0; const [N0, N2, N3] = [s.neck[0]!, s.neck[Math.floor((s.neck.length - 1) / 2) || 1]!, s.head[0]!]; const Y = this.yaw;
    this.joint(NECK1, CHEST, [0, N0[1], N0[0]], this.n[0]! * (1 - lie * (this.mood === 'graze' ? 0.75 : 0.2)) + nod * 0.6 + br + this.pit * 0.3 - lie * 0.1, Y * 0.36); this.joint(NECK2, NECK1, [0, N2[1], N2[0]], this.n[1]! * (1 - lie * (this.mood === 'graze' ? 0.75 : 0)) + nod * 0.3 + this.pit * 0.3, Y * 0.34); if (this.far) { const L = hypot(N3[1] - N0[1], N3[0] - N0[0]); const f = this.far * this.gz * 0.5; m1.makeTranslation(0, (N3[1] - N0[1]) / L * f, (N3[0] - N0[0]) / L * f); B[NECK2]!.multiply(m1); } this.joint(HEAD, NECK2, [0, N3[1], N3[0]], this.n[2]! - nod * 0.4 + this.pit * 0.4 + crop, Y * 0.3, Y * 0.1); if (this.far) B[HEAD]!.multiply(m1.makeTranslation(0, 0, 0).setPosition(0, (N3[1] - N0[1]) / hypot(N3[1] - N0[1], N3[0] - N0[0]) * this.far * this.gz * 0.5, (N3[0] - N0[0]) / hypot(N3[1] - N0[1], N3[0] - N0[0]) * this.far * this.gz * 0.5)); B[JAW]!.copy(B[HEAD]!);
    if (T > this.earT) { this.ear[Math.random() < 0.5 ? 0 : 1] = 1; this.earT = T + 0.8 + Math.random() * 3.5; } for (const [i, b] of [EARL, EARR].entries()) { const sg = i ? -1 : 1; this.ear[i] = max(0, this.ear[i]! - dt * 3); const f = sin(this.ear[i]! * PI * 3) * this.ear[i]!; const e = s.ear[0]; this.joint(b, HEAD, [e[0] * sg, e[1], e[2]], 0.06 * mv, sg * (f * 0.6 + 0.12 * sin(T * 0.4 + i)), sg * f * 0.2); }
    const swish = sin(T * 1.9) * 0.22 * max(0, sin(T * 0.37)) + sin(T * 0.7) * 0.06 - this.turn * 0.15; const L = s.tail; const tl = how.tail ?? 0; this.joint(TAIL1, ROOT, [0, L[0]![1], L[0]![0]], tl * (0.4 + 0.6 * mv) - 0.12 * mv, 0, 0); const q = B[TAIL1]!; m1.makeRotationY(swish); q.multiply(m2.makeTranslation(0, L[0]![1], L[0]![0])).multiply(m1).multiply(m2.makeTranslation(0, -L[0]![1], -L[0]![0])); const L2 = L[Math.floor((L.length - 1) / 2)] ?? L[0]!; this.joint(TAIL2, TAIL1, [0, L2[1], L2[0]], tl * 0.3, swish * 0.9);
    // Legs reach for the ground.
    const [ca, sa] = [cos(this.ry), sin(this.ry)]; for (let i = 0; i < 4; i++) { const h = this.steps.foot[i]!; const [wx, wy, wz] = [(h.x - this.x) / K, (h.y - this.y + this.up) / K, (h.z - this.z) / K]; this.leg(i, wx * ca - wz * sa, wy, wx * sa + wz * ca, h.tip, h.fold, lie, pitch); }
    // Everything out into the world.
    m2.makeRotationY(this.ry).scale(v2.set(K, K, K)).setPosition(this.x, this.y, this.z); for (const b of B) b.premultiply(m2); this.mid.set(0, s.body[Math.floor(s.body.length / 2)]![1], 0).applyMatrix4(B[ROOT]!); this.blink -= dt; if (this.blink < 0) this.blink = 2.5 + Math.random() * 4; this.lid = this.blink < 0.14 || (lie > 0.9 && sin(T * 0.15) > 0.6) ? 1 : 0; this.first = false;
  }
  private leg(i: number, tx: number, ty: number, tz: number, tip: number, fold: number, lie: number, pitch: number): void {
    const front = i < 2; const sg = i % 2 ? -1 : 1; const J = (front ? this.s.fore : this.s.hind) as readonly Joint[]; const b = LEG[i]!; const B = this.bone; const [A, E, C, F, H] = J as [Joint, Joint, Joint, Joint, Joint]; v1.set(A[0] * sg, A[1], A[2]).applyMatrix4(B[front ? CHEST : ROOT]!); const [ax, ay, az] = [v1.x, v1.y, v1.z]; const air = this.up > 0.02 ? this.tuck : 0;
    const pf = tip * 0.75; const [fy, fz] = rot(H[1] - F[1], H[2] - F[2], pf); const [ky, kz] = [ty - fy, tz - fz]; const line = (y: number, z: number): number => atan2(-z, -y); const th = wrap(line(ky - ay, kz - az) - line(F[1] - A[1], F[2] - A[2])); const pc = th * (front ? 0.95 : 0.75) + fold * (front ? 0.95 : 0.42) + tip * 0.12; const [cy, cz] = rot(F[1] - C[1], F[2] - C[2], pc); let [hy, hz] = [ky - cy, kz - cz];
    // Two bones between here and there; the joint bends the way it does at rest.
    const [ua, ub] = [E[1] - A[1], E[2] - A[2]]; const [la, lb] = [C[1] - E[1], C[2] - E[2]]; const a = hypot(ua, ub); const c = hypot(la, lb); let [dy, dz] = [hy - ay, hz - az]; const d0 = hypot(dy, dz); const d = clamp(d0, abs(a - c) + 0.01, (a + c) * 0.999); if (d0 > d) { hy = ay + dy / d0 * d; hz = az + dz / d0 * d; dy = hy - ay; dz = hz - az; } const side = Math.sign(ua * lb - ub * la) || 1; const w = acos(clamp((a * a + d * d - c * c) / (2 * a * d), -1, 1)); const base = atan2(dz, dy); const au = base - side * w; const [ey, ez] = [ay + cos(au) * a, az + sin(au) * a]; let pu = wrap(au - atan2(ub, ua)); let pl = wrap(atan2(hz - ez, hy - ey) - atan2(lb, la)); let p3 = pc; let p4 = pf;
    // Folded under a body that lies down, or in the air.
    const K = max(lie, air); if (K > 0) { const q = front ? (air ? [-0.7, -0.5, 1.3, 1.5] : [0.35, -1.35, 1.62, 1.62]) : air ? [0.4, 0.9, 0.7, 0.9] : [-0.95, 0.5, -1.35, -1.3]; pu = near(pu, q[0]! + pitch, K); pl = near(pl, q[1]! + pitch, K); p3 = near(p3, q[2]! + pitch, K); p4 = near(p4, q[3]! + pitch, K); }
    const g = clamp(atan2(tx - ax - (H[0] - A[0]) * sg, max(0.2, ay - ty)), -0.4, 0.4) * (1 - K); let [x, y, z] = [ax, ay, az]; const l = [A, E, C, F, H]; const an = [pu, pl, p3, p4]; for (let j = 0; j < 4; j++) { const P = l[j]!; const Q = l[j + 1]!; eu.set(an[j]!, 0, g, 'ZXY'); q1.setFromEuler(eu); B[b + j]!.compose(v1.set(x, y, z), q1, ONE).multiply(m2.makeTranslation(-P[0] * sg, -P[1], -P[2])); v2.set((Q[0] - P[0]) * sg, Q[1] - P[1], Q[2] - P[2]).applyQuaternion(q1); x += v2.x; y += v2.y; z += v2.z; }
  }
  /** A point of the resting animal, where it is now. */ at(bone: number, p: readonly [number, number, number], o = new THREE.Vector3()): THREE.Vector3 { return o.set(...p).applyMatrix4(this.bone[bone]!); }
  /** Points on its outside, as it stands now: back, belly, nose, antlers and feet. */
  edge(): THREE.Vector3[] { const { s } = this; const l: THREE.Vector3[] = []; const add = (b: number, x: number, y: number, z: number): void => { l.push(this.at(b, [x, y, z], new THREE.Vector3())); }; for (const [z, y, r, h] of s.body) for (const q of [-1, 1]) { add(z < s.split ? ROOT : CHEST, q * r, y + h, z); l.push(new THREE.Vector3().copy(l[l.length - 1]!).setY(this.y + this.up)); } for (const [z, y, r, h] of s.head) for (const q of [-1, 1]) { add(HEAD, q * r, y + h, z); add(HEAD, 0, y - h, z + h * 0.6); } for (const [z, y] of s.tail) add(TAIL2, 0, y, z); for (const h of s.horns ?? []) for (const p of h.pts) for (const q of [-1, 1]) add(HEAD, p[0] * q, p[1], p[2]); return l; }
  face(o = new THREE.Vector3()): THREE.Vector3 { return this.at(HEAD, [0, this.s.eye[1], this.s.eye[2]], o); }
  row(a: Float32Array, o: number): void { for (let i = 0; i < NB; i++) { const e = this.bone[i]!.elements; const j = o + i * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a[j + r * 4 + c] = e[c * 4 + r]!; } const j = o + NB * 12; a[j] = this.tint; a[j + 1] = this.snow; a[j + 2] = this.lid; a[j + 3] = this.seed; }
}

/** What the shader needs to know about a coat. */ export type Coat = Pick<Spec, 'coat' | 'marks' | 'fur'>;
/** All animals of one kind. `build` makes its two shapes. */
export class Herd<T extends Mover> {
  /** How many of a kind may be drawn in full detail at once: the nearest ones. */ static cap = 2;
  readonly group = new THREE.Group(); readonly list: T[] = []; private tex: THREE.DataTexture; private data: Float32Array; private mesh: { m: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>; r: THREE.InstancedBufferAttribute }[] = []; readonly mat: THREE.ShaderMaterial;
  constructor(s: Coat, readonly big: number, build: (fine: 0 | 1) => THREE.BufferGeometry, readonly room: number, protected ground: (x: number, z: number) => number) {
    this.data = new Float32Array(WIDE * 4 * room); this.tex = new THREE.DataTexture(this.data, WIDE, room, THREE.RGBAFormat, THREE.FloatType);
    const { uAmbient, uShade, uSun, uHazeCol, uHaze, uRound, uSnow, uLampPos, uLampCol, uTime } = world; const pad = <T>(l: T[], z: T): T[] => [...l, ...Array.from({ length: 18 - l.length }, () => z)]; const M = s.marks;
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uAmbient, uShade, uSun, uHazeCol, uHaze, uRound, uSnow, uLampPos, uLampCol, uTime, uB: { value: this.tex }, uCoat: { value: new THREE.Color(s.coat) }, uFur: { value: s.fur ?? 60 }, uMn: { value: M.length }, uM: { value: pad(M.map((q) => new THREE.Vector4(q[0], q[1], q[2], q[6])), new THREE.Vector4()) }, uMr: { value: pad(M.map((q) => new THREE.Vector3(q[3], q[4], q[5])), new THREE.Vector3(1, 1, 1)) }, uMc: { value: pad(M.map((q) => new THREE.Color(q[7])), new THREE.Color()) } } });
    for (const f of [0, 1] as const) this.wear(f, build(f));
  }
  private wear(f: 0 | 1, q: THREE.BufferGeometry): void { const g = new THREE.InstancedBufferGeometry(); for (const [k, a] of Object.entries(q.attributes)) g.setAttribute(k, a); g.setIndex(q.index); const r = new THREE.InstancedBufferAttribute(new Float32Array(this.room), 1); r.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aR', r); g.instanceCount = 0; const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.visible = false; this.mesh[f] = { m, r }; this.group.add(m); }
  get tris(): number { return (this.mesh[1]!.m.geometry.index!.count) / 3; }
  /** Moves everybody and draws who is in the picture: `px` is how many pixels high a metre is, a metre away. */
  step(dt: number, t: number, cam: THREE.Camera, look: THREE.Frustum, px: number): void {
    const n = [0, 0]; const ball = new THREE.Sphere(); const near = this.list.length > Herd.cap ? this.list.filter((b) => !b.hidden).map((b) => Math.hypot(b.x - cam.position.x, b.z - cam.position.z)).sort((a, b) => a - b)[Herd.cap - 1] ?? 1e9 : 1e9; this.list.forEach((b, i) => { if (b.hidden) return; b.update(dt, t); ball.center.copy(b.mid); ball.radius = this.big * 0.8 + 0.6; const seen = look.intersectsSphere(ball); if (!seen) return; b.row(this.data, i * WIDE * 4); const f = px * this.big / cam.position.distanceTo(ball.center) > 95 && Math.hypot(b.x - cam.position.x, b.z - cam.position.z) <= near ? 1 : 0; this.mesh[f]!.r.setX(n[f]!++, i); }); for (const f of [0, 1]) { const { m, r } = this.mesh[f]!; m.geometry.instanceCount = n[f]!; m.visible = n[f]! > 0; r.needsUpdate = true; } this.tex.needsUpdate = true;
  }
  dispose(): void { for (const { m } of this.mesh) m.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}
export class Kind extends Herd<Beast> {
  constructor(readonly s: Spec, readonly how: Manner, room: number, ground: (x: number, z: number) => number) { super(s, (s.head[s.head.length - 1]![0] - s.body[0]![0]) * (how.scale ?? 1), (f) => sculpt(s, f), room, ground); }
  add(x: number, z: number, ry: number, o: Partial<Pick<Beast, 'scale' | 'tint' | 'mood' | 'want' | 'tag'>> = {}): Beast { const b = new Beast(this.s, this.how, this.ground); if (o.scale) o.scale *= this.how.scale ?? 1; Object.assign(b, o); b.put(x, z, ry); this.list.push(b); return b; }
}
/** The height of an upright picture (3 to 4) around something so wide and so high, with a little air. */
export const snug = (w: number, h: number): number => Math.max(w / 0.75 / 0.84, h / 0.8);
