import { Grid } from './grid';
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
/** Things on the windowsill have this as their `on`. */
export const SILL = 'sill';
export const sillTop = (r: RoomDef): number => r.window.y - r.window.h / 2 - 0.09;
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
  if (p.on === SILL) return { x: room.window.x + p.x, y: sillTop(room), z: -room.d / 2 + 0.13 + p.z, rot: p.rot };
  if (p.on) {
    const parent = items.find((i) => i.id === p.on);
    if (parent) {
      const w = worldPose(parent, room, items, defs);
      const [dx, dz] = turn(p.x, p.z, w.rot);
      return { x: w.x + dx, y: w.y + p.y, z: w.z + dz, rot: (w.rot + p.rot) % 4 };
    }
  }
  if (p.wall === 'back') return { x: p.x, y: p.y, z: -room.d / 2, rot: 0 };
  if (p.wall === 'left') return { x: -room.w / 2, y: p.y, z: p.x, rot: 1 };
  if (p.wall === 'right') return { x: room.w / 2, y: p.y, z: p.x, rot: 3 };
  if (defs[p.item]?.place === 'hang') return { x: p.x, y: room.h - HANG_GAP, z: p.z, rot: p.rot };
  return { x: p.x, y: p.y, z: p.z, rot: p.rot };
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
function exactFloor(def: RoomDef, state: RoomState, defs: Items, item: ItemDef, rot: Rot, x: number, z: number, ignore?: string): boolean {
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
  const edges = joints(def, state, defs, item, rot, ignore).filter(([a, b]) => exactFloor(def, state, defs, item, rot, a, b, ignore));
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

function wallBlocked(room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string): boolean {
  const [w, h] = def.size; if (room.open) return true;
  if (w > wallLength(room, side) || h > room.h) return true;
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
const wallLimits = (room: RoomDef, def: ItemDef, side: WallSide): [hl: number, lo: number, hi: number] => [wallLength(room, side) / 2 - def.size[0] / 2 - (fitted(def) ? 0 : 0.05), def.size[1] / 2 + 0.1, room.h - def.size[1] / 2 - (fitted(def) ? 0 : 0.08)];
function exactWall(room: RoomDef, state: RoomState, defs: Items, def: ItemDef, side: WallSide, x: number, y: number, ignore?: string): boolean {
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
    for (const s of [-1, 1]) for (const ty of [o.y, o.y + dh, o.y - dh]) { const tx = o.x + s * (od.size[0] + def.size[0]) / 2; if (exactWall(room, state, defs, def, side, tx, ty, ignore)) edges.push([tx, ty]); }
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

/** Where a thing goes when it is tapped in the tray instead of dragged. Null when the room has no space left for it. */
export function autoPlace(room: RoomDef, state: RoomState, defs: Items, def: ItemDef): Omit<Placed, 'id' | 'item' | 'col'> | null {
  if (def.place === 'wall') {
    const y = def.size[1] < 0.6 ? 2.25 : 1.75;
    for (const [side, x] of [['back', 0], ['left', 0.4], ['right', 0.4], ['back', -2]] as [WallSide, number][]) {
      const s = settleWall(room, state, defs, def, side, x, y, undefined, 1.8);
      if (s.free) return spot({ wall: side, x: s.x, y: s.y });
    }
    return null;
  }
  if (def.place === 'rug') {
    const s = settleFloor(room, state, defs, def, 0, 0, 0.75, undefined, 5);
    return s.free ? spot({ x: s.x, z: s.z }) : null;
  }
  if (def.place === 'small') {
    for (const id of [...state.items.filter((p) => !p.on && defs[p.item]?.surfaces).map((p) => p.id), SILL]) {
      const all = surfacesOf(room, state.items, defs, id);
      for (const s of all) {
        if (!fits(def, 0, s, all)) continue;
        const r = settleOnSurface(state, defs, def, id, s, 0, s.x, s.z);
        if (r.free) return spot({ on: id, x: r.x, y: r.y, z: r.z });
      }
    }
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
  const items = known.filter((i) => !seen.has(i.id) && !!seen.add(i.id)).map((i) => { const rot = (((Math.round(i.rot) % 4) + 4) % 4) as Rot; const n: Placed = { ...i, rot }; if (i.on && i.on !== SILL && !ids.has(i.on)) { delete n.on; n.y = 0; } return n; });
  return { ...r, items };
}

/** Where she stands just inside every way into a room: openings, doors to other rooms and the front door. */
export const waysIn = (room: RoomDef): [number, number][] => [...(room.gaps ?? []).map((q): [number, number] => [(q.side === 'left' ? -1 : 1) * (room.w / 2 - 0.4), (q.z0 + Math.min(q.z1, room.d / 2)) / 2]), ...[...(room.inner ?? []), ...(room.door.w ? [room.door] : [])].map((q): [number, number] => [q.x, -room.d / 2 + 0.55])];
/** Can she walk from every way into this room to every other? */
function waysFree(s: RoomState, room: RoomDef, defs: Items): boolean {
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
export function buildLook(look: RoomLook, room: RoomDef, defs: Items, id: (n: number) => string): RoomState {
  const put = (v: number, half: number, base: number): number => (Math.abs(v) > base * 0.45 ? Math.sign(v) * (half - (base - Math.abs(v))) : v);
  const mine = look.rooms?.[room.kind ?? 'studio']; const sf = { ...look.surfaces, ...mine?.surfaces }; const c = (k: SurfaceKind): { id: string; col: number } => ({ id: sf[k][0], col: sf[k][1] });
  let r: RoomState = { wall: c('wall'), floor: room.open?.style === 'picket' ? room.start.floor : c('floor'), window: c('window'), curtain: c('curtain'), door: c('door'), mood: c('mood'), items: [] };
  const kind = room.kind; const old = kind === 'living' || kind === 'bed' ? kind : null;
  // A kitchen or bathroom the look has nothing for only gets its colors.
  const things = mine ? mine.things : kind && !old ? [] : look.things; const own = things.length; const more = (!mine && old && look[old]) || [];
  // What the room gets of its own comes first, so it finds its place.
  [...more.map((t, n): [LookThing, number] => [typeof t.on === 'number' ? { ...t, on: t.on - 100 + own } : t, n + own]), ...things.map((t, n): [LookThing, number] => [t, n])].forEach(([t, n]) => {
    if (!mine && old && n < own && t.i !== 'side-table' && ELSEWHERE[old].test(t.i)) return;
    const def = defs[t.i]; if (!def) throw new Error(`${look.style}: unknown thing ${t.i}`); const rot = t.r ?? 0; const base = { id: id(n), item: t.i, col: t.c ?? 0, rot, x: 0, y: 0, z: 0, ...(t.lit !== undefined ? { lit: t.lit } : def.light ? { lit: 1 } : {}) }; const [a, b] = t.at ?? [0, 0]; let p: Placed;
    // A room of another shape leaves out what does not fit.
    if (typeof t.on === 'number' && !r.items.some((i) => i.id === id(t.on as number))) return; if (t.on === 'sill' && !room.window.w) return;
    if (t.on !== undefined) { const on = t.on === 'sill' ? SILL : id(t.on); const s = surfacesOf(room, r.items, defs, on)[t.s ?? 0]; if (!s) throw new Error(`${look.style}: nothing to put ${t.i} on`); const q = settleOnSurface(r, defs, def, on, s, rot, s.x + a, s.z + b); if (!q.free) return; p = { ...base, on, x: q.x, y: q.y, z: q.z }; }
    else if (t.wall) { const u = t.wall === 'back' ? put(a, room.w / 2, 2.7) : put(a, room.d / 2, 2.4); const q = exactWall(room, r, defs, def, t.wall, u, b) ? { x: u, y: b, free: true } : settleWall(room, r, defs, def, t.wall, u, b); if (!q.free) return; p = { ...base, wall: t.wall, x: q.x, y: q.y }; }
    else { const x = put(a, room.w / 2, 2.7); const z = put(b, room.d / 2, 2.4); // Exactly where the look says, when nothing is in the way there.
      const q = exactFloor(room, r, defs, def, rot, x, z) ? { x, z, free: true } : settleFloor(room, r, defs, def, rot, x, z, undefined, 3); if (!q.free) return;
      // Tall things stay against their wall. Pushed off it, they would stand in the middle of a room with openings.
      if (kind && def.back && def.cat !== 'rest' && (rot % 2 ? room.w / 2 - Math.abs(q.x) : q.z + room.d / 2) > def.size[2] / 2 + 0.16) return;
      p = { ...base, x: q.x, z: q.z }; }
    const next = { ...r, items: [...r.items, p] }; if (kind && !p.on && !p.wall && def.place === 'floor' && !waysFree(next, room, defs)) return; r = next;
  });
  return r;
}
