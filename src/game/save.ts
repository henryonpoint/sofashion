import type { Look } from './types';

export const SAVE_VERSION = 1;
export interface SaveFile { v: number; sound: boolean; look: Look }

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Each step lifts a save by one version. Never remove a step: old saves must always open. */
const STEPS: Record<number, (s: Raw) => Raw> = {};

/** Fill gaps and drop anything of the wrong shape, so a damaged or older save still opens. */
function fit<T>(base: T, got: unknown): T {
  if (isObj(base)) {
    const src = isObj(got) ? got : {};
    const out: Raw = {};
    for (const k of Object.keys(base)) out[k] = fit((base as Raw)[k], src[k]);
    if (typeof src.pat === 'number') out.pat = Math.max(0, Math.floor(src.pat));
    return out as T;
  }
  if (typeof got !== typeof base) return base;
  if (typeof got === 'number' && (!Number.isFinite(got) || got < 0)) return base;
  return got as T;
}

export function openSave(text: string | null, fresh: SaveFile): SaveFile {
  if (!text) return fresh;
  try {
    let raw: unknown = JSON.parse(text);
    if (!isObj(raw)) return fresh;
    let v = typeof raw.v === 'number' ? raw.v : 1;
    while (v < SAVE_VERSION && STEPS[v]) { raw = STEPS[v]!(raw as Raw); v++; }
    return { ...fit(fresh, raw), v: SAVE_VERSION };
  } catch {
    return fresh;
  }
}
