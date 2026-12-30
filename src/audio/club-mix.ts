import { COVERS, isOn, mixName, ROWS, type Layer, type Mix } from '../game/mixes';
import { bassStep, pitch, type Bite, type Hit, type Play, type Track } from './club-synth';

/** Turns her picture grid into a record like all the others: her bass and tune follow the chords of the band she chose. */
const BEATS: readonly Hit[] = ['kick', 'clap', 'hat', 'open', 'conga'];
const TUNE = ['c6', 'a5', 'g5', 'e5', 'd5', 'c5', 'a4'];
const SONG = ['e5', 'd5', 'c5', 'a4', 'g4']; const WORD = ['yeah', 'oh', 'ah', 'oo', 'ah'];
const LOW = ['8', '7', '5', '3', 'R'];
export const LEAD: readonly Play[] = ['pluck', 'marimba', 'glass', 'brass', 'meow'];
const BAND: { chords: Track['chords']; comp: Track['comp']; bass: Play; swing: number }[] = [
  { chords: [[33, 'm7'], [29, 'M7'], [36, 'M7'], [31, 'M6']], comp: [{ i: 'piano', p: ['x..x..x...x..x..'], lo: 57 }, { i: 'pad', p: ['x---------------'], lo: 60, v: 0.4 }], bass: 'sub', swing: 0.08 },
  { chords: [[29, 'M7'], [33, 'm'], [36, 'M'], [31, 'M']], comp: [{ i: 'pad', p: ['x---------------'], lo: 60 }], bass: 'saw', swing: 0 },
  { chords: [[33, 'm7'], [38, 'm9'], [33, 'm7'], [28, 'm7']], comp: [{ i: 'guitar', p: ['x.xo..x.x.xo..xo'], lo: 62 }, { i: 'epiano', p: ['x-------x-------'], lo: 57, v: 0.6 }], bass: 'slap', swing: 0.14 },
  { chords: [[36, 'M'], [33, 'm7'], [28, 'm7'], [31, 'M']], comp: [{ i: 'organ', p: ['..x...x...x...x.', '..x...x...x..xx.'], lo: 59 }], bass: 'round', swing: 0.06 },
];
export const COLORS: [string, string, string][] = [['#ff7ac0', '#8a5cff', '#ffc46b'], ['#5ad6ff', '#6a6bff', '#ff9ede'], ['#ffd44f', '#ff7d5a', '#7de8c8'], ['#9be86b', '#3fd6c0', '#fff08a'], ['#ff5f7f', '#ffb03b', '#8a5cff'], ['#b79cff', '#ff8fc6', '#8ff0ff'], ['#ff9d5c', '#ff5fa2', '#ffe07a'], ['#6fe0b0', '#6fb4ff', '#ffc2e6']];
/** One row of tiles as a bar: a tile sounds for half a beat, or longer when nothing follows it. */
function bar(m: Mix, l: Layer, r: number, b: number, sound: string, long: number): string {
  const busy = (c: number): boolean => Array.from({ length: ROWS[l] }, (_, q) => isOn(m, l, q, b * 8 + c)).some(Boolean); const out: string[] = [];
  for (let c = 0; c < 8; c++) { if (!isOn(m, l, r, b * 8 + c)) { out.push('-*2'); continue; } let n = 1; while (n < long && c + n < 8 && !busy(c + n)) n++; out.push(`${sound}*${n * 2}`); c += n - 1; }
  return out.join(' ');
}
export function recordOf(m: Mix): Track {
  const B = BAND[m.band]!; const drums: Track['drums'] = {};
  BEATS.forEach((h, r) => { const p = [0, 1].map((b) => Array.from({ length: 8 }, (_, c) => (isOn(m, 'beat', r, b * 8 + c) ? 'x.' : '..')).join('')); if (p.some((q) => q.includes('x'))) drums[h] = p; });
  const bass = [0, 1].map((b) => Array.from({ length: 8 }, (_, c) => { const r = LOW.findIndex((_q, i) => isOn(m, 'bass', i, b * 8 + c)); return r < 0 ? '..' : `${LOW[r]}-`; }).join(''));
  const lines = (l: 'tune' | 'voice', name: (r: number) => string, long: number): string[][] => { const all = Array.from({ length: ROWS[l] }, (_, r) => [0, 1].map((b) => bar(m, l, r, b, name(r), long))).filter((q) => q.some((s) => /[a-g]\d/.test(s))); return all.length ? all : [['-*16']]; };
  const [t0, ...t1] = lines('tune', (r) => TUNE[r]!, 2); const [v0, ...v1] = lines('voice', (r) => `${SONG[r]!}:${WORD[r]!}`, 3);
  return { id: m.id, name: mixName(m), cols: COLORS[m.cover % COVERS]!, swing: B.swing, chords: B.chords, drums, bass: { i: B.bass, p: bass }, comp: B.comp, lead: { i: LEAD[m.lead]!, n: t0!, also: t1 }, voice: { n: v0!, also: v1 } };
}
/** What one tile sounds like. */
export const tile = (m: Mix, l: Layer, r: number): Bite => { const [root, kind] = BAND[m.band]!.chords[0]!; return l === 'beat' ? { hit: BEATS[r]! } : l === 'bass' ? { play: BAND[m.band]!.bass, key: root + bassStep(LOW[r]!, kind) } : l === 'tune' ? { play: LEAD[m.lead]!, key: pitch(TUNE[r]!) } : { key: pitch(SONG[r]!), word: WORD[r]! }; };
