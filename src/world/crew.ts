import crew from '../data/crew.json';
import { fitLook } from '../game/look';
import { fitOutfit } from '../game/outfit';
import type { Spot2, Vec3 } from '../game/types';
import type { Pose } from '../view/doll';
import { Person } from './person';
import type { Place, World } from './world';

export type Who = keyof typeof crew;
export const lookOf = (id: Who): ReturnType<typeof fitLook> => fitLook(crew[id].look);
export const clothesOf = (id: Who): ReturnType<typeof fitOutfit> => fitOutfit(crew[id].outfit);
/** Bring in a colleague. Null if she has already left the place by the time they are dressed. */
export async function hire(w: World, p: Place, id: Who, at: Spot2, face = 0): Promise<Person | null> {
  const q = await Person.make(lookOf(id), clothesOf(id), id); if (w.place !== p) { q.doll.dispose(); return null; }
  q.pace = 1.7; w.add(q); q.put(at, face); return q;
}
/** Keep someone standing at an exact point, for example upstairs, in a pose. */
export function stay(q: Person, at: Vec3, face: number, pose: Pose): void { q.sit(at, face); q.doll.seated = false; q.doll.pose = pose; }
