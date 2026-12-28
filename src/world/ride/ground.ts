import * as THREE from 'three';
import { toyTown } from '../../view/material';
import { resolveColor } from '../../view/shapes';
import { Mold } from '../drive/mesh';
import type { Play } from '../play';
import type { Land } from './land';

const CHUNK = 50;
/** Everything that never moves, sorted into big squares; those out of sight are not drawn. */
export class Ground {
  private squares = new Map<string, { m: Mold; x: number; z: number; o: THREE.Mesh | null }>(); readonly c = (n: string): string => resolveColor(n, []);
  constructor(readonly g: Play, readonly l: Land, private reach = 150) {}
  at(x: number, z: number): Mold { const [i, j] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)]; const k = `${i},${j}`; let q = this.squares.get(k); if (!q) { q = { m: new Mold(), x: (i + 0.5) * CHUNK, z: (j + 0.5) * CHUNK, o: null }; q.m.fade = 0; this.squares.set(k, q); } return q.m; }
  /** Puts something down for good. `ry` in degrees. */
  put(m: Mold, x: number, z: number, ry = 0, k = 1, up = 0): void { this.at(x, z).stamp(m, x, this.l.bed(x, z) + up, z, ry * Math.PI / 180, k); }
  /** Turns everything into meshes; after this nothing more can be put down. */
  done(): void { for (const q of this.squares.values()) { if (!q.m.count) continue; q.o = this.g.add(new THREE.Mesh(q.m.geometry(), toyTown)); q.o.matrixAutoUpdate = false; q.m = null as unknown as Mold; } }
  step(x: number, z: number): void { for (const q of this.squares.values()) if (q.o) q.o.visible = Math.hypot(Math.max(0, Math.abs(q.x - x) - CHUNK / 2), Math.max(0, Math.abs(q.z - z) - CHUNK / 2)) < this.reach; }
}
