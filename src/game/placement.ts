import { Grid } from './grid';
import { autoRest, cozyOf } from './rest';
import type { RoomKind } from './styles';
import type { ItemDef, Placed, RoomDef, RoomState, Rot, Surface, SurfaceKind, WallSide } from './types';

export type Items = Record<string, ItemDef>;
export const GRID = 0.25;
const EPS = 0.02;

export const snap = (v: number, g = GRID): number => Math.round(v / g) * g;
const clamp = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

export function footprint(def: ItemDef, rot: Rot): [number, number] {
  return rot % 2 ? [def.size[2], def.size[0]] : [def.size[0], def.size[2]];
}

export interface Pose { x: number; y: number; z: number; rot: number }
/** Rotate a local offset by quarter turns, matching a rotation about +y. */
export function turn(x: number, z: number, rot: number): [number, number] {
  switch (((rot % 4) + 4) % 4) {
    case 1: return [z, -x];
    case 2: return [-x, -z];
    case 3: return [-z, x];
    default: return [x, z];
  }
}

export const HANG_GAP = 0.08;
/** Where the top of a hanging lamp is. */
export const hangTop = (r: RoomDef): number => Math.min(r.h, r.arch?.hang ?? r.h) - HANG_GAP;
/** How high a wall is at `x` along it. Under a pointed roof the side walls are low and the back wall is highest in the middle. */
export const wallTop = (r: RoomDef, side: WallSide, x = 0): number => { const g = r.open ? undefined : r.arch?.gable; return !g ? r.h : side !== 'back' ? g.eave : r.h - (r.h - g.eave) * Math.min(1, Math.abs(x) / (r.w / 2)); };
/** Things on the windowsill have this as their `on`. */
export const SILL = 'sill';
export const sillTop = (r: RoomDef): number => r.window.y - r.window.h / 2 - 0.09;
/** The middle of the sill, which is further back in a bay. */
export const sillAt = (r: RoomDef): number => -r.d / 2 + 0.13 - (r.arch?.bay?.deep ?? 0);
export const sillSurface = (r: RoomDef): Surface => ({ x: 0, y: 0, z: 0, w: r.window.w + 0.3, d: 0.2 });
/** The flat places of one thing, or of the windowsill. */
export const surfacesOf = (room: RoomDef, items: Placed[], defs: Items, on: string): Surface[] => {
  if (on === SILL) return room.window.w ? [sillSurface(room)] : []; const p = items.find((i) => i.id === on); return (p && defs[p.item]?.surfaces) || [];
};
/** True if a small thing is not too big for a shelf, including the space up to the next shelf. */
export function fits(def: ItemDef, rot: Rot, s: Surface, all: Surface[]): boolean {
  const [w, d] = footprint(def, rot); if (w > s.w + 0.1 || d > s.d + 0.14) return false;
  return !all.some((o) => o !== s && o.y > s.y && o.y - s.y < def.size[1] + 0.02 && Math.abs(o.x - s.x) < (o.w + s.w) / 2 - 0.05 && Math.abs(o.z - s.z) < (o.d + s.d) / 2 - 0.05);
}
/** Where an item really is in the room, following the thing it stands on. */
export function worldPose(p: Placed, room: RoomDef, items: Placed[], defs: Items): Pose {
  if (p.on === SILL) return { x: room.window.x + p.x, y: sillTop(room), z: sillAt(room) + p.z, rot: p.rot };
  if (p.on) {
    const parent = items.find((i) => i.id === p.on);
    if (parent) {
      const w = worldPose(parent, room, items, defs);
      const [dx, dz] = turn(p.x, p.z, w.rot);
      return { x: w.x + dx, y: w.y + p.y, z: w.z + dz, rot: (w.rot + p.rot) % 4 };
    }
  }
  // A holiday garland hangs in front of the curtains.
  if (p.wall === 'back') return { x: p.x, y: p.y, z: -room.d / 2 + (p.fest ? p.z : 0), rot: 0 };
  if (p.wall === 'left') return { x: -room.w / 2, y: p.y, z: p.x, rot: 1 };
  if (p.wall === 'right') return { x: room.w / 2, y: p.y, z: p.x, rot: 3 };
  if (defs[p.item]?.place === 'hang') return { x: p.x, y: hangTop(room), z: p.z, rot: p.rot };
  return { x: p.x, y: defs[p.item]?.place === 'rug' ? rugLift(p, items, defs) : p.y, z: p.z, rot: p.rot };
}
/** Rugs may lie on each other: a later one lies just high enough to cover the earlier ones. */
function rugLift(p: Placed, items: Placed[], defs: Items): number {
  const n = items.findIndex((i) => i.id === p.id); const under = n < 0 ? items : items.slice(0, n); const top: { p: Placed; y: number }[] = []; for (const o of [...under, p]) {
    const d = defs[o.item]; if (d?.place !== 'rug') continue; const [w, h] = footprint(d, o.rot); let y = 0;
    for (const q of top) { const e = defs[q.p.item]!; const [a, b] = footprint(e, q.p.rot); if (Math.abs(q.p.x - o.x) < (a + w) / 2 && Math.abs(q.p.z - o.z) < (b + h) / 2) y = Math.max(y, q.y + e.size[1] - d.size[1] * 0.35, q.y + 0.004); } top.push({ p: o, y });
  }
  return top.at(-1)?.y ?? 0;
}

export function clampFloor(room: RoomDef, def: ItemDef, rot: Rot, x: number, z: number): [number, number] {
  const [w, d] = footprint(def, rot);
  const hw = room.w / 2 - w / 2;
  const hd = room.d / 2 - d / 2;
  return [clamp(snap(x), -hw, hw), clamp(snap(z), -hd, hd)];
}

const layer = (def: ItemDef): string => (def.place === 'rug' ? 'rug' : def.place === 'hang' ? 'hang' : 'floor');

export function overlaps(room: RoomState, defs: Items, def: ItemDef, rot: Rot, x: number, z: number, ignore?: string): boolean {
  const lay = layer(def);
  if (lay === 'rug') return false;
  const [w, d] = footprint(def, rot);
  return room.items.some((o) => {
    if (o.id === ignore || o.on || o.wall) return false;
    const od = defs[o.item];
    if (!od || layer(od) !== lay) return false;
    if ((od.under && def.tuck) || (def.under && od.tuck)) return false;
    const [ow, odp] = footprint(od, o.rot);
    return Math.abs(o.x - x) < (w + ow) / 2 - EPS && Math.abs(o.z - z) < (d + odp) / 2 - EPS;
  });
}

/** True where the floor has to stay free: in front of openings, and the pool. */
export function kept(room: RoomDef, def: ItemDef, rot: Rot, x: number, z: number): boolean {
  if (def.place === 'hang' || !room.clear) return false; const [w, d] = footprint(def, rot);
  return room.clear.some((c) => (def.place !== 'rug' || c.wet) && Math.abs(c.x - x) < (w + c.w) / 2 - EPS && Math.abs(c.z - z) < (d + c.d) / 2 - EPS);
}
/** Edge to edge with a neighbour that also stands with its back to something, on the same back line: this is how kitchen units become one run. */
function joints(def: RoomDef, state: RoomState, defs: Items, item: ItemDef, rot: Rot, ignore?: string): [x: number, z: number][] {
  if (!item.back) return []; const [w, d] = footprint(item, rot); const hw = def.w / 2 - w / 2; const hd = def.d / 2 - d / 2; const out: [number, number][] = [];
  for (const o of state.items) {
    const od = defs[o.item]; if (o.id === ignore || o.on || o.wall || !od?.back || od.place !== 'floor') continue; const [ow, odp] = footprint(od, o.rot);
    for (const s of [-1, 1]) {
      const x = rot === 1 ? o.x - ow / 2 + w / 2 : rot === 3 ? o.x + ow / 2 - w / 2 : o.x + s * (ow + w) / 2; const z = rot === 0 ? o.z - odp / 2 + d / 2 : rot === 2 ? o.z + odp / 2 - d / 2 : o.z + s * (odp + d) / 2;
      if (Math.abs(x) <= hw + 1e-6 && Math.abs(z) <= hd + 1e-6) out.push([x, z]);
    }
  }
  return out;
}
/** Exactly there, if it is inside the room and nothing is in the way. */
export function freeFloor(def: RoomDef, state: RoomState, defs: Items, item: ItemDef, rot: Rot, x: number, z: number, ignore?: string): boolean {
  const [w, d] = footprint(item, rot); return Math.abs(x) <= def.w / 2 - w / 2 + 1e-6 && Math.abs(z) <= def.d / 2 - d / 2 + 1e-6 && !(def.open && item.place === 'hang') && !kept(def, item, rot, x, z) && !overlaps(state, defs, item, rot, x, z, ignore);
}
/** How far a thing reaches for its neighbour's edge. */
const JOIN = 0.2;
/** Nearest free spot to where the finger is. `free` is false when there is none. */
export function settleFloor(
  def: RoomDef, state: RoomState, defs: Items, item: ItemDef, rot: Rot, x: number, z: number, ignore?: string, reach = 1.5,
): { x: number; z: number; free: boolean } {
  const [cx, cz] = clampFloor(def, item, rot, x, z); const [fw, fd] = footprint(item, rot);
  if (fw > def.w + EPS || fd > def.d + EPS || (def.open && item.place === 'hang')) return { x: cx, z: cz, free: false };
  const hw = def.w / 2 - fw / 2; const hd = def.d / 2 - fd / 2; const wx = clamp(x, -hw, hw); const wz = clamp(z, -hd, hd); let best: { x: number; z: number; q: number } | null = null;
  const edges = joints(def, state, defs, item, rot, ignore).filter(([a, b]) => freeFloor(def, state, defs, item, rot, a, b, ignore));
  for (const [a, b] of edges) { const q = (a - wx) ** 2 + (b - wz) ** 2; if (q <= JOIN * JOIN + 1e-9 && (!best || q < best.q)) best = { x: a, z: b, q }; }
  if (best) return { x: best.x, z: best.z, free: true };
  if (!kept(def, item, rot, cx, cz) && !overlaps(state, defs, item, rot, cx, cz, ignore)) return { x: cx, z: cz, free: true };
  for (const [a, b] of edges) { const q = (a - x) ** 2 + (b - z) ** 2; if (q <= reach * reach && (!best || q < best.q)) best = { x: a, z: b, q }; }
  const n = Math.ceil(reach / GRID);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const [tx, tz] = clampFloor(def, item, rot, x + i * GRID, z + j * GRID);
      const q = (tx - x) ** 2 + (tz - z) ** 2;
      if (q > reach * reach || (best && q >= best.q)) continue;
      if (!kept(def, item, rot, tx, tz) && !overlaps(state, defs, item, rot, tx, tz, ignore)) best = { x: tx, z: tz, q };
    }
  }
  return best ? { x: best.x, z: best.z, free: true } : { x: cx, z: cz, free: false };
}

/** A thin line that shows what a thing lines up with, in the room. */
export interface Guide { a: [x: number, y: number, z: number]; b: [x: number, y: number, z: number] }
export interface Glide { x: number; y: number; /** False when there is no space here: x and y are then the nearest free place. */ free: boolean; ok: boolean; guides: Guide[]; /** Names what it holds on to, so a sound can mark the change. */ grip: string }
interface Pull { v: number; reach: number; name: string; line?: [from: number, to: number] }
const pullTo = (v: number, l: Pull[]): Pull | null => { let best: Pull | null = null; let q = 1; for (const p of l) { const k = Math.abs(p.v - v) / p.reach; if (k < q) { q = k; best = p; } } return best; };
/** Where a thing lands while it follows the finger: free to go anywhere, with a gentle pull to walls, neighbours, middles and the window. `x`, `y` are x and z on the floor. */
export function glideFloor(def: RoomDef, state: RoomState, defs: Items, item: ItemDef, rot: Rot, x: number, z: number, ignore?: string): Glide {
  const [w, d] = footprint(item, rot); const hw = def.w / 2 - w / 2; const hd = def.d / 2 - d / 2; if (hw < -EPS || hd < -EPS || (def.open && item.place === 'hang')) return { x: 0, y: 0, free: false, ok: false, guides: [], grip: '' };
  const cx = clamp(x, -hw, hw); const cz = clamp(z, -hd, hd); const X: Pull[] = [{ v: 0, reach: 0.07, name: 'mid', line: [-def.d / 2, def.d / 2] }]; const Z: Pull[] = [{ v: 0, reach: 0.06, name: 'mid', line: [-def.w / 2, def.w / 2] }]; const lay = layer(item);
  if (item.place !== 'rug') { X.push({ v: -hw, reach: 0.16, name: 'wall-l' }, { v: hw, reach: 0.16, name: 'wall-r' }); Z.push({ v: -hd, reach: 0.16, name: 'wall-b' }); }
  if (def.window.w && Math.abs(def.window.x) > 0.02) X.push({ v: def.window.x, reach: 0.07, name: 'window', line: [-def.d / 2, cz] });
  const solid: [number, number, number, number][] = [];
  for (const o of state.items) {
    const od = defs[o.item]; if (!od || o.id === ignore || o.on || o.wall || layer(od) === 'hang' !== (lay === 'hang')) continue; const [ow, odp] = footprint(od, o.rot); const other = layer(od) !== lay; const slide = (od.under && item.tuck) || (item.under && od.tuck);
    const gx = Math.abs(o.x - cx) - (w + ow) / 2; const gz = Math.abs(o.z - cz) - (d + odp) / 2; if (!other && !slide && lay !== 'rug') solid.push([o.x, o.z, (w + ow) / 2, (d + odp) / 2]);
    if (gx > 2.2 || gz > 2.2) continue; const lx: [number, number] = [Math.min(cz, o.z), Math.max(cz, o.z)]; const lz: [number, number] = [Math.min(cx, o.x), Math.max(cx, o.x)];
    X.push({ v: o.x, reach: 0.085, name: `${o.id}mx`, line: lx }); Z.push({ v: o.z, reach: 0.085, name: `${o.id}mz`, line: lz }); if (other) continue;
    // Edge to edge. Kitchen units reach further for each other, and stay on one line.
    const fit = item.cat === 'kitchen' && od.cat === 'kitchen' && !!item.back && !!od.back; const near = fit ? JOIN : 0.12;
    if (gz < 0) for (const s of [-1, 1]) X.push({ v: o.x + s * (ow + w) / 2, reach: near, name: `${o.id}ex${s}`, line: lx });
    if (gx < 0) for (const s of [-1, 1]) Z.push({ v: o.z + s * (odp + d) / 2, reach: near, name: `${o.id}ez${s}`, line: lz });
    if (gx < 1.2 && gz < 1.2) for (const s of [-1, 1]) { if (Math.abs(ow - w) > 0.03) X.push({ v: o.x + s * (ow - w) / 2, reach: 0.06, name: `${o.id}ax${s}`, line: lx }); if (Math.abs(odp - d) > 0.03) Z.push({ v: o.z + s * (odp - d) / 2, reach: fit ? 0.14 : 0.06, name: `${o.id}az${s}`, line: lz }); }
  }
  const inside = (l: Pull[], h: number): Pull[] => l.filter((p) => Math.abs(p.v) <= h + 1e-6); const px = pullTo(cx, inside(X, hw)); const pz = pullTo(cz, inside(Z, hd)); const free = (a: number, b: number): boolean => freeFloor(def, state, defs, item, rot, a, b, ignore);
  for (const [a, b] of [[px, pz], [px, null], [null, pz], [null, null]] as const) {
    const tx = a?.v ?? cx; const tz = b?.v ?? cz; if (!free(tx, tz)) continue; const guides: Guide[] = []; const y = item.place === 'hang' ? def.h - HANG_GAP : 0.02;
    // The line runs along the touching edge, or through both middles.
    const edge = (p: Pull, at: number, half: number): number => { const m = /(.)([xz])(-?1)$/.exec(p.name); return !m ? at : m[1] === 'e' ? at - Number(m[3]) * half : at + Number(m[3]) * half; };
    if (a?.line) guides.push({ a: [edge(a, tx, w / 2), y, Math.min(a.line[0], tz - d / 2)], b: [edge(a, tx, w / 2), y, Math.max(a.line[1], tz + d / 2)] }); if (b?.line) guides.push({ a: [Math.min(b.line[0], tx - w / 2), y, edge(b, tz, d / 2)], b: [Math.max(b.line[1], tx + w / 2), y, edge(b, tz, d / 2)] });
    return { x: tx, y: tz, free: true, ok: true, guides, grip: `${a?.name ?? ''}|${b?.name ?? ''}` };
  }
  // Something is in the way: the nearest free place along the edges of what stands there.
  const xs = [cx, -hw, hw, ...solid.flatMap(([a, , r]) => [a - r, a + r])].filter((v) => Math.abs(v) <= hw + 1e-6); const zs = [cz, -hd, hd, ...solid.flatMap(([, b, , r]) => [b - r, b + r])].filter((v) => Math.abs(v) <= hd + 1e-6);
  for (const c of def.clear ?? []) { for (const s of [-1, 1]) { const a = c.x + s * (c.w + w) / 2; const b = c.z + s * (c.d + d) / 2; if (Math.abs(a) <= hw) xs.push(a); if (Math.abs(b) <= hd) zs.push(b); } }
  let best: [number, number] | null = null; let q = 1.6 ** 2; for (const a of xs) for (const b of zs) { const e = (a - x) ** 2 + (b - z) ** 2; if (e < q && free(a, b)) { q = e; best = [a, b]; } }
  return best ? { x: best[0], y: best[1], free: false, ok: true, guides: [], grip: '' } : { x: cx, y: cz, free: false, ok: false, guides: [], grip: '' };
}
/** The same on a wall. `x` runs along the wall, `y` is the height of the middle. */
export function glideWall(room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string): Glide {
  const [w, h] = def.size; const [hl, lo, hi] = wallLimits(room, def, side); const cx = clamp(x, -hl, hl); const cy = clamp(y, lo, hi); const len = wallLength(room, side); const X: Pull[] = [{ v: 0, reach: 0.07, name: 'mid', line: [0.1, room.h - 0.1] }]; const Y: Pull[] = [{ v: 1.6, reach: 0.05, name: 'eye' }]; const boxes: [number, number, number, number][] = []; const fit = fitted(def);
  if (fit) { X.push({ v: -hl, reach: 0.16, name: 'end-l' }, { v: hl, reach: 0.16, name: 'end-r' }); Y.push({ v: hi, reach: 0.12, name: 'top' }); }
  if (side === 'back' && room.window.w) X.push({ v: room.window.x, reach: 0.08, name: 'window', line: [cy, room.window.y] });
  for (const o of state.items) {
    const od = defs[o.item]; if (!od || o.id === ignore || o.on) continue;
    if (o.wall === side) {
      const [ow, oh] = od.size; const join = fit && fitted(od); const gap = join ? 0 : 0.08; boxes.push([o.x, o.y, (ow + w) / 2, (oh + h) / 2]); const l: [number, number] = [Math.min(cx, o.x), Math.max(cx, o.x)]; const v: [number, number] = [Math.min(cy, o.y), Math.max(cy, o.y)]; if (Math.abs(o.x - cx) - (ow + w) / 2 > 2) continue;
      X.push({ v: o.x, reach: 0.08, name: `${o.id}mx`, line: v }); Y.push({ v: o.y, reach: 0.08, name: `${o.id}my`, line: l }); for (const s of [-1, 1]) { X.push({ v: o.x + s * ((ow + w) / 2 + gap), reach: join ? JOIN : 0.09, name: `${o.id}ex${s}`, line: v }); if (Math.abs(oh - h) > 0.02) Y.push({ v: o.y + s * (oh - h) / 2, reach: join ? 0.14 : 0.06, name: `${o.id}ay${s}`, line: l }); if (!join) Y.push({ v: o.y + s * ((oh + h) / 2 + gap), reach: 0.08, name: `${o.id}ey${s}`, line: l }); }
    } else if (!o.wall && od.place === 'floor') {
      // Straight above the sofa or the bed that stands against this wall.
      const [ow, odp] = footprint(od, o.rot); const back = side === 'back' ? o.z - odp / 2 + room.d / 2 : side === 'left' ? o.x - ow / 2 + room.w / 2 : room.w / 2 - o.x - ow / 2; if (back > 0.35) continue; const m = side === 'back' ? o.x : o.z; X.push({ v: m, reach: 0.09, name: `${o.id}mx`, line: [od.size[1], cy] });
    }
  }
  const px = pullTo(cx, X.filter((p) => Math.abs(p.v) <= hl + 1e-6)); const py = pullTo(cy, Y.filter((p) => p.v >= lo - 1e-6 && p.v <= hi + 1e-6)); const free = (a: number, b: number): boolean => freeWall(room, state, defs, def, side, a, b, ignore);
  const at = (u: number, v: number): [number, number, number] => (side === 'back' ? [u, v, -room.d / 2 + 0.03] : [(side === 'left' ? -1 : 1) * (room.w / 2 - 0.03), v, u]);
  for (const [a, b] of [[px, py], [px, null], [null, py], [null, null]] as const) { const tx = a?.v ?? cx; const ty = b?.v ?? cy; if (!free(tx, ty)) continue; const guides: Guide[] = []; if (a?.line) guides.push({ a: at(tx, Math.min(a.line[0], ty)), b: at(tx, Math.max(a.line[1], ty)) }); if (b?.line) guides.push({ a: at(Math.min(b.line[0], tx), ty), b: at(Math.max(b.line[1], tx), ty) }); return { x: tx, y: ty, free: true, ok: true, guides, grip: `${a?.name ?? ''}|${b?.name ?? ''}` }; }
  if (side === 'back') for (const o of [{ x: room.window.x, y: room.window.y, w: room.window.w + 0.24, h: room.window.h + 0.24 }, { x: room.door.x, y: room.door.h / 2, w: room.door.w + 0.2, h: room.door.h + 0.1 }]) if (o.w > 0.25) boxes.push([o.x, o.y, (o.w + w) / 2, (o.h + h) / 2]); for (const g of room.gaps ?? []) if (g.side === side) boxes.push([(g.z0 + g.z1) / 2, 0, (g.z1 - g.z0 + 0.1 + w) / 2, g.h + 0.05 + h / 2]);
  const xs = [cx, ...boxes.flatMap(([a, , r]) => [a - r, a + r])].filter((v) => Math.abs(v) <= hl + 1e-6 && Math.abs(v) <= len / 2); const ys = [cy, ...boxes.flatMap(([, b, , r]) => [b - r, b + r])].filter((v) => v >= lo && v <= hi);
  let best: [number, number] | null = null; let q = 2.4 ** 2; for (const a of xs) for (const b of ys) { const e = (a - x) ** 2 + (b - y) ** 2; if (e < q && free(a, b)) { q = e; best = [a, b]; } }
  return best ? { x: best[0], y: best[1], free: false, ok: true, guides: [], grip: '' } : { x: cx, y: cy, free: false, ok: false, guides: [], grip: '' };
}

/** Which way to face when close to a wall, or null in the open. */
export function wallFacing(room: RoomDef, x: number, z: number, near = 0.9): Rot | null {
  const back = z + room.d / 2;
  const left = x + room.w / 2;
  const right = room.w / 2 - x;
  const m = Math.min(back, left, right);
  if (m > near) return null;
  return m === back ? 0 : m === left ? 1 : 3;
}

export const wallLength = (room: RoomDef, side: WallSide): number => (side === 'back' ? room.w : room.d);

export function wallBlocked(room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string): boolean {
  const [w, h] = def.size; if (room.open) return true;
  if (w > wallLength(room, side) || h > room.h || y + h / 2 > wallTop(room, side, Math.abs(x) + w / 2) + EPS) return true;
  if (side === 'back' && room.arch?.bay && Math.abs(x - room.window.x) < (room.window.w + 0.3 + w) / 2 + room.arch.bay.deep && y - h / 2 < room.window.y + room.window.h / 2 + 0.3) return true;
  if (room.gaps?.some((g) => g.side === side && Math.abs((g.z0 + g.z1) / 2 - x) < (g.z1 - g.z0 + 0.1 + w) / 2 - EPS && y - h / 2 < g.h + 0.05)) return true;
  if ([...(room.arch?.windows ?? []), ...(room.arch?.panes ?? [])].some((o) => o.side === side && Math.abs(o.x - x) < (o.w + 0.24 + w) / 2 - EPS && Math.abs(o.y - y) < (o.h + 0.24 + h) / 2 - EPS)) return true;
  if (side === 'back') {
    const holes = [
      { x: room.window.x, y: room.window.y, w: room.window.w + 0.24, h: room.window.h + 0.24 },
      { x: room.door.x, y: room.door.h / 2, w: room.door.w + 0.2, h: room.door.h + 0.1 },
    ].filter((_, i) => (i ? room.door : room.window).w > 0).concat((room.inner ?? []).map((q) => ({ x: q.x, y: q.h / 2, w: q.w + 0.2, h: q.h + 0.1 })));
    // Garlands and other very thin, wide things may cross over the window.
    if (!(w > 1.6 && h < 0.6) && holes.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 - EPS && Math.abs(o.y - y) < (o.h + h) / 2 - EPS)) return true;
  }
  return state.items.some((o) => {
    if (o.id === ignore || o.wall !== side) return false;
    const od = defs[o.item];
    return !!od && Math.abs(o.x - x) < (od.size[0] + w) / 2 - EPS && Math.abs(o.y - y) < (od.size[1] + h) / 2 - EPS;
  });
}

/** Cupboards and hoods hang edge to edge, level with each other, and right into the corner. */
const fitted = (d: ItemDef): boolean => d.place === 'wall' && d.cat === 'kitchen';
const wallLimits = (room: RoomDef, def: ItemDef, side: WallSide): [hl: number, lo: number, hi: number] => [wallLength(room, side) / 2 - def.size[0] / 2 - (fitted(def) ? 0 : 0.05), def.size[1] / 2 + 0.1, (side === 'back' ? room.h : wallTop(room, side)) - def.size[1] / 2 - (fitted(def) ? 0 : 0.08)];
export function freeWall(room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string): boolean {
  const [hl, lo, hi] = wallLimits(room, def, side); return Math.abs(x) <= hl + 1e-6 && y >= lo - 1e-6 && y <= hi + 1e-6 && !wallBlocked(room, state, defs, def, side, x, y, ignore);
}
export function settleWall(
  room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string, reach = 2.2,
): { x: number; y: number; free: boolean } {
  const g = 0.125;
  const [hl, lo, hi] = wallLimits(room, def, side);
  const cx = clamp(snap(x, g), -hl, hl);
  const cy = clamp(snap(y, g), lo, hi);
  let best: { x: number; y: number; q: number } | null = null;
  const edges: [number, number][] = []; if (fitted(def)) for (const o of state.items) {
    const od = defs[o.item]; if (o.id === ignore || o.wall !== side || !od || !fitted(od)) continue; const dh = (od.size[1] - def.size[1]) / 2;
    // Level at the top, in the middle or at the bottom.
    for (const s of [-1, 1]) for (const ty of [o.y, o.y + dh, o.y - dh]) { const tx = o.x + s * (od.size[0] + def.size[0]) / 2; if (freeWall(room, state, defs, def, side, tx, ty, ignore)) edges.push([tx, ty]); }
  }
  const wx = clamp(x, -hl, hl); const wy = clamp(y, lo, hi);
  for (const [a, b] of edges) { const q = (a - wx) ** 2 + (b - wy) ** 2; if (Math.abs(a - wx) <= JOIN + 1e-6 && Math.abs(b - wy) <= JOIN + 1e-6 && (!best || q < best.q)) best = { x: a, y: b, q }; }
  if (best) return { x: best.x, y: best.y, free: true };
  if (!wallBlocked(room, state, defs, def, side, cx, cy, ignore)) return { x: cx, y: cy, free: true };
  for (const [a, b] of edges) { const q = (a - x) ** 2 + (b - y) ** 2; if (q <= reach * reach && (!best || q < best.q)) best = { x: a, y: b, q }; }
  const n = Math.ceil(reach / g);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const tx = clamp(snap(x, g) + i * g, -hl, hl);
      const ty = clamp(snap(y, g) + j * g, lo, hi);
      const q = (tx - x) ** 2 + (ty - y) ** 2;
      if (q > reach * reach || (best && q >= best.q)) continue;
      if (!wallBlocked(room, state, defs, def, side, tx, ty, ignore)) best = { x: tx, y: ty, q };
    }
  }
  return best ? { x: best.x, y: best.y, free: true } : { x: cx, y: cy, free: false };
}

/** Keep a small thing on its shelf or table, avoiding its neighbours when it can. */
export function settleOnSurface(
  state: RoomState, defs: Items, def: ItemDef, parent: string, s: Surface, rot: Rot, x: number, z: number, ignore?: string,
): { x: number; y: number; z: number; free: boolean } {
  const [w, d] = footprint(def, rot);
  const g = 0.05;
  const hw = Math.max(0, s.w / 2 - w / 2);
  const hd = Math.max(0, s.d / 2 - d / 2);
  const kids = state.items.filter((o) => o.on === parent && o.id !== ignore && Math.abs(o.y - s.y) < 0.02);
  const hit = (tx: number, tz: number): boolean => kids.some((o) => {
    const od = defs[o.item];
    if (!od) return false;
    const [ow, odp] = footprint(od, o.rot);
    return Math.abs(o.x - tx) < (w + ow) / 2 - EPS && Math.abs(o.z - tz) < (d + odp) / 2 - EPS;
  });
  const at = (tx: number, tz: number): [number, number] => [
    s.x + clamp(snap(tx - s.x, g), -hw, hw), s.z + clamp(snap(tz - s.z, g), -hd, hd),
  ];
  const [cx, cz] = at(x, z);
  if (!hit(cx, cz)) return { x: cx, y: s.y, z: cz, free: true };
  let best: { x: number; z: number; q: number } | null = null;
  for (let i = -hw; i <= hw + 1e-6; i += g) {
    for (let j = -hd; j <= hd + 1e-6; j += g) {
      const [tx, tz] = at(s.x + i, s.z + j);
      const q = (tx - x) ** 2 + (tz - z) ** 2;
      if ((!best || q < best.q) && !hit(tx, tz)) best = { x: tx, z: tz, q };
    }
  }
  return best ? { x: best.x, y: s.y, z: best.z, free: true } : { x: cx, y: s.y, z: cz, free: false };
}

const spot = (o: Partial<Placed>): Omit<Placed, 'id' | 'item' | 'col'> => ({ rot: 0, x: 0, y: 0, z: 0, ...o });

/** How far curtains and their rod reach past what a wall already keeps free beside a window. */
const CURTAIN = 0.28;
const besideCurtains = (r: RoomDef): RoomDef => { const wide = <T extends { w: number }>(o: T): T => (o.w > 0 ? { ...o, w: o.w + 2 * CURTAIN } : o); return { ...r, window: wide(r.window), ...(r.arch?.windows ? { arch: { ...r.arch, windows: r.arch.windows.map(wide) } } : {}) }; };
/** Where a thing goes when it is tapped in the tray instead of dragged. Null when the room has no space left for it. */
export function autoPlace(room: RoomDef, state: RoomState, defs: Items, def: ItemDef): Omit<Placed, 'id' | 'item' | 'col'> | null {
  if (def.place === 'wall') {
    const y = def.size[1] < 0.6 ? 2.25 : 1.75;
    // Beside the curtains if there is room, else as close to the window as things may hang.
    for (const r of [besideCurtains(room), room]) for (const [side, x] of [['back', 0], ['left', 0.4], ['right', 0.4], ['back', -2]] as [WallSide, number][]) {
      const s = settleWall(r, state, defs, def, side, x, y, undefined, 1.8);
      if (s.free) return spot({ wall: side, x: s.x, y: s.y });
    }
    return null;
  }
  if (def.place === 'rug') {
    const s = settleFloor(room, state, defs, def, 0, 0, 0.75, undefined, 5);
    return s.free ? spot({ x: s.x, z: s.z }) : null;
  }
  const soft = cozyOf(def); if (soft === 'lean' || soft === 'lie') { const s = autoRest(state, defs, def); if (s) return spot(s); }
  else if (def.place === 'small') {
    for (const id of [...state.items.filter((p) => !p.on && defs[p.item]?.surfaces).map((p) => p.id), SILL]) {
      const all = surfacesOf(room, state.items, defs, id);
      for (const s of all) {
        if (!fits(def, 0, s, all)) continue;
        const r = settleOnSurface(state, defs, def, id, s, 0, s.x, s.z);
        if (r.free) return spot({ on: id, x: r.x, y: r.y, z: r.z });
      }
    }
    // A plush she made herself would rather sit on the sofa than on the floor.
    if (def.id.startsWith('own-plush')) { const q = autoRest(state, defs, def); if (q) return spot(q); }
  }
  if (def.back) {
    for (const [rot, x, z] of [[0, 0, -9], [1, -9, 0], [3, 9, 0]] as [Rot, number, number][]) {
      const side = rot === 0 ? room.w / 2 : room.d / 2;
      for (let o = 0; o <= side; o += GRID) {
        for (const sgn of o ? [-1, 1] : [1]) {
          const [tx, tz] = clampFloor(room, def, rot, x || o * sgn, rot ? o * sgn : z);
          if (rot === 0 && blocksDoor(room, def, rot, tx, tz)) continue;
          if (!kept(room, def, rot, tx, tz) && !overlaps(state, defs, def, rot, tx, tz)) return spot({ rot, x: tx, z: tz });
        }
      }
    }
  }
  const s = settleFloor(room, state, defs, def, 0, def.place === 'small' ? 1 : 0.25, def.place === 'small' ? 1.9 : 0.75, undefined, Math.max(room.w, room.d));
  return s.free ? spot({ x: s.x, z: s.z }) : null;
}

export function blocksDoor(room: RoomDef, def: ItemDef, rot: Rot, x: number, z: number): boolean {
  const [w, d] = footprint(def, rot);
  return room.door.w > 0 && Math.abs(x - room.door.x) < (w + room.door.w) / 2 && z - d / 2 < -room.d / 2 + 0.6;
}

/** Make any saved room safe to show: unknown things are left out, and nothing stands on something that is gone. */
export function cleanRoom(r: RoomState, defs: Items): RoomState {
  const known = r.items.filter((i) => defs[i.item]); const ids = new Set(known.map((i) => i.id)); const seen = new Set<string>();
  const items = known.filter((i) => !seen.has(i.id) && !!seen.add(i.id)).map((i) => { const rot = (((Math.round(i.rot) % 4) + 4) % 4) as Rot; const n: Placed = { ...i, rot }; if (i.on && i.on !== SILL && !ids.has(i.on)) { delete n.on; n.y = 0; } if (n.fest !== undefined && typeof n.fest !== 'string') delete n.fest; return n; });
  return { ...r, items };
}

/** Where she stands just inside every way into a room: openings, doors to other rooms and the front door. */
export const waysIn = (room: RoomDef): [number, number][] => [...(room.gaps ?? []).map((q): [number, number] => [(q.side === 'left' ? -1 : 1) * (room.w / 2 - 0.4), (q.z0 + Math.min(q.z1, room.d / 2)) / 2]), ...[...(room.inner ?? []), ...(room.door.w ? [room.door] : [])].map((q): [number, number] => [q.x, -room.d / 2 + 0.55])];
/** Can she walk from every way into this room to every other? */
export function waysFree(s: RoomState, room: RoomDef, defs: Items): boolean {
  const g = new Grid(-room.w / 2, -room.d / 2, room.w / 2, room.d / 2); for (const i of s.items) { const d = defs[i.item]!; if (i.on || i.wall || d.place !== 'floor') continue; const [w, h] = footprint(d, i.rot); g.block(i.x, i.z, w, h, 0, 0.13); }
  const ways = waysIn(room);
  return ways.slice(1).every((to) => { const e = g.path(ways[0]!, to).at(-1) ?? ways[0]!; return Math.hypot(e[0] - to[0], e[1] - to[1]) < 0.3; });
}
/** A starter look: everything for one room in one style, written for a 5.4 × 4.8 m room and stretched to fit others. */
export interface LookThing { i: string; c?: number; at?: [number, number]; r?: Rot; wall?: WallSide; /** Number in the list, or "sill". */ on?: number | 'sill'; /** Which shelf. */ s?: number; lit?: number }
export interface RoomLook { style: string; name: string; surfaces: Record<SurfaceKind, [string, number]>; things: LookThing[]; /** What a living room or a bedroom gets in place of what it leaves out. Here `on` 100 is the first of these, 101 the second. */ living?: LookThing[]; bed?: LookThing[];
  /** Rooms with a list of their own. `studio` is for a room without a kind. When a room is here, nothing else of the look is used in it, and `on` counts from the start of its list. */ rooms?: Partial<Record<RoomKind | 'studio', { surfaces?: Partial<Record<SurfaceKind, [string, number]>>; things: LookThing[] }>> }
/** What does not belong in such a room. A room without a kind, like her first apartment, has everything. */
const ELSEWHERE = { living: /-bed$|^wardrobe$|^sweet-dresser$|^perfume$|^jewel-box$/, bed: /-sofa$|-table$|^diner-stool$|^toadstool$|^stove$|^wood-stove$|fridge$|^counter$|^kitchen-sink$|^plate-dresser$|^bar-cart$|^cooler$|^dining-chair$/ };
/** A fireplace of a look, in a room that has a big one of its own: a low piece from the same look stands there. */
function noFire(t: LookThing, all: LookThing[], look: RoomLook, defs: Items, other: string): LookThing {
  if (!/fireplace|-stove$/.test(t.i) || t.on !== undefined || t.wall) return t; const low = [look.rooms?.dining, look.rooms?.bed, look.rooms?.studio].flatMap((q) => q?.things ?? []).find((q) => /sideboard|console|credenza|dresser|commode|chest/.test(q.i) && !all.some((o) => o.i === q.i) && defs[q.i]?.surfaces?.length); const i = low?.i ?? other;
  const [a, b] = t.at ?? [0, 0]; const { lit: _, ...rest } = t; return { ...rest, i, c: low?.c ?? 0, at: [Math.sign(a) * (2.7 - defs[i]!.size[2] / 2 - 0.02), b] };
}
export function buildLook(look: RoomLook, room: RoomDef, defs: Items, id: (n: number) => string): RoomState {
  const put = (v: number, half: number, base: number): number => (Math.abs(v) > base * 0.45 ? Math.sign(v) * (half - (base - Math.abs(v))) : v);
  const mine = look.rooms?.[room.kind ?? 'studio']; const sf = { ...look.surfaces, ...mine?.surfaces }; const c = (k: SurfaceKind): { id: string; col: number } => ({ id: sf[k][0], col: sf[k][1] });
  let r: RoomState = { wall: c('wall'), floor: room.open?.style === 'picket' ? room.start.floor : c('floor'), window: c('window'), curtain: c('curtain'), door: c('door'), mood: c('mood'), items: [] };
  const kind = room.kind; const tight = !!kind || !!room.gaps?.length; const old = kind === 'living' || kind === 'bed' ? kind : null;
  // A kitchen or bathroom the look has nothing for only gets its colors.
  const plain = mine ? mine.things : kind && !old ? [] : look.things; const hearth = plain.length ? room.hearth : undefined; const things = hearth ? plain.map((t) => noFire(t, plain, look, defs, hearth.else)) : plain; const own = things.length; const more = (!mine && old && look[old]) || [];
  if (hearth) r = { ...r, items: [{ id: id(900), item: hearth.i, col: hearth.cols[look.style] ?? 0, rot: 0, x: hearth.at[0], y: 0, z: hearth.at[1], lit: 1 }] };
  // What the room gets of its own comes first, so it finds its place.
  [...more.map((t, n): [LookThing, number] => [typeof t.on === 'number' ? { ...t, on: t.on - 100 + own } : t, n + own]), ...things.map((t, n): [LookThing, number] => [t, n])].forEach(([t, n]) => {
    if (!mine && old && n < own && t.i !== 'side-table' && ELSEWHERE[old].test(t.i)) return;
    const def = defs[t.i]; if (!def) throw new Error(`${look.style}: unknown thing ${t.i}`); const rot = t.r ?? 0; const base = { id: id(n), item: t.i, col: t.c ?? 0, rot, x: 0, y: 0, z: 0, ...(t.lit !== undefined ? { lit: t.lit } : def.light ? { lit: 1 } : {}) }; const [a, b] = t.at ?? [0, 0]; let p: Placed;
    // A room of another shape leaves out what does not fit.
    if (typeof t.on === 'number' && !r.items.some((i) => i.id === id(t.on as number))) return; if (t.on === 'sill' && !room.window.w) return;
    if (t.on !== undefined) { const on = t.on === 'sill' ? SILL : id(t.on); const s = surfacesOf(room, r.items, defs, on)[t.s ?? 0]; if (!s && hearth) return; if (!s) throw new Error(`${look.style}: nothing to put ${t.i} on`); const q = settleOnSurface(r, defs, def, on, s, rot, s.x + a, s.z + b); if (!q.free) return; p = { ...base, on, x: q.x, y: q.y, z: q.z }; }
    else if (t.wall) { const u = t.wall === 'back' ? put(a, room.w / 2, 2.7) : put(a, room.d / 2, 2.4); const q = freeWall(room, r, defs, def, t.wall, u, b) ? { x: u, y: b, free: true } : settleWall(room, r, defs, def, t.wall, u, b); if (!q.free) return; p = { ...base, wall: t.wall, x: q.x, y: q.y }; }
    else { const x = put(a, room.w / 2, 2.7); const z = put(b, room.d / 2, 2.4); // Exactly where the look says, when nothing is in the way there.
      const q = freeFloor(room, r, defs, def, rot, x, z) ? { x, z, free: true } : settleFloor(room, r, defs, def, rot, x, z, undefined, 3); if (!q.free) return;
      // Tall things stay against their wall. Pushed off it, they would stand in the middle of a room with openings.
      if (tight && def.back && def.cat !== 'rest' && (rot % 2 ? room.w / 2 - Math.abs(q.x) : q.z + room.d / 2) > def.size[2] / 2 + 0.16) return;
      p = { ...base, x: q.x, z: q.z }; }
    const next = { ...r, items: [...r.items, p] }; if (tight && !p.on && !p.wall && def.place === 'floor' && !waysFree(next, room, defs)) return; r = next;
  });
  return r;
}
