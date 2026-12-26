import type { Part } from '../game/types';
import { dishOf } from './food-kit/dish';
import { pieceOf } from './food-kit/piece';
import { wholeOf } from './food-kit/whole';

/** What stands in for food that nobody has drawn. A test checks that it never shows. */
export const PLACEHOLDER: Part[] = [{ s: 'ball', d: [0.06], p: [0, 0.06, 0], c: '#ff7f3a', n: 12 }];
/** An ingredient as it is bought, about 0.1 to 0.25 m, standing on y = 0. */
export const whole = (id: string): Part[] => wholeOf(id) ?? PLACEHOLDER;
/** One piece of it after cutting, about 0.02 to 0.06 m, lying on y = 0. `cut` as in the recipes: dice, slice, sticks, cube, chunk. `k` 0 raw to 1 cooked. */
export const piece = (id: string, cut = 'dice', k = 0): Part[] => pieceOf(id, cut, k) ?? PLACEHOLDER;
/** The finished dish on its own plate, bowl or board, about 0.3 m across, on y = 0. */
export const dish = (recipe: string): Part[] => dishOf(recipe) ?? PLACEHOLDER;
