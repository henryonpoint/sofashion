/** The restaurant on the lake, where she dines and is the head chef. Every guest leaves happy, so served tables are only ever counted; stars are earned and never taken away. */
export interface Stars { stars: number; name: string; need: number }
export const STARS: readonly Stars[] = [
  { stars: 0, name: 'Head chef', need: 0 }, { stars: 1, name: 'One star', need: 3 }, { stars: 2, name: 'Two stars', need: 9 }, { stars: 3, name: 'Three stars', need: 18 },
];
/** How many stars hang by the door, 0 to 3. Free Play has them all. */
export const starsOf = (tables: number, free = false): number => (free ? 3 : STARS.reduce((n, t) => (tables >= t.need ? t.stars : n), 0));
/** The star she gets when the last table took her from `before` to `after`, if any. */
export const starred = (before: number, after: number): Stars | null => { const n = starsOf(after); return n > starsOf(before) ? STARS[n]! : null; };
