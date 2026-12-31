import * as THREE from 'three';
import { sfx, tone } from '../../../audio/sfx';
import type { Part } from '../../../game/types';
import type { Frame } from '../../../view/poses';
import { toyTown } from '../../../view/material';
import { blend, mold, rgb } from '../../drive/mesh';
import type { Person } from '../../person';
import type { Play } from '../../play';
import { C, S, seatIn, seatOut, type Knob, type Seat } from '../../rides/kit';
import { Glow, mix, soft } from '../nature';
import { FIRE, log, ROUND } from './build';

/** The fire: it burns all day. Marshmallows go from white to gold to brown to black, just as long as she likes. */
const SHADE: [number, string][] = [[0, '#fffaf0'], [0.3, '#fbe6bf'], [0.52, '#e9b368'], [0.74, '#b26f38'], [1, '#4a3230'], [1.3, '#332628']];
export const shade = (k: number): string => { for (let i = 1; i < SHADE.length; i++) { const [a, b] = [SHADE[i - 1]!, SHADE[i]!]; if (k <= b[0]) return blend(a[1], b[1], (k - a[0]) / (b[0] - a[0])); } return SHADE[5]![1]; };
const smore = (k: number, white: boolean): Part[] => [{ s: 'box', d: [0.15, 0.018, 0.13], p: [0, 0, 0], c: '#d9a55e', r: 0.006 }, { s: 'box', d: [0.13, 0.016, 0.115], p: [0, 0.018, 0], c: white ? '#fff0d0' : '#6b4028', r: 0.005 }, S(0.072, 0.034, 0.062, 0, 0.06, 0, shade(Math.max(0.12, k)), 12), S(0.022, 0.022, 0.016, 0.05, 0.036, 0.05, '#fffaf0', 6), { s: 'box', d: [0.15, 0.018, 0.13], p: [0, 0.088, 0], c: '#e0ae68', r: 0.006 }, ...[-1, 0, 1].map((i): Part => C(0.005, 0.003, i * 0.045, 0.106, 0.02, '#a8733c', 5))];
interface Toast { q: Person; seat: Seat; heat: number; down: number; want: number; stick: THREE.Mesh; mallow: THREE.Mesh; tip: THREE.Vector3; off: [number, number]; lit: number; flame: THREE.Mesh }
export class Fire {
  private flames: THREE.Mesh[] = []; private glow = new Glow(true); private puff = 0; private l: Toast[] = []; private hold = false; private stage: 'toast' | 'build' | 'eat' = 'toast'; on = false; private last = 0; made = 0;
  constructor(readonly g: Play) {
    const flame = (r: number, h: number, a: string, b: string): THREE.Mesh => g.add(new THREE.Mesh(mold((m) => { m.fade = 0; const n = 8; for (let i = 0; i < 5; i++) for (let j = 0; j < n; j++) { const P = (e: number, f: number): [number, number, number] => { const k = e / 5; const q = r * Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.84)) ** 0.8 * (1 - k * 0.35); const u = f / n * 2 * Math.PI; return [Math.sin(u) * q, h * k ** 0.9, Math.cos(u) * q * 0.8]; }; const c = blend(b, a, i / 4); m.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), c, 'glow'); } }).geometry(), toyTown)); for (const [r, h, a, b, x, z] of [[0.24, 0.62, '#ff7a35', '#ffb547', 0, 0], [0.15, 0.44, '#ff9a3c', '#ffd35c', -0.17, 0.08], [0.15, 0.4, '#ff8a3a', '#ffcf58', 0.17, 0.06], [0.12, 0.32, '#ffd76a', '#fff6cf', 0.02, 0.2]] as const) { const o = flame(r, h, a, b); o.position.set(FIRE[0] + x, 0.16, FIRE[2] + z); this.flames.push(o); } this.glow.add(FIRE[0], 0.62, FIRE[2] + 0.36, 1.9, '#ffa850'); this.glow.done(g);
  }
  private tune = (i: number) => (f: Frame): void => { const o = this.l[i]; if (!o) return; const a = f.arm[1]; const b = f.arm[0]; const e = this.stage === 'eat' && !i; if (e) return; a.h = [0.14, 0.62 + 0.05 * (1 - o.down), 0.27]; a.e = [0.9, -0.6, -0.4]; a.f = [-0.1, 0.1, 1]; a.n = [-0.9, 0, 0]; b.h = [0.1, 0.52, 0.22]; b.e = [0.9, -0.6, -0.3]; b.f = [-0.4, 0, 0.9]; b.n = [0, -1, 0]; };
  open(crew: Person[]): void {
    const { g } = this; const { w } = g; this.on = true; this.stage = 'toast'; this.hold = false; const at = [0, 2, 1]; this.l = [w.me, ...crew].map((q, i): Toast => { const [dx, dz, ry] = ROUND[at[i]!]!; const box = g.add(new THREE.Group()); const seat: Seat = { on: box, p: [FIRE[0] + dx + Math.sin(ry * Math.PI / 180) * 0.08, 0.415, FIRE[2] + dz + Math.cos(ry * Math.PI / 180) * 0.08], ry: i === 0 ? 34 : i === 1 ? -34 : 0, who: null }; seatIn(q, seat); q.doll.pose = 'sit'; q.doll.tune = this.tune(i); q.doll.fresh();
      const stick = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; log(m, [0, 0, -0.12], [0, 0, 1], 0.012, '#8a5f42', 5); }).geometry(), toyTown)); const mallow = g.add(new THREE.Mesh(mold((m) => { m.fade = 0; m.ball(0.075, 0.062, 0.07, 0, 0, 0, '#ffffff', 12, { kind: 'grass' }); }).geometry(), toyTown)); const flame = g.add(new THREE.Mesh(this.flames[1]!.geometry.clone(), toyTown)); flame.visible = false; return { q, seat, heat: 0, down: 0, want: i ? 0.4 + Math.random() * 0.4 : 0, stick, mallow, flame, lit: 0, tip: new THREE.Vector3(), off: [[-0.2, 0.12], [0.2, 0.1], [0.02, -0.12]][i] as [number, number] }; });
  }
  knobs(say: (pics: string[]) => void, ate: () => void): Knob[] {
    /* A double tap on the button before must not choose for her. */ let since = 0; const g = this.g; const me = (): Toast => this.l[0]!; const build = (white: boolean) => (): void => { if (this.stage !== 'build' || !this.on || performance.now() - since < 450) return; this.stage = 'eat'; const k = me().heat; sfx.drop(); me().mallow.visible = me().stick.visible = false; g.fx.hold({ parts: smore(k, white), sc: 1.7 }, 9); this.made++; g.later(1.5, () => sfx.munch()); say(['ms-smore', 'heart']); ate(); g.later(3.4, () => { if (this.on && this.stage === 'eat') this.fresh(); }); };
    return [
      { pic: 'ms-mallow', label: 'Hold to toast', big: true, gone: () => this.stage !== 'toast', hold: (v) => { this.hold = v; }, lit: () => this.hold },
      { pic: 'ms-smore', label: 'Make it', gone: () => this.stage !== 'toast' || me().heat < 0.12, tap: () => { this.hold = false; if (me().lit > 0) { this.blow(); return; } this.stage = 'build'; since = performance.now(); sfx.pop(); } },
      { pic: 'ms-puff', label: 'Blow', gone: () => this.stage !== 'toast' || me().lit <= 0, tap: () => this.blow() },
      { pic: 'ms-choc', label: 'Dark', big: true, gone: () => this.stage !== 'build', tap: build(false) }, { pic: 'ms-white', label: 'White', big: true, gone: () => this.stage !== 'build', tap: build(true) },
    ];
  }
  private blow(): void { const o = this.l[0]!; if (o.lit <= 0) return; o.lit = 0; sfx.whoosh(); sfx.giggle(); this.g.fx.burst(o.tip.clone(), { n: 12, cols: ['#d8d4dc', '#f2eef2'], up: 1, out: 0.5, fall: -0.2, size: 0.16, secs: 1.4, soft: true }); this.g.w.say(this.g.w.me, ['laugh'], 1.4); }
  private fresh(): void { const o = this.l[0]!; o.heat = o.lit = o.down = 0; this.hold = false; this.stage = 'toast'; o.mallow.visible = o.stick.visible = true; this.g.w.me.doll.give(null); this.g.w.me.doll.pose = 'sit'; sfx.pop(); }
  /** Away while she is up on the mountain. */
  show(on: boolean): void { for (const o of this.flames) o.visible = on; this.glow.hide(!on); }
  press(on: boolean): void { if (this.stage === 'toast') this.hold = on; }
  get heat(): number { return this.stage === 'toast' ? Math.min(1, this.l[0]?.heat ?? 0) : 1; }
  close(): void { const { w } = this.g; this.on = false; w.me.doll.give(null); this.l.forEach((o, i) => { o.q.doll.tune = null; seatOut(w, o.seat, [FIRE[0] + [-0.3, 1.2, 2.2][i]!, -1.15]); o.q.stand(); o.q.doll.seated = false; o.q.doll.pose = 'idle'; o.q.doll.fresh(); this.g.drop(o.stick); this.g.drop(o.mallow); this.g.drop(o.flame); this.g.drop(o.seat.on); }); this.l = []; }
  step(dt: number, t: number): void {
    const low = this.on ? 0.78 : 1; this.flames.forEach((o, i) => { o.scale.set(1 + 0.1 * Math.sin(t * 7 + i * 2), low * (1 + 0.16 * Math.sin(t * 9 + i * 1.7) + 0.1 * Math.sin(t * 14.3 + i)), 1); o.rotation.y = t * (0.6 + i * 0.2) + i; o.rotation.z = Math.sin(t * 5 + i * 2) * 0.09; }); this.glow.step(); if ((this.puff -= dt) < 0 && Math.abs(this.g.w.me.x - FIRE[0]) < 12) { this.puff = 0.35 + Math.random() * 0.4; this.g.fx.burst([FIRE[0] + (Math.random() - 0.5) * 0.3, 0.7, FIRE[2]], { n: 1, cols: ['#ffb54a', '#ff8a3c'], up: 1.6, out: 0.25, fall: -0.3, size: 0.05, secs: 1.5 }); } if (!this.on) return;
    if (this.hold && (this.last -= dt) < 0) { this.last = 0.22; tone(160 + Math.random() * 90, 120, 0.08, 0.012, 'sawtooth'); }
    this.l.forEach((o, i) => { const hold = i ? o.heat < o.want : this.hold && this.stage === 'toast'; o.down += ((hold ? 1 : 0) - o.down) * Math.min(1, dt * 5); const near = soft(0.6, 1, o.down); const was = o.heat; o.heat = Math.min(1.3, o.heat + near * dt * (i ? 0.06 : 0.17)); if (!i) for (const s of [0.3, 0.52, 0.74]) if (was < s && o.heat >= s) { const f = 520 + s * 500; tone(f, f, 0.3, 0.05); } if (!i && was < 1 && o.heat >= 1) { o.lit = 1; sfx.whoosh(); this.g.w.say(this.g.w.me, ['ms-fire', '!'], 1.6); }
      o.tip.set(FIRE[0] + o.off[0], 0.72 + 0.34 * (1 - o.down) + 0.012 * Math.sin(t * 2 + i), FIRE[2] + o.off[1]); o.q.doll.wrists(A, B); o.stick.position.copy(B); o.stick.lookAt(o.tip); o.stick.scale.z = Math.max(0.1, B.distanceTo(o.tip)); o.mallow.position.copy(o.tip); o.mallow.rotation.set(0.3, t * 0.9 * o.down, 0.2); o.flame.visible = o.lit > 0 && o.mallow.visible; if (o.flame.visible) { o.flame.position.copy(o.tip).y -= 0.03; o.flame.scale.set(0.7, 0.6 + 0.12 * Math.sin(t * 17), 0.7); }
      const c = o.mallow.geometry.attributes.color as THREE.BufferAttribute; const p = o.mallow.geometry.attributes.position!; const [a, b] = [rgb(shade(o.heat)), rgb(shade(o.heat * 0.72))]; for (let v = 0; v < c.count; v++) { const k = 0.5 + 0.5 * Math.sin(p.getX(v) * 60 + p.getY(v) * 40); const q = mix(b, a, k); for (let e = 0; e < 3; e++) (c.array as Uint8Array)[v * c.itemSize + e] = q[e]!; } c.needsUpdate = true; });
  }
}
const A = new THREE.Vector3(); const B = new THREE.Vector3();
