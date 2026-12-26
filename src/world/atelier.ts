import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import type { Part, Spot2, Vec3 } from '../game/types';
import { store } from '../store';
import { buildProp } from '../view/build';
import { fillFrame, type Frame } from '../view/frame';
import { cast } from './cast';
import { Fx } from './fx';
import { detail } from './lod';
import type { Person } from './person';
import type { Place, World } from './world';

/* What the shops of the Avenue share: people in fewer triangles, loose things that are thrown away on leaving, and a workshop where she makes something step by step. */
export interface Shop {
  fx: Fx; root: THREE.Group; join: ReturnType<typeof cast>;
  make(parts: Part[], at?: Vec3, to?: THREE.Object3D): THREE.Group; drop(o: THREE.Object3D | null | undefined): void;
  later(secs: number, f: () => void): void;
  /** Calls `f` with 0 to 1 over some time, then `end`. */
  play(secs: number, f: (k: number) => void, end?: () => void): void;
}
export function shop(w: World, p: Place): Shop {
  const fx = new Fx(w, p); const root = p.built.root; const own = new Set<THREE.Object3D>(); const come = cast(w, p);
  const free = (o: THREE.Object3D): void => o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); });
  const jobs: { t: number; T: number; f: ((k: number) => void) | null; end?: () => void }[] = [];
  p.each((dt) => { for (const j of [...jobs]) { j.t += dt; j.f?.(Math.min(1, j.t / j.T)); if (j.t >= j.T) { jobs.splice(jobs.indexOf(j), 1); j.end?.(); } } });
  p.leave(() => { jobs.length = 0; for (const o of own) free(o); own.clear(); w.hidePins(false); });
  const r = p.def.room; const frames = new Map<string, Frame>(); if (r) w.fill = (_x, sw, sh) => { if (sw >= sh * 0.8) return null; const key = `${sw} ${sh}`; let f = frames.get(key); if (!f) frames.set(key, f = fillFrame({ h: r.h, d: r.d }, 58 / sh, 14 / sh, w.cam.fov, 22)); return f; };
  return {
    fx, root,
    join: (look, outfit, at, face, then) => come(look, outfit, at, face, (q) => { detail(q.doll.group, false); then?.(q); }),
    make: (parts, at = [0, 0, 0], to = root) => { const o = buildProp({ parts }); o.position.set(...at); to.add(o); own.add(o); return o; },
    drop: (o) => { if (!o) return; free(o); o.removeFromParent(); own.delete(o); },
    later: (T, end) => { jobs.push({ t: 0, T, f: null, end }); }, play: (T, f, end) => { jobs.push({ t: 0, T, f, end }); },
  };
}
/** She walks about now and then says something; never while a panel is open. */
export function chatter(w: World, p: Place, every: number, say: () => void): void { let t = every; p.each((dt) => { if (w.busy || w.focus || (t -= dt) > 0) return; t = every + Math.random() * every; say(); }); }

/* ---------- Making something ---------- */
export interface Choice { name: string; /** A picture by name, a drawing (inside of a 32 × 32 picture), or a color. */ pic?: string; svg?: string; c?: string }
export interface Group { k: string; kind: 'pics' | 'dots'; n?: number; list: readonly Choice[]; /** Adds one each time instead of choosing one. */ add?: true }
export interface Step { name: string; pic?: string; svg?: string; groups: readonly Group[] }
export interface Won { text: string; coins: number; stars: number; does: readonly { id: string; label: string }[] }
export interface CraftState { v: Readonly<Record<string, number>>; /** How often each was added, for groups that add. */ count: readonly number[]; undo: boolean; step: number; phase: 'make' | 'look' | 'done'; won: Won | null }
export interface CraftCtl { look: string; steps: readonly Step[]; get(): CraftState; sub(f: () => void): () => void; go(i: number): void; pick(k: string, i: number): void; undo(): void; done(): void; again(): void; act(id: string): void; stop(): void }
export interface CraftPlan {
  /** Class for the panel's own colors. */ look: string; steps: readonly Step[]; start: () => Record<string, number>;
  picked: (k: string, i: number, set: (n: Partial<CraftState>) => void) => void; undo?: (set: (n: Partial<CraftState>) => void) => void;
  step?: (i: number) => void; open: () => void; close: () => void; finish: (won: (r: Won) => void) => void; act: (id: string) => void;
}
export function craft(w: World, plan: CraftPlan): { ctl: CraftCtl; open(): void; readonly on: boolean; state(): CraftState; /** Tells the panel something changed by hand, like a sticker put on. */ mark(n: Partial<CraftState>): void } {
  const subs = new Set<() => void>(); const fresh = (): CraftState => ({ v: plan.start(), count: [], undo: false, step: 0, phase: 'make', won: null }); let s = fresh(); let on = false;
  const set = (n: Partial<CraftState>): void => { s = { ...s, ...n }; for (const f of subs) f(); };
  const ctl: CraftCtl = {
    look: plan.look, steps: plan.steps, get: () => s, sub: (f) => { subs.add(f); return () => subs.delete(f); },
    go: (i) => { sfx.tap(); set({ step: i }); plan.step?.(i); }, pick: (k, i) => { if (s.phase !== 'make') return; set({ v: { ...s.v, [k]: i } }); plan.picked(k, i, set); },
    undo: () => { sfx.undo(); plan.undo?.(set); }, done: () => { if (s.phase !== 'make') return; set({ phase: 'look' }); plan.finish((won) => { if (!on) return; store.earn(won.coins, won.stars); sfx.coin(); set({ phase: 'done', won }); }); },
    again: () => { sfx.tap(); s = fresh(); set({}); plan.open(); }, act: (id) => plan.act(id),
    stop: () => { if (!on) return; on = false; w.grab = null; w.focus = null; w.hidePins(false); if (!w.me.sitting) w.me.doll.pose = 'idle'; plan.close(); },
  };
  return { ctl, get on() { return on; }, state: () => s, mark: set, open: () => { on = true; s = fresh(); plan.open(); w.hidePins(true); w.sheet('atelier', ctl); } };
}
/** Everyone near turns to her and likes what they see. */
export function admire(w: World, p: Place, pics: string[], near = 4): void { p.people.filter((q) => Math.hypot(q.x - w.me.x, q.z - w.me.z) < near).slice(0, 3).forEach((q, i) => { if (!q.sitting) { q.face(w.me.x, w.me.z); q.act('cheer', 2); } w.say(q, pics.length > 1 ? [pics[i % pics.length]!, 'heart'] : pics, 2.6); }); }
export type { Person, Spot2 };
