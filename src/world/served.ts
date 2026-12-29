import { starred, type Stars } from '../game/restaurant';
import { store } from '../store';

let up: Stars | null = null;
/** A table she cooked for is happy: coins, a star for her and one more table served. */
export function served(coins = 25): void { const s = store.get(); up = (s.free ? null : starred(s.chef, s.chef + 1)) ?? up; store.set({ chef: s.chef + 1 }); store.earn(coins, 1); store.once('job:chef'); }
/** The restaurant star she has just earned, once: for the party in the dining room. */
export function newStar(): Stars | null { const t = up; up = null; return t; }
/** A star is earned and its party is still to come. */
export const starWaits = (): boolean => up !== null;
