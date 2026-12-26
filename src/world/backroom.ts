import * as THREE from 'three';
import { store } from '../store';
import { someGuy } from '../game/guys';
import { surprise } from '../game/closet';
import { randomLook, START, type Look } from '../game/look';
import { CLOTHES, type Outfit } from '../game/outfit';
import type { Part, PropDef } from '../game/types';
import { buildProp } from '../view/build';
import { cast } from './cast';
import { Fx } from './fx';
import type { Place, World } from './world';

/** What the rooms behind the shops share: things built by code that clean up after themselves, waiting, and guests. */
export function backroom(w: World, p: Place) {
  const fx = new Fx(w, p); const join = cast(w, p); const own = new Set<THREE.Object3D>(); const extra: { dispose(): void }[] = [];
  const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); });
  const make = (d: Part[] | Pick<PropDef, 'use' | 'parts' | 'col'>, to: THREE.Object3D = p.built.root, at: [number, number, number] = [0, 0, 0]): THREE.Group => { const o = buildProp(Array.isArray(d) ? { parts: d } : d); o.position.set(...at); to.add(o); own.add(o); return o; };
  const drop = (o: THREE.Object3D | null | undefined): void => { if (!o) return; free(o); o.removeFromParent(); own.delete(o); };
  /** Something made of plain three.js objects, freed with the rest. */
  const keep = <T extends THREE.Object3D>(o: T, to: THREE.Object3D = p.built.root): T => { to.add(o); own.add(o); return o; };
  const wait: { t: number; f: () => void }[] = []; const later = (t: number, f: () => void): void => { wait.push({ t, f }); };
  /** Runs from 0 to 1 over some seconds. */
  const play = (secs: number, f: (k: number) => void, end?: () => void): void => { runs.push({ t: 0, T: secs, f, end }); }; const runs: { t: number; T: number; f: (k: number) => void; end?: (() => void) | undefined }[] = [];
  p.each((dt) => { for (const q of [...wait]) if ((q.t -= dt) <= 0) { wait.splice(wait.indexOf(q), 1); q.f(); } for (const q of [...runs]) { q.t += dt; q.f(Math.min(1, q.t / q.T)); if (q.t >= q.T) { runs.splice(runs.indexOf(q), 1); q.end?.(); } } });
  p.leave(() => { for (const o of own) free(o); own.clear(); for (const e of extra) e.dispose(); w.hidePins(false); w.extraLamps.length = 0; });
  const guest = (guy: boolean, style?: string): { look: Partial<Look>; outfit: Outfit } => (guy ? someGuy(store.get().season) : { look: { ...randomLook(START), skin: Math.floor(Math.random() * 14), fade: 0 }, outfit: surprise(CLOTHES, { season: store.get().season, ...(style ? { style } : {}) }) });
  /** People further back look the same without a shadow of their own. */
  const light = (q: { doll: { group: THREE.Object3D } }): void => q.doll.group.traverse((o) => { o.castShadow = false; });
  return { fx, join, make, drop, keep, later, play, guest, light, extra };
}
export type Backroom = ReturnType<typeof backroom>;
/** A panel's side of an activity: the state it shows, and being told when that changes. */
export class Panel<S extends object> {
  private subs = new Set<() => void>(); constructor(public s: S) {}
  get = (): S => this.s; sub = (f: () => void): (() => void) => { this.subs.add(f); return () => this.subs.delete(f); };
  set(n: Partial<S>): void { this.s = { ...this.s, ...n }; for (const f of this.subs) f(); }
}
