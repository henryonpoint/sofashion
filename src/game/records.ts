/** The record store: twelve records to flip through, each with one of the six tunes the record players know. */
export const RECORDS = 12; export const TUNE: readonly number[] = [0, 1, 2, 3, 4, 5, 2, 0, 5, 1, 3, 4];
/** The label in the middle of each record, and its star. */
export const LABEL: readonly (readonly [string, string])[] = [['#ff8a5c', '#fff0d6'], ['#2f9c92', '#f7d154'], ['#ff9dc0', '#e23d5e'], ['#6a5bd0', '#ffd45e'], ['#f7d154', '#e8613c'], ['#e23d5e', '#fff0d6'], ['#79c0f7', '#ffffff'], ['#fff0d6', '#2f9c92'], ['#b79cf5', '#ff5a92'], ['#ff5a7a', '#5fe0d0'], ['#f2b33d', '#6a5bd0'], ['#7fd6c8', '#ff8a5c']];
export const flip = (i: number, by: number): number => Math.min(RECORDS - 1, Math.max(0, i + by));
/** Where sleeve k stands while the one at `pos` faces her: how far it leans (degrees, + is toward the front), how far back it is and how far it sticks out. */
export function leaf(k: number, pos: number): { lean: number; z: number; up: number } {
  const t = k - pos; const s = Math.min(1, Math.max(0, -t)); const e = s * s * (3 - 2 * s); const near = Math.max(0, 1 - Math.abs(t));
  return { lean: -13 + e * 53, z: t > 0 ? -0.02 - Math.min(t, 9) * 0.036 : -0.02 + e * 0.13 + Math.max(0, -t - 1) * 0.012, up: 0.2 * near * near * (3 - 2 * near) };
}
/** Records heard in one visit: the third different one makes her the DJ. */
export const DJ = 3;
export const POSTERS = ['poster-tangerines', 'poster-comets', 'poster-volt', 'poster-turnitup', 'poster-roller', 'poster-hollow', 'poster-magpies', 'poster-wave', 'poster-noir', 'poster-form', 'poster-tennis', 'poster-riviera'] as const;
