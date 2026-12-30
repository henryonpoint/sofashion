/** The university. Every class and every hour with her books counts one; nothing is ever lost, and there are no marks. */
export interface Year { id: string; name: string; need: number }
export const YEARS: readonly Year[] = [{ id: 'first', name: 'Freshman', need: 0 }, { id: 'second', name: 'Sophomore', need: 3 }, { id: 'third', name: 'Junior', need: 6 }, { id: 'last', name: 'Senior', need: 9 }, { id: 'grad', name: 'Graduate', need: 12 }];
/** What she can study. She picks one, may change it whenever she likes, and can start another after graduating. */
export const MAJORS = ['fashion', 'interiors', 'art', 'business', 'science', 'music'] as const;
export type Major = (typeof MAJORS)[number];
export const isMajor = (v: unknown): v is Major => (MAJORS as readonly unknown[]).includes(v);
export interface Uni { major: Major | null; /** Classes and study hours towards her degree. */ credits: number; /** What she has graduated in. */ grads: Major[]; /** She belongs to the sorority house. */ sister: boolean }
export const newUni = (): Uni => ({ major: null, credits: 0, grads: [], sister: false });
export const fitUni = (v: unknown): Uni => { const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; const n = Number(r.credits); return { major: isMajor(r.major) ? r.major : null, credits: Number.isFinite(n) ? Math.max(0, Math.min(99999, Math.floor(n))) : 0, grads: Array.isArray(r.grads) ? MAJORS.filter((m) => (r.grads as unknown[]).includes(m)) : [], sister: r.sister === true }; };
export const yearOf = (credits: number, free = false): number => (free ? YEARS.length - 1 : YEARS.reduce((n, y, i) => (credits >= y.need ? i : n), 0));
/** The year she has just reached, if it is a new one. */
export const moved = (before: number, after: number): Year | null => { const y = yearOf(after); return y > yearOf(before) ? YEARS[y]! : null; };
/** Her degree is hers: it is written down and the next one can begin. Without a major it is a degree in everything, and nothing is written down. */
export const graduate = (u: Uni): Uni => ({ ...u, credits: 0, major: null, grads: u.major && !u.grads.includes(u.major) ? MAJORS.filter((m) => m === u.major || u.grads.includes(m)) : u.grads });
