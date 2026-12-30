import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { music } from '../../../audio/music';
import { store } from '../../../store';
import { calm } from '../../../view/calm';
import type { Play } from '../../play';
import { Desk, PI } from './kit';
import { LOW, PALETTES, SHORE, type Skyline } from './skyline';

/** The light show over the water, led by her hand. Everything in it glides: colors, beams, and three hundred small flying lights that slowly draw a picture. */
type P2 = [number, number]; const N = 320; const SKY = -170;
const outline = (f: (t: number) => P2, n: number): P2[] => Array.from({ length: n }, (_, i) => f(i / n)); const seg = (a: P2, b: P2, n: number): P2[] => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
const petal = (a: number, len: number, wide: number, y = -0.45) => (t: number): P2 => { const k = t < 0.5 ? t * 2 : 2 - t * 2; const w = Math.sin(k * PI) * wide * (t < 0.5 ? 1 : -1); return [Math.sin(a) * len * k + Math.cos(a) * w, y + Math.cos(a) * len * k - Math.sin(a) * w]; };
/** The pictures, in a square from -1 to 1. */
const SHAPES: readonly { pic: string; at: P2[] }[] = [
  { pic: 'ah-lotus', at: [...outline(petal(0, 1.35, 0.3), 60), ...[-1, 1].flatMap((s) => [...outline(petal(s * 0.52, 1.25, 0.24), 50), ...outline(petal(s * 0.98, 1.12, 0.2), 45)]), ...outline((t) => [(t - 0.5) * 2, -0.62 - Math.sin(t * PI) * 0.12 + Math.sin(t * PI * 6) * 0.025], 50)] },
  { pic: 'ah-koi', at: [...outline((t) => { const a = t * 2 * PI; const x = Math.cos(a); return [x * 0.78 + 0.12, Math.sin(a) * 0.36 * (0.7 + 0.3 * x)]; }, 120), ...seg([-0.6, 0.04], [-1, 0.42], 22), ...seg([-1, 0.42], [-0.84, 0], 16), ...seg([-0.84, 0], [-1, -0.42], 16), ...seg([-1, -0.42], [-0.6, -0.04], 22), ...outline((t) => [0.1 + t * 0.5 - 0.25, 0.32 + Math.sin(t * PI) * 0.24], 26), ...outline((t) => [0.02 + Math.sin(t * PI) * 0.1, -0.3 - t * 0.26], 16), ...outline((t) => [0.52 + Math.cos(-0.9 + t * 1.8) * -0.12, Math.sin(-0.9 + t * 1.8) * 0.26], 24), [0.7, 0.09], [0.71, 0.1], [0.7, 0.11], ...outline((t) => [-0.3 + (t * 5 % 1) * 0.6, -0.14 + Math.floor(t * 5) * 0.07], 40)] },
  { pic: 'ah-fly', at: [...[-1, 1].flatMap((s) => [...outline((t) => { const a = t * 2 * PI; return [s * (0.52 + Math.cos(a) * 0.46), 0.36 + Math.sin(a) * 0.4 + Math.cos(a) * 0.16]; }, 70), ...outline((t) => { const a = t * 2 * PI; return [s * (0.38 + Math.cos(a) * 0.33), -0.36 + Math.sin(a) * 0.31 - Math.cos(a) * 0.12]; }, 46), ...outline((t) => [s * (0.55 + Math.cos(t * 2 * PI) * 0.16), 0.4 + Math.sin(t * 2 * PI) * 0.14], 20), ...outline((t) => [s * (0.03 + t * 0.2), 0.5 + Math.sin(t * PI * 0.6) * 0.42], 12)]), ...seg([0, 0.5], [0, -0.55], 24)] },
  { pic: 'ah-star', at: Array.from({ length: 10 }, (_, i): P2 => { const r = i % 2 ? 0.42 : 1; return [Math.sin(i / 10 * 2 * PI) * r, Math.cos(i / 10 * 2 * PI) * r]; }).flatMap((q, i, l) => seg(q, l[(i + 1) % 10]!, 22)).concat(outline((t) => [Math.sin(t * 2 * PI) * 0.3, Math.cos(t * 2 * PI) * 0.3], 40), outline((t) => [Math.sin(t * 2 * PI) * 1.18, Math.cos(t * 2 * PI) * 1.18], 60)) }
];
const pt = 'varying vec4 v; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.2)*.7+smoothstep(.34,.12,d)*.8; gl_FragColor=vec4(v.rgb*a*v.a,1.); }';
class Flock {
  readonly o: THREE.Points; private p = new Float32Array(N * 3); private c = new Float32Array(N * 4); private to = new Float32Array(N * 3); private lag = Float32Array.from({ length: N }, () => Math.random()); private k = 0; want = 0; shape = -1; private t = 0; private col = [0, 1, 2].map(() => new THREE.Color()); mid = 3.2; high = 33; big = 12;
  constructor(g: Play) {
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); q.setAttribute('c', new THREE.BufferAttribute(this.c, 4)); const m = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 800 } }, vertexShader: 'attribute vec4 c; uniform float px; varying vec4 v; void main(){ v=c; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=c.a<.02?0.:clamp(1.05*px*2.17/-p.z,2.,20.); }', fragmentShader: pt }));
    this.o = g.add(new THREE.Points(q, m)); this.o.frustumCulled = false; this.o.renderOrder = 4; this.o.visible = false; this.o.onBeforeRender = (r) => { m.uniforms.px!.value = r.domElement.height; }; for (let i = 0; i < N; i++) this.rest(i);
  }
  private rest(i: number): void { this.p.set([this.mid + (this.lag[i]! - 0.5) * 60, LOW + 1, SKY], i * 3); }
  draw(i: number): void { this.shape = i; this.want = 1; const l = SHAPES[i]!.at; for (let k = 0; k < N; k++) { const q = l[Math.floor(k * l.length / N)]!; const j = k < l.length || N > l.length ? 0 : 0.004; this.to.set([q[0] + j, q[1], (k % 3) * 0.01], k * 3); } }
  away(): void { this.want = 0; this.shape = -1; }
  step(dt: number, pal: number): void {
    this.t += dt; const slow = calm() ? 0.45 : 1; this.k += (this.want - this.k) * Math.min(1, dt * 0.8 * slow); this.o.visible = this.k > 0.02; if (!this.o.visible) return; PALETTES[pal]!.slice(1).forEach((c, i) => this.col[i]!.set(c)); const turn = Math.sin(this.t * 0.3) * 0.28; const c = new THREE.Color();
    for (let i = 0; i < N; i++) { const j = i * 3; const l = this.lag[i]!; const [x, y] = [this.to[j]!, this.to[j + 1]!]; const flap = this.shape === 2 ? 0.8 + 0.2 * Math.sin(this.t * 1.5) : 1; const gx = this.want ? this.mid + x * this.big * Math.cos(turn) * flap : this.mid + (l - 0.5) * 60; const gy = this.want ? this.high + y * this.big + Math.sin(this.t * 0.7 + x * 2) * 0.35 : LOW + 1; const e = Math.min(1, dt * (0.75 + l * 0.85) * slow); this.p[j]! += (gx - this.p[j]!) * e; this.p[j + 1]! += (gy - this.p[j + 1]!) * e; this.p[j + 2] = SKY + x * Math.sin(turn) * this.big; const h = 0.5 + 0.5 * Math.sin(x * 2 + y * 1.6 + this.t * 0.5); c.copy(this.col[0]!).lerp(this.col[1]!, h).lerp(this.col[2]!, Math.max(0, y) * 0.5); this.c.set([c.r * 0.9 + 0.1, c.g * 0.9 + 0.1, c.b * 0.9 + 0.1, this.k * (0.85 + 0.15 * Math.sin(this.t * 0.9 + l * 6.3))], i * 4); }
    for (const a of ['position', 'c']) this.o.geometry.attributes[a]!.needsUpdate = true;
  }
}
/** Soft beams from the roofs, swinging as slowly as reeds. */
function beams(g: Play, sky: Skyline): { step(dt: number, k: number): void } {
  const l = sky.tops.filter((q, i) => i % 3 === 0 && Math.abs(q[0] - 10) < 110).slice(0, 12); const P: number[] = []; const A: number[] = []; for (const [i, [x, y, z]] of l.entries()) for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]] as const) { P.push(x, y - 2, z); A.push(s, t, i); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('a', new THREE.Float32BufferAttribute(A, 3)); const u = { t: { value: 0 }, k: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } };
  const o = g.add(new THREE.Mesh(q, g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute vec3 a; uniform float t; varying vec3 v; void main(){ v=a; float w=sin(t*.21+a.z*1.9)*.42+sin(t*.13+a.z*.7)*.16; vec2 d=vec2(sin(w),cos(w)); vec3 p=position; p.xy+=d*a.y*95.+vec2(d.y,-d.x)*a.x*(.5+a.y*6.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'uniform vec3 c0,c1; uniform float k; varying vec3 v; void main(){ float e=pow(1.-abs(v.x),1.6)*pow(1.-v.y,1.3); gl_FragColor=vec4(mix(c0,c1,fract(v.z*.37))*e*k*.34,1.); }' })))); o.frustumCulled = false; o.renderOrder = -1;
  return { step: (dt, k) => { u.t.value += dt * (calm() ? 0.4 : 1); u.k.value += (k - u.k.value) * Math.min(1, dt * 0.6); o.visible = u.k.value > 0.01; const c = PALETTES[sky.palette]!; u.c0.value.lerp(new THREE.Color(c[1]), Math.min(1, dt * 0.8)); u.c1.value.lerp(new THREE.Color(c[2]), Math.min(1, dt * 0.8)); } };
}

const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12); const FIVE = [0, 2, 4, 7, 9]; const step5 = (i: number): number => FIVE[((i % 5) + 5) % 5]! + 12 * Math.floor(i / 5);
/** A slow tune of plucked strings over long soft chords, while the show is on. Her hand adds the notes on top. */
class Tune {
  private wait = 0; private n = 0; private m = 5; private last = 0; constructor(private readonly key = 57) {}
  step(dt: number, pal: number): void {
    this.last += dt; if ((this.wait -= dt) > 0) return; this.wait += 0.46; const n = this.n++; const bar = Math.floor(n / 8) % 4; const root = [0, -3, 5, -5][bar]! + this.key; if (n % 8 === 0) { music.duck(5); for (const d of [0, 7, 16]) tone(hz(root + d - 12), hz(root + d - 12), 3.6, 0.022, 'sine'); } if (n % 2 === 0) tone(hz(root + [0, 7, 12, 7][(n >> 1) % 4]!), hz(root + [0, 7, 12, 7][(n >> 1) % 4]!), 0.7, 0.02, 'triangle');
    if (this.last > 0.6 && [1, 1, 0, 1, 1, 0, 1, 0][(n + pal) % 8]) { this.m = Math.max(2, Math.min(12, this.m + [-1, 1, 2, -2, 1, -1, 0][Math.floor(Math.random() * 7)]!)); this.pluck(this.m, 0.03); }
  }
  pluck(i: number, vol = 0.055): void { const f = hz(this.key + 12 + step5(i)); tone(f, f * 0.998, 0.9, vol, 'triangle'); tone(f * 2, f * 2, 0.35, vol * 0.3, 'sine'); }
  hand(i: number): void { this.last = 0; this.pluck(i); }
}
export const SPOT: [number, number] = [3.2, -1.9];
export function show(g: Play, desk: Desk, sky: Skyline): { start(): void; step(dt: number): void } {
  const { w } = g; const flock = new Flock(g); const ray = beams(g, sky); let on = false; let was = store.get().time; let hand = false; let note = 0; let lastI = -1; let shape = -1; const V = new THREE.Vector3(); const drew = new Set<number>(); let still = 0; const glow = { at: new THREE.Vector3(SPOT[0], 1.7, SPOT[1] + 1.2), col: '#ffd0e6', r: 5 };
  const reach = (x: number, y: number): [number, number] => { const c = w.stage.canvas; const r = c.getBoundingClientRect(); V.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2, 0.5).unproject(w.cam).sub(w.cam.position); const k = (SHORE - 18 - w.cam.position.z) / Math.min(-0.01, V.z); return [w.cam.position.x + V.x * k, (x - r.left) / r.width]; };
  const touch = (x: number, y: number): void => { const [at, part] = reach(x, y); sky.touch(at); const i = Math.floor(part * 11); still = 0; if (i !== lastI && note <= 0) { note = 0.13; lastI = i; tune.hand(i); } w.me.doll.group.rotation.y = (part - 0.5) * 1.1; }; const tune = new Tune();
  const view = () => { const T = desk.tall; return { at: [T ? 3.2 : 4.1, T ? 4.75 : 2.95, SPOT[1]] as [number, number, number], tall: T ? 13.4 : 8.2, pitch: T ? 1.2 : 1.6, ease: 2.6 }; };
  const go = (): void => {
    on = true; was = store.get().time; w.setTime('night'); for (const n of w.life.here) if (!w.life.meeting.mates.some((q) => q.n === n) && Math.hypot(n.p.x - SPOT[0], n.p.z - SPOT[1]) < 2.6) n.p.put([-1.6 - Math.random() * 1.5, -1.2], 20); w.me.put(SPOT, 0); sky.power = 1; w.extraLamps.push(glow); hand = false; shape = -1; drew.clear(); flock.mid = desk.tall ? 3.2 : 4; flock.high = desk.tall ? 31 : 27; flock.big = desk.tall ? 11 : 12;
    desk.open('show', { view, leave: 'Done', pals: [[1.7, -1.35, 12], [4.75, -1.4, -12]], knobs: [
      { pic: 'ah-way0', label: 'Lights', tap: () => { sky.way = (sky.way + 1) % 4; sky.bloom(); sfx.whoosh(); tune.pluck(9); } }, { pic: 'ah-lotus', label: 'Picture', big: true, tap: () => { shape = (shape + 1) % SHAPES.length; flock.draw(shape); drew.add(shape); sfx.sparkle(); [0, 2, 4, 7].forEach((n, i) => g.later(i * 0.12, () => tune.pluck(5 + n, 0.04))); if (drew.size === SHAPES.length && store.once('as-show')) g.later(2.5, () => { store.earn(12, 1); sfx.star(); w.say(w.me, ['star', 'coin'], 2.4); }); } }, { pic: 'ah-pal0', label: 'Colors', tap: () => { sky.palette = (sky.palette + 1) % PALETTES.length; sky.bloom(); tune.pluck(7); sfx.pop(); } }, { pic: 'camera', label: 'Photo', tap: () => { w.me.faceAngle(0); const T = desk.tall; desk.shoot({ at: [3.2, T ? 4.6 : 3.6, SPOT[1]], tall: 10.4, pitch: 1.4 }); } }
    ], step: (dt) => { note -= dt; still += dt; tune.step(dt, sky.palette); if (!hand && still > 2.5) sky.touch(10 + Math.sin(still * 0.32) * 70, 1.8, 0.4); const p = hand || still < 1 ? 'dance' : 'idle'; if (!w.me.sitting && w.me.doll.pose !== p) w.me.doll.pose = p; for (const m of w.life.meeting.mates) if (m.n.p.doll.pose !== 'dance') m.n.p.doll.pose = 'dance'; },
    end: () => { on = false; const k = w.extraLamps.indexOf(glow); if (k >= 0) w.extraLamps.splice(k, 1); hand = false; sky.power = 0.6; flock.away(); w.me.doll.pose = 'idle'; w.me.faceAngle(0); for (const m of w.life.meeting.mates) m.n.p.doll.pose = 'idle'; if (was !== 'night') void w.blink(() => w.setTime(was)); } });
    w.grab = { down: (p) => { hand = true; touch(p.x, p.y); return true; }, drag: (p) => touch(p.x, p.y), up: () => { hand = false; }, tap: (p) => { touch(p.x, p.y); sky.bloom(); return true; } };
  };
  return { start: () => { if (on || desk.on || w.busy) return; w.busy = true; sfx.sparkle(); void w.blink(() => { w.busy = false; go(); }); }, step: (dt) => { flock.step(dt, sky.palette); ray.step(dt, on ? 1 : 0); } };
}
