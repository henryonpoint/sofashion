import { moved, type Year } from '../game/campus';
import { store } from '../store';

let up: Year | null = null;
/** A class or an hour with her books is over: one more towards her degree, and a few coins from the scholarship. */
export function studied(coins = 8, n = 1): void { const { uni, free } = store.get(); const after = uni.credits + n; up = (free ? null : moved(uni.credits, after)) ?? up; store.set({ uni: { ...uni, credits: after } }); store.earn(coins, 0); }
/** The year she has just reached, once: for a small celebration wherever she is. `grad` means the big day at the hall can begin. */
export function newYear(): Year | null { const t = up; up = null; return t; }
