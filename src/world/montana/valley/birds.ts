import * as THREE from 'three';
import { Herd, type Coat, type Mover } from './beast';
import { KIND, leaf, NB, Pile, stick, type P3 } from './shape';

/** Birds: an eagle that sails over the valley, one that sits, and the small bluebird. Bones: 0 body, 1 head, 2 and 3 left wing, 4 and 5 right wing, 6 tail. */
const { sin, cos, PI, max, min, hypot, atan2 } = Math; const near = (a: number, b: number, k: number): number => a + (b - a) * k;
interface Look { size: number; body: string; belly: string; head: string; tail: string; beak: string; foot: string; wing: string; tip: string; hook: boolean }
const EAGLE: Look = { size: 1, body: '#46342a', belly: '#4f3b2e', head: '#fbf8f0', tail: '#fbf8f0', beak: '#f2b32c', foot: '#f2b32c', wing: '#634c3a', tip: '#33261f', hook: true };
const BLUE: Look = { size: 0.2, body: '#4f97d8', belly: '#bfdcf0', head: '#5aa6e6', tail: '#3b78b8', beak: '#2b2b33', foot: '#2b2b33', wing: '#4189cf', tip: '#33547e', hook: false };
/** A body of rings along a line: [z, y, half width, half height, color above, color below]. */
function hull(m: Pile, l: [number, number, number, number, string, string][], n: number, bone: (i: number) => number): void {
  const at = m.size; l.forEach(([z, y, a, b, up, low], i) => { const p = l[max(0, i - 1)]!; const q = l[min(l.length - 1, i + 1)]!; const L = hypot(q[0] - p[0], q[1] - p[1]) || 1; const [tz, ty] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; const slope = (p[2] - q[2]) / L; for (let j = 0; j < n; j++) { const f = j / n * 2 * PI; const [u, v] = [sin(f), cos(f)]; const N = new THREE.Vector3(u / a, v * tz / b, -v * ty / b).normalize().addScaledVector(new THREE.Vector3(0, ty, tz), slope).normalize(); m.v([u * a, y + v * b * tz, z - v * b * ty], [N.x, N.y, N.z], [bone(i)], KIND.plume, 0.3 + 0.5 * v, 0, v > -0.1 ? up : low); if (i) { const [A, B, C, D] = [at + (i - 1) * n + j, at + (i - 1) * n + (j + 1) % n, at + i * n + j, at + i * n + (j + 1) % n]; m.ix.push(A, B, C, B, D, C); } } });
}
const eyes = (m: Pile, q: Look, x: number, y: number, z: number, r: number, bone: number): void => { for (const s of [1, -1]) { const at = m.size; for (let i = 0; i <= 5; i++) for (let j = 0; j < 8; j++) { const [a, b] = [i / 5 * PI, j / 8 * 2 * PI]; const N: P3 = [cos(a) * s, sin(a) * sin(b), sin(a) * cos(b)]; m.v([x * s + N[0] * r * 0.6, y + N[1] * r, z + N[2] * r], N, [bone], KIND.eye, 0, s, q.hook ? '#e2b13a' : '#17141a'); if (i < 5) { const [A, B] = [at + i * 8 + j, at + i * 8 + (j + 1) % 8]; m.ix.push(A, B, A + 8, B, B + 8, A + 8); } } if (q.hook) stick(m, { pts: [[(x + 0.004) * s, y + r * 1.1, z - r * 1.2], [(x - 0.006) * s, y + r * 0.9, z + r * 2]], r: r * 0.5, tip: 0.6, col: '#d8d0c2', n: 4 }, bone, false, false); } };
function flying(q: Look): THREE.BufferGeometry {
  const m = new Pile(); const [B, H] = [q.body, q.head];
  hull(m, [[-0.3, 0, 0.03, 0.02, q.tail, q.tail], [-0.24, 0, 0.075, 0.05, B, B], [-0.08, 0, 0.115, 0.095, B, q.belly], [0.08, 0.005, 0.12, 0.1, B, q.belly], [0.2, 0.02, 0.085, 0.078, B, q.belly], [0.245, 0.028, 0.072, 0.068, H, H], [0.31, 0.035, 0.06, 0.058, H, H], [0.36, 0.032, 0.042, 0.043, H, H], [0.375, 0.03, 0.02, 0.02, H, H]], 12, (i) => (i > 4 ? 1 : 0));
  stick(m, { pts: [[0, 0.03, 0.36], [0, 0.034, 0.415], [0, 0.012, 0.442], [0, -0.018, 0.44]], r: 0.022, tip: 0.35, col: q.beak }, 1, false, false); eyes(m, q, 0.044, 0.046, 0.338, 0.0085, 1);
  for (let i = -4; i <= 4; i++) leaf(m, [i * 0.012, 0, -0.22], [i * 0.052, -0.005 + Math.abs(i) * 0.002, -0.47 + Math.abs(i) * 0.012], 0.032, 0.004, [0, 1, 0], [6], KIND.plume, q.tail, { round: 1.6 });
  for (const s of [1, -1]) { const [b1, b2] = s > 0 ? [2, 3] : [4, 5]; const at = m.size; const n = 12; const R = 7;
    // The arm: thick in front, thin behind.
    for (let i = 0; i <= n; i++) { const t = i / n; const x = 0.07 + t * 0.62; const c = 0.21 * (1 - 0.25 * t * t); const lead = 0.13 + 0.05 * sin(t * PI * 0.9); const th = 0.03 * (1 - t * 0.65); const w = min(1, max(0, (t - 0.42) / 0.16)); for (let j = 0; j < R; j++) { const f = j / R * 2 * PI; const u = (1 - cos(f)) / 2; const top = sin(f); const z = lead - u * c; const y = 0.045 + top * th * (1 - u) ** 0.5 * 1.1 + 0.02 * sin(t * PI); m.v([x * s, y, z], [0, top > 0 ? 0.95 : -0.95, u < 0.2 ? 0.6 : 0], [b1!, b2!, 0, 1 - w, w, 0], KIND.plume, 0.4 + 0.6 * (1 - u), t, top >= 0 ? q.wing : q.belly); if (i) { const [A, C, D, E] = [at + (i - 1) * R + j, at + (i - 1) * R + (j + 1) % R, at + i * R + j, at + i * R + (j + 1) % R]; m.ix.push(A, D, C, C, D, E); } } }
    for (let i = 0; i < 13; i++) { const t = i / 12; const x = 0.09 + t * 0.55; const w = min(1, max(0, (t - 0.42) / 0.16)); const l = 0.23 + 0.04 * sin(t * PI); leaf(m, [x * s, 0.038, 0.02 + 0.03 * sin(t * PI)], [(x + 0.03 + t * 0.03) * s, 0.026, 0.02 - l], 0.034, 0.004, [0, 1, 0], [b1!, b2!, 0, 1 - w, w, 0], KIND.plume, i % 2 ? q.tip : q.wing, { round: 1.5 }); }
    // The fingers at the end.
    for (let i = 0; i < 9; i++) { const f = -0.95 + i * 0.158; const l = 0.44 - Math.abs(i - 6) * 0.028; const x = 0.66 - i * 0.004; leaf(m, [x * s, 0.036 + i * 0.0015, 0.05 + i * 0.012], [(x + cos(f) * l) * s, 0.05 + i * 0.006, 0.05 + i * 0.012 + sin(f) * l], 0.028, 0.004, [0, 1, 0], [b2!], KIND.plume, q.tip, { round: 1.2 }); } }
  return m.geometry();
}
function sitting(q: Look): THREE.BufferGeometry {
  const m = new Pile(); const [B, H] = [q.body, q.head]; const up = q.hook ? 1 : 0.86;
  // Upright: the rings go from the tail to the crown.
  hull(m, [[-0.2, 0.1, 0.03, 0.03, B, B], [-0.13, 0.17, 0.09, 0.08, B, q.belly], [-0.05, 0.28, 0.125, 0.125, B, q.belly], [0.0, 0.4, 0.13, 0.13, B, q.belly], [0.02, 0.5, 0.105, 0.105, B, q.belly], [0.03, 0.565, 0.082, 0.082, H, q.hook ? H : q.belly], [0.045, 0.625, 0.068, 0.072, H, H], [0.055, 0.68, 0.05, 0.06, H, H], [0.055, 0.705, 0.015, 0.02, H, H]].map((r) => [r[0] as number, (r[1] as number) * up, ...r.slice(2)] as never), 14, (i) => (i > 4 ? 1 : 0));
  stick(m, q.hook ? { pts: [[0, 0.648, 0.1], [0, 0.65, 0.155], [0, 0.625, 0.182], [0, 0.592, 0.178]], r: 0.024, tip: 0.35, col: q.beak } : { pts: [[0, 0.54, 0.1], [0, 0.535, 0.2]], r: 0.018, tip: 0.3, col: q.beak }, 1, false, false); eyes(m, q, 0.055, 0.66 * up + (q.hook ? 0 : -0.02), 0.085, q.hook ? 0.01 : 0.013, 1);
  for (const s of [1, -1]) { for (let i = 0; i < 9; i++) { const t = i / 8; leaf(m, [(0.085 + 0.03 * sin(t * PI)) * s, (0.5 - t * 0.17) * up, 0.06 - t * 0.1], [(0.055 - t * 0.02) * s, (0.3 - t * 0.2) * up, -0.05 - t * 0.17], 0.045, 0.012, [s, 0.15, 0.1], [0], KIND.plume, i > 5 ? q.tip : i % 2 ? q.wing : q.body, { round: 1.3 }); }
    stick(m, { pts: [[0.055 * s, 0.2 * up, 0.0], [0.058 * s, 0.1, 0.03], [0.058 * s, 0.02, 0.035]], r: q.hook ? 0.034 : 0.012, tip: 0.5, col: q.hook ? q.body : q.foot, to: q.foot }, 0, false, false); for (const f of [-0.5, 0, 0.5]) stick(m, { pts: [[0.058 * s, 0.02, 0.035], [(0.058 + f * 0.05) * s, 0.018, 0.085], [(0.058 + f * 0.07) * s, -0.004, 0.11]], r: 0.012, tip: 0.3, col: q.foot, to: q.hook ? '#2a2020' : q.foot, n: 5 }, 0, false, false); }
  for (let i = -3; i <= 3; i++) leaf(m, [i * 0.012, 0.16 * up, -0.14], [i * 0.024, (q.hook ? -0.1 : -0.02) * up, -0.27 + Math.abs(i) * 0.006], 0.03, 0.005, [0, 0.5, -1], [0], KIND.plume, q.tail, { round: 1.8 });
  return m.geometry();
}
const coat = (q: Look): Coat => ({ coat: q.body, marks: [], fur: 60 });
const [m1, m2, eu, qa, v1, one] = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Euler(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(1, 1, 1)];
export class Bird implements Mover {
  x = 0; y = 0; z = 0; ry = 0; up = 0; hidden = false; roll = 0; pitch = 0; size: number; /** 0 sails, 1 beats its wings. */ beat = 0; look: THREE.Vector3 | null = null; private b = Array.from({ length: NB }, () => new THREE.Matrix4()); private f = 0; private yaw = 0; private turnT = 0; private goal = 0; private s = Math.random() * 9; readonly mid = new THREE.Vector3();
  constructor(size: number, private sits: boolean) { this.size = size; }
  private joint(i: number, up: number, p: P3, x: number, y: number, z: number): void { eu.set(x, y, z, 'YXZ'); m1.compose(v1.set(...p), qa.setFromEuler(eu), one).multiply(m2.makeTranslation(-p[0], -p[1], -p[2])); this.b[i]!.multiplyMatrices(this.b[up]!, m1); }
  update(dt: number, t: number): void {
    const T = t + this.s; this.up = 0; eu.set(this.pitch, this.ry, this.roll, 'YXZ'); this.b[0]!.compose(v1.set(this.x, this.y, this.z), qa.setFromEuler(eu), new THREE.Vector3().setScalar(this.size)); this.mid.set(this.x, this.y + (this.sits ? 0.35 * this.size : 0), this.z);
    if (this.sits) { if (T > this.turnT) { this.goal = (Math.random() - 0.5) * 2.4; this.turnT = T + 1.2 + Math.random() * 3; } let g = this.goal; if (this.look) { g = atan2(this.look.x - this.x, this.look.z - this.z) - this.ry; g = max(-1.4, min(1.4, atan2(sin(g), cos(g)))); } this.yaw = near(this.yaw, g, 1 - Math.exp(-dt * 9)); this.joint(1, 0, [0, 0.5, 0.03], sin(T * 0.7) * 0.05, this.yaw, 0); for (let i = 2; i < 7; i++) this.b[i]!.copy(this.b[0]!); return; }
    this.f += dt * (2.2 + this.beat * 9); const w = sin(this.f) * this.beat; const w2 = sin(this.f - 0.9) * this.beat; const still = 0.13 + sin(T * 0.9) * 0.02; for (const [i, s] of [[2, 1], [4, -1]] as const) { this.joint(i, 0, [0.07 * s, 0.04, 0.05], 0, 0, s * (still + w * 0.6)); this.joint(i + 1, i, [0.36 * s, 0.04, 0.05], 0, 0, s * (0.05 + w2 * 0.5 - this.beat * 0.1)); } this.joint(1, 0, [0, 0.02, 0.2], 0.12 + sin(T * 0.5) * 0.08, sin(T * 0.37) * 0.35, 0); this.joint(6, 0, [0, 0, -0.22], 0.04 + this.beat * 0.15 + sin(T) * 0.03, 0, -this.roll * 0.5);
  }
  row(a: Float32Array, o: number): void { for (let i = 0; i < NB; i++) { const e = this.b[i]!.elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a[o + i * 12 + r * 4 + c] = e[c * 4 + r]!; } const j = o + NB * 12; a[j] = 1; a[j + 1] = 0; a[j + 2] = 0; a[j + 3] = 0; }
}
export class Birds extends Herd<Bird> {
  constructor(what: 'eagle' | 'perch' | 'blue', room: number) { const q = what === 'blue' ? BLUE : EAGLE; const g = what === 'eagle' ? flying(q) : sitting(q); super(coat(q), 1.6 * q.size, () => g, room, () => 0); this.sits = what !== 'eagle'; this.size = q.size; }
  private sits: boolean; private size: number;
  put(x: number, y: number, z: number, ry: number): Bird { const b = new Bird(this.size, this.sits); Object.assign(b, { x, y, z, ry }); this.list.push(b); return b; }
}
