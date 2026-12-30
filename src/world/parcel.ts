import before from '../data/rooms-before.json';
import { asBefore, HOMES, myHomes, type HomeDef } from '../game/homes';
import { newId } from '../game/commands';
import { autoPlace, cleanRoom } from '../game/placement';
import { openRoom } from '../game/refit';
import type { Own, Placed, RoomDef, RoomState } from '../game/types';
import { store } from '../store';
import { ITEMS } from '../view/build';

const ROOMS = import.meta.glob<RoomDef>('../data/rooms/*.json', { import: 'default' });
/** Where a parcel goes: the newest home she has moved into, and her first apartment before that. */
export function dwelling(): HomeDef { const s = store.get(); const mine = myHomes(s); for (const id of [...s.owned].reverse()) { const h = mine.find((q) => `home:${q.id}` === id && s.done.includes(`moved:${q.id}`)); if (h) return h; } return HOMES[0]!; }
const start = async (h: HomeDef): Promise<{ def: RoomDef; r: RoomState } | null> => { const load = ROOMS[`../data/rooms/${h.id}.json`]; if (!load) return null; const def = asBefore(await load(), h.id, store.get().done, before as unknown as Parameters<typeof asBefore>[3]); const was = store.get().rooms[h.id]; return { def, r: was ? cleanRoom(openRoom(def, cleanRoom(was, ITEMS), ITEMS), ITEMS) : cleanRoom(def.start, ITEMS) }; };
/** Small things wait on a table or shelf of her home, and in the dorm next to the campus. Where there is no room she still finds them in Decorate. */
export async function standHome(items: string[]): Promise<void> {
  for (const h of new Set([dwelling(), ...myHomes(store.get()).filter((q) => q.id === 'dorm')])) { const s = await start(h); if (!s) continue; let { r } = s; for (const item of items) { if (r.items.some((i) => i.item === item)) continue; const at = autoPlace(s.def, r, ITEMS, ITEMS[item]!); if (at?.on) r = { ...r, items: [...r.items, { id: newId(), item, col: 0, ...at }] }; } store.set({ rooms: { ...store.get().rooms, [h.id]: { ...r, size: [s.def.w, s.def.d] } } }); }
}
/** Things go into a moving box in the middle room of her home. The box keeps their colors until she opens it. */
export async function sendHome(things: { item: string; col: number; own?: Own }[]): Promise<HomeDef> {
  const h = dwelling(); const s = await start(h); if (!s) return h; const { def } = s; let { r } = s; const pack = things.map((t): Placed => ({ id: newId(), rot: 0, x: 0, y: 0, z: 0, ...t }));
  const old = r.items.find((i) => i.id.startsWith('parcel') && i.pack);
  if (old) r = { ...r, items: r.items.map((i) => (i === old ? { ...i, pack: [...i.pack!, ...pack] } : i)) };
  else { const at = autoPlace(def, r, ITEMS, ITEMS['moving-box']!); r = { ...r, items: [...r.items, { id: `parcel${newId()}`, item: 'moving-box', col: 0, rot: 0, x: at?.x ?? 0, y: 0, z: at?.z ?? def.d / 2 - 0.4, pack }] }; }
  store.set({ rooms: { ...store.get().rooms, [h.id]: { ...r, size: [def.w, def.d] } } }); return h;
}
