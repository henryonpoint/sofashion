import { raised, type Title } from '../game/doctor';
import { store } from '../store';

let up: Title | null = null;
/** A patient feels better: coins, a star and one more patient helped. */
export function healed(coins = 20): void { const s = store.get(); up = (s.free ? null : raised(s.doctor, s.doctor + 1)) ?? up; store.set({ doctor: s.doctor + 1 }); store.earn(coins, 1); store.once('job:doctor'); }
/** The new title she has just earned, once: for the party at the hospital. */
export function newTitle(): Title | null { const t = up; up = null; return t; }
