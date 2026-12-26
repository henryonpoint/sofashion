import { newId } from '../game/commands';
import { deliver } from '../game/deliver';
import type { Own, RoomDef } from '../game/types';
import { store } from '../store';
import { ITEMS } from '../view/build';

/** Send something she got in a shop to her apartment. False when the box there is full. */
export async function sendHome(item: string, col = 0, own?: Own): Promise<boolean> {
  const [room, before] = await Promise.all([import('../data/rooms/home.json'), import('../data/rooms-before.json')]); const s = store.get();
  const next = deliver(room.default as unknown as RoomDef, s.rooms.home, { item, col, ...(own ? { own } : {}) }, ITEMS, newId(), s.done, before.default as unknown as Parameters<typeof deliver>[6]); if (!next) return false;
  store.set({ rooms: { ...s.rooms, home: next } }); return true;
}
