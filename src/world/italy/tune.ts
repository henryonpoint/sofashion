import { tone } from '../../audio/sfx';

/** A short tune of our own for the little band: quick threes, first the mandolin, then the accordion under it. Gives how many seconds it lasts. */
const UP = [64, 67, 69, 71, 69, 67, 69, 72, 71, 69, 67, 64, 65, 69, 72, 74, 72, 69, 71, 67, 64, 67, 71, 74, 76, 74, 72, 71, 72, 69, 67, 71, 69, 68, 69, 0];
const LOW = [[45, 60], [45, 60], [41, 57], [43, 59], [45, 60], [40, 56]] as const; const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);
export function tune(loud = 1): number {
  const s = 0.17; UP.forEach((n, i) => { if (!n) return; const long = i === 34; for (let k = 0; k < (long ? 6 : 2); k++) tone(hz(n), hz(n) * 0.999, 0.22, (0.075 - k * 0.008) * loud, 'triangle', i * s + k * 0.075); });
  LOW.forEach(([b, c], i) => { for (const o of [0, 3]) { tone(hz(b), hz(b) * 0.99, 0.3, 0.08 * loud, 'triangle', (i * 6 + o) * s); tone(hz(c), hz(c), 0.16, 0.022 * loud, 'sawtooth', (i * 6 + o + 1) * s); tone(hz(c + 4), hz(c + 4), 0.16, 0.018 * loud, 'sawtooth', (i * 6 + o + 2) * s); } }); return UP.length * s;
}
