import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import type { CarLook } from '../../game/cars';
import type { Part } from '../../game/types';
import { buildCar, type CarView } from '../../view/cars';
import { buildProp } from '../../view/build';
import type { Touch } from '../../view/stage';
import { world as light } from '../../view/material';
import type { Play } from '../play';
import { CarMask } from './mask';
import type { CarStage } from './stage';

const E = new THREE.Vector3(); const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
const CAN = (c: string): Part[] => [{ s: 'cyl', d: [0.09, 0.27], p: [0, -0.34, 0], c, n: 18, f: 'gloss' }, { s: 'cyl', d: [0.093, 0.09], p: [0, -0.26, 0], c: '#fff6ec', n: 18 }, { s: 'dome', d: [0.09, 0.05, 0.09], p: [0, -0.07, 0], c: '#d5dae4', n: 14 }, { s: 'cyl', d: [0.026, 0.05], p: [0, -0.03, 0], c: '#463a5c', n: 10 }, { s: 'box', d: [0.02, 0.018, 0.03], p: [0, -0.005, -0.03], c: '#fff6ec', r: 0 }];
const SPONGE: Part[] = [{ s: 'box', d: [0.3, 0.12, 0.2], p: [0, -0.06, 0.04], c: '#ffd36b', r: 0.05 }, { s: 'box', d: [0.302, 0.045, 0.202], p: [0, 0.03, 0.04], c: '#ff8fb8', r: 0.02 }];
const NOZZLE: Part[] = [{ s: 'cyl', d: [0.045, 0.3, 0.03], p: [0, -0.15, 0.1], e: [-90, 0, 0], c: '#ffc23c', n: 14 }, { s: 'cyl', d: [0.05, 0.05], p: [0, -0.02, 0.2], e: [-90, 0, 0], c: '#ff6a92', n: 14 }, { s: 'tube', d: [0.035], pts: [[0, 0, 0.25], [0.04, -0.08, 0.42], [0.16, -0.5, 0.55], [0.2, -1.4, 0.6]], c: '#5fc7c0', n: 8 }];
export type HandStep = 'spray' | 'foam' | 'rinse' | 'done';
/** Things she does to the car with her own finger: spray it a new color, or soap it and rinse it until it shines. Nothing can go wrong: what is left over at the end does itself. */
export class CarHand {
  step: HandStep = 'done'; share = 0; private mask: CarMask | null = null; private ghost: CarView | null = null; private tool: THREE.Group | null = null; private down = false; private at: Touch | null = null; private wet = 0; private quiet = 0; private shine = -9; private foam: THREE.InstancedMesh | null = null; private blobs: { p: THREE.Vector3; k: number; to: number; r: number }[] = []; private closing = false; private col = '#ffffff'; private hinted = 0;
  constructor(readonly g: Play, readonly stage: CarStage, readonly say: (step: HandStep, share: number) => void) { g.p.each((dt) => this.each(dt)); g.p.leave(() => this.stop()); }
  get on(): boolean { return this.mask !== null; }
  private hold(parts: Part[]): void { this.g.drop(this.tool); this.tool = this.g.make(parts); this.tool.visible = false; }
  private open(): CarMask { this.stop(); const c = this.stage.car!; const m = this.mask = new CarMask(c.group, c.size[0] + 0.3, c.size[1] + 0.25); this.share = 0; this.closing = false; this.shine = -9; this.quiet = 0; return m; }
  /** Spray the car. `next` is how it will look. */
  spray(next: CarLook, c: string): void {
    const s = this.stage; if (!s.car || !s.look) return; this.col = c; const lit = this.on && this.step === 'spray' && this.ghost; if (lit) { this.ghost!.restyle(next); this.mask!.wear(this.ghost!.group, 'in'); this.hold(CAN(c)); this.next = next; return; }
    const m = this.open(); this.step = 'spray'; this.next = next; this.ghost = buildCar(s.model, next); this.ghost.roof(next.down, true); s.car.group.add(this.ghost.group); m.wear(s.car.group, 'out'); m.off(this.ghost.group); m.wear(this.ghost.group, 'in'); this.hold(CAN(c)); this.say('spray', 0);
  }
  private next: CarLook | null = null;
  wash(): void {
    const s = this.stage; if (!s.car) return; const m = this.open(); this.step = 'foam'; m.wear(s.car.group, 'wash'); m.u.gmDirt.value = 0; const o = buildProp({ parts: [{ s: 'ball', d: [1, 1, 1], c: '#ffffff', n: 8 }] }); const q = o.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; this.foam = new THREE.InstancedMesh(q.geometry, q.material, 260); this.foam.count = 0; this.foam.frustumCulled = false; s.car.group.add(this.foam); this.blobs = []; this.hold(SPONGE); this.say('foam', 0);
  }
  press(p: Touch): void { this.down = true; this.at = p; }
  move(p: Touch): void { this.at = p; }
  lift(): void { this.down = false; }
  /** The rest does itself. */
  finish(): void { if (this.on && !this.closing && this.step !== 'done') { this.closing = true; sfx.whoosh(); } }
  private each(dt: number): void {
    const m = this.mask; const s = this.stage; if (!m || !s.car) return; m.step(); if (this.step !== 'done') m.u.gmDirt.value = Math.min(1, m.u.gmDirt.value + dt * 1.4); s.still = 0;
    if (this.shine > -8) { this.shine += dt * 3.4; m.u.gmShine.value = this.shine; if (this.shine > s.size[0]) { this.stop(); return; } }
    this.bubbles(dt); this.quiet += dt; if (this.step === 'done') return; const ch = this.step === 'rinse' ? 1 : 0;
    if (this.closing) { const a = m.flow(ch, dt * 1.5); if (ch) for (const b of this.blobs) b.to = 0; if (a) { this.closing = false; this.over(); } return; }
    const hit = this.down && this.at ? s.touch(this.at) : null; const t = this.tool; if (t) { const show = !!hit; t.visible = show; if (hit) { E.copy(s.w.cam.position).sub(hit.at).normalize(); t.position.copy(hit.at).addScaledVector(E, this.step === 'foam' ? 0.16 : 0.55); t.position.y += this.step === 'foam' ? 0 : -0.02; t.lookAt(s.w.cam.position); if (this.step === 'foam') t.rotateZ(Math.sin(performance.now() / 90) * 0.18); } }
    if (!hit) { if (this.quiet > 3.2 && (this.hinted -= dt) < 0) { this.hinted = 1.3; const b = m.bare(ch); if (b) { E.set(s.size[2] / 2, b[1], b[0]); s.car.group.localToWorld(E); this.g.fx.burst(E, { n: 1, up: 0, out: 0, fall: 0, secs: 1, size: 0.34, cols: ['#ffffff'], ring: true }); } } return; }
    this.quiet = 0; this.wet -= dt; const beat = this.wet <= 0; const { z, y, x } = hit; const big = Math.max(1, s.size[0] / 4.3);
    if (this.step === 'spray') { m.dab(z, y, 0.42 * big, dt * 5.5); if (beat) { this.wet = 0.05; E.copy(hit.at).addScaledVector(hit.n, 0.1); this.g.fx.burst(E, { n: 3, up: 0.5, out: 0.9, fall: 0.6, secs: 0.4, size: 0.055, cols: [this.col, this.col, '#ffffff'] }); } }
    else if (this.step === 'foam') { m.dab(z, y, 0.4 * big, dt * 6); if (beat) { this.wet = 0.055; for (const k of [1, -1]) if (this.blobs.length < 258) this.blobs.push({ p: new THREE.Vector3((x + (Math.random() - 0.5) * 0.16) * k + hit.n.x * 0, y + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.34), k: 0, to: 1, r: 0.05 + Math.random() * 0.075 }); if (Math.random() < 0.3) this.g.fx.burst(hit.at, { n: 1, up: 1, out: 0.5, fall: -0.4, secs: 1.6, size: 0.1, cols: ['#ffffff', '#dff5ff'], ring: true }); } }
    else { m.dab(z, y, 0.46 * big, dt * 7, 1); m.dab(z, y, 0.46 * big, dt * 7, 0, true); for (const b of this.blobs) if (b.to && Math.hypot(b.p.z - z, b.p.y - y) < 0.42 * big) b.to = 0; if (beat) { this.wet = 0.04; E.copy(hit.at).addScaledVector(hit.n, 0.08); this.g.fx.burst(E, { n: 4, up: 1.5, out: 1.4, fall: 6, secs: 0.45, size: 0.06, cols: ['#bfeaff', '#ffffff', '#8fd6f5'] }); } }
    this.hum -= dt; if (this.hum <= 0) { this.hum = this.step === 'foam' ? 0.5 : 0.42; if (this.step === 'spray') sfx.steam(); else if (this.step === 'foam') sfx.bubbles(); else sfx.water(); }
    const share = m.share(ch); if (Math.abs(share - this.share) > 0.012) { this.share = share; this.say(this.step, Math.min(1, share / 0.9)); } if (share > 0.9) this.closing = true;
  }
  private hum = 0;
  private over(): void {
    const s = this.stage; const m = this.mask!; if (this.step === 'foam') { this.step = 'rinse'; this.share = 0; this.hold(NOZZLE); sfx.ding(); this.say('rinse', 0); this.hinted = 0; return; }
    if (this.step === 'spray' && this.next) { s.car!.group.remove(this.ghost!.group); this.ghost!.dispose(); this.ghost = null; m.off(s.car!.group); s.restyle(this.next); m.wear(s.car!.group, 'wash'); m.fill(0, 0); m.fill(1, 1); } else m.fill(0, 0);
    this.step = 'done'; this.g.drop(this.tool); this.tool = null; m.u.gmDirt.value = 0; this.shine = -s.size[0] / 2 - 0.6; s.face(38); s.bounce(); sfx.star(); const [x, y, z] = s.pos; for (let i = 0; i < 5; i++) this.g.later(0.15 + i * 0.16, () => { const a = (i / 4 - 0.5) * s.size[0] * 0.8; this.g.fx.burst([x + a, y + s.rise + s.size[1] * (0.5 + 0.3 * (i % 2)), z + 0.9], { n: 7, up: 0.8, out: 0.7, fall: 0.6, secs: 0.8, size: 0.09, cols: ['#ffffff', '#fff1b8', '#ffe08a'] }); if (i % 2 === 0) sfx.sparkle(); }); this.say('done', 1);
  }
  private bubbles(dt: number): void {
    const f = this.foam; if (!f) return; let n = 0; const time = light.uTime.value; for (const b of this.blobs) { b.k += (b.to - b.k) * Math.min(1, dt * (b.to ? 9 : 7)); if (b.to && this.step !== 'rinse') b.p.y -= dt * 0.012; const r = b.r * b.k * (1 + Math.sin(time * 3 + b.p.z * 9) * 0.05); if (r < 0.004) continue; f.setMatrixAt(n++, M.compose(V.copy(b.p), Q, S.setScalar(r))); } f.count = n; f.instanceMatrix.needsUpdate = true; if (!this.blobs.some((b) => b.to || b.k > 0.03)) this.blobs = [];
  }
  /** Everything put away. The car keeps what was finished. */
  stop(): void {
    const s = this.stage; const m = this.mask; if (this.foam) { this.foam.removeFromParent(); this.foam.geometry.dispose(); this.foam.dispose(); this.foam = null; } this.blobs = []; if (this.ghost) { this.ghost.group.removeFromParent(); this.ghost.dispose(); this.ghost = null; } this.g.drop(this.tool); this.tool = null; if (m) { if (s.car) m.off(s.car.group); m.dispose(); this.mask = null; } this.step = 'done'; this.down = false;
  }
}
