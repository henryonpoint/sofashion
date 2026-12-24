/** Rooms that were built anew: what she had put in them moves along. Rules only, no three and no page. */
import shapes from '../data/rooms-shape.json';
import { autoPlace, freeFloor, freeWall, settleFloor, settleOnSurface, settleWall, SILL, surfacesOf, waysFree, type Items } from './placement';
import type { Placed, RoomDef, RoomState } from './types';

/** How a room was before: its size, and the marks of the furniture it came with. */
export type Shapes = Record<string, { w: number; d: number; as: string[] }>;
/** Short mark of everything in a room, whatever lamps are on. Two rooms with the same mark are furnished the same. */
export function markOf(s: RoomState): string {
  const face = (['wall', 'floor', 'window', 'curtain', 'door', 'mood'] as const).map((k) => [s[k].id, s[k].col, s[k].own ?? 0]); const text = JSON.stringify([face, s.items.map((i) => [i.item, i.col, i.rot, i.x, i.y, i.z, i.wall ?? '', i.on ?? '', i.own ?? 0])]);
  let a = 0x811c9dc5; let b = 0x1234567; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 13; } return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
/** A saved room as it is now. A room she never changed simply gets its new furniture; in one she did, everything finds a place again. */
export function openRoom(room: RoomDef, saved: RoomState, defs: Items, start: RoomState = room.start, old: Shapes = shapes): RoomState {
  const was = old[room.id]; const [w, d] = saved.size ?? (was ? [was.w, was.d] : [room.w, room.d]); if ((saved.size || !was) && w === room.w && d === room.d) return saved;
  return !saved.size && was!.as.includes(markOf(saved)) ? { ...start, size: [room.w, room.d] } : refit(room, saved, defs, w, d);
}
/** Everything stays as far from its wall as it was. What is in a doorway now goes to the nearest free place, and what finds none waits in a moving box with its colors. */
export function refit(room: RoomDef, s: RoomState, defs: Items, w = room.w, d = room.d): RoomState {
  const slide = (v: number, half: number, from: number, to: number): number => { const edge = from / 2 - Math.abs(v) - half; return from === to ? v : edge < from * 0.2 ? Math.sign(v) * Math.max(0, to / 2 - half - Math.max(0, edge)) : v * (to / from); };
  let r: RoomState = { ...s, items: [], size: [room.w, room.d] }; const left: Placed[] = []; const reach = room.w + room.d; const kids = s.items.filter((i) => i.on); const gone = new Set<string>();
  // In a room of the same size things may stand as close together as they did: only the doorways are new.
  const near = (): RoomState => (w === room.w && d === room.d ? { ...r, items: [] } : r); const add = (p: Placed): void => { r = { ...r, items: [...r.items, p] }; };
  const auto = (p: Placed): boolean => { const q = autoPlace(room, r, defs, defs[p.item]!); if (!q) return false; const { on: _, wall: __, ...rest } = p; add({ ...rest, ...q }); return true; };
  // In a room of another size nothing may shut her out.
  const open = (p: Placed): boolean => (w === room.w && d === room.d) || defs[p.item]!.place !== 'floor' || waysFree({ ...r, items: [...r.items, p] }, room, defs);
  // The biggest things choose first, then the order is as it was.
  const area = (p: Placed): number => { const q = defs[p.item]!; return q.place === 'floor' && !p.wall ? q.size[0] * q.size[2] : 0; };
  for (const p of s.items.filter((i) => !i.on && defs[i.item]).sort((a, b) => area(b) - area(a))) {
    const def = defs[p.item]!;
    if (p.wall) { const back = p.wall === 'back'; const x = slide(p.x, def.size[0] / 2, back ? w : d, back ? room.w : room.d); const y = Math.min(p.y, room.h - def.size[1] / 2); if (freeWall(room, near(), defs, def, p.wall, x, y)) { add({ ...p, x, y }); continue; } const q = settleWall(room, r, defs, def, p.wall, x, y, undefined, 2.5); if (q.free) add({ ...p, x: q.x, y: q.y }); else if (!auto(p)) { gone.add(p.id); left.push(p); } continue; }
    const side = p.rot % 2 === 1; const x = slide(p.x, def.size[side ? 2 : 0] / 2, w, room.w); const z = slide(p.z, def.size[side ? 0 : 2] / 2, d, room.d);
    if (freeFloor(room, near(), defs, def, p.rot, x, z) && open({ ...p, x, z })) { add({ ...p, x, z }); continue; } const q = settleFloor(room, r, defs, def, p.rot, x, z, undefined, reach);
    if (q.free && open({ ...p, x: q.x, z: q.z })) add({ ...p, x: q.x, z: q.z }); else if (!auto(p)) { gone.add(p.id); left.push(p); }
  }
  for (const p of kids) {
    const def = defs[p.item]; if (!def) continue; const host = p.on === SILL ? !!room.window.w : r.items.some((i) => i.id === p.on);
    if (host && p.on !== SILL) { add(p); continue; } if (host) { const f = surfacesOf(room, r.items, defs, SILL)[0]; if (f) { const q = settleOnSurface(r, defs, def, SILL, f, p.rot, p.x, p.z); if (q.free) { add({ ...p, x: q.x, y: q.y, z: q.z }); continue; } } }
    if (!auto(p)) left.push(p);
  }
  const rank = new Map(s.items.map((i, n) => [i.id, n])); r = { ...r, items: [...r.items].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!) };
  const box = defs['moving-box']; if (left.length && box) { const old = left.filter((i) => i.pack).flatMap((i) => i.pack!); const pack = [...left.filter((i) => i.item !== 'moving-box'), ...old].map(({ on: _, wall: __, fest: ___, ...i }) => i); const q = autoPlace(room, r, defs, box); if (pack.length) add({ id: `kept${r.items.length}`, item: 'moving-box', col: 0, rot: 0, x: q?.x ?? 0, y: 0, z: q?.z ?? room.d / 2 - 0.4, pack }); }
  return r;
}
