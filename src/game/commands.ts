import { autoPlace, footprint, settleFloor, settleOnSurface, surfacesOf, type Items } from './placement';
import type { Placed, RoomDef, RoomState, Rot, SurfaceKind } from './types';

let counter = 0;
export const newId = (): string => `i${Date.now().toString(36)}${(counter++).toString(36)}`;

/** Everything below takes a room and returns a new one. */
export const addItem = (r: RoomState, p: Placed): RoomState => ({ ...r, items: [...r.items, p] });

export function moveItem(r: RoomState, id: string, to: Partial<Placed>): RoomState {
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
    const top = surfacesOf(def, r.items, defs, p.on).find((s) => Math.abs(s.y - p.y) < 0.02);
    if (!top) return editItem(r, id, { rot });
    const s = settleOnSurface(r, defs, d, p.on, top, rot, p.x, p.z, id);
    return editItem(r, id, { rot, x: s.x, z: s.z });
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
  if (p.on) { const top = surfacesOf(def, r.items, defs, p.on).find((s) => Math.abs(s.y - p.y) < 0.02); const s = top && settleOnSurface(r, defs, d, p.on, top, p.rot, p.x, p.z); if (s?.free) at = { on: p.on, rot: p.rot, x: s.x, y: s.y, z: s.z }; }
  at ??= autoPlace(def, r, defs, d); if (!at) return null;
  const next: Placed = { id: nid, item: p.item, col: p.col, rot: p.rot, x: 0, y: 0, z: 0, ...at };
  if (p.lit !== undefined) next.lit = p.lit;
  return { room: addItem(r, next), id: nid };
}

export const setSurface = (r: RoomState, kind: SurfaceKind, id: string, col: number): RoomState => ({ ...r, [kind]: { id, col } });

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
