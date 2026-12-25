import { autoPlace, fits, footprint, freeFloor, freeWall, settleFloor, settleOnSurface, settleWall, surfacesOf, turn, worldPose, type Items } from './placement';
import { settleRest, takesRest } from './rest';
import { carryOwn, fitChoice, fitOwn, fitPlaced } from './restyle';
import type { ItemDef, Own, Placed, RoomDef, RoomState, Rot, SurfaceChoice, SurfaceKind } from './types';

let counter = 0;
export const newId = (): string => `i${Date.now().toString(36)}${(counter++).toString(36)}`;

/** The nearest place for a thing on what it stands on now: a soft seat, or the same shelf. */
function settleOn(def: RoomDef, r: RoomState, defs: Items, d: ItemDef, p: Placed, rot: Rot, x: number, z: number, ignore?: string, snug = true): { x: number; y: number; z: number; free: boolean } | null {
  const top = surfacesOf(def, r.items, defs, p.on!).find((s) => Math.abs(s.y - p.y) < 0.02); const host = r.items.find((i) => i.id === p.on); const soft = host && !top && takesRest(defs[host.item]!) ? settleRest(r, defs, d, host.id, rot, x, z, ignore, snug) : null; return soft ?? (top ? settleOnSurface(r, defs, d, p.on!, top, rot, x, z, ignore) : null);
}

/** Everything below takes a room and returns a new one. */
export const addItem = (r: RoomState, p: Placed): RoomState => ({ ...r, items: [...r.items, p] });

/** `top`: it also comes last, so a rug lands on top of other rugs. */
export function moveItem(r: RoomState, id: string, to: Partial<Placed>, top = false): RoomState {
  if (top) { const p = r.items.find((i) => i.id === id); if (p) r = { ...r, items: [...r.items.filter((i) => i.id !== id), p] }; }
  return {
    ...r,
    items: r.items.map((i) => {
      if (i.id !== id) return i;
      const n: Placed = { ...i, ...to };
      if (!to.on) delete n.on;
      if (!to.wall) delete n.wall;
      return n;
    }),
  };
}

export const editItem = (r: RoomState, id: string, patch: Partial<Placed>): RoomState => ({
  ...r, items: r.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
});

/** Put away an item and whatever was standing on it. */
export const removeItem = (r: RoomState, id: string): RoomState => ({ ...r, items: r.items.filter((i) => i.id !== id && i.on !== id) });

export function turnItem(def: RoomDef, r: RoomState, defs: Items, id: string): RoomState {
  const p = r.items.find((i) => i.id === id);
  const d = p && defs[p.item];
  if (!p || !d || p.wall) return r;
  const rot = ((p.rot + 1) % 4) as Rot;
  if (p.on) {
    const s = settleOn(def, r, defs, d, p, rot, p.x, p.z, id); return editItem(r, id, s ? { rot, x: s.x, y: s.y, z: s.z } : { rot });
  }
  const s = settleFloor(def, r, defs, d, rot, p.x, p.z, id); if (!s.free) return r;
  return editItem(r, id, { rot, x: s.x, z: s.z });
}

export function copyItem(def: RoomDef, r: RoomState, defs: Items, id: string): { room: RoomState; id: string } | null {
  const p = r.items.find((i) => i.id === id);
  const d = p && defs[p.item];
  if (!p || !d) return null;
  // Null also when there is no space left.
  const nid = newId();
  let at: Partial<Placed> | null = null;
  if (!p.on && !p.wall) {
    const [w] = footprint(d, p.rot);
    const s = settleFloor(def, r, defs, d, p.rot, p.x + w, p.z, undefined, 3);
    if (s.free) at = { x: s.x, z: s.z, y: 0, rot: p.rot };
  }
  if (p.on) { const s = settleOn(def, r, defs, d, p, p.rot, p.x, p.z); if (s?.free) at = { on: p.on, rot: p.rot, x: s.x, y: s.y, z: s.z }; }
  at ??= autoPlace(def, r, defs, d); if (!at) return null;
  const next: Placed = { id: nid, item: p.item, col: p.col, rot: p.rot, x: 0, y: 0, z: 0, ...at };
  if (p.lit !== undefined) next.lit = p.lit; if (p.own) next.own = p.own;
  return { room: addItem(r, next), id: nid };
}

export const setSurface = (r: RoomState, kind: SurfaceKind, id: string, col: number, own?: SurfaceChoice['own']): RoomState => ({ ...r, [kind]: fitChoice({ id, col, ...(own ? { own } : {}) }) });

/** Give things new colors. `own` left out means the colors as they come. */
export const restyle = (r: RoomState, ids: readonly string[], f: (p: Placed) => Placed): RoomState => ({ ...r, items: r.items.map((i) => (ids.includes(i.id) ? fitPlaced(f(i)) : i)) });
export function wear(p: Placed, col: number, own?: Own): Placed { const { own: _, ...rest } = p; const q = own && fitOwn(own); return { ...rest, col, ...(q ? { own: q } : {}) }; }

/** Put another thing in the place of this one: the same back line, the same middle, and what stood on it stands on the new one. Null when it does not fit. */
export function swapItem(def: RoomDef, r: RoomState, defs: Items, id: string, item: string, col = 0): RoomState | null {
  const p = r.items.find((i) => i.id === id); const a = p && defs[p.item]; const b = defs[item]; if (!p || !a || !b || a.place !== b.place) return null; let at: Partial<Placed> | null = null;
  if (p.wall) { const y = Math.min(def.h - b.size[1] / 2 - 0.08, Math.max(b.size[1] / 2 + 0.1, p.y)); const s = freeWall(def, r, defs, b, p.wall, p.x, y, id) ? { x: p.x, y, free: true } : settleWall(def, r, defs, b, p.wall, p.x, y, id, 1.2); if (s.free) at = { x: s.x, y: s.y }; }
  else if (p.on) { const all = surfacesOf(def, r.items, defs, p.on); const top = all.find((s) => Math.abs(s.y - p.y) < 0.02); if (!top) { const s = settleOn(def, r, defs, b, p, p.rot, p.x, p.z, id); if (s?.free) at = { x: s.x, y: s.y, z: s.z }; } else if (fits(b, p.rot, top, all)) { const s = settleOnSurface(r, defs, b, p.on, top, p.rot, p.x, p.z, id); if (s.free) at = { x: s.x, y: s.y, z: s.z }; } }
  else {
    const [ox, oz] = a.back || b.back ? turn(0, (b.size[2] - a.size[2]) / 2, p.rot) : [0, 0]; const [w, d] = footprint(b, p.rot); const hw = def.w / 2 - w / 2; const hd = def.d / 2 - d / 2; const x = Math.min(hw, Math.max(-hw, p.x + ox)); const z = Math.min(hd, Math.max(-hd, p.z + oz));
    const s = freeFloor(def, r, defs, b, p.rot, x, z, id) ? { x, z, free: true } : settleFloor(def, r, defs, b, p.rot, x, z, id, 1.2); if (s.free) at = { x: s.x, z: s.z };
  }
  if (!at) return null; const own = carryOwn(a, b, p.own); const next = wear({ ...p, item, ...at }, col, own); if (b.light || b.tap === 'tv') next.lit = a.light || a.tap === 'tv' ? p.lit ?? 1 : 1; else delete next.lit;
  let q: RoomState = { ...r, items: r.items.filter((i) => i.on !== id).map((i) => (i.id === id ? next : i)) };
  for (const k of r.items.filter((i) => i.on === id)) {
    const kd = defs[k.item]!; const all = [...(b.surfaces ?? [])].sort((m, n) => Math.abs(m.y - k.y) - Math.abs(n.y - k.y)); let done = false;
    const soft = settleRest(q, defs, kd, id, k.rot, k.x, k.z); if (soft) { q = addItem(q, { ...k, x: soft.x, y: soft.y, z: soft.z }); continue; }
    for (const s of all) { if (!fits(kd, k.rot, s, b.surfaces!)) continue; const t = settleOnSurface(q, defs, kd, id, s, k.rot, k.x, k.z); if (t.free) { q = addItem(q, { ...k, x: t.x, y: t.y, z: t.z }); done = true; break; } }
    if (!done) { const t = autoPlace(def, q, defs, kd); if (!t) return null; const { on: _, wall: __, ...rest } = k; q = addItem(q, { ...rest, ...t }); }
  }
  return q;
}
/** Move a thing and what stands on it to another room of the home. Null when there is no space for it there. */
export function sendItem(from: RoomState, to: RoomState, room: RoomDef, defs: Items, id: string): { from: RoomState; to: RoomState; id: string } | null {
  const p = from.items.find((i) => i.id === id); const d = p && defs[p.item]; if (!p || !d) return null; const at = autoPlace(room, to, defs, d); if (!at) return null; const { on: _, wall: __, ...rest } = p;
  return { from: removeItem(from, id), to: { ...to, items: [...to.items, { ...rest, ...at }, ...from.items.filter((i) => i.on === id)] }, id };
}
/** A tiny step with the arrow keys, if nothing is in the way. */
export function nudgeItem(def: RoomDef, r: RoomState, defs: Items, id: string, dx: number, dy: number): RoomState {
  const p = r.items.find((i) => i.id === id); const d = p && defs[p.item]; if (!p || !d) return r;
  if (p.wall) { const x = p.x + (p.wall === 'left' ? -dx : dx); const y = p.y - dy; return freeWall(def, r, defs, d, p.wall, x, y, id) ? editItem(r, id, { x, y }) : r; }
  if (p.on) { const w = worldPose(p, def, r.items, defs); const [x, z] = turn(dx, dy, -(w.rot - p.rot)); const far = (v: number): number => (Math.abs(v) < 0.001 ? 0 : Math.sign(v) * Math.max(0.05, Math.abs(v))); const t = settleOn(def, r, defs, d, p, p.rot, p.x + far(x), p.z + far(z), id, false); return t?.free && (t.x !== p.x || t.z !== p.z) ? editItem(r, id, { x: t.x, y: t.y, z: t.z }) : r; }
  const [w, h] = footprint(d, p.rot); const hw = def.w / 2 - w / 2; const hd = def.d / 2 - h / 2; const x = Math.min(hw, Math.max(-hw, p.x + dx)); const z = Math.min(hd, Math.max(-hd, p.z + dy)); return (x !== p.x || z !== p.z) && freeFloor(def, r, defs, d, p.rot, x, z, id) ? editItem(r, id, { x, z }) : r;
}

/** Undo and redo by keeping whole snapshots: they are tiny, and nothing can get out of step. */
export class History<T> {
  private past: T[] = [];
  private future: T[] = [];
  constructor(private limit = 80) {}
  push(before: T): void {
    this.past.push(before);
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
  }
  undo(now: T): T | null {
    const p = this.past.pop();
    if (p === undefined) return null;
    this.future.push(now);
    return p;
  }
  redo(now: T): T | null {
    const f = this.future.pop();
    if (f === undefined) return null;
    this.past.push(now);
    return f;
  }
  get canUndo(): boolean { return this.past.length > 0; }
  get canRedo(): boolean { return this.future.length > 0; }
  clear(): void { this.past = []; this.future = []; }
}
