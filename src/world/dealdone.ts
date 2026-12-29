import { grown, type Size } from '../game/company';
import { store } from '../store';

let up: Size | null = null;
/** Something is decided or signed: coins, a star, and the company is one deal bigger. */
export function dealDone(coins = 25): void { const s = store.get(); const c = s.company; if (!c) return; up = (s.free ? null : grown(c.deals, c.deals + 1)) ?? up; store.set({ company: { ...c, deals: c.deals + 1 } }); store.earn(coins, 1); store.once('job:boss'); }
/** What the company has just grown to, once: for the party at the office. */
export function newSize(): Size | null { const t = up; up = null; return t; }
