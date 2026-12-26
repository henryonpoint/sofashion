import { START, type Look } from '../game/look';
import type { Outfit } from '../game/outfit';
import type { Spot2 } from '../game/types';
import { detail } from './lod';
import { Person } from './person';
import type { Place, World } from './world';

/** People who work in a place or pass through it. They come in when they are ready, and nobody waits for them. */
export function cast(w: World, p: Place): (look: Partial<Look>, outfit: Outfit, at: Spot2, face: number, then?: (q: Person) => void) => Promise<Person | null> {
  let here = true; p.leave(() => { here = false; });
  return async (look, outfit, at, face, then) => { const q = await Person.make({ ...START, ...look }, outfit); if (!here || w.place !== p) { q.doll.dispose(); return null; } q.put(at, face); w.add(q); detail(q.doll.group, false, 0.78); then?.(q); return q; };
}
