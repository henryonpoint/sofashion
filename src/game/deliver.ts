import { asBefore } from './homes';
import { autoPlace, cleanRoom, type Items } from './placement';
import { openRoom } from './refit';
import type { Placed, RoomDef, RoomState } from './types';

/** Shops bring what she got to her apartment: it waits there in a moving box, in the colors she chose. A tap on the box puts everything in its place. */
export const BOX = 'shopbox'; const MOST = 24;
type Before = Parameters<typeof asBefore>[3];
/** Her room with one more thing in the delivery box. A room she never changed starts from how it is now. */
export function deliver(room: RoomDef, saved: RoomState | undefined, thing: Pick<Placed, 'item' | 'col' | 'own'>, defs: Items, id: string, done: readonly string[] = [], before: Before = {}): RoomState | null {
  if (!defs[thing.item] || !defs['moving-box']) return null; const def = asBefore(room, room.id, done, before);
  const s = cleanRoom(saved ? openRoom(room, cleanRoom(saved, defs), defs) : { ...def.start, size: [room.w, room.d] }, defs);
  const p: Placed = { id, item: thing.item, col: thing.col, rot: 0, x: 0, y: 0, z: 0, ...(thing.own ? { own: thing.own } : {}) };
  const old = s.items.find((i) => i.id === BOX && i.pack); if (old) { if (old.pack!.length >= MOST) return null; return { ...s, items: s.items.map((i) => (i === old ? { ...i, pack: [...i.pack!, p] } : i)) }; }
  const at = autoPlace(room, s, defs, defs['moving-box']!);
  return { ...s, items: [...s.items, { id: BOX, item: 'moving-box', col: 0, rot: 0, x: at?.x ?? 0, y: 0, z: at?.z ?? room.d / 2 - 0.45, pack: [p] }] };
}
