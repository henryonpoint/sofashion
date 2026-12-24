import all from '../data/holidays.json';
import { decorateFor, festOf, packAway, type Holiday } from '../game/holidays';
import type { RoomState } from '../game/types';
import { ITEMS } from '../view/build';
import type { Decorator } from './decorate';

export const HOLIDAYS = all as unknown as Holiday[];
/** What the rooms were like before, to take one tap back. */
export type Before = [d: Decorator, state: RoomState][];
/** Lay a holiday over these rooms, each as one undo step. Null takes the holiday away. Rooms that stay as they are get no step. */
export function dressRooms(rooms: Decorator[], h: Holiday | null, palette?: string): Before {
  const was: Before = []; for (const d of rooms) { const next = h ? decorateFor(d.room, d.state, ITEMS, h, palette) : packAway(d.room, d.state, ITEMS); if (next === d.state || JSON.stringify(next) === JSON.stringify(d.state)) continue; was.push([d, d.state]); d.apply(next); } return was;
}
/** Which holiday a home is decorated for, starting with the room she is in. */
export const festIn = (now: Decorator): string | null => [now, ...now.home.rooms].map((d) => festOf(d.state)).find((f) => f) ?? null;
