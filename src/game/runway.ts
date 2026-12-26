import { judge, THEMES, type Theme } from './closet';
import type { Outfit } from './outfit';

/** The rules of a fashion show in the loft. Every show is a good one; clothes that suit the picture only bring louder applause. */
export const SHOW_BACKS = 5; export const SHOW_TUNES = [2, 0, 3, 5] as const;
export const POSES_TO_STRIKE = ['model', 'wave', 'dance', 'cheer', 'laugh'] as const;
export interface Plan { theme: number; light: number; back: number; tune: number }
export function newPlan(last: Plan | null, rnd: () => number = Math.random): Plan { const n = (k: number, not = -1): number => { const l = Array.from({ length: k }, (_, i) => i).filter((i) => i !== not); return l[Math.floor(rnd() * l.length)]!; }; return { theme: n(THEMES.length, last?.theme), light: last?.light ?? n(4), back: n(SHOW_BACKS, last?.back), tune: last?.tune ?? 0 }; }
export interface Score { /** One to three hearts for each model. */ hearts: number[]; coins: number }
export function score(outfits: readonly Outfit[], t: Theme): Score { const hearts = outfits.map((o) => judge(o, t).hearts); return { hearts, coins: Math.min(20, 6 + hearts.reduce((a, b) => a + b, 0)) }; }
