import * as THREE from 'three';
import { tone } from '../../../audio/sfx';
import { store } from '../../../store';
import type { WildId } from '../../../game/wild';
import type { Play } from '../../play';
import { Kind, type Beast, type Mood } from './beast';
import { Birds, type Bird } from './birds';
import { ANIMALS, BULLS, type Sort } from './kinds';
import { ground, road, stream, WATER } from './land';
import { season } from '../nature';

/** Who lives in the valley, and what everybody does all day. Nobody is ever chased and nothing is ever missed: whoever is not here now has another season or hour. */
export type Wild = Exclude<WildId, 'fall'>;
/** Somebody to take a picture of. `now`: something special is happening. */
export interface Sight { id: Wild; at: () => THREE.Vector3; size: number; /** Points around it as it stands now, for a picture that fits it. */ edge?: () => THREE.Vector3[]; hidden: () => boolean; now: () => boolean; /** The one everybody hopes to see. */ star?: boolean }
type Place3 = [x: number, z: number, r: number];
const { sin, cos, PI, hypot, random, max, min, atan2 } = Math; const any = <T>(l: readonly T[]): T => l[Math.floor(random() * l.length)]!; const rnd = (a: number, b: number): number => a + random() * (b - a);
/** Quiet voices from far away. */
export const VOICE = {
  bugle: (): void => { tone(420, 1500, 0.7, 0.05); tone(1500, 1760, 1.2, 0.05, 'sine', 0.68); tone(1760, 520, 0.5, 0.035, 'sine', 1.86); for (let i = 0; i < 3; i++) tone(260, 170, 0.16, 0.05, 'triangle', 2.6 + i * 0.3); },
  howl: (k = 1): void => { tone(330 * k, 590 * k, 0.6, 0.04); tone(590 * k, 560 * k, 1.5, 0.045, 'sine', 0.58); tone(560 * k, 330 * k, 0.9, 0.03, 'sine', 2.06); },
  grunt: (): void => { tone(95, 62, 0.4, 0.12, 'triangle'); tone(88, 58, 0.5, 0.1, 'triangle', 0.5); }, eagle: (): void => { for (let i = 0; i < 6; i++) tone(2300 - i * 60, 1900 - i * 50, 0.1, 0.022, 'sine', i * 0.13); }, chirp: (): void => { tone(2600, 3300, 0.08, 0.02); tone(3000, 2500, 0.1, 0.02, 'sine', 0.12); },
};
interface Life { b: Beast; id: Wild; home: Place3; t: number; busy: boolean; fast: number; mum?: Beast; k: number; near?: boolean }

/** The bison she sees from the path at once. */ const NEAR: Place3 = [-2.5, -44.6, 5.2];

export class Valley {
  readonly sights: Sight[] = []; readonly mix = new Map<Sort, Kind>(); private life: Life[] = []; private birds: { h: Birds; l: Bird[] }[] = []; private todo: (() => void)[] = []; private shade: THREE.InstancedMesh; private look = new THREE.Frustum(); private m = new THREE.Matrix4(); private hush = 4; private soar: Bird | null = null; private perch: Bird | null = null; private air = 0; private cross: { l: Life[]; x: number; t: number; done: () => void } | null = null; private wait = 0; readonly time = store.get().time; private px = 800; /** Those that show themselves only at some hours. */ private shy: { l: Life[]; ok: () => boolean }[] = [];
  constructor(readonly g: Play) {
    const s = season(); const cold = s === 'winter'; const young = s === 'spring' || s === 'summer';
    const disc = new THREE.CircleGeometry(1, 14).rotateX(-PI / 2); disc.setAttribute('a', new THREE.Float32BufferAttribute(Array.from({ length: 16 }, (_, i) => (i ? 0 : 1)), 1)); const sm = g.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: cold ? 0.34 : 0.42 }, c: { value: new THREE.Color(cold ? '#6f86bd' : '#2f3d2a') } }, vertexShader: 'attribute float a; varying float v; void main(){ v=a; vec4 p=viewMatrix*instanceMatrix*vec4(position,1.); p.xyz*=.996; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float k; uniform vec3 c; varying float v; void main(){ gl_FragColor=vec4(c,k*smoothstep(0.,.75,v)); }' })); this.shade = g.add(new THREE.InstancedMesh(disc, sm, 64)); this.shade.frustumCulled = false; this.shade.renderOrder = 1; this.shade.count = 0;
    // The bison are there at once, the others while she looks around.
    this.group('bison', 17, [NEAR, [-46, -58, 10.5]], (i) => (i < 7 ? 0 : 1), (i) => ({ scale: [1.1, 0.9, 0.96, 0.92, 1.02, 0.88][i % 6]! * (i < 7 ? 1.12 : 1), tint: 0.9 + (i * 7 % 5) * 0.05 }), 'bison'); const cows = this.life.filter((q) => q.id === 'bison');
    if (young) { const k = this.kind('calf', 7); for (let i = 0; i < 7; i++) { const mum = cows[[1, 3, 5, 6, 10, 12, 15][i]!]!; const b = k.add(mum.b.x + 1.2, mum.b.z + 1.9, mum.b.ry + 0.5, { scale: s === 'spring' ? 0.92 : 1.08, tint: 0.94 + (i % 3) * 0.05 }); this.join(b, 'calf', mum.home, { mum: mum.b, fast: 4.5 }); } }
    this.todo.push(() => this.group('elk', 1, [[-94, -62, 5]], () => 0, () => ({}), 'elk', BULLS[s].elk), () => this.group('elk', 5, [[-95, -60, 9]], () => 0, (i) => ({ scale: 1 - (i % 3) * 0.05, tint: 0.96 + (i % 3) * 0.04 }), 'elk', 'cow'), () => this.group('prong', 5, [[-70, -56, 7]], () => 0, (i) => ({ scale: [1.05, 0.95, 1, 0.92, 0.98][i]! }), 'prong', 'prong', 3.4));
    this.todo.push(() => { const x = -76; const z = stream(x) + 5.6; const k = this.kind(BULLS[s].moose, 1); this.join(k.add(x, z, 2.2), 'moose', [x, z, 3.2]); });
    if (!cold) this.todo.push(() => { const k = this.kind('bear', 1); const b = k.add(-50, -147, 1.9); this.join(b, 'bear', [-50, -147, 7]); }, () => { const k = this.kind('cub', 2); const mum = this.life.find((q) => q.id === 'bear')!.b; for (let i = 0; i < 2; i++) this.join(k.add(-47 - i * 5, -145 - i, 1.5 - i, { tint: 1 + i * 0.12 }), 'bear', [-50, -147, 6], { mum, fast: 2.4 }); });
    this.todo.push(() => { const k = this.kind('wolf', 4); const l = [0, 1, 2, 3].map((i) => { const x = -112 + i * 5.5; return this.join(k.add(x, -145 + (i % 2) * 1.6, 1.2 + i * 0.4, { scale: [1.12, 1, 1.05, 0.94][i]!, tint: [1.08, 0.72, 1, 1.14][i]! }), 'wolf', [x, -144.5, 4], { fast: 2.6 }); }); this.shy.push({ l, ok: () => cold || store.get().time !== 'day' }); });
    this.todo.push(() => { const k = this.kind('fox', 1); const x = -113; const z = road(x) - 23; this.join(k.add(x, z, 1.2), 'fox', [x, z, 5], { fast: 1.5 }); });
    this.todo.push(() => { const k = this.kind('otter', 3, (x, z) => max(ground(x, z), WATER - 0.13)); for (let i = 0; i < 3; i++) { const x = -31 + i * 1.6; this.join(k.add(x, stream(x) - 5.7, 1 + i, { scale: 1.15 - i * 0.1 }), 'otter', [-29, stream(-29) - 5.7, 3], { fast: 1.6 }); } });
    this.todo.push(() => { const fly = new Birds('eagle', 1); const sit = new Birds('perch', 1); this.soar = fly.put(-50, 16, -78, 0); this.perch = sit.put(SNAG[0], ground(SNAG[0], SNAG[1]) + SNAG[2], SNAG[1], 0.6); this.soar.size = this.perch.size = 1.1; this.flock(fly); this.flock(sit); this.sight('eagle', this.soar, 1.7, () => true); this.sight('eagle', this.perch, 0.9, () => false); });
    if (!cold) this.todo.push(() => { const h = new Birds('blue', 2); for (const [x, y, z, a] of BLUE) h.put(x, y, z, a); this.flock(h); for (const b of h.list) this.sight('blue', b, 0.2, () => false); });
    g.p.leave(() => { for (const k of this.mix.values()) k.dispose(); for (const q of this.birds) q.h.dispose(); });
  }
  /** Builds everybody who is still missing, for pictures and tests. */ all(): void { while (this.todo.length) this.todo.shift()!(); }
  floor(x: number, z: number): number { return ground(x, z); }
  get ready(): boolean { return !this.todo.length; }
  private kind(s: Sort, room: number, how = ground): Kind { let k = this.mix.get(s); if (!k) { k = new Kind(ANIMALS[s][0], ANIMALS[s][1], room, how); this.mix.set(s, k); this.g.root.add(k.group); } return k; }
  private flock(h: Birds): void { this.g.root.add(h.group); this.birds.push({ h, l: h.list }); }
  private sight(id: Wild, b: Bird, size: number, now: () => boolean): void { this.sights.push({ id, at: () => b.mid, size, hidden: () => b.hidden, now }); }
  private join(b: Beast, id: Wild, home: Place3, o: Partial<Life> = {}): Life { const l: Life = { b, id, home, t: rnd(0, 7), busy: false, fast: 1, k: this.life.length, ...o }; b.mood = any<Mood>(['graze', 'graze', 'stand', 'alert']); l.near = home === NEAR; b.update(0, 0); this.life.push(l); const len = b.s.head[b.s.head.length - 1]![0] - b.s.body[0]![0]; this.sights.push({ id, at: () => b.mid, size: len * b.scale, edge: () => b.edge(), hidden: () => b.hidden, now: () => l.busy, star: id === 'elk' && !!b.s.horns?.length }); return l; }
  private group(id: Wild, n: number, homes: Place3[], which: (i: number) => number, o: (i: number) => { scale?: number; tint?: number }, wild: Wild, sort: Sort = id as Sort, fast = 1): void { const k = this.kind(sort, n); const put: [number, number][] = []; for (let i = 0; i < n; i++) { const h = homes[which(i)]!; let [x, z] = [h[0], h[1]]; for (let q = 0; q < 40; q++) { const a = (i * 2.4 + q * 0.7); const r = Math.sqrt((i * 0.37 + q * 0.13) % 1) * h[2]; x = h[0] + sin(a) * r * 1.4; z = h[1] + cos(a) * r * 0.75; if (put.every((p) => hypot(p[0] - x, p[1] - z) > (id === 'bison' ? 3.6 : 2.6)) && this.free(x, z)) break; } put.push([x, z]); const l = this.join(k.add(x, z, i * 2.1 + 0.6, o(i)), wild, h, { fast }); if (id === 'bison' && i % 5 === 2) l.b.want = l.b.lie = 1; } }
  private free(x: number, z: number): boolean { return Math.abs(z - road(x)) > 3.2 && Math.abs(z - stream(x)) > 5.5; }
  /** Somewhere near home. */
  private spot(l: Life, r = l.home[2]): [number, number] { for (let i = 0; i < 12; i++) { const a = random() * 2 * PI; const q = Math.sqrt(random()) * r; const [x, z] = [l.home[0] + sin(a) * q * 1.35, l.home[1] + cos(a) * q * 0.75]; if (this.free(x, z) && this.life.every((o) => o === l || o.b.hidden || hypot(o.b.x - x, o.b.z - z) > (o.id === 'bison' ? 3.2 : 1.6) * o.b.scale)) return [x, z]; } return [l.b.x, l.b.z]; }

  // ---------- what each of them does next ----------
  private next(l: Life): void {
    const { b, id } = l; l.busy = false; b.look = null; l.t = rnd(5, 12); const r = random(); if (l.mum && id !== 'wolf') { this.child(l); return; }
    if (id === 'elk' && b.s.horns?.length && season() === 'autumn' && r < 0.5) { this.call(l, 3.6, VOICE.bugle); return; } if (id === 'wolf') { if (r < 0.45) { const pack = this.life.filter((q) => q.id === 'wolf'); pack.forEach((q, i) => this.g.later(i * 0.9, () => { if (!q.b.goal.length) this.call(q, 4 - i * 0.3, i < 3 ? (): void => VOICE.howl(1 + i * 0.12) : undefined); })); return; } if (r < 0.75) { b.mood = 'stand'; b.walk([this.spot(l, 4)], 1.1); return; } b.mood = r < 0.9 ? 'alert' : 'sniff'; b.want = r > 0.93 ? 1 : 0; return; }
    if (id === 'fox') { this.hunt(l); return; } if (id === 'otter') { this.slide(l); return; } if (id === 'prong' && r < 0.3 && !this.life.some((q) => q.id === 'prong' && q.busy)) { this.run(); return; }
    if (id === 'moose') { l.busy = r < 0.6; b.mood = r < 0.6 ? 'graze' : 'alert'; l.t = 9; if (r > 0.75) { b.mood = 'stand'; b.walk([this.spot(l)], 0.8, () => { b.mood = 'graze'; }); } return; }
    if (id === 'bear') { l.busy = true; b.mood = r < 0.7 ? 'graze' : 'sniff'; if (r > 0.6) b.walk([this.spot(l)], 0.8, () => { b.mood = 'graze'; }); return; }
    if (b.lie > 0.5) { if (r < 0.2) b.want = 0; else b.mood = r < 0.6 ? 'stand' : 'alert'; return; } if (r < 0.5) b.mood = 'graze'; else if (r < 0.62) b.mood = 'alert'; else if (r < 0.68 && id === 'bison') b.want = 1; else { b.mood = 'stand'; b.walk([this.spot(l)], 0.95, () => { b.mood = 'graze'; }); }
    if (id === 'bison' && r > 0.97 && this.wait <= 0) { VOICE.grunt(); this.wait = 14; }
  }
  private call(l: Life, secs: number, f?: () => void): void { l.busy = true; l.t = secs; l.b.mood = 'call'; if (f && this.hush <= 0) this.g.later(0.4, f); this.g.later(secs, () => { if (l.b.mood === 'call') l.b.mood = 'alert'; }); }
  /** Little ones: near their mother, and now and then a mad little run around her. */
  private child(l: Life): void {
    const { b } = l; const m = l.mum!; const a = random() * 2 * PI; const near = 1.7 * (l.id === 'bear' ? 0.9 : 1); const p = (q: number, r: number): [number, number] => [m.x + sin(q) * r, m.z + cos(q) * r]; const d = hypot(b.x - m.x, b.z - m.z);
    if (random() < 0.42) { l.busy = true; b.mood = 'alert'; const a0 = atan2(b.x - m.x, b.z - m.z); const w = random() < 0.5 ? 1 : -1; const R = rnd(2.8, 4.4); b.walk([1, 2, 3, 4, 5, 6].map((i) => p(a0 + w * i * 1.0, R)), l.fast, () => { l.busy = false; b.mood = 'stand'; l.t = 2; }); l.t = 14; return; } if (d > 3.6 || random() < 0.3) { b.mood = 'stand'; b.walk([p(a, near)], 1.3, () => { b.mood = 'graze'; }); return; } b.mood = any<Mood>(['graze', 'stand', 'alert']); if (random() < 0.2) b.want = 1;
  }
  /** The fox listens, crouches, and jumps head first into the grass or the snow. */
  private hunt(l: Life): void {
    const { b } = l; b.mood = 'alert'; b.tilt = b.tuck = 0; const to = this.spot(l); b.walk([to], 0.8, () => { l.busy = true; b.mood = 'sniff'; let t = -1.7; const f = (dt: number): void => { t += dt; if (t < 0) { b.tuck = 0; b.tilt = -0.08 * soft(-0.5, -0.1, t); return; } const k = min(1, t / 0.72); b.x += sin(b.ry) * dt * (k < 1 ? 2.6 : 0); b.z += cos(b.ry) * dt * (k < 1 ? 2.6 : 0); b.up = 1.05 * 4 * k * (1 - k) + (k >= 1 ? 0.12 : 0); b.tuck = sin(k * PI) * 0.8; b.tilt = -0.75 + 2.0 * k; if (k >= 1 && !hit) { hit = 1; this.puff(b.x + sin(b.ry) * 0.3, b.z + cos(b.ry) * 0.3); } if (t > 1.75) { b.tilt = 1.25 * (1 - soft(1.75, 2.2, t)); b.up = 0.12 * (1 - soft(1.75, 2.2, t)); } if (t > 2.2) { b.tilt = b.tuck = b.up = 0; b.steps.place(); b.mood = 'alert'; this.act.delete(l); this.g.later(1, () => { l.busy = false; }); l.t = 3; } }; let hit = 0; this.act.set(l, f); }); l.t = 14;
  }
  private act = new Map<Life, (dt: number) => void>(); /** Whoever wants to see the snow fly. */ puff: (x: number, z: number) => void = () => {};
  /** The otters: down the bank on the belly, a round in the water, up again. */
  private slide(l: Life): void {
    const { b } = l; l.busy = true; const x = l.home[0] + rnd(-2, 2); const s = stream(x); b.mood = 'alert'; b.want = 0; l.t = 60; b.walk([[x, s - 5.7]], 1.6, () => { b.ry = rnd(-0.3, 0.3); b.want = b.lie = 1; b.walk([[x, s - 2.2]], 2.6, () => { this.ring(b.x, b.z); b.want = 1; b.walk([[x - 2.4, s + 0.6], [x - 0.5, s + 1.6], [x + 2.2, s + 0.8], [x + 2.4, s - 1.4]], 1.1, () => { b.lie = 0.6; b.walk([[x + 2, s - 5.6]], 1.3, () => { b.want = 0; b.lie = 0; l.busy = false; l.t = rnd(2, 6); }); b.want = 0; }); b.lie = b.want = 1; }); b.lie = b.want = 1; });
  }
  ring: (x: number, z: number) => void = () => {};
  /** The pronghorn race over the flat, just because they can. */
  private run(): void { const l = this.life.filter((q) => q.id === 'prong'); if (!l.length) return; const side = l[0]!.b.x > -72 ? -1 : 1; l.forEach((q, i) => { q.busy = true; q.t = 20; q.b.want = 0; q.b.mood = 'alert'; const z = -52 - i * 2.1; const x = -72 + side * (10 + (i % 3) * 2.5); this.g.later(i * 0.2, () => q.b.walk([[-72 - side * 5, z - 1], [-72 + side * 4, z], [x, z]], 8.5, () => { q.busy = false; q.home = [x, -56, 7]; q.t = 3; q.b.mood = 'alert'; })); }); }
  /** Bison want to be on the other side of the road; everybody waits. `at`: where the bus stands. */
  crossing(at: number, done: () => void): void { const x = at - 11; const l = this.wait3.length ? this.wait3 : this.gather(at); this.wait3 = []; if (!l.length) { done(); return; } this.cross = { l, x, t: 0, done }; const y = road(x); l.forEach((q, i) => { const { b } = q; b.want = 0; b.lie = min(b.lie, 0.3); q.busy = true; q.t = 60; const u = b.x; const s = q.id === 'calf' ? 1.75 : 1.5; b.mood = 'stand'; b.walk([[u + 0.4, y], [u - 0.6, y + 5 + (i % 2)], [u - 1 - i * 1.4, y + 9 + (i % 3) * 1.3]], s, () => { b.mood = 'graze'; q.busy = false; q.t = rnd(6, 14); q.home = [x - 4, y + 10, 4.5]; }); }); }
  private wait3: Life[] = [];
  /** The herd by the path makes room while the bus is out, and is back when she is. Only behind the curtain. */
  room(far: boolean): void { const to = far ? -61 : NEAR[1]; for (const q of this.life) if ((q.id === 'bison' || q.id === 'calf') && q.near) { const d = to - q.home[1]; if (d) { q.b.goal.length = 0; q.b.put(q.b.x, q.b.z + d, q.b.ry); q.home = [NEAR[0], to, NEAR[2]]; } } }
  /** They already stand near the road when the bus sets off, so nobody has to appear. */
  gather(at: number): Life[] { const x = at - 11; const y = road(x); const l = this.life.filter((q) => (q.id === 'bison' || q.id === 'calf')).sort((p, q) => +(p.id === 'calf') - +(q.id === 'calf') || hypot(p.b.x - x, p.b.z + 56) - hypot(q.b.x - x, q.b.z + 56)); const calves = l.filter((q) => q.id === 'calf').slice(0, 2); const g = [...l.filter((q) => q.id === 'bison').slice(0, 4), ...calves]; [g[1], g[4]] = [g[4] ?? g[1]!, g[1]!]; const r = g.filter(Boolean).filter((q, i, a) => a.indexOf(q) === i); r.forEach((q, i) => { q.b.goal.length = 0; q.b.want = q.b.lie = 0; q.busy = false; q.t = 40; q.b.mood = i % 2 ? 'graze' : 'stand'; q.b.put(x + (i % 3 - 1) * 2.5 + (i > 2 ? 0.9 : 0), y - 5.2 - i * 1.7, 0.3 * (i % 3 - 1)); }); return this.wait3 = r; }
  /** The nearest one of a kind. */ near(id: Wild, p: THREE.Vector3): Sight | null { return this.sights.filter((s) => s.id === id && !s.hidden()).sort((a, b) => +!!b.star - +!!a.star || +b.now() - +a.now() || a.at().distanceTo(p) - b.at().distanceTo(p))[0] ?? null; }
  get blocked(): boolean { return !!this.cross; }

  step(dt: number, t: number): void {
    if (this.todo.length && (this.wait2 -= dt) < 0) { this.wait2 = 0.25; this.todo.shift()!(); } this.wait -= dt; this.hush -= dt; const { w } = this.g; const cam = w.cam; for (const q of this.shy) { const on = q.ok(); for (const l of q.l) l.b.hidden = !on; }
    for (const l of this.life) { if (l.b.hidden) continue; const a = this.act.get(l); if (a) a(dt); else if ((l.t -= dt) < 0 && !l.b.goal.length) this.next(l); }
    if (this.cross) { const c = this.cross; c.t += dt; if (c.l.every((q) => q.b.z > road(q.b.x) + 3.4) || c.t > 40) { this.cross = null; c.done(); } }
    this.fly(dt, t); this.draw(dt, t, cam); if (random() < dt * 0.04 && this.hush <= 0 && !w.busy) VOICE.chirp();
  }
  private wait2 = 0.6;
  /** Draws everybody from this camera, without time passing when `dt` is 0. */
  draw(dt: number, t: number, cam: THREE.PerspectiveCamera): void {
    cam.updateMatrixWorld(); this.look.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.px = this.g.w.stage.canvas.height / (2 * Math.tan(cam.fov * PI / 360)); for (const k of this.mix.values()) k.step(dt, t, cam, this.look, this.px); for (const q of this.birds) q.h.step(dt, t, cam, this.look, this.px);
    let n = 0; const e = new THREE.Euler(); const q = new THREE.Quaternion(); const p = new THREE.Vector3(); const s = new THREE.Vector3(); for (const { b, id } of this.life) { if (b.hidden || n >= 64 || cam.position.distanceTo(b.mid) > (id === 'wolf' || id === 'fox' || id === 'otter' ? 60 : 170) * 26 / cam.fov) continue; if (id === 'otter' && Math.abs(b.z - stream(b.x)) < 3.6) continue; const len = (b.s.head[b.s.head.length - 1]![0] - b.s.body[0]![0]) * b.scale; const g1 = ground(b.x, b.z); const sl = atan2(ground(b.x, b.z - 0.7) - ground(b.x, b.z + 0.7), 1.4); const sx = atan2(ground(b.x + 0.7, b.z) - ground(b.x - 0.7, b.z), 1.4); q.setFromEuler(e.set(sl, 0, sx)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.ry, 0))); const f = 1 - min(0.6, b.up * 0.5); this.m.compose(p.set(b.x + 0.06 * len, g1 + 0.05, b.z), q, s.set(len * 0.27 * f, 1, len * 0.47 * f)); this.shade.setMatrixAt(n++, this.m); } this.shade.count = n; this.shade.instanceMatrix.needsUpdate = true;
  }
  private fly(dt: number, t: number): void { const b = this.soar; const s = this.perch; if (!b || !s) return; this.air += dt; const c = this.air % 70; const up = c < 46; b.hidden = !up; s.hidden = up; const a = -c * 0.15; const R = 20 + 6 * sin(c * 0.1); const k = soft(38, 46, c) + soft(3, 0, c); const [x, y, z] = [-52 + sin(a) * R * 1.5, 11 + 3 * sin(c * 0.17), -80 + cos(a) * R]; const [px, py, pz] = [b.x, b.y, b.z]; b.x = x + (s.x - x) * k; b.y = y + (s.y + 0.3 - y) * k; b.z = z + (s.z - z) * k; const d = hypot(b.x - px, b.z - pz); if (d > 1e-4 && d < 4) { b.ry = atan2(b.x - px, b.z - pz); b.pitch = -atan2(b.y - py, d) * 0.6; } b.roll = 0.42 * (1 - k); b.beat = max(k > 0 && k < 1 ? 1 : 0, soft(0.55, 0.8, sin(t * 0.5))); if (up && this.hush <= 0 && random() < dt * 0.02) VOICE.eagle(); }
}
/** The dead tree where the eagle sits: x, z, how high. */ export const SNAG: [number, number, number] = [-57, -68, 8.2];
/** The bluebirds on the rail by the lookout. */ export const BLUE: [number, number, number, number][] = [[-9.6, 1.02, -4.98, 0.5], [16.2, 1.02, -4.98, -0.4]];
const soft = (a: number, b: number, v: number): number => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
