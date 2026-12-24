import type { Spot2 } from './types';

/** Where people can walk. Finds short paths around furniture and always returns some path. */
export class Grid {
  readonly nx: number;
  readonly nz: number;
  private wall: Uint8Array;
  constructor(readonly x0: number, readonly z0: number, x1: number, z1: number, readonly cell = 0.25) {
    this.nx = Math.max(1, Math.round((x1 - x0) / cell));
    this.nz = Math.max(1, Math.round((z1 - z0) / cell));
    this.wall = new Uint8Array(this.nx * this.nz);
  }
  private px = (i: number): number => this.x0 + (i + 0.5) * this.cell;
  private pz = (j: number): number => this.z0 + (j + 0.5) * this.cell;
  clear(): void { this.wall.fill(0); }
  /** Block a box (turn in radians) plus room for a person's body. */
  block(x: number, z: number, w: number, d: number, ry = 0, body = 0.16): void {
    const c = Math.cos(ry); const s = Math.sin(ry); const R = Math.hypot(w, d) / 2 + body;
    const [i0, j0] = this.at(x - R, z - R); const [i1, j1] = this.at(x + R, z + R);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = this.px(i) - x; const dz = this.pz(j) - z;
      if (Math.abs(dx * c - dz * s) < w / 2 + body && Math.abs(dx * s + dz * c) < d / 2 + body) this.wall[j * this.nx + i] = 1;
    }
  }
  private at(x: number, z: number): [number, number] {
    const f = (v: number, n: number): number => Math.min(n - 1, Math.max(0, Math.floor(v / this.cell)));
    return [f(x - this.x0, this.nx), f(z - this.z0, this.nz)];
  }
  inside(x: number, z: number): boolean { return x >= this.x0 && z >= this.z0 && x <= this.x0 + this.nx * this.cell && z <= this.z0 + this.nz * this.cell; }
  free(x: number, z: number): boolean { if (!this.inside(x, z)) return false; const [i, j] = this.at(x, z); return !this.wall[j * this.nx + i]; }
  path(from: Spot2, to: Spot2): Spot2[] {
    const { nx, nz, wall } = this; const [si, sj] = this.at(...from); const [gi, gj] = this.at(...to);
    const start = sj * nx + si; const goal = gj * nx + gi;
    if (start === goal) return this.free(...to) ? [to] : [];
    const h = (c: number): number => Math.hypot((c % nx) - gi, Math.floor(c / nx) - gj);
    const g = new Float32Array(nx * nz).fill(Infinity); const came = new Int32Array(nx * nz).fill(-1); const done = new Uint8Array(nx * nz);
    const heap: [number, number][] = [[h(start), start]]; g[start] = 0;
    const push = (e: [number, number]): void => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p]![0] <= heap[i]![0]) break; [heap[p], heap[i]] = [heap[i]!, heap[p]!]; i = p; } };
    const pop = (): number => {
      const top = heap[0]![1]; const last = heap.pop()!;
      if (heap.length) { heap[0] = last; for (let i = 0; ;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k]![0] < heap[m]![0]) m = k; if (m === i) break; [heap[m], heap[i]] = [heap[i]!, heap[m]!]; i = m; } }
      return top;
    };
    let near = start;
    while (heap.length) {
      const c = pop(); if (done[c]) continue; done[c] = 1;
      if (h(c) < h(near)) near = c;
      if (c === goal) break;
      const ci = c % nx; const cj = Math.floor(c / nx); const wasIn = wall[c] === 1;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ci + di; const j = cj + dj; if ((!di && !dj) || i < 0 || j < 0 || i >= nx || j >= nz) continue;
        const n = j * nx + i;
        // Someone standing inside furniture may always walk out of it.
        if (wall[n] && !wasIn) continue;
        if (di && dj && !wasIn && (wall[cj * nx + i] || wall[j * nx + ci])) continue;
        const cost = g[c]! + Math.hypot(di, dj) * (wall[n] ? 3 : 1);
        if (cost < g[n]!) { g[n] = cost; came[n] = c; push([cost + h(n), n]); }
      }
    }
    const cells: Spot2[] = [];
    for (let c = near; c !== start && c >= 0; c = came[c]!) cells.push([this.px(c % nx), this.pz(Math.floor(c / nx))]);
    cells.reverse();
    if (near === goal && this.free(...to)) { if (cells.length) cells[cells.length - 1] = to; }
    // Walk straight wherever nothing is in the way.
    const out: Spot2[] = []; let a: Spot2 = from;
    for (let i = 0; i < cells.length;) { let k = i; while (k + 1 < cells.length && this.clearLine(a, cells[k + 1]!)) k++; a = cells[k]!; out.push(a); i = k + 1; }
    return out;
  }
  private clearLine(a: Spot2, b: Spot2): boolean {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (this.cell * 0.4));
    for (let i = 1; i <= n; i++) if (!this.free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
    return true;
  }
}
