import { chooseWork, type Work } from '../game/boss';
import { store } from '../store';
import type { World } from './world';

let waiting: Work | null = null;
/** What the secretary says when she asks "What's next?": the diary has one piece of work after another, and it happens at the long table. */
export function nextWork(w: World): void { const s = store.get(); if (!s.company) return; waiting = chooseWork(s.boss, s.company.deals, s.free); void w.go('boardroom.table'); }
/** The work she came to the boardroom for, once. */
export function takeWork(): Work | null { const q = waiting; waiting = null; return q; }
/** For looking at one kind of work on its own. */
export const planWork = (id: Work): void => { waiting = id; };
