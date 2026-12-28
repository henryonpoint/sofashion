import { hash } from './friends';
import type { StopDef } from './roads';

/** Rules for "Give a ride": somebody waves by the road and says with a picture where they want to go. There is no hurry and nothing to lose. */
export interface Lift { who: string; from: string; to: string }
/** Coins for a ride. After a few a day people still say thank you with a heart. */
export const LIFT_COINS = 8; export const PAID_LIFTS = 5;
export const liftPay = (today: number): number => (today < PAID_LIFTS ? LIFT_COINS : 0);
/** The next one: `n` counts them, `at` is where she is now. `busy`: people who are with her already. They wait not too far off and want to go to another place. */
export function nextLift(people: readonly string[], busy: readonly string[], stops: readonly StopDef[], at: readonly [number, number], day: string, n: number): Lift | null {
  const l = people.filter((p) => !busy.includes(p)); const s = stops.filter((q) => q.to); if (!l.length || s.length < 3) return null; const h = hash(`${day}lift${n}`);
  const far = (q: StopDef): number => Math.hypot(q.at[0] - at[0], q.at[1] - at[1]); const near = [...s].sort((a, b) => far(a) - far(b)).filter((q) => far(q) > 40).slice(0, 2); const from = near[h % near.length]; if (!from) return null; const rest = s.filter((q) => q !== from); return { who: l[(h >>> 3) % l.length]!, from: from.id, to: rest[(h >>> 7) % rest.length]!.id };
}
/** Something to say on the way, in pictures: what they pass, the weather, the music. `k` counts up. */
export function chatter(k: number, o: { near?: string; song: boolean; night: boolean; season: string; pet: boolean }): { pics: string[]; how: 'talk' | 'sing' | 'point' } {
  if (o.near && k % 3 === 0) return { pics: [o.near, 'eyes'], how: 'point' }; if (o.song && k % 3 === 1) return { pics: ['music', 'heart', 'music'], how: 'sing' };
  const l: string[][] = [[o.night ? 'moon' : 'sun', 'heart'], ['s-friends', 'heart'], [o.season, 'wow'], ['c-key', 'star'], ['laugh'], ['thumbs'], ...(o.pet ? [['paw', 'heart']] : [])]; return { pics: l[(k * 5 + 1) % l.length]!, how: 'talk' };
}
