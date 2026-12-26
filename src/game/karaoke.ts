import { notesOf, pitchOf, type Note, type Score, type Voice } from '../audio/score';

/** The tunes of the karaoke room. All are our own. A tune is a melody and one chord a bar; the band is made from the chords. */
export type Band = 'pop' | 'slow' | 'beach' | 'disco' | 'swing';
export interface Tune { id: string; name: string; pic: string; bpm: number; band: Band; chords: string; tune: string; lo: number; hi: number }
const t = (id: string, name: string, bpm: number, band: Band, chords: string, tune: string): Tune => { const all = notesOf({ bpm, parts: [{ i: 'vibe', v: 1, n: tune }] }).map((n) => n.n); return { id, name, pic: `s-tune-${id}`, bpm, band, chords, tune, lo: Math.min(...all) - 2, hi: Math.max(...all) + 2 }; };
export const SONGS: Tune[] = [
  t('comet', 'Catch a comet', 116, 'pop', 'C G Am F C G F G F G Em Am F G C C', 'e4 g4 g4 a4 | g4*1.5 d4*.5 d4*2 | c4 e4 a4 g4 | a4*3 - | e4 g4 g4 a4 | b4*1.5 g4*.5 g4*2 | a4 a4 g4 f4 | g4*3 - | c5*1.5 a4*.5 c5 a4 | b4*1.5 g4*.5 d5*2 | b4 b4 a4 g4 | a4*1.5 e4*.5 c5*2 | c5 c5 d5 e5 | d5 b4 g4 b4 | c5*3 g4 | c5*4'),
  t('mango', 'Mango afternoon', 104, 'beach', 'F Bb F C F Bb C F Dm Bb F C Dm Bb C F', 'a4*.5 a4*.5 c5 a4 f4 | d5*1.5 c5*.5 bb4*2 | a4*.5 a4*.5 c5 a4 f4 | g4*3 - | a4*.5 a4*.5 c5 a4 f4 | d5*1.5 c5*.5 bb4*2 | g4 a4 bb4 g4 | f4*3 - | f5*1.5 d5*.5 d5*2 | d5 c5 bb4 d5 | c5*1.5 a4*.5 f4*2 | g4 a4 g4*2 | f5*1.5 d5*.5 d5*2 | bb4 c5 d5 bb4 | c5 bb4 a4 g4 | f4*4'),
  t('mirror', 'Mirror ball heart', 120, 'disco', 'Am F G Em Am F G Am F G Am Am F G E Am', 'a4*.5 a4*.5 c5 b4 a4 | a4*1.5 c5*.5 f4*2 | g4*.5 g4*.5 b4 a4 g4 | e4*3 - | a4*.5 a4*.5 c5 b4 a4 | c5*1.5 a4*.5 f5*2 | d5 b4 d5 b4 | a4*3 - | c5 c5 c5*.5 d5*.5 c5 | b4 b4 b4*.5 c5*.5 b4 | e5*2 c5*2 | a4*3 - | f5*1.5 e5*.5 d5 c5 | d5*1.5 c5*.5 b4 g4 | e5 d5 b4 g#4 | a4*4'),
  t('pillow', 'Pillow on the moon', 80, 'slow', 'G D Em C G D C D Em C G D C D G G', 'b4*2 a4 g4 | a4*3 d4 | g4*1.5 a4*.5 b4*2 | e4*3 - | b4*2 a4 g4 | a4 b4 a4 f#4 | g4*2 e4 g4 | a4*3 - | b4*1.5 b4*.5 e5*2 | c5*2 b4 g4 | b4*1.5 a4*.5 g4*2 | a4*3 - | e4 g4 c5 b4 | a4*2 f#4 a4 | g4*4 | g4*3 -'),
  t('jelly', 'Jelly bean hop', 132, 'swing', 'D Bm Em A D Bm Em A G D Em A G D A D', 'f#4 a4 f#4*.5 a4*.5 b4 | d5*1.5 b4*.5 f#4*2 | g4 b4 g4*.5 b4*.5 c#5 | a4*3 - | f#4 a4 f#4*.5 a4*.5 b4 | d5*1.5 e5*.5 f#5*2 | e5 b4 g4 b4 | a4*3 - | b4*.5 b4*.5 d5 b4 g4 | a4*.5 a4*.5 d5 a4 f#4 | g4 b4 e5 d5 | c#5*3 - | b4*.5 b4*.5 d5 b4 g4 | a4 d5 f#5*2 | e5 c#5 a4 c#5 | d5*4'),
];
/** Beats before the singing starts, and after it. */
export const LEAD = 8; export const TAIL = 6;
const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b']; const nm = (n: number): string => NAMES[n % 12]! + (Math.floor(n / 12) - 1);
/** Root, third and fifth of a chord name, root between c3 and b3. */
export function triad(c: string): [number, number, number] { const m = /^([A-G])([#b]?)(m?)$/.exec(c)!; const r = pitchOf(`${m[1]!.toLowerCase()}${m[2]}3`); return [r, r + (m[3] ? 3 : 4), r + 7]; }
export const chordAt = (s: Tune, secs: number): [number, number, number] => { const l = s.chords.split(' '); const b = Math.floor((secs * s.bpm / 60 - LEAD) / 4); return triad(b < 0 ? l[((b % 2) + 2) % 2]! : l[Math.min(b, l.length - 1)]!); };
export const secsOf = (s: Tune): number => (LEAD + s.chords.split(' ').length * 4 + TAIL) * 60 / s.bpm;

/** The band behind her, written out bar by bar. */
export function band(s: Tune): Score {
  const all = s.chords.split(' '); const bars = [all[0]!, all[1]!, ...all]; const T = bars.map(triad); const N = bars.length; const last = all[all.length - 1]!; const end = triad(last); const say = (f: (c: [number, number, number], i: number) => string): string => T.map(f).join(' '); const all3 = (c: number[], up = 0): string => c.map((n) => nm(n + up)).join('+'); const low = (n: number): number => (n > 52 ? n - 24 : n - 12);
  const bass = (n: string): Voice => ({ i: s.band === 'swing' || s.band === 'slow' ? 'upright' : 'bass', v: 0.42, n }); const drums = (v: number, n: string): Voice => ({ i: 'drums', v, step: 0.5, n }); const rep = (q: string): string => q.repeat(N); const parts: Voice[] = [];
  if (s.band === 'pop') parts.push(bass(say(([r, , f]) => `${nm(low(r))}*1.5 ${nm(low(r))}*.5 ${nm(low(f))} ${nm(low(r))}`)), { i: 'ep', v: 0.24, n: say((c) => `${all3(c)}*1.5 ${all3(c)}*1.5 ${all3(c)}`) }, { i: 'glock', v: 0.07, at: 40, n: T.slice(10).map((c) => `- ${nm(c[2] + 24)} - ${nm(c[0] + 24)}`).join(' ') }, drums(0.24, `kick ${rep('x..xx...')}\nsnare ${rep('..x...x.')}\nhat ${rep('oxoxoxox')}`));
  if (s.band === 'slow') parts.push(bass(say(([r]) => `${nm(low(r))}*4`)), { i: 'nylon', v: 0.24, n: say(([a, b, c]) => [a, c, b + 12, c, a + 12, c, b + 12, c].map((n) => `${nm(n)}*.5`).join(' ')) }, { i: 'pad', v: 0.2, n: say((c) => `${all3(c, 12)}*4`) }, drums(0.1, `shaker ${rep('..o...o.')}`));
  if (s.band === 'beach') parts.push(bass(say(([r, , f]) => `${nm(low(r))}*1.5 ${nm(low(f))}*1.5 ${nm(low(r))}`)), { i: 'uke', v: 0.3, n: say((c) => Array(4).fill(`-*.5 ${all3(c, 12)}*.5`).join(' ')) }, { i: 'marimba', v: 0.16, n: say(([a, b, c]) => `${nm(a + 12)}*.5 ${nm(c + 12)}*.5 ${nm(b + 12)}*.5 ${nm(c + 12)}*.5 -*2`) }, drums(0.2, `kick ${rep('x...x...')}\nrim ${rep('..x..x..')}\nshaker ${rep('xoxoxoxo')}`));
  if (s.band === 'disco') parts.push(bass(say(([r]) => Array(4).fill(`${nm(low(r))}*.5 ${nm(low(r) + 12)}*.5`).join(' '))), { i: 'pizz', v: 0.24, n: say((c) => `-*.5 ${all3(c, 12)}*.5 - -*.5 ${all3(c, 12)}*.5 ${all3(c, 12)}`) }, { i: 'pad', v: 0.16, n: say((c) => `${all3(c, 12)}*4`) }, drums(0.26, `kick ${rep('x.x.x.x.')}\nopen ${rep('.x.x.x.x')}\nclap ${rep('..x...x.')}`));
  if (s.band === 'swing') parts.push(bass(say(([r, t3, f]) => `${nm(low(r))} ${nm(low(t3))} ${nm(low(f))} ${nm(low(t3))}`)), { i: 'vibe', v: 0.2, n: say((c) => `- ${all3(c, 12)}*.5 -*.5 - ${all3(c, 12)}*.5 -*.5`) }, { i: 'pizz', v: 0.14, at: 40, n: T.slice(10).map((c) => `${nm(c[0] + 24)}*.5 ${nm(c[1] + 24)}*.5 ${nm(c[2] + 24)} -*2`).join(' ') }, drums(0.2, `kick ${rep('x...x...')}\nblock ${rep('..x...x.')}\nshaker ${rep('x.oxx.ox')}`));
  parts.push({ i: 'soft', v: 0.4, at: N * 4, n: `${all3(end, 12)}*2 ${nm(end[2] + 12)}*.5 ${nm(end[0] + 24)}*3` }, { i: 'soft', v: 0.13, at: LEAD, n: s.tune }); return { bpm: s.bpm, parts };
}
/** The notes to sing, by the second. */
export const melody = (s: Tune): Note[] => notesOf({ bpm: s.bpm, parts: [{ i: 'vibe', v: 1, at: LEAD, n: s.tune }] });
export const heightOf = (s: Tune, n: number): number => (n - s.lo) / (s.hi - s.lo);
/** What comes out when her finger is at height `h` (0 low, 1 high): near the tune it is the tune, anywhere else it is a harmony. Never a wrong note. */
export function voice(s: Tune, notes: readonly Note[], secs: number, h: number): { n: number; hit: number } {
  const want = s.lo + Math.max(0, Math.min(1, h)) * (s.hi - s.lo); const k = notes.findIndex((q) => secs >= q.t - 0.14 && secs < q.t + q.len - 0.02); const c = notes[k]; if (c && Math.abs(c.n - want) < 3.6) return { n: c.n, hit: k };
  let best = 0; let d = 99; for (const q of chordAt(s, secs)) for (const o of [0, 12, 24]) { const e = Math.abs(q + o - want); if (e < d) { d = e; best = q + o; } } return { n: best, hit: -1 };
}
/** Everyone earns; following the tune earns a little more. */
export const thanksFor = (glow: number, first: boolean): { coins: number; stars: number } => ({ coins: 7 + Math.round(Math.max(0, Math.min(1, glow)) * 9), stars: first || glow > 0.75 ? 1 : 0 });
