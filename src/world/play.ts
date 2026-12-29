import * as THREE from 'three';
import type { Part, PropDef } from '../game/types';
import { buildProp } from '../view/build';
import { cast } from './cast';
import { Fx } from './fx';
import { detail } from './lod';
import type { Person } from './person';
import type { Place, World } from './world';

/** What a panel can listen to. */
export class Ctl<T> { private subs = new Set<() => void>(); constructor(private s: T) {} get = (): T => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; }; set(n: Partial<T>): void { this.s = { ...this.s, ...n }; for (const f of this.subs) f(); } }

/** The tools most places with a game in them need: things made of parts that are thrown away by themselves, small waits, people, and taking over the picture for a while. */
export class Play {
  readonly fx: Fx; readonly root: THREE.Group; private own = new Set<THREE.Object3D>(); private junk: { dispose(): void }[] = []; private wait: { t: number; f: () => void }[] = []; private enter: ReturnType<typeof cast>; private crowd: Person[] = []; private looked = 0;
  constructor(readonly w: World, readonly p: Place) {
    this.fx = new Fx(w, p); this.root = p.built.root; this.enter = cast(w, p);
    p.each((dt) => { for (const q of [...this.wait]) if ((q.t -= dt) <= 0) { const i = this.wait.indexOf(q); if (i < 0) continue; this.wait.splice(i, 1); q.f(); } if (this.looked++ % 30 === 0) for (const q of this.crowd) detail(q.doll.group, false); });
    p.leave(() => { for (const q of this.crowd) detail(q.doll.group, true); w.me.doll.give(null); w.me.doll.lookAt(null); for (const o of this.own) this.free(o); for (const j of this.junk) j.dispose(); w.extraLamps.length = 0; w.hidePins(false); });
  }
  private free(o: THREE.Object3D): void { o.traverse((m) => { if (m instanceof THREE.Mesh || m instanceof THREE.Points) m.geometry.dispose(); if (m instanceof THREE.InstancedMesh) m.dispose(); }); }
  /** Something made of parts, in the room or on another thing. Pass null to keep it off the stage, for her hands. */
  make(parts: Part[] | Pick<PropDef, 'use' | 'col'>, to: THREE.Object3D | null = this.root): THREE.Group { const o = buildProp(Array.isArray(parts) ? { parts } : parts); to?.add(o); this.own.add(o); return o; }
  /** Any other object: its shape is thrown away with the place, or with `drop`. */
  add<T extends THREE.Object3D>(o: T, to: THREE.Object3D = this.root): T { to.add(o); this.own.add(o); return o; }
  keep<T extends { dispose(): void }>(j: T): T { this.junk.push(j); return j; }
  drop(o: THREE.Object3D | null | undefined): void { if (!o || !this.own.delete(o)) return; this.free(o); o.removeFromParent(); }
  later(t: number, f: () => void): void { this.wait.push({ t, f }); }
  /** Forget everything that was going to happen. */
  calm(): void { this.wait = []; }
  join(...a: Parameters<ReturnType<typeof cast>>): void { const [look, outfit, at, face, then] = a; void this.enter(look, outfit, at, face, (q) => { this.crowd.push(q); then?.(q); }).catch(() => { /* not on this device: the place does without them */ }); }
  /** The game has the picture: no pins, no walking. */
  begin(focus: NonNullable<World['focus']>): void { this.w.focus = focus; this.w.hidePins(true); }
  end(): void { this.w.focus = null; this.w.grab = null; this.w.hidePins(false); }
}
