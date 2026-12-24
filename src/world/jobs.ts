import { fabricId } from '../game/restyle';
import { MAX_COVERS, MAX_FABRICS } from '../game/save';
import { PAY, promotion, type Desk, type Job } from '../game/work';
import { store } from '../store';
import type { World } from './world';

let up: Desk | null = null;
/** A job is finished: coins, a star, and one more work star. Remembers a move up until the panel has closed. */
export function jobDone(job: Job, extra = 0): void { const s = store.get(); up = (s.free ? null : promotion(s.work, s.work + 1)) ?? up; store.set({ work: s.work + 1 }); store.earn(PAY[job] + extra, 1); store.once(`job:${job}`); }
export const keepCover = (pic: string): void => store.set({ covers: [...store.get().covers, pic].slice(-MAX_COVERS) });
/** The oldest fabric makes room for a new one, but not while it is on her furniture or curtains. */
export const keepFabric = (pic: string): void => { const s = store.get(); const l = [...s.fabrics, pic]; const used = JSON.stringify(s.rooms); while (l.length > MAX_FABRICS) { const i = l.findIndex((q, n) => n < l.length - 1 && !used.includes(`mine-${fabricId(q)}`)); l.splice(Math.max(0, i), 1); } store.set({ fabrics: l }); };
/** If she has just earned a new office, celebrate. Returns true if she has. */
export function party(w: World): boolean { if (!up) return false; const d = up; up = null; w.sheet('promoted', { desk: d }); return true; }
