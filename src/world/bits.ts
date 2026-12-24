import * as THREE from 'three';
import bits from '../data/bits.json';
import type { Grid } from '../game/grid';
import type { Part, Spot2 } from '../game/types';
import { buildProp } from '../view/build';

/** A small thing from src/data/bits.json: something to hold, to find, or an animal. */
export function bit(name: string): THREE.Group { const parts = (bits as unknown as Record<string, Part[]>)[name]; if (!parts) throw new Error(`No such bit: ${name}`); return buildProp({ parts }); }
export function drop(o: THREE.Object3D): void { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) (m.geometry as THREE.BufferGeometry).dispose(); }); }

/** The free floor point closest to a wish. */
export function near(g: Grid, at: Spot2, ok: (x: number, z: number) => boolean = () => true): Spot2 {
  for (let r = 0; r < 12; r += 0.25) { const n = r ? Math.ceil(r * 14) : 1; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const x = at[0] + Math.cos(a) * r; const z = at[1] + Math.sin(a) * r; if (g.free(x, z) && ok(x, z)) return [x, z]; } }
  return at;
}
/** Can she walk from one point to another? */
export function reach(g: Grid, from: Spot2, to: Spot2): boolean { const p = g.path(from, to); const e = p[p.length - 1] ?? from; return Math.hypot(e[0] - to[0], e[1] - to[1]) < 0.4; }
