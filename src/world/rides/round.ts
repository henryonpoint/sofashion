import * as THREE from 'three';
import { sfx, tone } from '../../audio/sfx';
import { bumpers, CAROUSEL, drive, gallop, gondola, height, lean, near, spin, SWING, turn, WHEEL, type Bumper, type Swing, type V3, type Wheel } from '../../game/rides';
import type { Part, Spot2 } from '../../game/types';
import { calm } from '../../view/calm';
import { toyMade as roofMat } from '../../view/material';
import type { Play } from '../play';
import type { World } from '../world';
import { B, bulb, C, CANDY, CREAM, Crowd, D, F, GOLD, holder, HOT, L, LIL, many, MINT, night, O, Ride, ROSE, S, SKY, T, TEAL, type Knob, type Seat, type View } from './kit';

const { sin, cos, PI, min, max, abs } = Math; const TAU = PI * 2; const DEG = 180 / PI;
const circle = (n: number, f: (a: number, i: number) => Part | Part[]): Part[] => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)).flat();

/** Slow stars over the sea. One set of points for all of them. */
export class Fireworks {
  private N = 6; private E = 64; private pos: Float32Array; private col: Float32Array; private m: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; private l: { t: number; x: number; y: number; z: number; c: THREE.Color; d: THREE.Color; kind: number }[] = []; private next = 0;
  constructor(g: Play) {
    const n = this.N * this.E; this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); q.setAttribute('c', new THREE.BufferAttribute(this.col, 4));
    const mat = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 c; varying vec4 v; uniform float h; void main(){ v=c; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=.55*h*2.2/-p.z; }', fragmentShader: 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(v.rgb,v.a*(smoothstep(.5,.0,d)*.6+smoothstep(.2,.08,d))); }' }));
    this.m = g.add(new THREE.Points(q, mat)); this.m.frustumCulled = false; this.m.visible = false; this.m.onBeforeRender = (r) => { mat.uniforms.h!.value = r.domElement.height; };
  }
  shoot(x: number): void { const l = [HOT, GOLD, '#7fdcff', '#c9a0ff', '#8ff0b8', '#ffffff']; const q = { t: 0, x, y: 13 + Math.random() * 6, z: -44 + Math.random() * 8, c: new THREE.Color(l[Math.floor(Math.random() * 6)]), d: new THREE.Color(l[Math.floor(Math.random() * 6)]), kind: Math.floor(Math.random() * 3) }; this.l.push(q); if (this.l.length > this.N) this.l.shift(); tone(300, 1100, 0.7, 0.018); }
  step(dt: number, x: number, often: number): void {
    if (often > 0 && night() && (this.next -= dt) < 0) { this.next = often * (0.5 + Math.random()); this.shoot(x + (Math.random() - 0.5) * 22); } if (!this.l.length) { this.m.visible = false; return; } this.m.visible = true; this.col.fill(0); let n = 0;
    for (const q of [...this.l]) {
      const was = q.t; q.t += dt; if (q.t > 3.3) { this.l.splice(this.l.indexOf(q), 1); continue; } if (was < 0.8 && q.t >= 0.8) { tone(150, 46, 0.5, 0.07, 'triangle'); for (let i = 0; i < 5; i++) tone(1500 + i * 260, 1200 + i * 200, 0.12, 0.008, 'sine', 0.25 + i * 0.09); }
      for (let i = 0; i < this.E; i++, n++) {
        const u = q.t - 0.8; let x = q.x; let y = q.y; let z = q.z; let a = 0; if (u < 0) { const k = q.t / 0.8; y = q.y * (1 - (1 - k) ** 2) - i * 0.12 * (1 - k); a = i < 8 ? 0.7 - i * 0.08 : 0; } else { const r = (1 - Math.exp(-u * 2.6)) * (q.kind === 2 ? (i % 2 ? 5 : 2.6) : 4.6); const v = i / this.E * TAU * (q.kind === 1 ? 5 : 21); const h = q.kind === 1 ? 0 : 1 - 2 * ((i + 0.5) / this.E); const w = Math.sqrt(1 - h * h); const heart = q.kind === 1; const s = i / this.E * TAU; x += (heart ? 16 * sin(s) ** 3 / 17 : cos(v) * w) * r; y += (heart ? (13 * cos(s) - 5 * cos(2 * s) - 2 * cos(3 * s) - cos(4 * s)) / 17 : h) * r - u * u * 0.45; z += heart ? 0 : sin(v) * w * r; a = max(0, 1 - u / 2.5) * (u > 1.2 ? 0.5 + 0.5 * sin(i * 9 + q.t * 22) : 1); }
        this.pos.set([x, y, z], n * 3); const c = i % 3 ? q.c : q.d; this.col.set([c.r, c.g, c.b, a], n * 4);
      }
    } this.m.geometry.attributes.position!.needsUpdate = true; this.m.geometry.attributes.c!.needsUpdate = true;
  }
}

export class BigWheel extends Ride {
  readonly id = 'wheel'; exit: Spot2 = [-21.5, -2.4]; mid: V3 = [-21.5, WHEEL.y, -13]; readonly s: Wheel = { a: 0.4, v: 0, ask: false, held: 0, mine: 0 }; private hub: THREE.Group; private cabs: THREE.Object3D[]; private body: ReturnType<typeof many>[]; private crowd: Crowd; private look = 0; private go = 0; private topped = false;
  constructor(g: Play, w: World, private sky: Fireworks) {
    super(g, w); const R = WHEEL.r; const z = -1.15; const parts: Part[] = [O(R, 0.12, 0, 0, z, ROSE, 40), O(R - 0.42, 0.05, 0, 0, z, LIL, 36), O(R * 0.55, 0.06, 0, 0, z, CREAM, 26), ...circle(10, (a) => T(0.06, [[0, 0, z], [sin(a) * R, cos(a) * R, z]], CREAM, 0)), ...circle(10, (a) => T(0.06, [[sin(a) * R, cos(a) * R, z], [sin(a) * R, cos(a) * R, 0.1]], GOLD, 0)), C(0.62, 0.5, 0, -0.62, 0, HOT, 18, { p: [0, 0, z - 0.1], e: [90, 0, 0] }), F('star', 0.95, 0.95, 0.16, 0, 0, z + 0.5, GOLD, 2)];
    // A flower of lights on the front.
    parts.push(...circle(60, (a, i) => bulb(sin(a) * R, cos(a) * R, z + 0.14, ['#ffe2a0', '#ffb3d0', '#bdeeff'][i % 3], 0.085)), ...circle(50, (_, i) => { const r = i % 5 * 0.95 + 0.95; const q = Math.floor(i / 5) * TAU / 10 + r * 0.1; return bulb(sin(q) * r, cos(q) * r, z + 0.12, i % 2 ? '#ffd9ec' : '#ffe9b0', 0.06); }), ...circle(10, (a, i) => ({ s: 'halo', d: [1.0, 1.0], p: [sin(a) * R, cos(a) * R, z + 0.2], c: ['#ffb84e', '#ff7ab0', '#6ecbff'][i % 3]!, n: 10, g: 'halo' })));
    this.hub = g.make(parts); this.hub.position.set(-21.5, WHEEL.y, -13);
    const tub = (c: string, c2: string): Part[] => [L([[0.001, -2.06], [0.62, -2.04], [0.88, -1.86], [0.98, -1.2], [0.9, -1.2], [0.8, -1.8], [0.001, -1.98]], c, 12), O(0.95, 0.045, 0, -1.2, 0, CREAM, 12, { e: [90, 0, 0] }), B(0.26, 0.36, 0.72, 0.52, -1.94, 0, c2, { mir: 'x' }), ...circle(4, (a) => C(0.026, 1.35, sin(a + PI / 4) * 0.93, -1.2, cos(a + PI / 4) * 0.93, GOLD, 5)), D(1.12, 0.42, 1.12, 0, 0.1, 0, c, 12), ...circle(10, (a, i) => F('half', 0.72, 0.36, 0.03, sin(a) * 1.08, 0.12, cos(a) * 1.08, i % 2 ? CREAM : c2, 1, { e: [0, a * DEG, 180] })), S(0.1, 0.1, 0.1, 0, 0.48, 0, GOLD, 7), F('heart', 0.36, 0.34, 0.04, 0, -1.58, 0.97, CREAM, 3)];
    this.cabs = Array.from({ length: WHEEL.n }, () => holder(g)); this.body = [[HOT, ROSE], [SKY, '#5fb4e0'], [GOLD, '#ffb35c'], [LIL, '#a58ae6'], [MINT, '#6fcbb0']].map(([a, b]) => many(g, tub(a!, b!), 2, this.mid, 8));
    const at = (i: number, x: number): Seat => ({ on: this.cabs[i]!, p: [x, -1.58, 0], ry: x < 0 ? 90 : -90, who: null }); this.seats = [at(0, -0.6), at(0, 0.6), ...[2, 3, 5, 6, 8].flatMap((i) => [at(i, -0.6), at(i, 0.6)])]; this.crowd = new Crowd(g, this.seats, this.mid, 8, 1); this.place(0);
  }
  private place(t: number): void { this.hub.rotation.z = this.s.a; this.cabs.forEach((o, i) => { const a = gondola(this.s, i); o.position.set(-21.5 + sin(a) * WHEEL.r, WHEEL.y - cos(a) * WHEEL.r, -13); o.rotation.z = sin(t * 0.9 + i * 1.7) * 0.03 + this.s.v * 0.2; o.updateMatrix(); this.body[i % 5]!.set(Math.floor(i / 5), o.matrix); }); for (const b of this.body) b.done(); this.crowd.step(); }
  begin(): void { this.s.a = 0; this.s.v = 0; this.s.ask = false; this.s.held = 0; this.look = 0; this.go = 0; this.topped = false; }
  private get high(): number { return height(gondola(this.s, 0)); }
  step(dt: number, t: number): void {
    turn(this.s, dt); this.place(t); if (!this.on) return; this.go += this.s.v * dt; const h = this.high; if (h > 0.985 && !this.topped) { this.topped = true; this.both('cheer'); this.say(['heart', 's-wow']); sfx.sparkle(); this.g.later(2, () => { if (this.on) this.both('sit'); }); } if (h < 0.5) this.topped = false; this.sky.step(0, 0, 0); if (this.go > TAU * 2) this.over = true;
  }
  swipe(dx: number): void { this.look = max(-34, min(34, this.look - dx * 0.16)); }
  knobs(): Knob[] { return [{ pic: 'fp-top', label: 'Stop on top', big: true, lit: () => this.s.ask || this.s.held > 0, tap: () => { sfx.pop(); this.s.ask = !this.s.ask; } }, { pic: 'fp-boom', label: 'Fireworks', gone: () => !night(), tap: () => this.sky.shoot(this.w.cam.position.x + (Math.random() - 0.5) * 10) }, { pic: 'heart', label: 'Wave', gone: night, tap: () => { this.both('wave'); this.say(['heart']); sfx.pop(); this.g.later(1.8, () => { if (this.on) this.both('sit'); }); } }]; }
  view(_dt: number, tall: boolean): View {
    const a = gondola(this.s, 0); const h = this.high; const x = -21.5 + sin(a) * WHEEL.r; const y = WHEEL.y - cos(a) * WHEEL.r; if (this.t < 3.2 && !calm()) return { at: [-21.5, 6.4, -12], tall: tall ? 17 : 14.5, wide: 11.5, pitch: 3, ease: 4 };
    // High up she is seen smaller, with the bay and the whole sky around her.
    return { at: [x + this.look * 0.012, y - 0.9 + h * 0.5, -12.4], tall: (tall ? 4.4 : 3.3) + h * (tall ? 2.2 : 1.4), wide: 2.7, yaw: this.look, pitch: 5 + h * 3, fov: 26 + h * 14, ease: 3.4, clear: 3 };
  }
}

/** Her mount: a horse, a unicorn or a deer, seen from any side, galloping on a golden pole. */
const steed = (c: string, mane: string, cloth: string, kind: number): Part[] => {
  const g = '#e8cdb0'; const leg = (x: number, z: number, k: number): Part => T(0.055, [[x, 0.86, z], [x, 0.6, z + 0.13 * k], [x, 0.42, z + (k > 0 ? 0.03 : -0.24)]], c, 2); return [S(0.2, 0.2, 0.46, 0, 0.7, 0, c, 10), T(0.125, [[0, 0.98, 0.3], [0, 1.2, 0.47], [0, 1.44, 0.55]], c, 2), S(0.11, 0.12, 0.2, 0, 1.36, 0.66, c, 8, { e: [22, 0, 0] }), S(0.075, 0.07, 0.07, 0, 1.36, 0.82, kind === 2 ? '#7a4a3c' : '#f6c9c0', 7), S(0.018, 0.026, 0.014, 0.1, 1.5, 0.68, '#3b2350', 5, { mir: 'x' }), { s: 'cone', d: [0.04, 0.13], p: [0.07, 1.56, 0.54], c, n: 5, mir: 'x' },
    ...[0, 1, 2, 3].map((i) => S(0.05, 0.13, 0.1, 0, 1.44 - i * 0.14, 0.45 - i * 0.085, mane, 6, { e: [30, 0, 0] })), S(0.06, 0.07, 0.09, 0, 1.54, 0.6, mane, 6), T(0.065, kind === 2 ? [[0, 0.98, -0.44], [0, 1.08, -0.5]] : [[0, 0.98, -0.42], [0, 1.02, -0.6], [0, 0.72, -0.68], [0, 0.56, -0.8]], mane, 2),
    leg(0.1, 0.28, 1), leg(-0.1, 0.3, -0.4), leg(0.1, -0.28, 1), leg(-0.1, -0.3, -0.5), ...[[0.1, 0.31], [-0.1, 0.06], [0.1, -0.25], [-0.1, -0.54]].map(([x, z]) => C(0.06, 0.07, x!, 0.36, z!, GOLD, 6)), S(0.215, 0.14, 0.26, 0, 0.86, -0.06, cloth, 9), S(0.19, 0.1, 0.2, 0, 0.98, -0.08, g, 8), S(0.13, 0.12, 0.05, 0, 1.0, -0.27, g, 7), O(0.21, 0.02, 0, 0.92, 0.26, GOLD, 9, { sc: [1, 1.05, 1] }), F('flower', 0.15, 0.15, 0.03, 0.2, 0.98, 0.24, HOT, 2, { e: [0, 90, 0], mir: 'x' }), C(0.026, 3.0, 0, 0.36, 0.2, GOLD, 6),
    ...(kind === 1 ? [{ s: 'cone', d: [0.035, 0.32], p: [0, 1.58, 0.7], e: [26, 0, 0], c: GOLD, n: 6 } as Part] : kind === 2 ? [T(0.02, [[0.05, 1.58, 0.56], [0.14, 1.76, 0.5], [0.13, 1.92, 0.56]], '#a8743e', 3, { mir: 'x' }), T(0.016, [[0.12, 1.72, 0.51], [0.2, 1.84, 0.56]], '#a8743e', 1, { mir: 'x' })] : [F('star', 0.12, 0.12, 0.03, 0, 1.52, 0.83, GOLD, 2, { e: [-50, 0, 0] })])];
};
const swan = (): Part[] => [S(0.26, 0.22, 0.48, 0, 0.66, 0, '#fffaf6', 12), T(0.085, [[0, 0.9, 0.36], [0, 1.2, 0.5], [0, 1.5, 0.42], [0, 1.6, 0.56], [0, 1.52, 0.66]], '#fffaf6', 9), { s: 'cone', d: [0.045, 0.15], p: [0, 1.5, 0.7], e: [105, 0, 0], c: '#ff9d4d', n: 6 }, S(0.016, 0.022, 0.012, 0.07, 1.56, 0.6, '#3b2350', 5, { mir: 'x' }), S(0.07, 0.24, 0.36, 0.25, 0.8, -0.1, '#ffe3ee', 9, { e: [-18, 0, -14], mir: 'x' }), S(0.12, 0.2, 0.1, 0, 0.86, -0.46, '#ffe3ee', 8), S(0.19, 0.1, 0.22, 0, 0.98, -0.08, HOT, 9), F('tri', 0.2, 0.16, 0.04, 0, 1.78, 0.52, GOLD, 1, { e: [0, 0, 180] }), C(0.026, 3.0, 0, 0.36, 0.2, GOLD, 6)];
const MOUNTS: Part[][] = [steed('#fffaf6', ROSE, HOT, 0), steed('#f3e6ff', '#b79af0', '#7fd6e8', 1), steed('#c98a5e', '#6b4632', MINT, 2), steed('#ffd9e6', HOT, GOLD, 0), swan(), steed('#e6b87a', CREAM, '#8f7be8', 0), steed('#dff4ff', '#6fc7e8', ROSE, 1), steed('#8a6a86', '#3f2f4a', GOLD, 0)];
/** A small waltz of our own: steps of a major scale, a beat each, 0 for a rest. */
const WALTZ = [5, 8, 10, 12, 10, 8, 9, 7, 5, 7, 0, 0, 4, 7, 9, 11, 9, 7, 8, 6, 4, 5, 0, 0, 5, 8, 10, 12, 13, 12, 14, 12, 10, 9, 0, 7, 8, 10, 8, 7, 9, 7, 5, 4, 7, 5, 0, 0]; const NOTE = (n: number): number => 261.6 * 2 ** ([0, 2, 4, 5, 7, 9, 11][(n - 1) % 7]! / 12 + Math.floor((n - 1) / 7));
const RINGAT = 0.6;
export class Carousel extends Ride {
  readonly id = 'carousel'; exit: Spot2 = [-5.6, -2.5]; mid: V3 = [-5.6, 2.5, -6.6]; private a = 0; private v = 0; private root: THREE.Object3D; private rows: THREE.Object3D[]; private beat = 0; private n = 0; mount = 0; picking = false; private gone = 0; private got = 0; private hoop: THREE.Group; private crowd: Crowd; private spots: Seat[]; private catchT = 0; onPick: (() => void) | null = null;
  constructor(g: Play, w: World) {
    super(g, w); const r = CAROUSEL.r; const parts: Part[] = [C(3.5, 0.12, 0, 0.26, 0, '#f6d9b8', 30), O(3.48, 0.05, 0, 0.36, 0, GOLD, 30, { e: [90, 0, 0] }), C(0.95, 3.2, 0, 0.36, 0, CREAM, 14), ...circle(7, (a, i) => B(0.6, 1.7, 0.04, sin(a) * 0.93, 0.95, cos(a) * 0.93, [ROSE, SKY, LIL][i % 3]!, { e: [0, a * DEG, 0], r: 0.02 })), ...circle(7, (a) => F('heart', 0.36, 0.34, 0.04, sin(a) * 0.97, 1.85, cos(a) * 0.97, CREAM, 3, { e: [0, a * DEG, 0] })), ...circle(8, (a) => C(0.045, 3.1, sin(a + 0.39) * 3.3, 0.36, cos(a + 0.39) * 3.3, GOLD, 6))];
    const N = 16;
    parts.push(...circle(N, (a, i) => F('half', 1.46, 0.95, 0.05, sin(a) * 3.62, 3.68, cos(a) * 3.62, i % 2 ? CREAM : ROSE, 2, { e: [0, a * DEG, 180] })), O(3.64, 0.07, 0, 3.66, 0, GOLD, 32, { e: [90, 0, 0] }), S(0.2, 0.2, 0.2, 0, 5.3, 0, GOLD, 9), F('star', 0.6, 0.6, 0.1, 0, 5.95, 0, GOLD, 2), ...circle(32, (a, i) => bulb(sin(a) * 3.72, 3.7, cos(a) * 3.72, i % 2 ? '#ffe2a0' : '#ffd0e0', 0.075)), ...circle(16, (a) => bulb(sin(a) * 1.05, 3.3, cos(a) * 1.05, '#ffe2a0', 0.07)), ...circle(8, (a) => ({ s: 'halo', d: [1.1, 1.1], p: [sin(a) * 3.5, 3.4, cos(a) * 3.5], e: [0, a * DEG, 0], c: '#ffb95e', n: 10, g: 'halo' })));
    this.root = g.make(parts); this.root.userData.ride = true; this.root.position.set(-5.6, 0, -6.6); g.add(roof(N, [[0.02, 5.4], [0.6, 4.86], [2.1, 4.14], [3.7, 3.66]]), this.root);
    this.rows = [0, 1, 2, 3].map((k) => { const o = g.make([k, k + 4].flatMap((i) => { const a = i / 8 * TAU; return spun(MOUNTS[i]!, sin(a) * r, cos(a) * r, a * DEG + 90); }), this.root); o.userData.ride = true; return o; });
    this.spots = MOUNTS.map((_, i) => { const a = i / 8 * TAU; const x = -0.1; return { on: this.rows[i % 4]!, p: [sin(a) * r + cos(a) * x, 1.17, cos(a) * r - sin(a) * x] as V3, ry: a * DEG, who: null }; }); this.crowd = new Crowd(g, this.spots, this.mid, 5); this.seats = [this.spots[0]!, this.spots[1]!, ...this.spots.slice(2)];
    this.hoop = g.make([T(0.05, [[-1.6, 0, 3.9], [-1.6, 2.6, 3.9], [-1.0, 2.75, 3.62]], TEAL, 5), O(0.15, 0.028, -0.95, 2.52, 3.55, GOLD, 18), S(0.09, 0.09, 0.09, -1.6, 2.72, 3.9, '#ffe2a0', 8)]); this.hoop.position.set(-5.6 + 3.4, 0, -6.6); this.place();
  }
  private place(): void { this.root.rotation.y = this.a; this.root.updateMatrix(); this.rows.forEach((o, i) => { o.position.y = 0.02 + gallop(this.a, i); o.updateMatrix(); }); this.crowd.step(); }
  /** Any of the eight can be hers. Her friend takes the one behind. */
  sitOn(i: number): void { this.mount = ((i % 8) + 8) % 8; const mine = this.spots[this.mount]!; const next = this.spots[(this.mount + 7) % 8]!; this.seats = [mine, next, ...this.spots.filter((q) => q !== mine && q !== next)]; }
  begin(): void { this.v = 0; this.gone = 0; this.got = 0; this.picking = true; this.a = -this.mount / 8 * TAU; }
  private go(): void { this.picking = false; sfx.sparkle(); this.n = 0; this.onPick?.(); }
  private choose(d: number): void { sfx.pop(); this.sitOn(this.mount + d); }
  step(dt: number): void {
    const full = TAU / CAROUSEL.turn; const want = this.on && this.picking ? 0 : this.on && this.gone > TAU * 3.2 ? 0 : full; this.v += (want - this.v) * min(1, dt * 1.1); this.a += this.v * dt; if (this.on && this.picking) { let d = -this.mount / 8 * TAU - this.a; d = ((d + PI) % TAU + TAU) % TAU - PI; this.a += d * min(1, dt * 4); } this.place();
    const close = this.on || Math.hypot(this.w.me.x + 5.6, this.w.me.z + 4) < 7; if ((this.beat -= dt) < 0) { this.beat += 0.27; if (this.beat < -1) this.beat = 0; const i = this.n++ % WALTZ.length; if (close && !(this.on && this.picking)) { const k = this.on ? 1 : 0.4; const q = WALTZ[i]!; if (q) { tone(NOTE(q) * 2, NOTE(q) * 2, 0.85, 0.034 * k); tone(NOTE(q) * 5.5, NOTE(q) * 5.5, 0.16, 0.007 * k); } if (i % 3 === 0) tone(NOTE([1, 1, 5, 5, 1, 1, 4, 5][Math.floor(i / 6) % 8]!), NOTE(1), 0.5, 0.02 * k, 'triangle'); } }
    if (!this.on || this.picking) return; this.gone += this.v * dt; if (this.catchT > 0 && (this.catchT -= dt) <= 0) this.me.doll.pose = 'sit'; if (this.gone > TAU * 3.2 && this.v < 0.02) this.over = true;
  }
  private get ringNear(): number { return this.picking ? 0 : near(this.a, this.mount, RINGAT); }
  private grab(): void { this.me.doll.pose = 'wave'; this.catchT = 1; if (this.ringNear > 0.05) { this.got++; sfx.sparkle(); sfx.star(); const q = this.hoop.localToWorld(new THREE.Vector3(-0.95, 2.52, 3.55)); this.g.fx.burst(q, { n: 26, up: 1.6, out: 1.4, cols: [GOLD, '#fff3c4', ROSE], size: 0.1 }); this.g.fx.jump(this.hoop, 0.1); this.say(['star']); if (this.pal) { this.pal.doll.pose = 'cheer'; this.g.later(1.4, () => { if (this.pal) this.pal.doll.pose = 'sit'; }); } } else sfx.whoosh(); }
  get rings(): number { return this.got; }
  knobs(): Knob[] { const p = (): boolean => this.picking; const no = (): boolean => !this.picking; return [{ pic: 'fp-left', label: 'Before', gone: no, tap: () => this.choose(-1) }, { pic: 'fp-horse', label: 'Ride', big: true, gone: no, tap: () => this.go() }, { pic: 'fp-right', label: 'Next', gone: no, tap: () => this.choose(1) }, { pic: 'fp-hoop', label: 'Catch', big: true, gone: p, lit: () => this.ringNear > 0.05, tap: () => this.grab() }]; }
  /** On her mount, or picking one that comes to the front. */
  view(_dt: number, tall: boolean): View {
    const q = this.a + this.mount / 8 * TAU; const x = sin(q); const z = cos(q); if (this.picking) return { at: [-5.6, 1.75, -3.9], tall: tall ? 4.4 : 3.6, wide: 2.9, pitch: 8, ease: 5, clear: 3 };
    if (calm()) return { at: [-5.6, 2.6, -6.6], tall: tall ? 10.4 : 6.9, wide: 7.5, pitch: 6, ease: 2, clear: 5 };
    const k = max(0, z); const b = max(0, min(1, (0.25 - z) / 0.7)); const c = b * b * (3 - 2 * b); return { at: [-5.6 + x * (1.5 + k) * (1 - c), 2.05 + c * 0.55, -6.6 + z * 2.6 * (1 - c)], tall: (tall ? 6.4 : 4.9) - k * (tall ? 1.8 : 1.3) + c * (tall ? 4 : 2), wide: 3.3 + c * 4.2, yaw: x * 16 * (1 - c), pitch: 6, ease: 3, clear: 5 };
  }
}
/** Turns parts about the upright line and moves them. */
function spun(l: Part[], x: number, z: number, ry: number): Part[] { const a = ry / DEG; const f = (p: readonly number[]): V3 => [p[0]! * cos(a) + p[2]! * sin(a) + x, p[1]!, -p[0]! * sin(a) + p[2]! * cos(a) + z]; return l.flatMap((q) => (q.mir ? [{ ...q, mir: undefined }, flip({ ...q, mir: undefined })] : [q])).map((q) => (q.pts && q.s === 'tube' ? { ...q, pts: q.pts.map(f) } : { ...q, p: f(q.p ?? [0, 0, 0]), e: turned(q.e, ry) })); }
const flip = (q: Part): Part => ({ ...q, ...(q.p ? { p: [-q.p[0], q.p[1], q.p[2]] } : null), ...(q.pts && q.s === 'tube' ? { pts: q.pts.map(([a, b, c]) => [-a!, b!, c!]) } : null), ...(q.e ? { e: [q.e[0], -q.e[1], -q.e[2]] } : null) });
const turned = (e: Part['e'], ry: number): [number, number, number] => [e?.[0] ?? 0, (e?.[1] ?? 0) + ry, e?.[2] ?? 0];
/** A striped tent roof. */
export function roof(n: number, line: [number, number][], cols: [string, string] = [HOT, CREAM]): THREE.Mesh {
  const pos: number[] = []; const col: number[] = []; const c = cols.map((x) => new THREE.Color(x)); for (let i = 0; i < n; i++) { const a = (i - 0.5) / n * TAU; const m = i / n * TAU; const b = (i + 0.5) / n * TAU; for (let j = 0; j < line.length - 1; j++) { const [r, y] = line[j]!; const [q, v] = line[j + 1]!; const P = (t: number, R: number, Y: number): number[] => [sin(t) * R, Y, cos(t) * R]; for (const [u, w] of [[a, m], [m, b]] as const) for (const k of [P(u, r, y), P(u, q, v), P(w, q, v), P(u, r, y), P(w, q, v), P(w, r, y)]) { pos.push(...k); const h = c[i % 2]!; col.push(h.r * 255, h.g * 255, h.b * 255, 0); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); g.computeVertexNormals(); return new THREE.Mesh(g, roofMat);
}

export class Chairs extends Ride {
  readonly id = 'swing'; exit: Spot2 = [3.6, -2.5]; mid: V3 = [2.2, 3.4, -8.2]; readonly s: Swing = { a: 0, w: 0.5, want: 0.55 }; private top: THREE.Group; private chairs: THREE.Object3D[]; private body: ReturnType<typeof many>; private crowd: Crowd; private up = 3.3; private ends = -1; private hum = 0; private lit = false;
  constructor(g: Play, w: World) {
    super(g, w); const A = SWING.arm; const parts: Part[] = [C(0.75, 0.7, 0, -0.1, 0, CREAM, 14), ...circle(7, (a, i) => F('heart', 0.4, 0.38, 0.05, sin(a) * 0.76, 0.22, cos(a) * 0.76, CANDY[i % 5]!, 3, { e: [0, a * DEG, 0] })), ...circle(SWING.n, (a) => T(0.05, [[sin(a) * 0.6, 0.35, cos(a) * 0.6], [sin(a) * A, 0.02, cos(a) * A]], GOLD, 0)), ...circle(12, (a, i) => F('half', 1.26, 0.8, 0.05, sin(a) * 2.38, 0.62, cos(a) * 2.38, i % 2 ? CREAM : SKY, 2, { e: [0, a * DEG, 180] })), O(2.4, 0.06, 0, 0.62, 0, GOLD, 28, { e: [90, 0, 0] }), S(0.22, 0.2, 0.22, 0, 1.95, 0, GOLD, 9), F('star', 0.7, 0.7, 0.1, 0, 2.62, 0, HOT, 2), ...circle(24, (a, i) => bulb(sin(a) * 2.46, 0.68, cos(a) * 2.46, i % 2 ? '#ffe2a0' : '#bdeeff', 0.075)), ...circle(6, (a) => ({ s: 'halo', d: [1.2, 1.2], p: [sin(a) * 2.3, 0.4, cos(a) * 2.3], e: [0, a * DEG, 0], c: '#ff9fc8', n: 10, g: 'halo' }))];
    this.top = g.make(parts); g.add(roof(12, [[0.02, 2.0], [0.5, 1.55], [1.4, 0.98], [2.45, 0.62]], [SKY, CREAM]), this.top); const c = SWING.chain;
    const chair: Part[] = [B(0.56, 0.07, 0.56, 0, -c - 0.09, -0.07, HOT), B(0.56, 0.3, 0.06, 0, -c - 0.02, -0.36, HOT), T(0.022, [[0.29, -c + 0.26, -0.34], [0.29, -c + 0.24, 0.2], [0.29, -c - 0.05, 0.2]], GOLD, 1, { mir: 'x' }), T(0.022, [[-0.29, -c + 0.24, 0.2], [0.29, -c + 0.24, 0.2]], GOLD, 0), ...[-0.2, 0.18].flatMap((z) => [-0.29, 0.29].map((x) => T(0.011, [[x, -c + 0.25, z], [x * 0.5, 0, 0]], '#e9e2f2', 0))), F('heart', 0.22, 0.2, 0.03, 0, -c + 0.13, -0.4, CREAM, 2)];
    this.chairs = Array.from({ length: SWING.n }, () => holder(g)); this.body = many(g, chair, SWING.n, this.mid, 6.5); const at = (i: number): Seat => ({ on: this.chairs[i]!, p: [0, -c, 0], ry: 0, who: null }); this.seats = [at(0), at(1), ...[3, 4, 6, 7, 9].map(at)]; this.crowd = new Crowd(g, this.seats, this.mid, 6.5, 2); this.place(0);
  }
  private place(t: number): void {
    const { a, w } = this.s; const k = min(1, w / 0.75); this.up += ((3.35 + (SWING.top - 3.35) * k * k * (3 - 2 * k)) - this.up) * 0.05; this.top.position.set(2.2, this.up, -8.2); this.top.rotation.y = a; this.top.rotation.z = calm() ? 0 : sin(a * 0.5) * 0.05 * k; const q = lean(w);
    this.chairs.forEach((o, i) => { const b = a + i / SWING.n * TAU; o.position.set(2.2 + sin(b) * SWING.arm, this.up, -8.2 + cos(b) * SWING.arm); o.rotation.set(0, b + PI / 2, 0); o.rotateZ((q + sin(t * 1.6 + i * 2.1) * 0.02) * -1); o.updateMatrix(); this.body.set(i, o.matrix); }); this.body.done(); this.crowd.step();
  }
  begin(): void { this.s.a = 0; this.s.w = 0; this.s.want = 0.35; this.up = 3.35; this.ends = -1; this.place(0); }
  step(dt: number, t: number): void { if (!this.on) { const c = t % 40; this.s.want = c < 28 ? 0.7 : 0; } spin(this.s, dt); this.place(t); if (!this.on) return; if (this.t > 75 && this.ends < 0) this.stop(); if (this.ends >= 0 && this.s.w < 0.09) this.over = true; if ((this.hum -= dt) < 0) { this.hum = 0.5; tone(200 + this.s.w * 130, 170 + this.s.w * 160, 0.55, 0.012 + this.s.w * 0.012, 'triangle'); if (this.ends < 0) { const l = [1, 3, 5, 8, 6, 5, 3, 5]; const n = l[Math.floor(this.t * 2) % 8]!; tone(NOTE(n) * 1.5, NOTE(n) * 1.5, 0.5, 0.018); } } const fast = this.s.w > 1.15; if (fast !== this.lit) { this.lit = fast; this.both(fast ? 'cheer' : 'sit'); if (fast) { sfx.giggle(); this.say(['s-wow']); } } }
  private stop(): void { this.ends = this.t; this.s.want = 0; }
  private more(d: number): void { if (this.ends >= 0) return; this.s.want = max(0.2, min(1, this.s.want + d)); sfx.pop(); tone(300 + this.s.want * 500, 400 + this.s.want * 600, 0.2, 0.05); }
  swipe(_dx: number, dy: number): void { if (this.ends < 0) this.s.want = max(0.2, min(1, this.s.want - dy * 0.004)); }
  get level(): number { return this.s.want; }
  knobs(): Knob[] { return [{ pic: 'fp-slow', label: 'Slower', tap: () => this.more(-0.2) }, { pic: 'fp-fast', label: 'Faster', big: true, lit: () => this.s.want > 0.95, tap: () => this.more(0.2) }, { pic: 'fp-view', label: 'View', tap: () => { sfx.tap(); this.want = this.want ? 0 : 1; } }]; }
  view(_dt: number, tall: boolean): View {
    const o = this.chairs[0]!; const p = o.localToWorld(new THREE.Vector3(0, -SWING.chain + 0.55, 0)); if (this.t < 3 && !calm()) return { at: [p.x, p.y, p.z], tall: tall ? 4 : 3.2, pitch: 8, ease: 6, clear: 3 };
    if (this.want === 1 || calm()) return { at: [2.2, 3.7, -8.2], tall: tall ? 11.5 : 8.6, wide: 9.2, pitch: 2, ease: 3, clear: 7 };
    const k = max(0, (p.z + 8.2) / 5); return { at: [2.2 + (p.x - 2.2) * 0.86, p.y * 0.8 + 0.8, p.z], tall: (tall ? 6.2 : 4.8) - k * 1.1, wide: 3.4, yaw: (p.x - 2.2) * 3.4, pitch: 0, fov: 34, ease: 5 + this.s.w * 6, clear: 5 };
  }
}

const TUBS = [HOT, '#58b9ea', '#ffb93f', '#a184ee', '#5fcaa4'];
export class Bumpers extends Ride {
  readonly id = 'bumper'; exit: Spot2 = [23.7, -1.6]; mid: V3 = [23.7, 0.5, -5.3]; readonly l: Bumper[] = bumpers(5); private cars: THREE.Group[]; private crowd: Crowd; private go: [number, number] = [0, 0]; private touch = false; private laugh = 0; private still = 0; private keys = new Set<string>(); hits = 0;
  constructor(g: Play, w: World) {
    super(g, w); this.cars = TUBS.map((c, i) => { const o = g.make([O(0.52, 0.13, 0, 0.3, 0, '#4a3a6e', 20, { e: [90, 0, 0] }), O(0.52, 0.05, 0, 0.43, 0, CREAM, 20, { e: [90, 0, 0] }), L([[0.001, 0.16], [0.46, 0.18], [0.52, 0.34], [0.46, 0.66], [0.38, 0.66], [0.36, 0.3], [0.001, 0.28]], c, 16), S(0.3, 0.16, 0.2, 0, 0.42, 0.42, c, 10), F('star', 0.24, 0.24, 0.05, 0, 0.66, 0.58, GOLD, 2, { e: [-35, 0, 0] }), B(0.62, 0.62, 0.12, 0, 0.44, -0.4, CREAM, { r: 0.05 }), B(0.6, 0.2, 0.36, 0, 0.28, -0.18, CREAM, { r: 0.04 }), O(0.12, 0.022, 0, 0.76, 0.27, '#4a3a6e', 12, { e: [-55, 0, 0] }), C(0.018, 1.5, 0, 0.9, -0.44, '#d8d6e6', 5), S(0.08, 0.08, 0.08, 0, 2.36, -0.44, CANDY[i]!, 6, { g: 'glow' }), bulb(0.24, 0.6, 0.55, '#fff3c4', 0.055), bulb(-0.24, 0.6, 0.55, '#fff3c4', 0.055)]); o.userData.ride = true; return o; });
    this.seats = this.cars.map((on) => ({ on, p: [0, 0.48, -0.14], ry: 0, who: null })); this.crowd = new Crowd(g, this.seats, this.mid, 6); this.place(0);
    const down = (e: KeyboardEvent): void => { if (this.on && /^(Arrow|Key[WASD]$)/.test(e.code)) { this.keys.add(e.code); e.preventDefault(); } }; const up = (e: KeyboardEvent): void => { this.keys.delete(e.code); }; const off = (): void => this.keys.clear(); addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', off); g.p.leave(() => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', off); });
  }
  private place(t: number): void { this.l.forEach((c, i) => { const o = this.cars[i]!; o.position.set(23.7 + c.x, 0.13 + abs(sin(c.wob * 9)) * c.wob * 0.05, -5.3 + c.z); o.rotation.set(sin(t * 15) * c.wob * 0.1, c.ry, cos(t * 13) * c.wob * 0.13); o.updateMatrix(); }); this.crowd.step(); }
  begin(): void { bumpers(5).forEach((c, i) => Object.assign(this.l[i]!, c)); this.go = [0, 0]; this.touch = false; this.hits = 0; this.keys.clear(); }
  steer(x: number, y: number, on: boolean): void { this.touch = on; this.go = [x, y]; }
  step(dt: number, t: number): void {
    const K = this.keys; if (this.on && !this.touch) this.go = [+(K.has('ArrowRight') || K.has('KeyD')) - +(K.has('ArrowLeft') || K.has('KeyA')), +(K.has('ArrowDown') || K.has('KeyS')) - +(K.has('ArrowUp') || K.has('KeyW'))]; if (!this.on && (this.still -= dt) < -26) this.still = 6; const rest = !this.on && this.still > 0;
    const n = max(1, Math.ceil(dt / 0.034)); for (let i = 0; i < n && !rest; i++) for (const h of drive(this.l, this.on ? this.go : null, dt / n)) { const mine = this.on && (h.a === 0 || h.b === 0); if (h.k < 0.45 || (!mine && !this.on)) continue; if (mine) { this.hits++; tone(170, 90, 0.16, min(0.12, 0.05 + h.k * 0.02), 'triangle'); tone(420, 260, 0.12, 0.03, 'square', 0.02); this.g.fx.burst([23.7 + h.x, 0.6, -5.3 + h.z], { n: h.b < 0 ? 6 : 14, up: 1.8, out: 1.5, cols: [GOLD, ROSE, SKY, CREAM], size: 0.08, secs: 0.7 }); if (h.b >= 0 && this.laugh <= 0) { this.laugh = 1.7; this.me.doll.pose = 'laugh'; if (this.pal && (h.a === 1 || h.b === 1)) this.pal.doll.pose = 'laugh'; if (this.hits % 3 === 1) { sfx.giggle(); this.say([['s-wow'], ['heart'], ['fp-bumper']][this.hits % 3]!); } } } }
    this.place(t); if (!this.on) return; if (this.laugh > 0 && (this.laugh -= dt) <= 0) this.both('sit'); if (this.t > 70) this.over = true;
  }
  /** Seconds left, as a part of the whole. */
  get left(): number { return max(0, 1 - this.t / 70); }
  knobs(): Knob[] { return [{ pic: 'fp-horn', label: 'Beep', big: true, tap: () => { tone(392, 392, 0.14, 0.09, 'square'); tone(523, 523, 0.2, 0.09, 'square', 0.16); this.me.doll.pose = 'cheer'; this.laugh = 0.9; this.g.fx.jump(this.cars[0], 0.08); } }]; }
  view(_dt: number, tall: boolean): View { const c = this.l[0]!; const e = tall ? 4 : 1.6; return this.t < 2.4 && !calm() ? { at: [23.7, 1.1, -4.6], tall: tall ? 11 : 6.4, wide: 7.6, pitch: 16, ease: 4, clear: 7 } : { at: [23.7 + max(-e, min(e, c.x * 0.8)), 0.6, -5.1 + c.z * 0.4], tall: tall ? 6.4 : 5.2, wide: 3.6, pitch: 34, ease: 4, clear: 3.6 }; }
}
