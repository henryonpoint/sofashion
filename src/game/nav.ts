import { footprint, type Items } from './placement';
import type { RoomDef, RoomState } from './types';

const CELL = 0.25;
const BODY = 0.16;

/** A* over a small grid, so people walk around the furniture. Always returns some path. */
export function findPath(def: RoomDef, state: RoomState, defs: Items, from: [number, number], to: [number, number]): [number, number][] {
  const nx = Math.floor(def.w / CELL);
  const nz = Math.floor(def.d / CELL);
  const px = (i: number): number => -def.w / 2 + (i + 0.5) * CELL;
  const pz = (j: number): number => -def.d / 2 + (j + 0.5) * CELL;
  const blocked = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (Math.abs(px(i)) > def.w / 2 - 0.2 || Math.abs(pz(j)) > def.d / 2 - 0.2) blocked[j * nx + i] = 1;
  for (const p of state.items) {
    const d = defs[p.item];
    if (!d || p.on || p.wall || d.place === 'rug' || d.place === 'hang') continue;
    const [w, h] = footprint(d, p.rot);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (Math.abs(px(i) - p.x) < w / 2 + BODY && Math.abs(pz(j) - p.z) < h / 2 + BODY) blocked[j * nx + i] = 1;
    }
  }
  const cell = (x: number, z: number): number => {
    const i = Math.min(nx - 1, Math.max(0, Math.floor((x + def.w / 2) / CELL)));
    const j = Math.min(nz - 1, Math.max(0, Math.floor((z + def.d / 2) / CELL)));
    return j * nx + i;
  };
  const start = cell(from[0], from[1]);
  const goal = cell(to[0], to[1]);
  const h = (c: number): number => Math.hypot((c % nx) - (goal % nx), Math.floor(c / nx) - Math.floor(goal / nx));
  const g = new Float32Array(nx * nz).fill(Infinity);
  const came = new Int32Array(nx * nz).fill(-1);
  const done = new Uint8Array(nx * nz);
  const open = [start];
  g[start] = 0;
  let near = start;
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (g[open[k]!]! + h(open[k]!) < g[open[bi]!]! + h(open[bi]!)) bi = k;
    const c = open.splice(bi, 1)[0]!;
    if (done[c]) continue;
    done[c] = 1;
    if (h(c) < h(near)) near = c;
    if (c === goal) break;
    const ci = c % nx;
    const cj = Math.floor(c / nx);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = ci + di;
      const j = cj + dj;
      if ((!di && !dj) || i < 0 || j < 0 || i >= nx || j >= nz) continue;
      const n = j * nx + i;
      // Someone standing inside furniture may always walk out of it.
      const wasIn = blocked[c] === 1;
      if (blocked[n] && !wasIn) continue;
      if (di && dj && !wasIn && (blocked[cj * nx + i] || blocked[j * nx + ci])) continue;
      const cost = g[c]! + Math.hypot(di, dj) * (blocked[n] ? 3 : 1);
      if (cost < g[n]!) { g[n] = cost; came[n] = c; open.push(n); }
    }
  }
  const path: [number, number][] = [];
  for (let c = near; c !== start && c >= 0; c = came[c]!) path.push([px(c % nx), pz(Math.floor(c / nx))]);
  path.reverse();
  // Drop points in the middle of straight runs.
  return path.filter((p, i) => {
    const a = path[i - 1];
    const b = path[i + 1];
    return !a || !b || Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6;
  });
}
