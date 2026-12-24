import { music } from './music';
import { tone } from './sfx';

let now = -1;
/** Start one of the six tunes (0-5) on a record player or jukebox; -1 goes back to the room's own music. The background fades over to it, so only one thing plays at a time. */
export function play(n: number): void { if (n < 0 && now < 0) return; now = n; music.tune(n < 0 ? null : n); }
export const playing = (): number => now;
/** A few plucked notes, for guitars. */
export const strum = (k: number): void => [[196, 247, 294, 392], [220, 262, 330, 440], [262, 330, 392, 523], [147, 220, 294, 370]][k % 4]!.forEach((f, i) => tone(f, f * 0.995, 0.9, 0.08, 'triangle', i * 0.045));
