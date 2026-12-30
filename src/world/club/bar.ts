import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { kit } from '../../game/guys';
import type { Part } from '../../game/types';
import type { Person } from '../person';
import type { Play } from '../play';
import { C, Hud, O, S } from '../rides/kit';
import type { Place, World } from '../world';
import { spot } from './hall';
import './club.css';
import type { Room } from './room';
import type { Troupe } from './people';
import { Dancer } from './moves';

interface Fruit { id: string; name: string; col: string; pic: string; at: [number, number] }
const FRUIT: Fruit[] = [{ id: 'berry', name: 'Strawberry', col: '#ff4f78', pic: 'cb-berry', at: [-0.64, 0.13] }, { id: 'mango', name: 'Mango', col: '#ffab2e', pic: 'cb-mango', at: [-0.52, 0.14] }, { id: 'kiwi', name: 'Kiwi', col: '#7fd64a', pic: 'cb-kiwi', at: [-0.58, 0.03] }, { id: 'blue', name: 'Blueberry', col: '#7a6bff', pic: 'cb-blue', at: [-0.56, 0.1] }];
const RY = -60 * Math.PI / 180;
/** How the colors of the fruit become one. Bright, whatever goes in. */
export function blendOf(cols: readonly string[]): string { const a = new THREE.Color(0, 0, 0); const c = new THREE.Color(); for (const q of cols) a.add(c.set(q)); a.multiplyScalar(1 / Math.max(1, cols.length)); const h = { h: 0, s: 0, l: 0 }; a.getHSL(h); return `#${a.setHSL(h.h, Math.max(0.72, h.s), Math.max(0.6, h.l)).getHexString()}`; }
const glass = (col: string, top: string): Part[] => [C(0.042, 0.13, 0, -0.05, 0, col, 12, { d: [0.034, 0.13, 0.044], g: 'glow' }), S(0.043, 0.02, 0.043, 0, 0.072, 0, top, 10, { g: 'glow' }), { s: 'cyl', d: [0.05, 0.16, 0.052], p: [0, -0.06, 0], c: '#ffffff', n: 14, g: 'glass' }, C(0.006, 0.2, 0.014, -0.02, 0, '#fff', 5, { e: [0, 0, -13] }), O(0.026, 0.009, -0.045, 0.085, 0, '#ffd45e', 12), S(0.02, 0.02, 0.008, -0.045, 0.065, 0, '#ffe9a0', 8)];

class BarHud extends Hud { constructor(host: HTMLElement) { super(host); this.el.classList.add('cbb'); } }
/** The juice bar. The juice maker catches the fruit she picks, shakes along with the music and hands over a drink that glows in its colors. */
export class Bar {
  private maker: Person | null = null; readonly d = new Dancer(); private hud: Hud; private at = spot(60, 9.7); private jug: THREE.Group; private juice: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private in: string[] = []; private fly: { o: THREE.Group; t: number; from: THREE.Vector3 }[] = []; private shake = 0; private on = false; private busy = false; private col = new THREE.Color('#ff7ac8'); private high = 0.02; private beat = 0; private glad = 0;
  constructor(readonly w: World, readonly p: Place, readonly g: Play, private room: Room, private mates: Troupe) {
    this.hud = new BarHud(w.pins.root.parentElement!); const home = this.spot(0.1, 0, -0.62); this.jug = g.make([{ s: 'cyl', d: [0.075, 0.07, 0.065], p: [0, 0, 0], c: '#f2c57a', n: 14, f: 'metal' }, { s: 'cyl', d: [0.07, 0.24, 0.085], p: [0, 0.07, 0], c: '#ffffff', n: 16, g: 'glass' }, { s: 'cyl', d: [0.086, 0.03, 0.08], p: [0, 0.31, 0], c: '#ff5f9e', n: 14 }, S(0.02, 0.02, 0.02, 0, 0.34, 0, '#ff5f9e', 8), S(0.012, 0.012, 0.012, 0.03, 0.03, 0.07, '#8ff0dc', 6, { g: 'glow' })]); this.jug.position.copy(this.spot(0.08, 1.05, 0.05)); this.jug.rotation.y = RY;
    this.juice = g.add(new THREE.Mesh(g.keep(new THREE.CylinderGeometry(0.074, 0.062, 1, 14).translate(0, 0.5, 0)), g.keep(new THREE.MeshBasicMaterial({ color: '#ff7ac8' }))), this.jug); this.juice.position.y = 0.075; this.juice.scale.y = 0.02;
    g.join({ guy: 1, skin: 3, hair: 0, tex: 1, hairCol: 14, fringe: 3, lash: 0, nails: 0, eyeCol: 4, eye: 0, mouth: 1, beard: 0 }, kit(['band-tee:0', 'cargo-trousers:0', 'high-tops:0', 'disco-visor:2']), [home.x, home.z], -60, (q) => { this.maker = q; q.doll.tune = this.d.tune; this.d.go('shoulder'); });
    p.each((dt) => this.step(dt)); p.leave(() => { this.hud.gone(); if (this.maker) this.maker.doll.tune = null; });
  }
  private spot(x: number, y: number, z: number): THREE.Vector3 { return new THREE.Vector3(this.at[0] + x * Math.cos(RY) + z * Math.sin(RY), y, this.at[2] - x * Math.sin(RY) + z * Math.cos(RY)); }
  /** Everybody the hall need not make dance. */
  get person(): Person | null { return this.maker; }
  open(): void {
    if (this.on || this.w.busy) return; const { w, g } = this; this.on = true; this.room.close = true; this.mates.aside = true; this.in = []; this.high = 0.02; const me = w.me; me.face(this.at[0], this.at[2]); const tall = w.stage.canvas.clientHeight > w.stage.canvas.clientWidth; const at = this.spot(tall ? -0.25 : -0.2, tall ? 0.95 : 1.12, 0.1); g.begin({ at, tall: tall ? 3.4 : 2.3, wide: 2.3, yaw: -46, pitch: 9, ease: 2.6, clear: 3.6 }); w.grab = { down: () => false, drag: () => {}, up: () => {}, tap: () => true }; w.say(this.maker ?? me, ['cb-juice', 'question'], 2);
    this.hud.show([...FRUIT.map((f) => ({ pic: f.pic, label: f.name, tap: () => this.add(f) })), { pic: 'cb-juice', label: 'Mix', big: true, gone: () => !this.in.length || this.busy, tap: () => this.mix() }], { pic: 'go-out', label: 'Done', tap: () => this.close() });
  }
  private add(f: Fruit): void {
    if (this.busy || this.in.length >= 4) { sfx.pop(); return; } this.in.push(f.col); const o = this.g.make([S(0.055, 0.055, 0.055, 0, -0.03, 0, f.col, 10)]); const from = this.spot(f.at[0], 1.2, f.at[1]); o.position.copy(from); this.fly.push({ o, t: 0, from }); sfx.whoosh(); this.d.go(this.in.length % 2 ? 'roll' : 'star'); this.hud.tick();
  }
  private mix(): void {
    if (this.busy || !this.in.length) return; this.busy = true; this.hud.tick(); this.shake = 2.4; sfx.shake(); this.d.go('twist'); const { g, w } = this; const c = blendOf(this.in);
    g.later(1.2, () => sfx.shake()); g.later(2.4, () => { sfx.sparkle(); g.fx.burst(this.spot(0.08, 1.45, 0.05), { n: 24, up: 1.6, out: 0.8, size: 0.07, cols: [c, '#ffffff', ...this.in] }); this.d.go('hands'); this.high = 0.02; this.glad = 3; const parts = glass(c, '#ffffff'); this.close(); g.fx.hold({ parts, sc: 1.15 }, 24, true); w.say(w.me, ['cb-juice', 'heart'], 2); this.busy = false; });
  }
  close(): void { if (!this.on) return; this.on = false; this.room.close = false; this.mates.aside = false; this.hud.hide(); this.g.end(); for (const f of this.fly) this.g.drop(f.o); this.fly = []; if (!this.shake) this.high = 0.02; }
  /** beat: from the music, so he is always in time. */
  tempo(beat: number): void { this.beat = beat; }
  private step(dt: number): void {
    const q = this.maker; this.d.want = q ? 1 : 0; this.d.size = this.on ? 0.95 : 0.7; this.d.step(dt, this.beat); this.glad = Math.max(0, this.glad - dt); this.shake = Math.max(0, this.shake - dt); if (!this.on && !this.glad && this.d.id !== 'shoulder' && this.d.since > 8) this.d.go('shoulder'); if (q) q.ry = RY + this.d.turned * 6.28319;
    const top = this.spot(0.08, 1.36, 0.05); for (const f of [...this.fly]) { f.t += dt / 0.55; const k = Math.min(1, f.t); f.o.position.lerpVectors(f.from, top, k); f.o.position.y += Math.sin(k * Math.PI) * 0.75; f.o.rotation.x += dt * 9; if (f.t >= 1) { this.g.drop(f.o); this.fly.splice(this.fly.indexOf(f), 1); this.high = Math.min(0.215, 0.05 + 0.055 * this.in.length); this.g.fx.burst(top, { n: 8, up: 0.9, out: 0.5, size: 0.05, secs: 0.6, cols: [this.in[this.in.length - 1]!] }); sfx.drop(); } }
    if (this.on && !this.busy && (this.w.me.walking || this.w.busy)) this.close(); // she has gone on to something else
    if (this.in.length) this.col.set(blendOf(this.in)); this.juice.material.color.lerp(this.col, Math.min(1, dt * 5)); this.juice.scale.y += (this.high - this.juice.scale.y) * Math.min(1, dt * 7); const s = this.shake > 0 ? Math.min(1, this.shake * 2) : 0; this.jug.rotation.z = Math.sin(this.beat * Math.PI * 4) * 0.09 * s; this.jug.position.y = 1.05 + Math.abs(Math.sin(this.beat * Math.PI * 2)) * 0.05 * s;
  }
}
