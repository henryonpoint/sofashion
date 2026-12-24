import * as THREE from 'three';
import { palettes, type Look } from '../game/look';
import { garment, type Outfit } from '../game/outfit';
import { paint, toy } from './material';

/** What she is doing. `hold` keeps one hand up with something in it; `lie` is on her back. */
export type Pose = 'idle' | 'walk' | 'sit' | 'lie' | 'wave' | 'dance' | 'cheer' | 'hold' | 'phone' | 'work' | 'laugh';

/**
 * A person who can move. About 1.6 m tall, feet at the origin, facing +z.
 * When sitting, the origin is the point on the seat under her; when lying, the middle of the mattress.
 * STAND-IN: a plain peg shape until the jointed character replaces this file. Keep this public shape.
 */
export class Doll {
  readonly group = new THREE.Group();
  pose: Pose = 'idle';
  /** Metres per second, set by whoever moves her. */
  speed = 0;
  private parts = new THREE.Group();
  static async make(look: Look, outfit: Outfit): Promise<Doll> { const d = new Doll(); await d.dress(look, outfit); return d; }
  private constructor() { this.group.add(this.parts); }
  /** Settles when everything is on. Safe to call often; the last call wins. */
  async dress(look: Look, outfit: Outfit): Promise<void> {
    this.dispose();
    const add = (g: THREE.BufferGeometry, c: string, y: number, z = 0, x = 0): void => { const m = new THREE.Mesh(paint(g, c), toy); m.position.set(x, y, z); this.parts.add(m); };
    const c = (w: Outfit[keyof Outfit]): string => (w ? garment.get(w.id)?.cols[w.col]?.[0] : undefined) ?? '#ffffff';
    const skin = palettes.skin[look.skin]!; const hair = palettes.hair[look.hairCol]!;
    add(new THREE.CapsuleGeometry(0.17, 0.32, 6, 16), c(outfit.dress ?? outfit.top), 0.82);
    for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.085, 0.4, 4, 12), c(outfit.dress ?? outfit.bottom), 0.34, 0, s * 0.09); add(new THREE.SphereGeometry(0.1, 12, 8).scale(1, 0.6, 1.5), c(outfit.shoes), 0.06, 0.04, s * 0.09); }
    add(new THREE.SphereGeometry(0.26, 24, 16), skin, 1.3); add(new THREE.SphereGeometry(0.275, 24, 16), hair, 1.34, -0.04);
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.035, 10, 8), '#3b2350', 1.28, 0.235, s * 0.09);
  }
  /** Turn her head towards a point in the world, or null to look ahead. */
  lookAt(_p: THREE.Vector3 | null): void { /* stand-in */ }
  /** Something in her hand, or null. */
  give(_o: THREE.Object3D | null): void { /* stand-in */ }
  update(_dt: number, t: number): void {
    const b = this.parts; const w = this.pose === 'walk'; b.position.y = this.pose === 'sit' ? -0.55 : w ? Math.abs(Math.sin(t * 9)) * 0.05 : Math.sin(t * 2) * 0.004;
    b.rotation.set(this.pose === 'lie' ? -Math.PI / 2 : 0, 0, w ? Math.sin(t * 9) * 0.05 : this.pose === 'dance' ? Math.sin(t * 7) * 0.15 : 0);
  }
  dispose(): void { for (const m of this.parts.children as THREE.Mesh[]) m.geometry.dispose(); this.parts.clear(); }
}
