import { store } from '../store';
import { tone } from './sfx';

/** Little tunes for music players. Each letter pair is one beat: melody over bass, "." is a rest. */
const N: Record<string, number> = {}; 'C D EF G A B'.split('').forEach((c, i) => { if (c !== ' ') for (let o = 2; o < 7; o++) N[c + o] = 440 * 2 ** ((i - 9) / 12 + o - 4); });
interface Tune { bpm: number; lead: string; bass: string; type: OscillatorType; swing?: number }
const TUNES: Tune[] = [
  { bpm: 132, type: 'triangle', lead: 'E5 . G5 A5 . G5 E5 . D5 . E5 G5 . E5 D5 . C5 . E5 G5 . A5 G5 . E5 D5 C5 D5 E5 . . .', bass: 'C3 . G3 . C3 . G3 . F3 . C4 . F3 . C4 . A2 . E3 . A2 . E3 . G3 . D3 . G3 . G3 .' },
  { bpm: 124, type: 'square', lead: 'A4 A4 . C5 . A4 G4 . A4 A4 . D5 . C5 A4 . F4 F4 . A4 . F4 E4 . G4 G4 . B4 . D5 E5 .', bass: 'A2 . A2 A3 A2 . A2 A3 D3 . D3 D3 D3 . D3 D3 F2 . F2 F3 F2 . F2 F3 G2 . G2 G3 G2 . G2 G3' },
  { bpm: 116, type: 'triangle', lead: 'G4 . B4 D5 . B4 G4 . E4 . G4 B4 . G4 E4 . C5 . E5 G5 . E5 C5 . D5 . F5 A5 . F5 D5 .', bass: 'G2 . D3 . G2 . D3 . E3 . B2 . E3 . B2 . C3 . G3 . C3 . G3 . D3 . A3 . D3 . A3 .' },
  { bpm: 96, type: 'sine', lead: 'E5 D5 C5 . G4 . C5 . E5 . D5 C5 . . . . F5 E5 D5 . A4 . D5 . G5 . F5 E5 . . . .', bass: 'C3 G3 E3 G3 C3 G3 E3 G3 A2 E3 C3 E3 A2 E3 C3 E3 D3 A3 F3 A3 D3 A3 F3 A3 G2 D3 B2 D3 G2 D3 B2 D3' },
  { bpm: 108, type: 'triangle', lead: 'C5 E5 G5 C6 G5 E5 G5 . A4 C5 E5 A5 E5 C5 E5 . F4 A4 C5 F5 C5 A4 C5 . G4 B4 D5 G5 F5 D5 B4 .', bass: 'C3 . . . G3 . . . A2 . . . E3 . . . F2 . . . C3 . . . G2 . . . D3 . . .' },
  { bpm: 144, type: 'sine', lead: 'G4 . . C5 . E5 D5 . C5 A4 . . G4 . . . F4 . . A4 . D5 C5 . B4 G4 . . C5 . . .', bass: 'C3 E3 G3 C3 E3 G3 A2 C3 E3 A2 C3 E3 G2 B2 D3 G2 F2 A2 C3 F2 A2 C3 D3 F3 G2 B2 D3 G2 C3 E3 G3 .' },
];
let timer = 0; let beat = 0; let next = 0; let now = -1;
/** Start a tune from the beginning; -1 stops. Only one plays at a time. */
export function play(n: number): void {
  clearInterval(timer); timer = 0; now = n; if (n < 0) return; const t = TUNES[n % TUNES.length]!; const lead = t.lead.split(' '); const bass = t.bass.split(' '); const len = 60 / t.bpm / 2; beat = 0; next = performance.now() / 1000 + 0.06;
  timer = window.setInterval(() => {
    const at = performance.now() / 1000; if (at - next > 1) next = at;
    while (next < at + 0.25) { if (store.get().music) { const a = N[lead[beat % lead.length]!]; const b = N[bass[beat % bass.length]!]; const w = Math.max(0, next - at); if (a) tone(a, a, len * 1.7, 0.05, t.type, w); if (b) tone(b, b, len * 1.3, 0.07, 'triangle', w); if (beat % 4 === 2) tone(4200, 2600, 0.03, 0.012, 'square', w); } beat++; next += len; }
  }, 90);
}
export const playing = (): number => now;
/** A few plucked notes, for guitars. */
export const strum = (k: number): void => [[196, 247, 294, 392], [220, 262, 330, 440], [262, 330, 392, 523], [147, 220, 294, 370]][k % 4]!.forEach((f, i) => tone(f, f * 0.995, 0.9, 0.08, 'triangle', i * 0.045));
