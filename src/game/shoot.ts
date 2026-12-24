import { other } from './work';
/** The mood board of a photo shoot: a light, a backdrop and a pose. Nothing is ever wrong; matching only earns more hearts. */
export const LIGHTS = [{ id: 'day', c: '#fff3c9' }, { id: 'rose', c: '#ff8fb8' }, { id: 'ocean', c: '#79c0f7' }, { id: 'gold', c: '#ffb04d' }] as const;
/** Same colours, in the same order, as BACKS in tools/town_work.py. */
export const BACKS = ['#ff9dc0', '#7fd6c8', '#ffd45e', '#cdb1ff', '#8fc9f7'] as const;
export const STANCES = ['cheer', 'wave', 'dance', 'laugh', 'phone', 'hold'] as const;
export interface Mood { light: number; back: number; pose: number }
const n = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
export const newMood = (last: Mood | null, rnd: () => number = Math.random): Mood => ({ light: other(n(LIGHTS.length), last?.light ?? null, rnd), back: other(n(BACKS.length), last?.back ?? null, rnd), pose: other(n(STANCES.length), last?.pose ?? null, rnd) });
export const hearts = (a: Mood, b: Mood): number => +(a.light === b.light) + +(a.back === b.back) + +(a.pose === b.pose);
