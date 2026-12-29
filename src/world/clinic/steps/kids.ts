import * as THREE from 'three';
import * as snd from '../../../audio/clinic';
import { sfx } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Touch } from '../../../view/stage';
import type { PersonBody } from '../body';
import { image } from '../card';
import { clamp, ease, spot, Step, type View } from '../step';

const V = new THREE.Vector3(); const INK = '#4a4356';
const S = (x: number, y: number, z: number, a: number, b: number, c: number, col: string, n = 12): Part => ({ s: 'ball', d: [a, b, c], p: [x, y - b, z], c: col, n });
/** On her face, with room below for a puppet or a bubble. */
const facing = (s: Step, tall = 0.98): View => { const k = s.v.who?.size ?? 1; return { at: spot(s.v.at('nose')).add(V.set(0, -0.04, 0)), tall: tall * k, wide: tall * 0.70 * k, pitch: 2 }; };

// ---------- making a shy child laugh ----------
const FOX: Part[] = [S(0, 0.055, 0, 0.055, 0.050, 0.046, '#e88a55', 18), S(0, 0.030, 0.034, 0.030, 0.022, 0.030, '#fff4e4', 14), S(0, 0.036, 0.064, 0.009, 0.008, 0.007, INK, 9), { s: 'cone', d: [0.020, 0.040], p: [0.034, 0.045, 0], e: [0, 0, -16], c: '#e88a55', n: 10, mir: 'x' }, { s: 'cone', d: [0.011, 0.024], p: [0.034, 0.050, 0.010], e: [0, 0, -16], c: '#ffd9c2', n: 8, mir: 'x' }, S(0.021, 0.063, 0.038, 0.0075, 0.009, 0.006, INK, 9), S(-0.021, 0.063, 0.038, 0.0075, 0.009, 0.006, INK, 9),
  { s: 'cyl', d: [0.040, 0.13, 0.030], p: [0, -0.125, 0], c: '#8fb596', n: 18 }, { s: 'torus', d: [0.033, 0.008], p: [0, 0.002, 0], e: [90, 0, 0], c: '#f7e3b2', n: 18 }, { s: 'ball', d: [0.017, 0.030, 0.015], p: [0.046, -0.055, 0.012], e: [0, 0, 48], c: '#e88a55', n: 10, mir: 'x' }, S(0, -0.035, 0.036, 0.007, 0.007, 0.004, '#ffd36b', 8), S(0, -0.065, 0.038, 0.007, 0.007, 0.004, '#ffd36b', 8)];
const COIN: Part[] = [{ s: 'cyl', d: [0.030, 0.007], p: [0, 0, -0.0035], e: [90, 0, 0], c: '#f2be4a', n: 26, f: 'metal' }, { s: 'flat', shape: 'star', d: [0.034, 0.034, 0.004], p: [0, 0, 0.006], c: '#fff0b0', n: 3 }];
const WAND: Part[] = [{ s: 'torus', d: [0.026, 0.0045], p: [0, 0, 0], c: '#f0907f', n: 22 }, { s: 'cyl', d: [0.0045, 0.11], p: [0, -0.138, 0], c: '#f0907f', n: 8 }];
const FUN = [['t-bubbles', 'Bubbles'], ['x-cl-fox', 'Fox'], ['coin', 'Magic coin']] as const;
/** A child is a little shy at first. Bubbles, a fox on a hand or a coin from behind an ear, and the shy face is gone. */
export class Cheer extends Step {
  private kind = -1; private n = 0; private armed = true; private balls: { o: THREE.Mesh; x: number; y: number; s: number; u: number; on: boolean }[] = []; private coin: THREE.Group | null = null; private kiss = 0; private wait = 0;
  start(): void { this.v.hold = ''; this.secs = 4.4; this.v.at('nose'); this.hud.choices(FUN.map(([pic, label], i) => ({ id: String(i), label, pic })), '', (id) => { sfx.pick(); this.play(+id); }); }
  view(): View { return facing(this); }
  override doIt(): void { if (this.kind < 0) this.play(Math.floor(Math.random() * FUN.length)); super.doIt(); }
  private play(i: number): void {
    if (this.kind >= 0) return; this.kind = i; this.hud.choices(null, '', () => {}); this.v.hold = i === 2 ? 'ear' : ''; this.v.later(0.45, () => this.v.again(i === 2 ? 'ear' : 'nose')); this.v.at('ear');
    this.tool = this.make([WAND, FOX, WAND][i]!); this.tool.visible = false;
    if (i === 0) { const g = this.v.keep(new THREE.SphereGeometry(1, 18, 12)); const m = this.v.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,e; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec3 n,e; void main(){ float r=1.-abs(dot(n,e)); vec3 c=mix(vec3(.62,.86,1.),mix(vec3(1.,.72,.86),vec3(1.,.95,.66),.5+.5*sin(n.x*5.)),.5+.5*sin(n.y*6.+1.)); float s=smoothstep(.965,.985,dot(n,normalize(vec3(-.45,.6,.66)))); gl_FragColor=vec4(mix(c,vec3(1.),s),.10+.62*r*r+s*.85); }' })); for (let k = 0; k < 7; k++) { const o = this.v.add(new THREE.Mesh(g, m)); o.visible = false; o.renderOrder = 4; this.balls.push({ o, x: 0, y: 0, s: 0.03, u: -k * 0.25, on: false }); } }
    if (i === 2) this.magic();
  }
  private magic(): void { const o = this.coin = this.make(this.n ? [{ s: 'flat', shape: 'star', d: [0.066, 0.066, 0.018], p: [0, 0, 0], c: '#ff9fb4', n: 5 }] : COIN); o.visible = false; }
  hint(u: number): THREE.Vector3 | null {
    if (this.kind < 0) return null; const nose = spot(this.v.at('nose'), 0.03); if (this.kind === 0) { const l = this.balls.filter((b) => b.on); return l.length ? l.reduce((a, b) => (a.o.position.y > b.o.position.y ? a : b)).o.position.clone() : null; }
    if (this.kind === 1) { const k = Math.abs(Math.cos(clamp(u) * Math.PI * 3)); return nose.add(V.set(0.19 * k, -0.12 * k, 0)); }
    const k = ease(clamp(((this.auto ? u * 2 : u) % 1) / 0.6)); return spot(this.v.at('ear'), 0.01).add(V.set(0.20 * k - 0.005, 0.05 * k, 0));
  }
  override press(p: Touch): void { this.armed = true; if (this.kind === 2) this.wait = this.gap(spot(this.v.at('ear')), p) < 0.075 ? 1 : 0; } override lift(): void { this.wait = 0; }
  private laugh(at: THREE.Vector3, last: boolean): void { this.v.shy(1 - this.share); this.v.laugh(last ? 1.4 : 0.8); sfx.giggle(); this.g.fx.burst(at, { n: 12, up: 0.7, out: 0.6, fall: 1.1, secs: 0.8, size: 0.03, cols: ['#ff9fb4', '#ffffff', '#ffd95e'] }); if (last) { this.v.say(['laugh', 'heart'], 1.6); this.finish(); } }
  override each(dt: number): void {
    const s = this.v.who?.size ?? 1; const nose = spot(this.v.at('nose'), 0.03); const t = this.tool; const q = this.held && this.at && this.kind >= 0 ? this.plane(nose).clone() : null; if (t) t.visible = !!q && !this.over && this.kind !== 2; if (q && this.kind !== 2) this.v.eyes(V.copy(q).add(new THREE.Vector3(0, 0, 0.12)));
    if (this.kind === 0) {
      for (const [i, b] of this.balls.entries()) { b.u += dt * 0.34; if (!b.on && b.u > 0 && !this.over) { b.on = true; b.x = (((i * 0.37 + this.n * 0.21) % 1) - 0.5) * 0.42 * s; b.y = -0.26 * s; b.s = (0.026 + (i % 3) * 0.009) * s; b.o.visible = true; } if (!b.on) continue; b.y += dt * 0.13 * s; b.o.position.set(nose.x + b.x + Math.sin(this.t * 1.6 + i * 2) * 0.02, nose.y + b.y, nose.z + 0.06); const w = Math.sin(this.t * 7 + i) * 0.05; b.o.scale.set(b.s * (1 + w), b.s * (1 - w), b.s); if (b.y > 0.36 * s) { b.on = false; b.o.visible = false; b.u = 0; }
        if (q && !this.over && this.gap(b.o.position) < b.s + 0.018) { b.on = false; b.o.visible = false; b.u = -0.3; this.n++; this.share = this.n / 7; sfx.pop(); snd.bone(this.n); this.g.fx.burst(b.o.position, { n: 7, up: 0.3, out: 0.5, fall: 0.8, secs: 0.5, size: 0.016, cols: ['#dff3ff', '#ffc9dc', '#ffffff'], ring: true }); if (this.n === 3 || this.n >= 7) this.laugh(b.o.position, this.n >= 7); } }
      if (q && t) { t.position.copy(q).add(V.set(0, 0, 0.05)); t.rotation.z = -0.5; }
    } else if (this.kind === 1 && t && q && !this.over) {
      const g = this.gap(nose); t.position.copy(q).add(V.set(0, -0.03, 0.07 + 0.04 * clamp(g / 0.1))); t.rotation.set(0.1, clamp((nose.x - q.x) * 5, -0.7, 0.7), Math.sin(this.t * 9) * 0.10); this.kiss = Math.max(0, this.kiss - dt * 3); t.scale.setScalar(s * (1.05 + this.kiss * 0.12)); if (g > 0.12 * s) this.armed = true;
      if (g < 0.06 && this.armed) { this.armed = false; this.kiss = 1; this.n++; this.share = this.n / 3; snd.boing(1.2 + this.n * 0.2); this.v.say(['Boop'], 0.8); this.laugh(nose, this.n >= 3); }
    } else if (this.kind === 2 && this.coin && !this.over) {
      const ear = spot(this.v.at('ear'), 0.01); const o = this.coin; if (q && this.wait) { const a = this.plane(ear).clone(); const d = clamp(this.gap(ear) / 0.15); o.visible = d > 0.12; o.position.copy(ear).lerp(a, d > 0.2 ? 1 : 0.4).add(V.set(0, 0, 0.03 * d)); o.rotation.y = d < 1 ? (1 - d) * 1.3 : this.t * 6; o.scale.setScalar(0.5 + d * 0.7); if (this.beat <= 0) { this.beat = 0.15; sfx.sparkle(); }
        if (d >= 1) { this.wait = 0; this.n++; this.share = this.n / 2; snd.plop(); sfx.coin(); const from = o.position.clone(); const last = this.n >= 2; this.coin = null; this.v.play(0.8, (k) => { o.position.set(from.x + k * 0.04, from.y + Math.sin(k * Math.PI) * 0.12, from.z + 0.02); o.rotation.y = k * 14; }, () => { o.visible = false; }); this.v.say(last ? ['s-star', 's-wow'] : ['coin', '?!'], 1.1); this.laugh(from, last); if (!last) this.magic(); } } else o.visible = false;
    }
  }
  override end(): void { this.v.eyes(null); this.v.shy(0); this.hud.choices(null, '', () => {}); for (const b of this.balls) b.o.visible = false; super.end(); }
}

// ---------- how tall today? ----------
const BIRD: Part[] = [{ s: 'box', d: [0.34, 0.020, 0.15], p: [0.02, 0, 0], c: '#dcb27e', r: 0.008 }, S(-0.10, 0.125, 0, 0.050, 0.052, 0.048, '#7fb6d8', 16), S(-0.10, 0.075, 0.020, 0.034, 0.030, 0.034, '#fdf3e4', 12), { s: 'cone', d: [0.012, 0.026], p: [-0.10, 0.082, 0.046], e: [90, 0, 0], c: '#f2a24a', n: 8 }, S(-0.118, 0.098, 0.040, 0.006, 0.007, 0.005, INK, 8), S(-0.082, 0.098, 0.040, 0.006, 0.007, 0.005, INK, 8), { s: 'ball', d: [0.012, 0.028, 0.022], p: [-0.150, 0.045, 0], e: [0, 0, -20], c: '#6aa3c8', n: 9 }];
/** Back against the giraffe. The bird slides down until it sits on her hair, and a small mark stays there. */
export class Giraffe extends Step {
  private y = 1.7; private low = 1; private there = false; private top = 0;
  start(): void { this.secs = 2.6; this.tool = this.make(BIRD); this.tool.visible = false; const q = this.v.q!; const at = this.v.site.tall!; q.stand(); q.put([q.x, q.z + 0.5], 60); q.go(this.w.place!.grid, [at[0], at[1]], () => { q.faceAngle(0); this.v.later(0.35, () => { this.there = true; this.tool!.visible = true; this.g.fx.jump(this.tool!, 0.2); this.v.body.fresh(); this.v.refocus(); }); }); this.v.later(5, () => { if (!this.there && !this.over) { q.put(at, 0); this.there = true; this.tool!.visible = true; } }); const m = this.v.mate; m?.go(this.w.place!.grid, [at[0] + 0.85, at[1] + 0.35], () => m.faceAngle(-60)); this.w.me.halt(); this.w.me.go(this.w.place!.grid, [at[0] - 0.85, at[1] + 0.35], () => this.w.me.faceAngle(60)); }
  view(): View { const at = this.v.site.tall!; return { at: new THREE.Vector3(at[0], 0.98, at[1]), tall: 1.95, wide: 1.15, pitch: 4, clear: 2 }; }
  private get head(): number { return this.v.body.top().y - 0.035 * (this.v.who?.size ?? 1); }
  hint(u: number): THREE.Vector3 | null { if (!this.there) return null; const at = this.v.site.tall!; const k = ease(clamp(u / 0.8)); return new THREE.Vector3(at[0], this.y0 + (this.head - 0.06 - this.y0) * k, at[1] + 0.1); } private y0 = 1.72;
  override press(p: Touch): void { const at = this.v.site.tall!; const q = this.plane(V.set(at[0], this.y, at[1] + 0.1).clone(), p); this.grab = Math.abs(q.y - this.y) < 0.35 ? q.y - this.y : 0; } private grab = 0;
  override each(dt: number): void {
    if (!this.tool || !this.there) return; const at = this.v.site.tall!; if (!this.over) { this.top = this.head; if (this.held && this.at) { const q = this.plane(new THREE.Vector3(at[0], this.y, at[1] + 0.1)); const to = clamp(q.y - this.grab, this.top, 1.76); const was = this.y; this.y += (to - this.y) * Math.min(1, dt * 12); if (Math.abs(was - this.y) > 0.004 && this.beat <= 0) { this.beat = 0.09; snd.creak(clamp(1.8 - this.y)); } } }
    this.low = this.y - this.top; this.tool.position.set(at[0], this.y, at[1] + 0.06); this.tool.rotation.z = Math.sin(this.t * 3) * 0.01; if (this.over) return; this.share = clamp(1 - this.low / (this.y0 - this.top)); this.v.move = (f) => { f.r.head[0]! -= 0.05; };
    if (this.low < 0.012) { sfx.pop(); snd.bone(7); this.v.site.mark?.(this.top); this.v.laugh(1.2); this.v.say(['s-wow', 's-star'], 1.5); this.v.mate?.act('cheer', 1.6); this.g.fx.burst(new THREE.Vector3(at[0], this.top + 0.08, at[1] + 0.1), { n: 20, up: 1.2, out: 0.9, fall: 1.8, secs: 0.9, size: 0.04 }); this.finish(); }
  }
  override end(): void { this.v.move = null; this.v.sitDown(); super.end(); }
}

// ---------- "me too": the child listens ----------
const EARS: Part[] = [{ s: 'tube', d: [0.0075], pts: [[-0.168, -0.045, 0.0], [-0.150, -0.150, 0.070], [-0.050, -0.235, 0.130], [0, -0.255, 0.135], [0.050, -0.235, 0.130], [0.150, -0.150, 0.070], [0.168, -0.045, 0.0]], c: '#e08d87', n: 14 }, S(0.166, -0.030, 0, 0.012, 0.012, 0.012, '#fffaf2', 10), S(-0.166, -0.030, 0, 0.012, 0.012, 0.012, '#fffaf2', 10)];
const DISC: Part[] = [{ s: 'cyl', d: [0.026, 0.012], p: [0, 0, 0], e: [90, 0, 0], c: '#fffaf2', n: 20 }, { s: 'flat', shape: 'heart', d: [0.030, 0.028, 0.005], p: [0, 0, 0.014], c: '#e08d87', n: 3 }];
/** The stethoscope goes to the child: up to the ears, then onto the own heart. Boom, boom! */
export class Ears extends Step {
  private on = false; private got = 0; private set: THREE.Group | null = null;
  start(): void { this.secs = 4; this.v.hold = 'still'; this.tool = this.make(DISC); this.tool.visible = false; this.v.at('heart'); this.v.at('nose'); this.set = this.make(EARS); this.set.scale.setScalar(0.6 * (this.v.who?.size ?? 1)); this.v.later(0.4, () => { this.v.again('heart'); this.v.again('nose'); }); }
  view(): View { const s = this.v.who?.size ?? 1; return { at: spot(this.v.at('heart')).add(V.set(0, 0.17 * s, 0)), tall: 0.98 * s, wide: 0.64 * s, pitch: 3 }; }
  private from(): THREE.Vector3 { return spot(this.v.at('heart'), 0.06).add(V.set(0, -0.10, 0)); }
  hint(u: number): THREE.Vector3 { const nose = spot(this.v.at('nose'), 0.03); if (this.auto) return u < 0.35 ? this.from().lerp(nose, ease(u / 0.35)) : spot(this.v.at('heart'), 0.02).lerp(nose, 1 - ease(clamp((u - 0.35) / 0.12))); return this.on ? spot(this.v.at('heart'), 0.02).add(V.set(0.10 * ease(clamp(1 - u / 0.25)), -0.06 * ease(clamp(1 - u / 0.25)), 0)) : this.from().lerp(nose, ease(clamp(u / 0.7))); }
  override each(dt: number): void {
    const s = this.v.who?.size ?? 1; const o = this.set!; if (this.over) return; const heart = spot(this.v.at('heart')); const nose = spot(this.v.at('nose'));
    if (!this.on) { const q = this.held && this.at ? this.plane(nose).clone().add(V.set(0, 0.10 * s, 0.06)) : this.from().add(V.set(0, 0.10 * s + Math.sin(this.t * 3) * 0.008, 0)); o.position.lerp(q, this.t < 0.1 ? 1 : Math.min(1, dt * 14)); if (this.held && this.gap(nose) < 0.1) { this.on = true; const h = (this.v.body as PersonBody).bone(-1); h.add(o); o.position.set(0, 0, 0); o.scale.setScalar(1); this.g.fx.jump(o, 0.12); sfx.pop(); this.v.say(['?'], 0.8); this.share = 0.35; } return; }
    const near = this.held && this.gap(heart) < 0.095; this.tool!.visible = this.held; if (this.held && this.at) { const q = near ? heart.clone().add(V.set(0, 0, 0.012)) : this.plane(heart).clone().add(V.set(0, 0, 0.03)); this.tool!.position.lerp(q, Math.min(1, dt * 18)); this.tool!.lookAt(this.w.cam.position); const k = 1 + Math.max(0, Math.sin((0.8 - this.beat) * 14)) * 0.25 * (near ? 1 : 0); this.tool!.scale.setScalar(k); }
    this.ring(near ? heart : null, this.got / 1.7); if (!near) return; this.got += dt; this.share = 0.35 + 0.65 * clamp(this.got / 1.7); if (this.beat <= 0) { this.beat = 0.8; snd.heart(1); this.v.say(['Boom'], 0.6); this.v.talk(0.3); this.g.fx.burst(heart.clone().add(V.set(0, 0.03, 0.04)), { n: 6, up: 0.6, out: 0.4, fall: -0.2, secs: 0.9, size: 0.034, cols: ['#f0788c', '#ffb0bd'] }); this.v.mate?.act('laugh', 0.9); }
    if (this.got >= 1.7) { this.v.laugh(1.2); this.v.say(['heart', 's-wow'], 1.6); this.finish(); }
  }
  override end(): void { this.set?.removeFromParent(); super.end(); }
}

// ---------- a bead in the nose ----------
const FEATHER: Part[] = [{ s: 'tube', d: [0.0028], pts: [[0, 0, 0], [0.012, -0.07, 0.006], [0.006, -0.17, 0.012]], c: '#fffdf8', n: 6 }, ...Array.from({ length: 8 }, (_, i): Part => ({ s: 'ball', d: [0.010 + Math.sin(i / 7 * 3) * 0.014, 0.012, 0.004], p: [0.006, -0.115 + i * 0.014, 0.004], c: i % 2 ? '#8fc1ea' : '#b9dcf5', n: 10 }))];
/** Tickle the nose with a feather. Ah... ah... and out it flies. */
export class Feather extends Step {
  private last: THREE.Vector3 | null = null; private k = 0; private n = 0; private go = -1;
  start(): void { this.secs = 3.4; this.v.hold = 'still'; this.tool = this.make(FEATHER); this.tool.visible = false; this.v.at('nose'); this.v.later(0.4, () => this.v.again('nose')); this.v.move = (f) => { f.r.head[0]! -= this.k * 0.30; f.r.chest[0]! -= this.k * 0.08; if (this.k > 0.55 && this.go < 0) f.shut = true; if (this.go >= 0) { const q = Math.sin(clamp(this.go / 0.4) * Math.PI); f.r.head[0]! += q * 0.75; f.r.chest[0]! += q * 0.25; f.shut ||= this.go < 0.4; } }; }
  view(): View { return facing(this, 0.72); }
  hint(u: number): THREE.Vector3 { return spot(this.v.at('nose'), 0.02).add(V.set(Math.sin(u * 40) * 0.036, -0.026, 0)); }
  override press(): void { this.last = null; }
  override each(dt: number): void {
    if (this.go >= 0) this.go += dt; if (this.over) { this.k = Math.max(0, this.k - dt * 5); return; } const p = spot(this.v.at('nose'), 0.02); const t = this.tool!; t.visible = this.held; if (this.held && this.at) { const q = this.plane(p).clone(); t.position.copy(q).add(V.set(0, 0, 0.02)); t.rotation.z = 0.35 + (this.last ? clamp((q.x - this.last.x) * 40, -0.5, 0.5) : 0); if (this.last && this.gap(p) < 0.10) this.share = clamp(this.share + Math.min(0.03, q.distanceTo(this.last)) / 0.62); this.last = q; }
    this.k += (this.share - this.k) * Math.min(1, dt * 6); if (this.share > (this.n + 1) * 0.3 && this.n < 3) { this.n++; this.v.say([['Ah', 'Ahh', 'Ahhh'][this.n - 1]!], 0.8); this.v.talk(0.4); sfx.giggle(); }
    if (this.share >= 1) { t.visible = false; this.go = 0; snd.achoo(); const from = spot(this.v.at('nose'), 0.03); const o = this.v.make([{ s: 'ball', d: [0.017, 0.017, 0.017], p: [0, -0.017, 0], c: '#ffcf4d', n: 16, g: 'glow' }, { s: 'cyl', d: [0.005, 0.036], p: [0, -0.018, 0], c: '#fff3c4', n: 8 }]); o.visible = false; this.v.later(0.30, () => { o.visible = true; snd.plop(); this.g.fx.burst(from, { n: 16, up: 0.4, out: 1.1, fall: 0.8, secs: 0.7, size: 0.028, cols: ['#ffffff', '#ffe9a8'] }); this.v.play(1.5, (k) => { const h = k < 0.5 ? Math.sin(k * 2 * Math.PI) * 0.26 : Math.abs(Math.sin((k - 0.5) * 4 * Math.PI)) * 0.09 * (1 - k); o.position.set(from.x + k * 0.26, from.y - k * 0.34 + h, from.z + 0.16 * k); o.rotation.set(k * 12, 0, k * 16); if (k > 0.5 && this.beat <= 0) { this.beat = 0.3; snd.bone(Math.floor(k * 8)); } }, () => { sfx.star(); this.g.fx.burst(o.position, { n: 12, up: 0.7, out: 0.6, fall: 1.2, secs: 0.8, size: 0.034 }); this.v.drop(o); }); this.v.say(['x-cl-bead', '!'], 1.6); this.v.mate?.act('laugh', 1.8); this.finish(); }); this.share = 0.999; this.wait = true; }
  } private wait = false;
  override tick(dt: number): void { if (this.wait && !this.over) { this.t += dt; this.beat -= dt; this.go += dt; return; } super.tick(dt); }
  override end(): void { this.v.move = null; super.end(); }
}

// ---------- a wobbly tooth ----------
const TOOTH: Part[] = [{ s: 'box', d: [0.020, 0.020, 0.012], p: [0, -0.021, 0], c: '#fffef8', r: 0.006 }];
const BOX: Part[] = [{ s: 'box', d: [0.075, 0.036, 0.055], p: [0, -0.036, 0], c: '#8fd3bd', r: 0.008 }, { s: 'box', d: [0.062, 0.006, 0.042], p: [0, -0.004, 0], c: '#fff3f6', r: 0.003 }, { s: 'flat', shape: 'star', d: [0.024, 0.024, 0.004], p: [0, -0.018, 0.029], c: '#ffd95e', n: 3 }];
/** It wiggles. It wobbles. Left, right, left, right, and plop: into the little box with it. */
export class Tooth extends Step {
  private last = 0; private lean = 0; private box!: THREE.Group; private n = 0;
  start(): void { this.secs = 3.6; this.v.hold = 'open'; this.v.at('mouth'); this.v.talk(90); this.v.later(0.4, () => { this.v.again('mouth').o.add(this.tool!); this.v.refocus(); }); this.tool = this.make(TOOTH, this.v.at('mouth').o); this.tool.position.set(0.012, 0.007, 0.006); const m = spot(this.v.at('mouth')); this.box = this.make(BOX); this.box.position.copy(m).add(V.set(0.15, -0.16, 0.10)); }
  view(): View { const s = this.v.who?.size ?? 1; return { at: spot(this.v.at('mouth')).add(V.set(0, 0.025, 0)), tall: 0.60 * s, wide: 0.44 * s, pitch: 1 }; }
  hint(u: number): THREE.Vector3 { return spot(this.v.at('mouth'), 0.01).add(V.set(Math.sin(u * 38) * 0.055, 0.004, 0)); }
  override press(p: Touch): void { this.last = this.plane(spot(this.v.at('mouth')), p).x; }
  override each(dt: number): void {
    const o = this.tool!; if (this.over) return; const m = spot(this.v.at('mouth')); if (this.held && this.at && this.gap(m) < 0.16) { const x = this.plane(m).x; const d = x - this.last; this.last = x; this.share = clamp(this.share + Math.min(0.08, Math.abs(d)) / 0.75); this.lean += (clamp((x - m.x) * 14, -1, 1) * (0.25 + this.share * 0.75) - this.lean) * Math.min(1, dt * 16); if (Math.abs(d) > 0.004 && this.beat <= 0) { this.beat = 0.17; snd.creak(this.share); } } else this.lean *= 1 - Math.min(1, dt * 6);
    o.rotation.z = this.lean * 0.8; this.v.move = (f) => { f.r.head[2]! += this.lean * 0.04; }; const n = Math.floor(this.share * 3); if (n > this.n && n < 3) { this.n = n; this.v.say([n === 1 ? 'Wobble' : 'Wiggle'], 0.9); sfx.giggle(); }
    if (this.share >= 1) { const from = new THREE.Vector3(); o.getWorldPosition(from); const t2 = this.v.make(TOOTH); o.visible = false; const to = this.box.position.clone().add(V.set(0, 0.012, 0)); snd.plop(); this.v.talk(0.1); this.v.play(0.85, (k) => { t2.position.lerpVectors(from, to, k); t2.position.y += Math.sin(k * Math.PI) * 0.12; t2.position.z += Math.sin(k * Math.PI) * 0.08; t2.rotation.z = k * 12; }, () => { snd.bone(7); sfx.star(); this.g.fx.jump(this.box, 0.2); this.g.fx.burst(to, { n: 18, up: 0.8, out: 0.6, fall: 1.2, secs: 0.9, size: 0.03, cols: ['#ffffff', '#ffe9a8', '#c4b0f0'] }); this.v.later(0.8, () => this.v.drop(t2)); }); this.v.laugh(1.2); this.v.say(['x-cl-tooth', 's-star'], 1.8); this.finish(); }
  }
  override end(): void { this.v.move = null; this.v.talk(0.01); super.end(); }
}

// ---------- "it hurts here... and here... and here" ----------
const WHERE = ['forehead', 'knee', 'arm', 'nose'] as const;
/** It wanders. A tap makes each place well again, and at last it turns out what was really missing. */
export class Point extends Step {
  private n = 0; private rest = 0.5; private stay = 0;
  start(): void { this.secs = 5; this.v.hold = 'still'; for (const n of WHERE) this.v.at(n); this.v.later(0.4, () => { for (const n of WHERE) this.v.again(n); }); this.v.move = (f, t) => { const k = Math.max(0, this.rest) * 1.6; f.r.head[2]! += Math.sin(t * 13) * 0.06 * k; f.r.chest[2]! -= Math.sin(t * 13) * 0.03 * k; f.r.head[0]! += [0, 0.25, 0.16, 0][Math.min(3, this.n)]! * (this.over ? 0 : 1); }; }
  view(): View { const s = this.v.who?.size ?? 1; const p = this.v.body.top(); return { at: p.add(V.set(0, -0.44 * s, 0)), tall: 1.42 * s, wide: 0.86 * s, pitch: 4 }; }
  private spotNow(): THREE.Vector3 { return spot(this.v.at(WHERE[Math.min(3, this.n)]!), 0.015); }
  hint(u: number): THREE.Vector3 | null { if (this.rest > 0) return this.auto ? this.spotNow() : null; const k = ease(clamp(1 - u / 0.3)); return this.auto ? this.spotNow() : this.spotNow().add(V.set(0.09 * k, -0.10 * k, 0)); }
  override press(): void { this.stay = 1; }
  override each(dt: number): void {
    if (this.over) return; this.rest -= dt; const p = this.spotNow(); this.hud.ring(this.rest > 0 ? null : this.hud.at(p), 0.55 + Math.sin(this.t * 5) * 0.45); if (this.rest > 0) return; if (this.beat <= 0) { this.beat = 1.3; this.v.say(['x-cl-point'], 1); this.v.talk(0.3); }
    if (this.held && this.stay && this.gap(p) < 0.080) { if (!this.auto) this.stay = this.n < 3 ? 1 : 0; this.n++; this.share = this.n / 4; this.rest = 0.95; this.beat = 1.2; snd.boing(0.9 + this.n * 0.18); this.v.laugh(0.8); this.v.say([this.n < 4 ? 'Boop' : '...'], 0.8); this.g.fx.burst(p, { n: 14, up: 0.8, out: 0.6, fall: 1.2, secs: 0.8, size: 0.034, cols: ['#ffffff', '#ffd95e', '#ff9fb4'] }); if (this.n >= 4) { this.v.mate?.act('laugh', 1.6); this.v.later(0.3, () => this.v.say(['s-star', '?'], 1.8)); this.finish(); } }
  }
  override end(): void { this.v.move = null; super.end(); }
}

// ---------- something to take home, and a high five ----------
const tube = (pts: [number, number, number][], c: string, r = 0.020): Part => ({ s: 'tube', d: [r], pts, c, n: 10 });
/** Balloon animals: a dog, a swan and a rabbit, twisted from one long balloon each. */
const BALLOON: Part[][] = [
  [tube([[-0.05, 0.07, 0], [0.05, 0.07, 0]], '#f58fa8', 0.026), tube([[0.06, 0.08, 0], [0.075, 0.15, 0]], '#f58fa8', 0.017), S(0.085, 0.195, 0, 0.030, 0.024, 0.024, '#f58fa8', 14), tube([[0.105, 0.17, 0], [0.145, 0.165, 0]], '#f58fa8', 0.017), ...[-1, 1].flatMap((s): Part[] => [tube([[0.045, 0.06, 0.014 * s], [0.055, 0, 0.022 * s]], '#f58fa8', 0.015), tube([[-0.045, 0.06, 0.014 * s], [-0.055, 0, 0.022 * s]], '#f58fa8', 0.015), S(0.070, 0.230, 0.022 * s, 0.013, 0.028, 0.012, '#f58fa8', 10)]), tube([[-0.06, 0.08, 0], [-0.095, 0.14, 0]], '#f58fa8', 0.011), S(-0.098, 0.160, 0, 0.014, 0.014, 0.014, '#f58fa8', 9), S(0.095, 0.185, 0.022, 0.005, 0.006, 0.004, INK, 7)],
  [S(0, 0.075, 0, 0.066, 0.036, 0.042, '#ffffff', 16), tube([[0.045, 0.05, 0], [0.085, 0.10, 0], [0.055, 0.16, 0], [0.075, 0.20, 0]], '#ffffff', 0.016), S(0.085, 0.222, 0, 0.022, 0.019, 0.018, '#ffffff', 12), { s: 'cone', d: [0.009, 0.026], p: [0.104, 0.204, 0], e: [0, 0, -90], c: '#ffb04d', n: 8 }, S(-0.045, 0.105, 0.028, 0.044, 0.026, 0.012, '#eaf3fb', 12), S(-0.045, 0.105, -0.028, 0.044, 0.026, 0.012, '#eaf3fb', 12), S(0.092, 0.212, 0.015, 0.004, 0.005, 0.004, INK, 7)],
  [S(0, 0.090, 0, 0.042, 0.048, 0.038, '#b9a4e8', 16), S(0, 0.170, 0.004, 0.036, 0.034, 0.032, '#b9a4e8', 14), ...[-1, 1].flatMap((s): Part[] => [tube([[0.016 * s, 0.165, 0], [0.026 * s, 0.245, 0]], '#b9a4e8', 0.013), S(0.026 * s, 0.022, 0.026, 0.020, 0.012, 0.028, '#b9a4e8', 10), S(0.013 * s, 0.152, 0.033, 0.0045, 0.006, 0.004, INK, 7)]), S(0, 0.138, 0.036, 0.006, 0.005, 0.004, '#f58fa8', 7), S(0, 0.075, -0.040, 0.014, 0.014, 0.014, '#ffffff', 9)],
];
const GIFTS: [string, string][] = [['x-cl-bdog', 'Balloon dog'], ['x-cl-bswan', 'Balloon swan'], ['x-cl-bbunny', 'Balloon bunny'], ['s-star', 'Star'], ['x-cl-frog', 'Frog'], ['s-flower', 'Flower'], ['t-cat', 'Cat'], ['s-moon', 'Moon']];
/** Choose a balloon animal or a sticker, then the best part: a high five. */
export class Gift extends Step {
  private picked = false; private ready = 0;
  start(): void { this.secs = 2; this.v.hold = 'still'; this.v.at('heart'); this.v.at('palm'); this.v.later(0.35, () => this.v.again('heart')); this.v.say(['x-cl-gift', '?'], 2); this.hud.choices(GIFTS.map(([pic, label], i) => ({ id: String(i), label, pic })), '', (id) => this.give(+id)); }
  view(): View { const s = this.v.who?.size ?? 1; return { at: spot(this.v.at('heart')).add(V.set(0.02, 0.08 * s, 0)), tall: 1.10 * s, wide: 0.78 * s, pitch: 4 }; }
  override doIt(): void { if (!this.picked) this.give(Math.floor(Math.random() * GIFTS.length)); super.doIt(); }
  private give(i: number): void {
    if (this.picked) return; this.picked = true; this.hud.choices(null, '', () => {}); sfx.pick(); const v = this.v; const s = v.who?.size ?? 1;
    if (i < BALLOON.length) { for (let k = 0; k < 5; k++) v.later(k * 0.12, () => snd.creak(k / 5)); const o = v.make(BALLOON[i]!); o.scale.setScalar(0.001); v.carry(o, 0.015); v.play(0.7, (k) => o.scale.setScalar(Math.max(0.001, ease(k)) * 1.05 * (0.6 + 0.4 * s))); }
    else void image(GIFTS[i]![0]).then((pic) => { if (!pic || v.gone) return; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.drawImage(pic, 18, 18, 92, 92); const t = v.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(v.keep(new THREE.CircleGeometry(0.044, 24)), v.keep(new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }))); m.position.set(0.012, 0, 0.007); v.add(m, v.again('heart').o); this.g.fx.jump(m, 0.4); });
    sfx.sparkle(); v.laugh(1); v.say(['heart', 's-wow'], 1.3); v.mate?.act('cheer', 1.4); v.later(1.0, () => { v.hold = 'five'; }); v.later(1.5, () => { v.again('palm'); this.ready = 1; v.say(['x-cl-five'], 1.8); });
  }
  hint(u: number): THREE.Vector3 | null { if (!this.ready) return null; const k = ease(clamp(1 - u / 0.4)); return spot(this.v.at('palm'), 0.02).add(V.set(0.05 * k, -0.17 * k, 0)); }
  override each(): void { if (this.over || !this.ready) return; const p = spot(this.v.at('palm'), 0.01); if (this.held && this.gap(p) < 0.075) { sfx.applause(); snd.plop(); sfx.star(); this.v.laugh(1.4); this.g.fx.burst(p, { n: 30, up: 1.4, out: 1.3, fall: 2, secs: 0.9, size: 0.045 }); this.v.say(['Yay'], 1.3); const t0 = this.t; this.v.move = (f) => { const k = Math.max(0, 1 - (this.t - t0) / 0.5); f.arm[0].h[2]! -= Math.sin(k * Math.PI) * 0.07; f.hip[1]! += Math.sin(k * Math.PI) * 0.03; }; this.finish(); } }
  override end(): void { this.v.move = null; this.hud.choices(null, '', () => {}); super.end(); }
}

// ---------- everybody draws on the cast ----------
type P2 = [number, number]; const round = (n: number, f: (a: number) => P2, from = 0, to = Math.PI * 2): P2[] => Array.from({ length: n + 1 }, (_, i) => f(from + (to - from) * i / n));
/** Drawings of one line each or more, about -1 to 1, as somebody with a fat felt pen would do them. */
const DOODLES: P2[][][] = [
  [round(16, (a) => [Math.cos(a) * 0.5, Math.sin(a) * 0.5]), ...Array.from({ length: 8 }, (_, i): P2[] => [[Math.cos(i * 0.785) * 0.66, Math.sin(i * 0.785) * 0.66], [Math.cos(i * 0.785) * 1, Math.sin(i * 0.785) * 1]])],
  [round(22, (a) => [0.95 * Math.sin(a) ** 3, -(0.80 * Math.cos(a) - 0.30 * Math.cos(2 * a) - 0.12 * Math.cos(3 * a))])],
  [round(18, (a) => [Math.cos(a) * 0.9, Math.sin(a) * 0.9]), [[-0.32, -0.32], [-0.32, -0.14]], [[0.32, -0.32], [0.32, -0.14]], round(8, (a) => [Math.cos(a) * 0.5, Math.sin(a) * 0.5 + 0.05], 0.35, 2.8)],
  [round(5, (a) => [Math.sin(a) * 0.95, -Math.cos(a) * 0.95], 0, Math.PI * 4)],
  [round(14, (a) => [Math.cos(a) * 0.65 - 0.2, Math.sin(a) * 0.42]), [[0.42, 0], [0.95, -0.4], [0.95, 0.4], [0.42, 0]], [[-0.5, -0.12], [-0.48, -0.10]]],
  [round(30, (a) => [Math.cos(a) * (0.62 + 0.3 * Math.cos(a * 5)), Math.sin(a) * (0.62 + 0.3 * Math.cos(a * 5))]), round(8, (a) => [Math.cos(a) * 0.2, Math.sin(a) * 0.2])],
];
const PENS: [string, string][] = [['Pink', '#e8557c'], ['Blue', '#3f7fd0'], ['Green', '#3d9a6a'], ['Orange', '#f08a3c'], ['Purple', '#8a5fd0'], ['Yellow', '#ffc531']];
/** First the child, then the family, then the doctor: a cast is a very small gallery. */
export class Draw extends Step {
  private pen = PENS[0]![1]; private mine = false; private last: THREE.Vector2 | null = null; private long = 0; private rest = 0; private lines: P2[] = [];
  start(): void {
    this.secs = 3; this.v.hold = 'arm'; const c = this.v.cast; if (!c) { this.v.later(0.2, () => this.finish()); return; } const l = [...DOODLES.keys()].sort(() => Math.random() - 0.5); const m = this.v.mate; if (m) { const [x, z] = this.v.site.mate!; m.halt(); m.go(this.w.place!.grid, [x - 0.12, z], () => m.face(this.v.site.seat[0], this.v.site.seat[2])); }
    this.v.say(['x-cl-pen', '!'], 1.4); this.v.later(0.5, () => this.show(l[0]!, 118, 262, PENS[1 + Math.floor(Math.random() * 5)]![1], () => { this.v.laugh(0.8); sfx.giggle(); if (m) this.w.say(m, ['x-cl-pen', 'heart'], 1.4); this.show(l[1]!, 392, 250, PENS[1 + Math.floor(Math.random() * 5)]![1], () => { m?.act('laugh', 1.2); this.v.say(['?', 'x-cl-pen'], 1.6); this.turn(l[2]!); }); }));
  }
  /** Somebody else draws: the line grows. */
  private show(n: number, x: number, y: number, col: string, then: () => void): void { const l = DOODLES[n]!.flatMap((q) => q.slice(1).map((b, i): [P2, P2] => [q[i]!, b])); const at = (p: P2): P2 => [x + p[0] * 66, y + p[1] * 66]; let done = 0; this.v.play(1.5, (k) => { const to = Math.floor(k * l.length); if (to > done && this.beat <= 0) { this.beat = 0.16; sfx.brush(); } for (; done < to; done++) this.v.cast?.scribble(at(l[done]![0]), at(l[done]![1]), col); }, () => { sfx.pop(); then(); }); }
  private turn(n: number): void { if (this.over) return; this.lines = DOODLES[n]!.flat(); this.mine = true; sfx.sparkle(); this.hud.choices(PENS.map(([label, c]) => ({ id: c, label, col: c })), this.pen, (id) => { sfx.pop(); this.pen = id; }); this.hud.corner(() => this.v.leave(false), { pic: 'x-cl-ok', label: 'Ready', tap: () => { sfx.pick(); if (!this.long) this.doIt(); else this.done(); } }); }
  override doIt(): void { this.auto = true; }
  view(): View { const s = this.v.who?.size ?? 1; const c = this.v.cast; return { at: (c ? c.place(0.5) : this.v.body.top()).add(V.set(0, 0.03, 0)), tall: 0.44 * s, wide: 0.36 * s, pitch: 6 }; }
  hint(u: number): THREE.Vector3 | null { const c = this.v.cast; if (!this.mine || !c || !this.lines.length) return null; const k = clamp(u) * (this.lines.length - 1); const i = Math.min(this.lines.length - 2, Math.floor(k)); const [a, b] = [this.lines[i]!, this.lines[i + 1]!]; const x = a[0] + (b[0] - a[0]) * (k - i); const y = a[1] + (b[1] - a[1]) * (k - i); return c.place(0.5 - x * 0.12, -y * 0.42); }
  override press(p: Touch): void { this.last = this.mine ? this.v.cast?.under(p) ?? null : null; this.rest = 0; }
  override move(p: Touch): void { const c = this.v.cast; if (!this.mine || !c) return; const q = c.under(p); if (q && this.last && Math.abs(q.y - this.last.y) < 180) { const d = q.distanceTo(this.last); if (d > 2) { c.scribble([this.last.x, this.last.y], [q.x, q.y], this.pen); this.long += d; if (this.beat <= 0) { this.beat = 0.14; sfx.brush(); } } else return; } this.last = q; }
  override each(dt: number): void { if (this.over || !this.mine) return; this.share = clamp(this.long / 420); if (this.held) this.rest = 0; else if (this.share >= 1 && (this.rest += dt) > 1.6) this.done(); }
  override lift(): void { this.last = null; if (this.auto && this.mine) this.done(); }
  private done(): void { if (this.over) return; const c = this.v.cast; if (c) this.g.fx.burst(c.place(0.5), { n: 20, up: 0.8, out: 0.7, fall: 1.4, secs: 0.9, size: 0.03 }); this.v.say(['s-wow', 'heart'], 1.5); this.v.mate?.act('cheer', 1.4); this.finish(); }
  override end(): void { this.hud.choices(null, '', () => {}); this.v.mateHome(); super.end(); }
}
