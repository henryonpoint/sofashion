import * as THREE from 'three';
import type { Floor, Sound } from '../../game/club';
import { breath, Glow, TURN } from '../../game/clublight';
import { store } from '../../store';
import { calm } from '../../view/calm';
import { world as light } from '../../view/material';
import type { Play } from '../play';
import type { Place, World } from '../world';
import { Crowd, onFloor } from './crowd';
import { lit } from './glsl';
import { buildBeams, buildHall, buildPrism, DOOR, H, heightAt, MID, R, spot } from './hall';

export const LOOKS = 6;
/** Ways nobody stands in: to the steps of the stage, from the corridor along the tiles, and to the bar. */
function lane(x: number, z: number): boolean { const near = (a: readonly number[], b: readonly number[], w: number): boolean => { const [dx, dz] = [b[0]! - a[0]!, b[2]! - a[2]!]; const t = Math.min(1, Math.max(0, ((x - a[0]!) * dx + (z - a[2]!) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0]! - dx * t, z - a[2]! - dz * t) < w; }; const r = Math.hypot(x, z - MID);
  return (x < 0 && r < 9 && Math.abs(z - MID) < 0.8) || near(spot(DOOR, 11), spot(DOOR, 7.6), 0.8) || near(spot(60, 7.2), spot(60, 11), 1.1) || (r > 8.9 && r < 10.1); }
/** The hall with everything that moves to the music: lights, screens, prism, beams and the crowd. It is also the `Floor` the DJ plays on. */
export class Room implements Floor {
  readonly hall = buildHall(); readonly prism = buildPrism(); readonly ray = buildBeams(); readonly crowd: Crowd;
  /** How high the prism hangs. */ high = 5.35;
  /** Around whom the crowd makes room, and how much. */
  readonly star = { r: 0.75, side: 0.55 }; beat = 0; energy = 0.6; private last = -1; private turn = 0; private left = { hands: 0, jump: 0, clap: 0, wave: 0 }; private phones = false; private dark = 0; private glow = { floor: new Glow(0.3), screen: new Glow(0.4), beam: new Glow(0.2), spot: new Glow(0.4), house: new Glow(0.4) }; private to = [new THREE.Color(), new THREE.Color(), new THREE.Color()]; private mood = new THREE.Color(); private asked = -1; private bar = 0; private own = 0; private tmp = new THREE.Color(); private off: () => void;
  constructor(readonly w: World, readonly p: Place, readonly g: Play, readonly sound: Sound) {
    g.fx.small(0.09);
    this.crowd = new Crowd((x, z) => onFloor(x, z) && !lane(x, z) && this.free(x, z)); g.root.add(this.hall.mesh, this.prism, this.ray.mesh, this.crowd.root); this.off = sound.onDrop(() => this.drop());
    const q = sound.pulse(); this.beat = q.beat; lit.uC0.value.set(q.cols[0]); lit.uC1.value.set(q.cols[1]); lit.uC2.value.set(q.cols[2]); p.each((dt) => this.step(dt));
    p.leave(() => { this.off(); this.hall.dispose(); this.prism.geometry.dispose(); this.prism.material.dispose(); this.ray.mesh.geometry.dispose(); this.ray.mesh.material.dispose(); this.crowd.dispose(); for (const o of [this.hall.mesh, this.prism, this.ray.mesh, this.crowd.root]) o.removeFromParent(); });
  }
  private free(x: number, z: number): boolean { return this.p.grid.free(x, z); }
  /** The great moment: everybody jumps, and the lights open up in one soft swell. */
  drop(): void { this.jump(7); this.hands(5); this.own = 0; this.asked = -1; this.ray.look(5); }
  hands(s: number): void { this.left.hands = Math.max(this.left.hands, s); } jump(s: number): void { this.left.jump = Math.max(this.left.jump, s); } clap(s: number): void { this.left.clap = Math.max(this.left.clap, s); } wave(): void { this.left.wave = 8; }
  lights(on: boolean): void { this.phones = on; }
  confetti(): void { const cols = [lit.uC0, lit.uC1, lit.uC2].map((c) => `#${c.value.getHexString()}`).concat('#fff4d8', '#ffd45e'); const [n, k] = calm() ? [3, 10] : [9, 26]; for (let i = 0; i < n; i++) { const a = i / n * 6.283; this.g.fx.burst([Math.sin(a) * 4.6, 6.4 + (i % 3) * 0.6, MID + Math.cos(a) * 4.6], { n: k, up: 1.2, out: 2.6, fall: 0.9, secs: 4.6, size: 0.12, soft: true, cols }); } }
  smoke(): void { const n = calm() ? 4 : 12; const c = this.w.cam.position; for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (Math.hypot(Math.sin(a) * 3.5 - c.x, MID + Math.cos(a) * 3.5 - c.z) < 4.6) continue; /* never a white cloud right before the eyes */ this.g.fx.burst([Math.sin(a) * 3.5, 0.4, MID + Math.cos(a) * 3.5], { n: 5, up: 2.8, out: 0.5, fall: -0.2, secs: 2.6, size: 0.3, soft: true, cols: ['#d9cff2', '#c3b5e8'] }); } }
  beams(n: number): void { this.asked = n; this.ray.look(n); }
  screen(n: number): void { const u = this.hall.mat.uniforms; this.own = 1e9; if (u.uMix!.value > 0 || n % LOOKS === u.uLook!.value) { this.next = n % LOOKS; return; } u.uLook2!.value = n % LOOKS; u.uMix!.value = 0.001; }
  /** The prism turns once or twice, then calms down. */ spin(): void { this.whirl = 2.6; } private whirl = 0;
  headphones(on: boolean): void { this.crowd.cans = on ? 1 : 0; }
  gold(on: boolean | null): void { this.sun = on; } private sun: boolean | null = null;
  /** A close picture is on: nobody stands in front of it. */ close = false;
  private next = -1;
  private step(dt: number): void {
    const { hall, crowd, w } = this; const q = this.sound.pulse(); const slow = calm(); this.beat = q.beat; this.energy = q.energy; const L = this.left; for (const k of ['hands', 'jump', 'clap', 'wave'] as const) L[k] = Math.max(0, L[k] - dt);
    // Patterns wander with the music, but never faster than TURN lets them.
    const went = this.last < 0 ? 0 : Math.min(Math.max(0, q.beat - this.last), dt * 2.6); this.last = q.beat; this.turn += went * TURN * (slow ? 0.12 : 1); lit.uTurn.value = this.turn; lit.uSec.value += dt * (slow ? 0.2 : 1);
    q.cols.forEach((c, i) => { this.to[i]!.set(c); [lit.uC0, lit.uC1, lit.uC2][i]!.value.lerp(this.to[i]!, 1 - Math.exp(-dt * 1.1)); });
    const day = store.get().time !== 'night' ? 1 : 0; const gold = this.sun !== null ? (this.sun ? 1 : 0) : store.get().time === 'sunset' ? 1 : day * 0.72; lit.uGold.value += (gold - lit.uGold.value) * Math.min(1, dt * 1.5); this.dark += ((this.phones ? 1 : 0) - this.dark) * Math.min(1, dt * 1.2); const b = slow ? 0.5 : breath(q.beat); const e = q.energy; const up = q.build; const d = 1 - this.dark * 0.62; const G = this.glow;
    lit.uFloor.value = G.floor.step((0.50 + 0.22 * e + 0.14 * b * e - 0.18 * up) * d, dt, slow); lit.uScreen.value = G.screen.step((0.62 + 0.20 * e + 0.05 * b) * (1 - this.dark * 0.45), dt, slow); lit.uBeam.value = G.beam.step((0.34 + 0.40 * e + 0.12 * b * e + 0.10 * up) * d, dt, slow); lit.uSpot.value = G.spot.step(0.52 + 0.20 * (1 - e) + 0.25 * this.dark + 0.08 * b, dt, slow); lit.uHouse.value = G.house.step((0.34 + 0.16 * e + 0.22 * lit.uGold.value) * (1 - this.dark * 0.55), dt, slow);
    // Without a DJ the room picks its own pictures and ways for the beams.
    if (q.bar !== this.bar) { this.bar = q.bar; if (this.asked < 0 && q.bar % 8 === 0) this.ray.look(Math.floor(q.bar / 8) * 7 + 3); } if (q.bar % 2 === 1 && up > 0.3 && this.asked < 0) this.ray.look(2);
    const u = hall.mat.uniforms; if (u.uMix!.value > 0) { u.uMix!.value = Math.min(1, u.uMix!.value + dt / 1.6); if (u.uMix!.value >= 1) { u.uLook!.value = u.uLook2!.value; u.uMix!.value = 0; } } else if (this.next >= 0) { u.uLook2!.value = this.next; if (this.next !== u.uLook!.value) u.uMix!.value = 0.001; this.next = -1; } else if ((this.own += dt) > 19 && this.own < 1e8) { this.own = 0; u.uLook2!.value = (u.uLook!.value + 1) % LOOKS; u.uMix!.value = 0.001; }
    this.prism.position.y += (Math.max(this.high, w.me.z < -5 ? 8.5 : 0) - this.prism.position.y) * Math.min(1, dt * 1.6); this.prism.rotation.y += dt * (slow ? 0.03 : 0.16 + this.whirl); this.whirl *= Math.exp(-dt * 0.9); this.ray.step(dt); hall.see(w.cam); (this.ray.mesh.material.uniforms.uOut!.value as THREE.Vector4).copy(u.uOut!.value as THREE.Vector4);
    crowd.ask({ hands: L.hands > 0 ? 1 : up > 0.55 ? 0.8 : 0, jump: L.jump > 0 ? 1 : 0, clap: L.clap > 0 ? 1 : 0, wave: L.wave > 0 ? 1 : 0, phones: this.phones ? 1 : 0, build: up, energy: e });
    const m = w.me; const y = m.doll.group.position.y; crowd.step(dt, q.beat, w.cam, { x: m.x, z: m.z, y, r: this.close ? 2.4 : y > 0.4 && y < 3 ? 0.01 : this.star.r, side: this.close ? 2.2 : this.star.side }, slow);
    // The people made of real dolls and the furniture sit in the same light.
    const a = light.uAmbient.value; this.mood.copy(lit.uHaze.value).lerp(this.tmp.set('#ffb48c'), lit.uGold.value * 0.35).multiplyScalar(0.9 + lit.uHouse.value * 0.9).add(this.tmp.set('#2f2440')); a.copy(this.mood); light.uNight.value = 1; w.stage.canvas.style.background = lit.uGold.value > 0.5 ? 'linear-gradient(#5a2f6e,#a8557a 62%)' : 'linear-gradient(#0c0a2e,#1d1140 62%)';
    const top = u.uTop!.value as THREE.Color; const low = u.uLow!.value as THREE.Color; top.set('#0c0a2e').lerp(this.tmp.set('#6a62b8'), lit.uGold.value); low.set('#3a2a78').lerp(this.tmp.set('#ff9e6a'), lit.uGold.value); lit.uHaze.value.set('#2a1650').lerp(this.tmp.set('#7a3d63'), lit.uGold.value * 0.8);
    const A = this.lamps; const t = this.turn * 6.283; A.forEach((l, i) => { this.lampTo.set(m.x + Math.sin(t * 0.25 + i * 2.09) * 1.7, y + 1.9 + 0.2 * i, m.z + (i === 2 ? -1.3 : 1.2 + Math.cos(t * 0.2 + i * 2.09) * 0.5)); if (i > 2) this.lampTo.set(i === 3 ? -1.6 : 1.6, 2.7, 2.6); l.at.copy(this.lampTo); l.col = `#${this.tmp.copy([lit.uC0, lit.uC2, lit.uC1, lit.uC2, lit.uC0][i]!.value).lerp(this.white, 0.38).getHexString()}`; }); if (!w.extraLamps.includes(A[0]!)) w.extraLamps.push(...A);
  }
  private lampTo = new THREE.Vector3();
  private white = new THREE.Color('#fff2e6'); /** Three go with her, two shine on those who dance before the desk. */ private lamps = [0, 1, 2, 3, 4].map(() => ({ at: new THREE.Vector3(), col: '#ffffff', r: 4.2 }));
  static ground(p: Place): void { p.ground(heightAt); }
  static readonly size = { H, R };
}
