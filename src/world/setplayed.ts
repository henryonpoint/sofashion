import { famed, type Fame } from '../game/club';
import { store } from '../store';

let up: Fame | null = null;
/** Her set is over and everybody loved it: coins, a star and one more set played. */
export function setPlayed(coins = 25): void { const s = store.get(); up = (s.free ? null : famed(s.sets, s.sets + 1)) ?? up; store.set({ sets: s.sets + 1 }); store.earn(coins, 1); store.once('job:dj'); }
/** What she has just become, once: for the party. */
export function newFame(): Fame | null { const t = up; up = null; return t; }
