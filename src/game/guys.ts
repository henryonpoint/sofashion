import guys from '../data/guys.json';
import { fitLook, START, type Look } from './look';
import { garment, type Outfit } from './outfit';
import type { Season } from './types';

/** A whole outfit written as "id:color", one entry for each thing worn. */
export const kit = (l: string[]): Outfit => Object.fromEntries(l.map((x) => { const [id, col] = x.split(':') as [string, string]; return [garment.get(id)!.slot, { id, col: +col }]; }));
/** A guy nobody knows yet: a customer or a passer-by. */
export function someGuy(season: Season, chance: () => number = Math.random): { look: Look; outfit: Outfit } {
  const n = (k: number): number => Math.floor(chance() * k); const of = <T>(l: T[]): T => l[n(l.length)]!;
  const [hair, tex] = of(guys.hairs) as [number, number]; const skin = n(14); const dark = [6, 7, 8, 9, 10, 11].includes(skin) || tex > 1;
  const look = fitLook({ ...START, guy: 1, fringe: 3, lash: 0, skin, hair, tex, hairCol: dark ? of([1, 2]) : of([0, 1, 3, 4, 6, 7]), eyeCol: dark ? of([1, 2]) : of([1, 4, 6, 8]), eye: of([0, 2, 7]), mouth: of([0, 1]), brow: of([1, 4]), shape: of([0, 1, 4]), beard: of([0, 0, 0, 1, 2, 3]) });
  return { look, outfit: kit(of(season === 'winter' ? guys.winter : guys.any)) };
}
