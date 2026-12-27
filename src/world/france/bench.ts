import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { store } from '../../store';
import type { Won } from '../atelier';
import { Ctl } from '../shopkit';
import type { World } from '../world';

/* A small panel under things she makes with her own hands: what she could use now, what somebody asked for, and a button to go on. The making itself happens in the room. */
export interface Chip { id: string; name: string; /** A picture by name, a drawing (inside of a 32 × 32 picture), or a color. */ pic?: string; svg?: string; c?: string; on?: boolean; n?: number }
export interface BenchState { phase: 'make' | 'busy' | 'done'; /** Small pictures of what comes after what, and where she is. */ steps: readonly string[]; at: number; chips: readonly Chip[]; /** Chips next to each other. */ cols: number; /** Somebody's wishes, and which are there already. */ order: readonly { pic: string; ok: boolean }[]; undo: boolean; next: string; ready: boolean; won: Won | null }
export interface BenchCtl { look: string; get(): BenchState; sub(f: () => void): () => void; pick(id: string): void; undo(): void; next(): void; again(): void; act(id: string): void; stop(): void }
export interface BenchPlan { look: string; open: () => void; close: () => void; pick?: (id: string) => void; undo?: () => void; next: () => void; act: (id: string) => void }

export const EMPTY: BenchState = { phase: 'make', steps: [], at: 0, chips: [], cols: 4, order: [], undo: false, next: 'All done', ready: false, won: null };
export function bench(w: World, plan: BenchPlan): { set(n: Partial<BenchState>): void; get(): BenchState; readonly on: boolean; open(): void; /** Pays, and shows the card at the end. */ win(won: Won): void } {
  const s = new Ctl<BenchState>(EMPTY); let on = false; const making = (): boolean => on && s.get().phase === 'make';
  const start = (): void => { s.set(EMPTY); plan.open(); };
  const ctl: BenchCtl = {
    look: plan.look, get: s.get, sub: s.sub, pick: (id) => { if (making()) plan.pick?.(id); }, undo: () => { if (making()) { sfx.undo(); plan.undo?.(); } }, next: () => { if (making() && s.get().ready) { sfx.tap(); plan.next(); } },
    again: () => { sfx.tap(); start(); }, act: (id) => plan.act(id), stop: () => { if (!on) return; on = false; w.grab = null; w.focus = null; w.hidePins(false); if (!w.me.sitting) w.me.doll.pose = 'idle'; plan.close(); },
  };
  return { set: (n) => s.set(n), get: s.get, get on() { return on; }, open: () => { on = true; start(); w.hidePins(true); w.sheet('fr-bench', ctl); }, win: (won) => { if (!on) return; store.earn(won.coins, won.stars); if (won.coins) sfx.coin(); s.set({ phase: 'done', won }); } };
}
/** Where the ray under a finger meets an upright or flat plane through `at`. */
export function onPlane(ray: THREE.Ray, at: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 | null { return ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, at), new THREE.Vector3()); }
