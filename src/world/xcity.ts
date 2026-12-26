import * as THREE from 'three';
import type { Part } from '../game/types';
import { buildProp } from '../view/build';
import type { Place } from './world';

/** What a panel shows: read it with `useSyncExternalStore(c.sub, c.get)`, change it with `set`. */
export class Ctl<T extends object> {
  private subs = new Set<() => void>(); constructor(private s: T) {}
  get = (): T => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  set(n: Partial<T>): void { this.s = { ...this.s, ...n }; for (const f of [...this.subs]) f(); }
}
const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); });
/** Things a place makes while she is in it, and things that happen a moment later. All of it ends when she leaves. */
export class Bits {
  private own = new Set<THREE.Object3D>(); private wait: { t: number; f: () => void }[] = []; private pops = new Map<THREE.Object3D, number>();
  constructor(private p: Place) {
    p.each((dt) => {
      for (const q of [...this.wait]) if ((q.t -= dt) <= 0) { this.wait.splice(this.wait.indexOf(q), 1); q.f(); }
      for (const [o, k] of this.pops) { const n = k + dt * 3; if (n >= 1) { o.scale.setScalar(1); this.pops.delete(o); } else { this.pops.set(o, n); o.scale.setScalar(Math.max(0.01, Math.min(1, n * 3) * (1 + Math.sin(n * 7) * (1 - n) * 0.35))); } }
    });
    p.leave(() => { this.wait = []; for (const o of this.own) free(o); this.own.clear(); });
  }
  make(parts: Part[], to: THREE.Object3D = this.p.built.root, at?: readonly [number, number, number], col?: string[]): THREE.Group { const o = buildProp({ parts, col }); if (at) o.position.set(...at); to.add(o); this.own.add(o); return o; }
  item(use: string, to: THREE.Object3D = this.p.built.root, col?: string[] | number): THREE.Group { const o = buildProp({ use, col }); to.add(o); this.own.add(o); return o; }
  drop(o: THREE.Object3D | null | undefined): null { if (o && this.own.delete(o)) { this.pops.delete(o); free(o); o.removeFromParent(); } return null; }
  /** It springs up from nothing. */
  pop(o: THREE.Object3D): void { o.scale.setScalar(0.01); this.pops.set(o, 0); }
  later(t: number, f: () => void): void { this.wait.push({ t, f }); }
}
