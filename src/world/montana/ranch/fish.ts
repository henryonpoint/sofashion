import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import { mold } from '../../drive/mesh';
import { low, upright, v3, type Focus, type Kit } from '../../campus/kit';
import { snap, type Knob } from '../../rides/kit';
import { Cord, Swing } from './cord';
import { dry } from './gear';
import { CAST } from './scene';
import { LEVEL } from './land';
import { Trout, TROUT } from './trout';
import type { Frame } from '../../../view/poses';

/** Fly fishing from the gravel spit. Hold, and the rod goes back; let go, and the line rolls out over the water. A trout always comes. It is held with wet hands for one photo, and goes back into the river. */
const { sin, cos, min, max, PI } = Math; const ease = (dt: number, k: number): number => 1 - Math.exp(-dt * k); const FACE = 62; const F = FACE * PI / 180; const AHEAD = v3(sin(F), 0, cos(F));
type Now = 'ready' | 'back' | 'cast' | 'float' | 'bite' | 'play' | 'show' | 'free';
export class Fishing {
  now: Now = 'ready'; private t = 0; private a = 58; private want = 58; private bend = 0; private rod: Cord | null = null; private line: Cord | null = null; private swing: Swing | null = null; private grip: THREE.Mesh | null = null; private fly: THREE.Mesh | null = null; private at = v3(0, 0, 0); private len = 2; private fish: Trout | null = null; private near = 0; private auto = false; private reel = 0; private tick = 0; private urls: string[] = []; private met: number[] = []; private leap = 0; private from = v3(0, 0, 0); private last = 0; private on = false; private wave = 0;
  private hand = v3(0, 0, 0); private left = v3(0, 0, 0); private dir = v3(0, 1, 0); private tip = v3(0, 0, 0); private hush = 0; private fresh = true;
  constructor(readonly k: Kit, readonly done: () => void, readonly show: (urls: string[]) => void) {}
  private wide(): Focus { const u = upright(); const n = this.k.w.life.meeting.mates.length; return { at: v3(CAST[0] + (u ? (n ? 0.8 : 1.15) : 2.1), u ? 1.7 : 1.05, -2.9), tall: u ? 6.8 : 3.9, wide: u ? (n ? 3.8 : 3.1) : 6.2, yaw: 0, pitch: u ? 5 : 4, clear: 4, ease: 2.6, far: 1500 }; }
  private close(): Focus { const u = upright(); return { at: v3(CAST[0] - 0.02, u ? 0.95 : 0.86, -2.0), tall: u ? 3 : 1.75, wide: u ? 1.7 : 2.6, yaw: 8, pitch: 6, clear: 2.4, ease: 3, far: 1500 }; }
  open(): void {
    const { k } = this; const { w, g } = k; if (k.act || w.busy) return;
    const ok = k.open({ view: this.wide(), knobs: this.knobs(), pals: [[CAST[0] - 0.72, -1.75, 48], [CAST[0] + 1.35, -0.85, -50]], step: (dt, t) => this.step(dt, t), down: () => { if (this.now === 'ready') this.back(); else if (this.now === 'play') this.reel = 1.2; }, drag: (_p, dx) => { if (this.now === 'back') this.want = max(96, min(138, this.want - dx * 0.25)); if (this.now === 'play') this.reel = 1.2; }, up: () => { if (this.now === 'back' && !this.auto) { if (this.t > 0.45) this.forward(); else this.auto = true; } }, end: () => this.end() });
    if (!ok) return; this.on = this.fresh = true; w.me.put([CAST[0], -2.15], FACE); this.urls = []; this.met = []; this.now = 'ready'; this.a = this.want = 58; w.me.doll.give(null);
    this.rod = new Cord(g, 12, (u) => 0.0125 - 0.0095 * u, (u) => (u < 0.03 ? '#3a4152' : Math.floor(u * 12) % 4 === 3 ? '#e2574c' : '#c07b45'), 6); this.line = new Cord(g, 30, () => 0.0052, () => '#ffd34a', 3); this.swing = new Swing(this.line); this.grip = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.cyl(0.019, 0.017, 0.24, 0, -0.1, 0, '#e8c79a', 8); m.cyl(0.016, 0.016, 0.06, 0, -0.16, 0, '#3f8a94', 8); m.ball(0.022, 0.05, 0.05, 0.03, -0.12, 0, '#3f8a94', 10); m.ball(0.026, 0.03, 0.03, 0.032, -0.12, 0, '#ffd98a', 9); }).geometry(), dry)); this.grip.frustumCulled = false;
    this.fly = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.ball(0.018, 0.018, 0.034, 0, 0, 0, '#e2574c', 7); m.ball(0.03, 0.012, 0.012, 0, 0.012, 0.012, '#fff3dc', 6); m.ball(0.01, 0.01, 0.03, 0, 0.004, -0.04, '#ffb03a', 5); }).geometry(), dry)); this.fly.frustumCulled = false; w.me.doll.tune = (f, t) => this.pose(f, t); this.at.set(CAST[0] + 0.9, 0.4, -1.8); this.hands(0); this.swing.lay(this.tip, this.at); this.len = 1.7; w.say(w.me, ['mr-rod', 'mr-fish', 'heart'], 2.2);
  }
  private knobs(): Knob[] {
    const { w } = this.k; return [
      { pic: 'mr-rod', label: 'Cast', big: true, gone: () => !['ready', 'back', 'cast'].includes(this.now), tap: () => { if (this.now === 'ready') { this.back(); this.auto = true; } } }, { pic: 'mr-reel', label: 'Reel in', big: true, gone: () => !['bite', 'play'].includes(this.now), hold: (on) => { this.reel = on ? 1e9 : 0; } },
      { pic: 'camera', label: 'Photo', gone: () => this.now !== 'show', tap: () => this.photo() }, { pic: 'mr-free', label: 'Let go', big: true, gone: () => this.now !== 'show', tap: () => { if (this.now === 'show' && this.t > 0.6) { this.to('free'); sfx.splash(); w.say(w.me, ['heart', 'mr-free'], 2); } } }
    ];
  }
  private to(n: Now): void { this.now = n; this.t = 0; }
  private back(): void { this.to('back'); this.auto = false; this.want = 118; sfx.whoosh(); }
  private forward(): void { this.to('cast'); this.want = 34; sfx.whoosh(); const u = upright(); const far = min(1, this.t + (this.a - 80) / 50); this.at.set(CAST[0] + (u ? 1.9 : 3.1) + far * (u ? 0.35 : 0.9), LEVEL + 0.02, -3.0 - Math.random() * 1.4); this.swing!.push(v3(AHEAD.x, 0.12, AHEAD.z - 0.5), (q) => 0.05 + 0.05 * q); }
  private photo(): void { const { w } = this.k; if (this.hush > 0) return; this.hush = 0.8; const { x, z } = w.me; if (this.urls.length > 3) this.urls.shift(); this.urls.push(snap(w, { at: [x + 0.02, 0.93, z + 0.1], tall: 1.75, wide: 0, yaw: 8, pitch: 5, clear: 2.4 })); sfx.camera(); }
  /** How she stands with the rod, and how she holds the fish. */
  private pose(f: Frame, t: number): void {
    const [L, R] = f.arm; const n = this.now; if (n === 'show' || (n === 'free' && this.t < 0.7)) {
      const down = n === 'free' ? min(1, this.t * 2) : 0; for (const [i, a] of f.arm.entries()) { a.h = [0.15, 0.73 - down * 0.2 + sin(t * 1.6) * 0.004, 0.285 + down * 0.07]; a.e = [0.85, -0.7, -0.3]; a.f = [-0.45, 0.1, 0.85]; a.n = [0, 1, 0.1]; void i; } f.r.spine = [0.05 + down * 0.3, 0, 0]; f.r.head = [0.1 + down * 0.1, sin(t * 0.8) * 0.12, 0.05]; return;
    }
    const k = (this.a - 34) / 84; const b = this.bend; R.h = [0.21 - 0.02 * k, 0.8 + 0.24 * k + b * 0.05, 0.27 - 0.2 * k]; R.e = [0.8, -0.8, -0.25]; R.f = [-0.1, 0.4, 0.9]; R.n = [-1, 0, 0]; const pull = n === 'play' ? sin(t * 9) * 0.03 : 0; L.h = [0.1, 0.72 - pull, 0.24 + pull * 0.6]; L.e = [0.9, -0.6, -0.3]; L.f = [-0.6, 0.1, 0.8]; L.n = [0, -1, 0.1];
    f.r.chest = [0.02 - 0.05 * k - b * 0.09, -0.08, 0]; f.r.hips = [-b * 0.04, 0, 0]; f.leg[0].p = [0.03, 0, 0.09]; f.leg[1].p = [0.03, 0, -0.05]; f.r.head = [n === 'float' ? 0.08 : -0.03, sin(t * 0.5) * 0.05, 0.03];
  }
  /** Where the rod is: in her right hand, leaning back or forward in the direction she looks. */
  private hands(dt: number): void {
    const { me } = this.k.w; me.doll.wrists(this.left, this.hand); this.a += (this.want - this.a) * (dt ? ease(dt, this.now === 'cast' ? 9 : 4.5) : 1); const r = this.a * PI / 180; this.dir.set(AHEAD.x * cos(r) + 0.1, sin(r), AHEAD.z * cos(r)).normalize(); const { pts } = this.rod!; const to = this.swing ? this.line!.pts[4]! : this.hand; const D = v3(0, 0, 0).copy(to).sub(this.hand); D.addScaledVector(this.dir, -D.dot(this.dir)); if (D.lengthSq() > 1e-4) D.normalize(); const flex = this.bend * 0.75 + (this.now === 'cast' || this.now === 'back' ? Math.abs(this.want - this.a) / 200 : 0.05);
    pts.forEach((p, i) => { const u = i / (pts.length - 1); p.copy(this.hand).addScaledVector(this.dir, u * 2.05 * (1 - flex * u * u * 0.22)).addScaledVector(D, flex * u * u * 1.15); }); this.tip.copy(pts[pts.length - 1]!); this.grip!.position.copy(this.hand); this.grip!.quaternion.setFromUnitVectors(v3(0, 1, 0), this.dir); this.rod!.draw();
  }
  private ring(x: number, z: number, n: number, up = 1): void { this.k.g.fx.burst([x, LEVEL + 0.05, z], { n, up: 1.6 * up, out: 0.9 * up, fall: 6, secs: 0.7, size: 0.05, cols: ['#ffffff', '#d8f3fb', '#a5dff0'], soft: true }); }
  private hook(): void { const i = this.met.length < TROUT.length ? (() => { let n = 0; do n = Math.floor(Math.random() * TROUT.length); while (this.met.includes(n)); return n; })() : Math.floor(Math.random() * TROUT.length); this.fish?.off(); this.fish = new Trout(this.k.g, TROUT[i]!); this.fish.wag = 1.2; this.last = i; this.near = 0; this.leap = 0; this.from.copy(this.at); }
  /** The second friend sits in the grass and watches. */
  private rest(): void { for (const m of this.k.w.life.meeting.mates) { const q = m.n.p; if (m.k % 2 === 1 && !q.walking && !q.sitting && q.x > CAST[0] + 0.7) { q.sit([q.x, 0.03, q.z], -55, 'float'); q.doll.tune = low; } } }
  private step(dt: number, t: number): void { this.rest();
    if (!this.on || !dt) return; const { w } = this.k; const { me } = w; this.t += dt; this.hush = max(0, this.hush - dt); const n = this.now; const held = n === 'show' || n === 'free'; this.rod!.o.visible = this.line!.o.visible = this.grip!.visible = !held; this.fly!.visible = !held && n !== 'play';
    if (n !== 'play' && n !== 'bite') this.bend *= Math.exp(-dt * 5); let end: THREE.Vector3 | null = null; let pull = 1;
    if (n === 'ready') { this.want = 58; this.len += (1.7 - this.len) * ease(dt, 2); }
    if (n === 'back') { this.len = min(4.4, this.len + dt * 3.2); if (this.auto && this.t > 0.95) this.forward(); }
    if (n === 'cast') { const far = this.at.distanceTo(this.tip); this.len = min(far * 1.04 + 0.1, this.len + dt * 6); const q = min(1, this.t / 1.15); end = this.at.clone().setY(this.at.y + (1 - q) * 1.5); pull = q < 1 ? 0.03 + q * q * 0.35 : 1; if (this.t > 0.7) this.want = 48; if (q >= 1) { this.to('float'); this.wave = 1.6 + Math.random() * 1.6; sfx.drop(); this.ring(this.at.x, this.at.z, 7, 0.6); } }
    if (n === 'float') { this.want = 46; this.at.x += dt * 0.16; this.at.y = LEVEL + 0.02 + sin(t * 2.4) * 0.012; end = this.at; this.len = this.at.distanceTo(this.tip) * 1.07; if (this.t > this.wave) { this.hook(); this.to('bite'); sfx.splash(); this.ring(this.at.x, this.at.z, 22); w.say(me, ['mr-fish', 'wow'], 1.5); me.doll.lookAt(this.at); } }
    if (n === 'bite' || n === 'play') {
      if (n === 'bite' && this.t > 0.6) this.to('play'); this.want = 74; this.bend += (0.85 + sin(t * 7) * 0.1 - this.bend) * ease(dt, 6); this.reel = max(0, this.reel - dt); this.near += dt * (this.reel > 0 ? 0.2 : 0.06); if (this.reel > 0 && (this.tick -= dt) < 0) { this.tick = 0.11; tone(1500, 1400, 0.018, 0.02, 'square'); }
      const shore = v3(CAST[0] + 1.35, LEVEL, -2.55); const s = min(1, this.near); const p = this.at.lerpVectors(this.from, shore, s); p.x += sin(t * 1.7) * 0.5 * (1 - s); p.z += cos(t * 1.25) * 0.4 * (1 - s); const f = this.fish!; let y = -0.09; if (this.leap === 0 && this.near > 0.34) { this.leap = 0.01; sfx.splash(); this.ring(p.x, p.z, 26, 1.3); } if (this.leap > 0 && this.leap < 1) { this.leap = min(1, this.leap + dt / 0.95); y = 1.02 * 4 * this.leap * (1 - this.leap) - 0.09; if (this.leap >= 1) { sfx.splash(); this.ring(p.x, p.z, 26, 1.2); } }
      const air = this.leap > 0 && this.leap < 1; f.o.position.set(p.x, LEVEL + y, p.z); f.o.rotation.set(air ? -1.1 + this.leap * 2.2 : 0.05, -PI / 2 + sin(t * 1.7) * 0.5, air ? 0.5 : 0, 'YXZ'); f.o.scale.setScalar(1.15); f.step(dt, air ? 20 : 12); p.y = LEVEL + y; end = p.clone(); this.len = p.distanceTo(this.tip) * 1.005; if (this.near >= 1) this.land();
    }
    if (held) this.keep(dt, t);
    if (this.on && !held) { this.hands(dt); if (this.fresh) { this.fresh = false; this.at.copy(this.tip).add(v3(0.2, -1.4, 0.1)); this.swing!.lay(this.tip, this.at); } this.swing!.step(dt, this.tip, this.len, end, pull, n === 'back' || n === 'cast' ? 0.12 : LEVEL + 0.01, n === 'back' || n === 'cast' ? 1.4 : 3.6); this.line!.draw(); const l = this.line!.pts; this.fly!.position.copy(l[l.length - 1]!); }
  }
  private land(): void { const { w } = this.k; this.to('show'); sfx.splash(); this.ring(CAST[0] + 0.9, -2.3, 24); w.me.faceAngle(8); w.me.doll.lookAt(null); this.k.look(this.close()); w.say(w.me, [`mr-${TROUT[this.last]!.id}`, 'heart'], 3); if (!this.met.includes(this.last)) this.met.push(this.last); this.k.hud.count(TROUT.map((_, i) => (i < this.met.length ? 1 : 0)), 'mr-fish'); for (const q of this.k.guests) q.act('cheer', 1.8); sfx.star(); this.done(); }
  private keep(dt: number, t: number): void {
    const { me } = this.k.w; const f = this.fish; if (!f) return; me.doll.wrists(this.left, this.hand); const mid = v3(0, 0, 0).addVectors(this.left, this.hand).multiplyScalar(0.5);
    if (this.now === 'show') { f.wag = 0.35 + 0.35 * max(0, sin(t * 1.3)); f.o.position.copy(mid).add(v3(0.01, 0.062, 0.02)); f.o.rotation.set(0.06, 8 * PI / 180 - PI / 2, 0, 'YXZ'); f.o.scale.setScalar(1.12); f.step(dt, 7); return; }
    // Off it goes: down to the water, a flick of the tail, and away.
    const u = this.t; if (u < 0.55) { f.o.position.copy(mid).add(v3(0, 0.05, 0.02)); f.step(dt, 9); return; } if (u < 0.6) this.k.look(this.wide()); const q = min(1, (u - 0.55) / 1.9); const a = v3(CAST[0] + 0.1, 0.35, -1.8); const b = v3(CAST[0] + 1.6, LEVEL - 0.06, -2.7); const c = v3(CAST[0] + 6, LEVEL - 0.4, -6.5); const h = min(1, q * 2.4); if (h < 1) f.o.position.lerpVectors(a, b, h).setY(a.y + (b.y - a.y) * h * h + sin(h * PI) * 0.35); else f.o.position.lerpVectors(b, c, (q - 0.42) / 0.58); if (h >= 1 && f.wag < 1) { f.wag = 1.4; sfx.splash(); this.ring(b.x, b.z, 26); } f.o.rotation.set(0, h < 1 ? -PI / 2 + h * PI : 2.2, 0, 'YXZ'); f.step(dt, 18);
    if (q >= 1) { f.off(); this.fish = null; me.faceAngle(FACE); this.to('ready'); this.a = this.want = 58; this.len = 1.7; this.hands(0); this.at.copy(this.tip).add(v3(0.2, -1.4, 0.1)); this.swing!.lay(this.tip, this.at); }
  }
  private end(): void { const { g, w } = this.k; for (const m of w.life.meeting.mates) { m.n.p.stand(); m.n.p.doll.tune = null; } this.on = false; this.fish?.off(); this.fish = null; for (const o of [this.rod?.o, this.line?.o, this.grip, this.fly]) g.drop(o); this.rod = this.line = this.swing = this.grip = this.fly = null; const l = this.urls; this.urls = []; w.me.put([CAST[0] - 0.4, -1.6], 0); if (l.length) this.show(l); }
}
