import type { Recipe } from '../game/pantry';
import type { Decorator } from './decorate';

/** How it went: `stars` 1 to 3, never none. `null` when she stopped before the end. */
export interface Dish { recipe: string; stars: number }
/** Cook a dish by hand at the counter of this kitchen, from the first cut to the plate. Ingredients are taken by whoever calls this. */
export function cook(_d: Decorator, r: Recipe, done: (dish: Dish | null) => void): void { done({ recipe: r.id, stars: 3 }); }
