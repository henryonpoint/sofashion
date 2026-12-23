import { useSyncExternalStore } from 'react';
import { SAVE_KEY } from './config';
import { History } from './game/commands';
import { START, type Look } from './game/look';
import { MAX_PEOPLE, openSave, type SaveFile, type Someone } from './game/save';

const read = (): string | null => { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } };
let state: SaveFile = openSave(read());
const history = new History<Look>();
const subs = new Set<() => void>();
let timer = 0;
let group = '';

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
const person = (patch: Partial<Someone>): void => set({ people: state.people.map((p, i) => (i === state.cur ? { ...p, ...patch } : p)) });
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

export const store = {
  get: (): SaveFile => state,
  sub: (f: () => void): (() => void) => { subs.add(f); return () => subs.delete(f); },
  get look(): Look { return state.people[state.cur]!.look; },
  /** Changes sharing a `drag` name become one undo step, so a slider undoes in one tap. */
  wear(look: Look, drag = ''): void {
    if (JSON.stringify(look) === JSON.stringify(store.look)) return;
    if (!drag || drag !== group) history.push(store.look);
    group = drag;
    person({ look });
  },
  endDrag(): void { group = ''; },
  undo(): void { const l = history.undo(store.look); group = ''; if (l) person({ look: l }); },
  redo(): void { const l = history.redo(store.look); group = ''; if (l) person({ look: l }); },
  finish(name: string, pic: string): void { person({ name: name.trim().slice(0, 16), pic }); set({ made: true }); history.clear(); saveNow(); },
  show(i: number): void { if (state.people[i]) { history.clear(); set({ cur: i }); } },
  add(look: Look = { ...START }): boolean {
    if (state.people.length >= MAX_PEOPLE) return false;
    history.clear();
    set({ people: [...state.people, { name: '', look, pic: '' }], cur: state.people.length });
    return true;
  },
  remove(i: number): void {
    if (state.people.length < 2) return;
    history.clear();
    const people = state.people.filter((_, k) => k !== i);
    set({ people, cur: Math.min(state.cur > i ? state.cur - 1 : state.cur, people.length - 1) });
    saveNow();
  },
  sound(on: boolean): void { set({ sound: on }); },
  get canUndo(): boolean { return history.canUndo; },
  get canRedo(): boolean { return history.canRedo; },
};
export const useSave = (): SaveFile => useSyncExternalStore(store.sub, store.get);
