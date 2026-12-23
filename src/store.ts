import { useSyncExternalStore } from 'react';
import { SAVE_KEY } from './config';
import start from './data/character.json';
import { History } from './game/commands';
import { openSave, SAVE_VERSION, type SaveFile } from './game/save';
import type { Look } from './game/types';

const read = (): string | null => { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } };
let state: SaveFile = openSave(read(), { v: SAVE_VERSION, sound: true, look: start as Look });
const history = new History<Look>();
const subs = new Set<() => void>();
let timer = 0;

export function saveNow(): void {
  clearTimeout(timer);
  timer = 0;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* storage is full or blocked: play on */ }
}
function set(next: Partial<SaveFile>): void {
  state = { ...state, ...next };
  for (const f of subs) f();
  if (!timer) timer = window.setTimeout(saveNow, 400);
}
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

export const store = {
  get: (): SaveFile => state,
  sub: (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); },
  wear(look: Look): void { if (JSON.stringify(look) !== JSON.stringify(state.look)) { history.push(state.look); set({ look }); } },
  undo(): void { const l = history.undo(state.look); if (l) set({ look: l }); },
  redo(): void { const l = history.redo(state.look); if (l) set({ look: l }); },
  sound(on: boolean): void { set({ sound: on }); },
  get canUndo(): boolean { return history.canUndo; },
  get canRedo(): boolean { return history.canRedo; },
};
export const useSave = (): SaveFile => useSyncExternalStore(store.sub, store.get);
