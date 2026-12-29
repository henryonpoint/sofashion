import * as THREE from 'three';
import type { Part } from '../../game/types';
import type { Touch } from '../../view/stage';
import type { Play } from '../play';
import type { World } from '../world';
import type { Anchor, Hit } from './body';
import type { ClinicHud } from './hud';
import type { Visit } from './visit';

export interface View { at: THREE.Vector3; tall: number; wide?: number; yaw?: number; pitch?: number; ease?: number; clear?: number }
const V = new THREE.Vector3(); const D = new THREE.Vector3();
export const ease = (k: number): number => k * k * (3 - 2 * k); export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));

/** One hands-on thing to do. The hand that shows the way follows `hint`; following it from 0 to 1 does the whole step, and that is also what "Do it" does. */
export abstract class Step {
  share = 0; over = false; held = false; at: Touch | null = null; /** She left it to us. */ auto = false; /** How long doing it by itself takes. */ secs = 2.4; protected tool: THREE.Object3D | null = null; private made: THREE.Object3D[] = []; protected t = 0; protected beat = 0;
  constructor(readonly v: Visit, readonly a: string[]) {}
  protected get g(): Play { return this.v.g; } protected get w(): World { return this.v.w; } protected get hud(): ClinicHud { return this.v.hud; }
  abstract start(): void;
  abstract view(): View;
  /** Where the finger goes. */
  abstract hint(u: number): THREE.Vector3 | [number, number] | null;
  each(_dt: number): void {} press(_p: Touch): void {} move(_p: Touch): void {} lift(): void {} tap(_p: Touch): void {}
  /** Everything of this step is put away; what is on the patient stays. */
  end(): void { for (const o of this.made) this.g.drop(o); this.made = []; this.tool = null; }
  /** "Do it": the step does itself from here on. */
  doIt(): void { this.auto = true; }
  tick(dt: number): void { this.t += dt; this.beat -= dt; this.each(dt); }
  /** Something that goes away with the step. */
  protected make(parts: Part[], to?: THREE.Object3D): THREE.Group { const o = to ? this.g.make(parts, to) : this.g.make(parts); this.made.push(o); return o; }
  protected hit(p: Touch | null = this.at): Hit | null { return p ? this.v.body.touch(this.w.aim(p)) : null; }
  /** How far a finger is from a place in the world, in metres at its depth. */
  protected gap(q: THREE.Vector3, p: Touch | null = this.at): number { if (!p) return 9; const [x, y] = this.hud.at(q); return Math.hypot(p.x - x, p.y - y) * this.metre(q); }
  /** Metres for a pixel. */
  protected metre(q: THREE.Vector3): number { const c = this.w.cam; return 2 * Math.tan(c.fov * Math.PI / 360) * V.copy(q).sub(c.position).dot(c.getWorldDirection(D)) / this.hud.size[1]; }
  /** The finger on a flat sheet facing the camera through a point. */
  protected plane(q: THREE.Vector3, p: Touch | null = this.at, out = new THREE.Vector3()): THREE.Vector3 { if (!p) return out.copy(q); const r = this.w.aim(p).ray; const n = this.w.cam.getWorldDirection(D); return out.copy(r.origin).addScaledVector(r.direction, n.dot(V.copy(q).sub(r.origin)) / n.dot(r.direction)); }
  /** A tool on the skin, leaning a little towards the camera. */
  protected lay(h: Hit, off = 0.004, lean = 0.4): void { const t = this.tool; if (!t) return; t.visible = true; t.position.copy(h.at).addScaledVector(h.n, off); D.copy(this.w.cam.position).sub(h.at).normalize().multiplyScalar(lean).add(h.n).normalize(); t.lookAt(V.copy(t.position).add(D)); }
  /** Circles where something is happening. */
  protected ring(q: THREE.Vector3 | null, k = this.share): void { this.hud.ring(q && this.hud.at(q), k); }
  protected finish(): void { if (this.over) return; this.over = true; this.share = 1; this.hud.ring(null); this.v.stepDone(this); }
}
/** The place of an anchor in the world. */
export const spot = (a: Anchor, out = 0): THREE.Vector3 => { a.o.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0, out).applyMatrix4(a.o.matrixWorld); };
export const wayOut = (a: Anchor): THREE.Vector3 => new THREE.Vector3(0, 0, 1).transformDirection(a.o.matrixWorld);
