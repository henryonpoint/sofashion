import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { store } from '../../../store';
import { world as light } from '../../../view/material';
import type { Frame } from '../../../view/poses';
import { WALK, type Person } from '../../person';
import { mtFolk } from '../folk';
import { B, S, snap } from '../../rides/kit';
import type { Game } from './game';
import { RINK } from './land';

/** Skating: the stick or a tap says where to, and she glides there in long soft curves. Left alone she draws a figure of eight. */
const { sin, cos, PI, min, max, hypot, atan2 } = Math; const [X0, Z0, X1, Z1] = RINK; const MID = [(X0 + X1) / 2, (Z0 + Z1) / 2 + 0.2] as const; const RX = (X1 - X0) / 2 - 0.9; const RZ = (Z1 - Z0) / 2 - 1.0; const ease = (t: number): number => t * t * (3 - 2 * t);
const turn = (a: number, b: number): number => { const d = b - a; return atan2(sin(d), cos(d)); };
/** One pair of skates and the way somebody moves on them. */
class Skater {
  x = MID[0]; z = MID[1]; vx = 0; vz = 0; a = 0; beat = 0; spin = 0; hop = 0; up = 0; lean = 0; idle = 9; private feet: THREE.Group[]; private M = new THREE.Matrix4(); wait = 0; lap = 0;
  constructor(readonly game: Game, readonly q: Person, col = '#ffffff') {
    const { g } = game; this.feet = [11, 18].map((i) => { const j = q.doll.joint(i); const o = g.make([B(0.018, 0.022, 0.25, j.x, -0.04, j.z + 0.045, '#cfd9e6', { r: 0.004 }), B(0.016, 0.03, 0.03, j.x, -0.022, j.z - 0.03, col), B(0.016, 0.03, 0.03, j.x, -0.022, j.z + 0.1, col)]); o.matrixAutoUpdate = false; return o; });
    q.gait = 'idle'; q.doll.tune = (f) => this.pose(f);
  }
  private pose(f: Frame): void {
    const v = min(1, hypot(this.vx, this.vz) / 2.6); const s = sin(this.beat); const up = this.up + 0.035; const S1 = this.spin > 0 ? 1 : 0; const air = min(1, this.up * 5); f.hip[1]! += up - 0.035 * v; f.lift = this.up; f.r.hips = [0.10 * v, 0, -this.lean * 0.5]; f.r.spine = [0.10 * v, -s * 0.06 * v, -this.lean * 0.25]; f.r.head = [-0.12 * v, 0, this.lean * 0.3];
    f.leg.forEach((l, i) => { const k = max(0, i ? -s : s) * v * (1 - air) * (1 - S1); l.p = [0.02 + k * 0.17, up + k * 0.07, -k * 0.20]; l.r = [k * 0.5, k * 0.35]; if (S1 && i) { l.p = [-0.03, up + 0.2, 0.05]; l.k = [0.6, 0, 1]; l.r = [0.5, 0]; } if (air > 0 && i) { l.p = [0.0, up + 0.12 * air, -0.16 * air]; } });
    f.arm.forEach((a, i) => { const w = (i ? s : -s) * 0.10 * v; if (S1) { a.h = [0.05, 0.86, 0.2]; a.e = [0.8, -0.3, -0.4]; } else { const o = 0.08 + 0.20 * v + 0.12 * air; a.h = [0.22 + o, 0.62 + o * 0.62, 0.05 + w]; a.e = [0.5, -0.3, -1]; a.f = [0.6, -0.5, 0.3]; a.n = [0, -1, 0]; } });
  }
  /** Towards a speed (metres a second), softly: ice lets go slowly. */
  glide(dt: number, wx: number, wz: number, grip = 2.2): void {
    if (this.spin > 0) { wx *= 0.15; wz *= 0.15; } const k = 1 - Math.exp(-dt * grip); this.vx += (wx - this.vx) * k; this.vz += (wz - this.vz) * k; this.x += this.vx * dt; this.z += this.vz * dt;
    // The edge is soft snow: it turns her gently along.
    const [ex, ez] = [(this.x - MID[0]) / RX, (this.z - MID[1]) / RZ]; const e = (ex ** 4 + ez ** 4) ** 0.25; if (e > 1) { this.x = MID[0] + ex / e * RX; this.z = MID[1] + ez / e * RZ; const n = hypot(ex ** 3 / RX, ez ** 3 / RZ) || 1; const [nx, nz] = [ex ** 3 / RX / n, ez ** 3 / RZ / n]; const out = this.vx * nx + this.vz * nz; if (out > 0) { this.vx -= nx * out; this.vz -= nz * out; } }
    const v = hypot(this.vx, this.vz); this.beat += dt * (1.6 + v * 1.1) * (v > 0.3 ? 1 : 0); let to = this.a; if (v > 0.25) to = atan2(this.vx, this.vz); const d = turn(this.a, to); this.lean += (max(-0.22, min(0.22, d * 0.5)) * min(1, v / 2) - this.lean) * min(1, dt * 5);
    if (this.spin > 0) { this.spin = max(0, this.spin - dt); this.a += dt * 13 * ease(min(1, this.spin / 0.7)); } else this.a += d * min(1, dt * 5);
    if (this.hop > 0) { this.hop = max(0, this.hop - dt / 0.75); const t = 1 - this.hop; this.up = sin(t * PI) * 0.42; this.a += dt / 0.75 * 2 * PI; if (!this.hop) { this.up = 0; sfx.shuffle(); this.spray(9); } }
    this.q.x = this.x; this.q.z = this.z; this.q.ry = this.a; this.q.faceAngle(this.a * 180 / PI);
  }
  spray(n: number): void { this.game.g.fx.burst([this.x, 0.06, this.z], { n, cols: ['#ffffff', '#dff1ff'], up: 0.9, out: 0.8, size: 0.05, secs: 0.6 }); }
  /** The blades go where the feet are. */
  blades(): void { this.feet.forEach((o, i) => { o.visible = this.q.doll.group.visible; if (!o.visible) return; this.q.doll.limb(i ? 18 : 11, this.M); o.matrix.copy(this.M); o.matrixWorldNeedsUpdate = true; }); }
  off(): void { for (const o of this.feet) this.game.g.drop(o); this.q.doll.tune = null; this.q.gait = 'walk'; this.q.pace = WALK; }
}
const LINES = 260;
export class Ice {
  private me: Skater | null = null; private pals: Skater[] = []; private others: Skater[] = []; private to: [number, number] | null = null; private stick: [number, number] = [0, 0]; private line: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private at = 0; private last: [number, number][] = []; private far = 0; private shots: string[] = [];
  constructor(readonly game: Game, folk: (q: Person) => void) {
    const { g } = game; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINES * 18), 3).setUsage(THREE.DynamicDrawUsage)); this.line = g.add(new THREE.Mesh(q, g.keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false })))); this.line.frustumCulled = false; this.line.renderOrder = 1;
    const { season } = store.get(); const come = (o: Parameters<typeof mtFolk>[1], x: number, wait: number): void => { const { look, outfit } = mtFolk(season, o); g.join(look, outfit, [x, -8], 0, (p) => { const s = new Skater(game, p, '#e8d2a8'); s.lap = wait; this.others.push(s); folk(p); }); }; come({ spot: 'snow', guy: true, old: true }, 2, 0); come({ spot: 'snow' }, 6, 3.2);
  }
  open(): void {
    const { g } = this.game; const { w } = g; if (this.game.id) return; sfx.shuffle(); this.far = 0; this.to = null; this.stick = [0, 0]; this.shots = []; w.me.put([1.4, -6.4], 0); const me = this.me = new Skater(this.game, w.me); [me.x, me.z] = [1.4, -6.2]; me.idle = 9;
    this.pals = this.game.mates.map((q, i) => { q.put([1.4 + (i ? 1 : -1), -7.2], 0); const s = new Skater(this.game, q, '#ffc2dc'); [s.x, s.z] = [1.4 + (i ? 1 : -1), -7.2]; return s; }); g.begin({ at: new THREE.Vector3(2, 1.6, -7), tall: 6, wide: 4.6, pitch: 9, ease: 3, far: 1500 });
    const aim = (p: Parameters<typeof w.aim>[0]): void => { const r = w.aim(p).ray; if (r.direction.y > -0.01) return; const t = -r.origin.y / r.direction.y; this.to = [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t]; if (this.me) this.me.idle = 0; };
    w.grab = { down: (p) => { aim(p); return true; }, drag: (p) => aim(p), up: () => {}, tap: (p) => { aim(p); return true; } }; w.wheel = (x, z) => { this.stick = [x, z]; };
    const each = (f: (s: Skater, i: number) => void): void => { [me, ...this.pals].forEach((s, i) => g.later(i * 0.22, () => f(s, i))); };
    this.game.start('skate', [{ pic: 'mv-spin', label: 'Spin', tap: () => { if (me.spin > 0 || me.hop > 0) return; sfx.whoosh(); each((s) => { s.spin = 1.9; }); g.later(1.9, () => { sfx.sparkle(); me.spray(8); }); this.stamp(); } }, { pic: 'mv-jump', label: 'Jump', tap: () => { if (me.spin > 0 || me.hop > 0) return; tone(420, 900, 0.3, 0.05); each((s) => { s.hop = 1; s.spray(5); }); this.stamp(); } }, { pic: 'mv-star', label: 'Star', tap: () => this.star() }, { pic: 'camera', label: 'Photo', tap: () => { if (this.shots.length > 2) this.shots.shift(); this.shots.push(snap(w, { at: [me.x, 1.55, me.z], tall: 4.6, pitch: 7, clear: 6 })); sfx.camera(); } }], 'All done', () => { for (const s of [me, ...this.pals]) s.off(); this.me = null; this.pals = []; w.me.put([1.2, -3.4], 0); this.game.mates.forEach((q, i) => q.put([1.2 + (i ? 1.1 : -1.1), -3.1], 0)); if (this.shots.length) w.sheet('mt-photos', { urls: this.shots }); }, true);
  }
  private stamp(): void { this.game.stamp('skate'); }
  private path: [number, number][] = [];
  /** She draws a star on the ice, all by herself. */
  private star(): void { this.path = Array.from({ length: 6 }, (_, i) => { const a = i * 2 * 2 * PI / 5; return [MID[0] + sin(a) * 2.9, MID[1] - cos(a) * 2.5]; }); this.to = null; sfx.pop(); }
  step(dt: number, t: number): void {
    const { g } = this.game; const { w } = g; const me = this.me; const all = [...(me ? [me, ...this.pals] : []), ...this.others];
    if (me) {
      let wx = 0; let wz = 0; const [sx, sz] = this.stick; if (sx || sz) { wx = sx * 3.6; wz = sz * 3.6; this.to = null; this.path = []; me.idle = 0; } else if (this.to || this.path.length) { const o = this.to ?? this.path[0]!; const [dx, dz] = [o[0] - me.x, o[1] - me.z]; const d = hypot(dx, dz); const v = this.to ? min(3.6, d * 1.6) : 3; wx = dx / (d || 1) * v; wz = dz / (d || 1) * v; if (d < (this.to ? 0.25 : 0.3)) { if (this.to) this.to = null; else { this.path.shift(); if (!this.path.length) { sfx.star(); g.fx.burst([MID[0], 0.2, MID[1]], { n: 30, cols: ['#ffd95e', '#fff3c4', '#dff1ff'], up: 2, out: 2 }); this.stamp(); me.idle = 1; } } } me.idle = max(0, me.idle); }
      else if ((me.idle += dt) > 2.6) { const u = t * 0.62; const gx = MID[0] + sin(u) * RX * 0.72; const gz = MID[1] + sin(u * 2) * RZ * 0.55; const [dx, dz] = [gx - me.x, gz - me.z]; const k = min(1, 2.4 / (hypot(dx, dz) || 1)); wx = dx * k * 1.5; wz = dz * k * 1.5; }
      me.glide(dt, wx, wz, this.path.length ? 6 : 2.2); this.far += hypot(me.vx, me.vz) * dt; if (this.far > 22) this.stamp();
      this.pals.forEach((s, i) => { const a = me.a; const o = i ? 1 : -1; const gx = me.x + cos(a) * o * 0.95 - sin(a) * 0.8; const gz = me.z - sin(a) * o * 0.95 - cos(a) * 0.8; const [dx, dz] = [gx - s.x, gz - s.z]; const k = min(1, 4 / (hypot(dx, dz) * 1.8 || 1)); s.glide(dt, dx * 1.8 * k, dz * 1.8 * k, 3.4); if (hypot(s.vx, s.vz) < 0.3 && s.spin <= 0) s.a += turn(s.a, me.a) * min(1, dt * 3); });
      const f = w.focus; if (f) { const tl = this.game.tall; f.tall = tl ? 9.4 : 5.8; f.at.set(max(X0 + (tl ? 1.6 : 3.4), min(X1 - (tl ? 1.6 : 3.4), me.x)), tl ? 2.9 : 1.75, me.z * 0.6 - 3); }
      // Two thin white lines stay behind her for a while.
      if (me.up < 0.02) [0.055, -0.055].forEach((o, i) => { const p: [number, number] = [me.x + cos(me.a) * o, me.z - sin(me.a) * o]; const l = this.last[i]; if (!l) { this.last[i] = p; return; } const d = hypot(p[0] - l[0], p[1] - l[1]); if (d < 0.1) return; this.last[i] = p; if (d > 1) return; const nx = (p[1] - l[1]) / d * 0.011; const nz = -(p[0] - l[0]) / d * 0.011; const pos = this.line.geometry.getAttribute('position') as THREE.BufferAttribute; const y = 0.045; const v = [l[0] - nx, l[1] - nz, p[0] - nx, p[1] - nz, p[0] + nx, p[1] + nz, l[0] - nx, l[1] - nz, p[0] + nx, p[1] + nz, l[0] + nx, l[1] + nz]; for (let j = 0; j < 6; j++) pos.setXYZ(this.at * 6 + j, v[j * 2]!, y, v[j * 2 + 1]!); this.at = (this.at + 1) % LINES; pos.needsUpdate = true; }); else this.last = [];
    }
    this.line.material.color.copy(light.uAmbient.value).multiplyScalar(1.05);
    // The others go round and round, and make room for her.
    this.others.forEach((s, i) => { if (!s.q.doll.group.visible && !me) return; s.lap += dt * (i ? 0.42 : 0.34); const r = i ? 0.62 : 0.93; const dir = 1; let gx = MID[0] + sin(s.lap * dir) * RX * r; let gz = MID[1] - 0.1 + cos(s.lap * dir) * RZ * r; for (const o of all) if (o !== s) { const [dx, dz] = [s.x - o.x, s.z - o.z]; const d = hypot(dx, dz) || 1; if (d < 1.5) { gx += dx / d * (1.5 - d) * 3; gz += dz / d * (1.5 - d) * 3; } } const [dx, dz] = [gx - s.x, gz - s.z]; const k = min(1, 2.8 / (hypot(dx, dz) * 1.6 || 1)); s.glide(dt, dx * 1.6 * k, dz * 1.6 * k, 3); if (i && s.spin <= 0 && Math.random() < dt / 11) s.spin = 1.6; });
    for (const s of all) s.blades(); void S;
  }
}
