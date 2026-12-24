/** Moving up at the fashion tower. Stars earned at work are only ever counted, never taken away. */
export interface Desk { id: string; name: string; icon: string; need: number }
export const DESKS: readonly Desk[] = [
  { id: 'cubicle', name: 'My desk', icon: 'k-cubicle', need: 0 },
  { id: 'office', name: 'My office', icon: 'k-office', need: 4 },
  { id: 'corner', name: 'Corner office', icon: 'k-corner', need: 10 },
];
/** How far she has moved up: 0, 1 or 2. Free Play opens everything. */
export const levelOf = (stars: number, free = false): number => (free ? DESKS.length - 1 : DESKS.reduce((n, d, i) => (stars >= d.need ? i : n), 0));
/** The desk she moves to when the last star took her from `before` to `after`, if any. */
export const promotion = (before: number, after: number): Desk | null => { const l = levelOf(after); return l > levelOf(before) ? DESKS[l]! : null; };
export type Job = 'cover' | 'fabric' | 'shoot' | 'closet';
export const JOBS: readonly Job[] = ['cover', 'fabric', 'shoot', 'closet'];
export const PAY: Record<Job, number> = { cover: 25, fabric: 20, shoot: 25, closet: 15 };

/** Height of each floor of the tower, in the lobby where the elevator runs past them. Same order as in tools/town_work.py. */
export const FLOORS: readonly { id: string; name: string; icon: string; y: number; desk?: number }[] = [
  { id: 'lobby', name: 'Lobby', icon: 'k-lobby', y: 0 }, { id: 'studio', name: 'Studio', icon: 'k-studio', y: 7.7 },
  { id: 'cubicle', name: 'My desk', icon: 'k-cubicle', y: 10.9, desk: 0 }, { id: 'office', name: 'My office', icon: 'k-office', y: 14.1, desk: 1 }, { id: 'corner', name: 'Corner office', icon: 'k-corner', y: 17.3, desk: 2 },
];
export const STORIES: readonly number[] = [0, 4.5, 7.7, 10.9, 14.1, 17.3];

/** Any item of a list, but not the one used last time. */
export function other<T>(list: readonly T[], last: T | null, rnd: () => number = Math.random): T { const l = list.length > 1 ? list.filter((x) => x !== last) : list; return l[Math.floor(rnd() * l.length)]!; }
export function mixUp<T>(list: readonly T[], rnd: () => number = Math.random): T[] { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j]!, l[i]!]; } return l; }
