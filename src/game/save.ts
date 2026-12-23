import { fitLook, START, type Look } from './look';

export const SAVE_VERSION = 2;
export const MAX_PEOPLE = 12;
export interface Someone { name: string; look: Look; pic: string }
/** `cur` is the person being shown. `made` is false until the first person is finished. */
export interface SaveFile { v: number; sound: boolean; made: boolean; cur: number; people: Someone[] }

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
export const fresh = (): SaveFile => ({ v: SAVE_VERSION, sound: true, made: false, cur: 0, people: [{ name: '', look: { ...START }, pic: '' }] });

/** Each step lifts a save by one version. Never remove a step: old saves must always open. */
const STEPS: Record<number, (s: Raw) => Raw> = {
  // Version 1 described an earlier character whose parts no longer exist.
  1: (s) => ({ sound: s.sound }),
};

export function openSave(text: string | null): SaveFile {
  const base = fresh();
  if (!text) return base;
  try {
    let raw: unknown = JSON.parse(text);
    if (!isObj(raw)) return base;
    let v = typeof raw.v === 'number' ? raw.v : 1;
    while (v < SAVE_VERSION && STEPS[v]) { raw = STEPS[v]!(raw as Raw); v++; }
    const r = raw as Raw;
    const people = (Array.isArray(r.people) ? r.people : []).filter(isObj).slice(0, MAX_PEOPLE).map((p): Someone => ({
      name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', look: fitLook(p.look),
      pic: typeof p.pic === 'string' && p.pic.startsWith('data:image/') ? p.pic : '',
    }));
    if (!people.length) people.push(base.people[0]!);
    const cur = typeof r.cur === 'number' && people[r.cur] ? r.cur : 0;
    return { v: SAVE_VERSION, sound: r.sound !== false, made: r.made === true, cur, people };
  } catch {
    return base;
  }
}
