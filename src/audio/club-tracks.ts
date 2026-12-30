import type { Track } from './club-synth';

/** The records of the club. All of them are ours, all share one speed and the seven notes of A minor, and in every bar their chords have at least two notes in common, so any two can play at once. */
const A = 33; const F = 29; const C = 36; const G = 31; const D = 38; const E = 28;
/** Which chords may stand in the first, second, third and fourth bar. */
export const FAMILY: readonly (readonly number[])[] = [[A, F, C], [F, D, A], [C, A, E], [G, E]];
const four = 'x...x...x...x...'; const off = '..x...x...x...x.'; const two = '....x.......x...'; const rest = '-*16';
export const TRACKS: readonly Track[] = [
  { id: 'velvet', name: 'Velvet lift', cols: ['#ff7ac0', '#8a5cff', '#ffc46b'], swing: 0.1, chords: [[A, 'm7'], [F, 'M7'], [C, 'M7'], [E, 'm7']],
    drums: { kick: [four], clap: [two, two, two, '....x.......x..o'], open: [off], hat: ['x.oxx.oxx.oxx.ox'], shaker: ['oxoxoxoxoxoxoxox'] },
    bass: { i: 'sub', p: ['R..R..8.R..R..7.', 'R..R..8.R..5..8.'] },
    comp: [{ i: 'piano', p: ['x..x..x...x..x..', 'x..x..x...x.x...'], lo: 57 }, { i: 'pad', p: ['x---------------'], lo: 60, v: 0.45 }],
    lead: { i: 'pluck', n: ['e5*2! - e5*2 - d5*2 c5*2 a4*2 c5*2 d5*2', 'c5*2! - c5*2 - a4*4 -*6', 'g5*2! - g5*2 - e5*2 d5*2 e5*2 g5*2 e5*2', 'd5*2! - b4*2 - g4*4 -*6', 'e5*2! - e5*2 - d5*2 c5*2 a4*2 c5*2 d5*2', 'c5*2! - f5*2 - e5*4 c5*2 d5*2 -*2', 'g5*2! - g5*2 - e5*2 d5*2 e5*2 g5*2 e5*2', 'd5*2! e5*2 g5*4 -*2 b4*2 d5*2 -*2'] },
    voice: { n: ['-*2 a4:da - c5:ah*3 -*5 a4:oh*2 -*2', '-*2 a4:da - c5:ah*3 -*9', '-*2 g4:da - e5:yeah*3 -*5 e5:oh*2 -*2', '-*4 d5:oh*2 b4:oh*2 g4:ah*4 -*4', '-*2 a4:da - c5:ah*3 -*5 a4:oh*2 -*2', '-*8 c5:oo*2 a4:oo*2 c5:ah*4', '-*2 g4:da - e5:yeah*3 -*5 e5:oh*2 -*2', '-*4 e5:ah - e5:ah - d5:ah*2 b4:ah*2 d5:hey*4'] } },
  { id: 'glitter', name: 'Glitter roller', cols: ['#ffcf4a', '#ff5fa2', '#7de8ff'], swing: 0.04, chords: [[F, 'M7'], [D, 'm9'], [A, 'm7'], [G, 'M6']],
    drums: { kick: [four], clap: [two], open: [off], hat: ['xoxxxoxxxoxxxoxx'], bell: ['................', '................', '................', 'x.x..x.x..x.....'] },
    bass: { i: 'saw', p: ['R.8.R.8.R.8.R.8.', 'R.8.R.8.R.8.5.7.'] },
    comp: [{ i: 'guitar', p: ['x.xo..x.x.xo..xo'], lo: 62, v: 1 }, { i: 'strings', p: ['x-----------x---'], lo: 64, v: 0.6 }],
    lead: { i: 'strings', n: ['a5*3! - g5*2 e5*2 c5*4 -*4', 'f5*3! - e5*2 d5*2 a4*4 -*4', 'e5*2! c5*2 a4*2 c5*2 e5*2 g5*2 a5*4!', 'g5*6! -*2 d5*2 e5*2 g5*2 b5*2', 'a5*3! - c6*2 b5*2 a5*4 -*4', 'f5*3! - a5*2 g5*2 f5*4 -*4', 'e5*2! g5*2 a5*2 g5*2 e5*2 d5*2 c5*4', 'd5*6! -*2 b4 - d5 - e5 - g5 -'] },
    voice: { n: ['-*4 a4:oo*2 -*2 c5:oo*4 -*4', rest, '-*4 a4:oo*2 -*2 e5:wow*4 -*4', '-*8 d5:ah*2 b4:ah*2 d5:hey*4', '-*4 a4:oo*2 -*2 c5:oo*4 -*4', '-*8 d5:da d5:da f5:ah*2 -*4', '-*4 a4:oo*2 -*2 e5:wow*4 -*4', 'g4:ah*2 b4:ah*2 d5:ah*2 -*2 g5:hey*3 -*5'] } },
  { id: 'mango', name: 'Mango moon', cols: ['#ff9d5c', '#3fd6c0', '#ffe07a'], swing: 0.06, chords: [[C, 'M'], [A, 'm7'], [E, 'm7'], [G, 'M']],
    drums: { kick: [four], clap: [two], rim: ['x..x..x...x..x..'], shaker: ['xoxxxoxxxoxxxoxx'], conga: ['......x.........', '......x.......xx'], congaHi: ['..........x...x.', '..........x.....'] },
    bass: { i: 'round', p: ['R--.8.R-..R-8.5.', 'R--.8.R-..R-5.8.'] },
    comp: [{ i: 'stab', p: ['x..x..x.x..x..x.'], lo: 60, v: 0.7 }, { i: 'pad', p: ['x-------x-------'], lo: 55, v: 0.4 }],
    lead: { i: 'marimba', up: 0, n: ['g5*2! e5*2 c5*2 e5*2 g5*3 a5*3 g5*2', 'e5*2! c5*2 a4*2 c5*2 e5*4 -*4', 'g5*2! e5*2 b4*2 e5*2 g5*3 b5*3 g5*2', 'd5*2! b4*2 g4*2 b4*2 d5*4 -*4', 'g5*2! e5*2 c5*2 e5*2 g5*3 a5*3 c6*2', 'a5*3! g5*3 e5*2 c5*4 -*4', 'b5*2! g5*2 e5*2 g5*2 b5*3 g5*3 e5*2', 'd5*2! e5*2 g5*2 e5*2 d5*4 -*4'] },
    voice: { n: ['e5:oh - g5:oh - e5:oh*2 -*2 c5:da - e5:ah*2 -*4', 'e5:oh - c5:oh - a4:oh*2 -*10', 'e5:oh - g5:oh - e5:oh*2 -*2 b4:da - d5:ah*2 -*4', 'd5:oh - b4:oh - g4:oh*2 -*2 g4:ah*2 b4:ah*2 d5:ah*4', 'e5:oh - g5:oh - e5:oh*2 -*2 c5:da - e5:ah*2 -*4', 'e5:oh - c5:oh - a4:oh*2 -*6 c5:oo*4', 'e5:oh - g5:oh - e5:oh*2 -*2 b4:da - g5:ah*2 -*4', 'd5:oh - b4:oh - d5:yeah*4 -*8'] } },
  { id: 'nightbus', name: 'Night bus', cols: ['#6fd2ff', '#5b6bff', '#d7a6ff'], swing: 0.27, chords: [[A, 'm9'], [D, 'm9'], [E, 'm7'], [G, 'M6']],
    drums: { kick: ['x.........x.....', 'x......x..x.....'], snare: [two], clap: [two], hat: ['x.xxo.x.xxxoo.xx', 'xxx.o.xxx.xoo.x.'], open: ['......x.......x.'], rim: ['...o...x.o.....o', '...o...x.o...o..'] },
    bass: { i: 'sub', p: ['R--..R.8..R-..5.', 'R--..R.7..8-..5.'] },
    comp: [{ i: 'organ', p: ['..x..x....x..x..', '..x..x....x.x...'], lo: 58, v: 0.9 }, { i: 'pad', p: ['x---------------'], lo: 57, v: 0.35 }],
    lead: { i: 'glass', n: ['e5*3! c5*3 b4*2 c5*4 -*4', 'a4*3! c5*3 d5*2 f5*4 -*4', 'g5*3! e5*3 d5*2 b4*4 -*4', 'd5*3! e5*3 d5*2 b4*2 g4*2 -*4', 'e5*3! c5*3 b4*2 c5*4 e5*2 g5*2', 'a5*3! f5*3 e5*2 d5*4 -*4', 'g5*3! e5*3 d5*2 e5*4 -*4', 'd5*3! b4*3 g4*2 b4*2 d5*2 -*4'] },
    voice: { n: ['a4:ah - a4:ah - e5:yeah*2 -*2 c5:oh a4:oh - c5:ah*3 -*2', '-*2 d5:ah - d5:ah*2 -*2 a4:oo*2 c5:oo*2 a4:ah*4', 'b4:ah - b4:ah - e5:yeah*2 -*2 d5:oh b4:oh - g4:ah*3 -*2', '-*2 d5:da d5:da e5:ah*2 -*2 d5:oh*2 b4:oh*2 -*4', 'a4:ah - a4:ah - e5:yeah*2 -*2 c5:oh a4:oh - c5:ah*3 -*2', '-*2 d5:ah - f5:ah*2 -*2 e5:oo*2 d5:oo*2 c5:ah*4', 'b4:ah - b4:ah - e5:yeah*2 -*2 g5:oh e5:oh - d5:ah*3 -*2', '-*4 g4:ah - b4:ah - d5:ah*2 e5:yeah*4 -*2'] } },
  { id: 'coast', name: 'Neon coast', cols: ['#ff4fa8', '#5a3cff', '#35e0ff'], swing: 0, chords: [[A, 'm'], [F, 'M'], [C, 'M'], [G, 'M']],
    drums: { kick: [four], snare: [two], clap: [two], hat: ['x.x.x.x.x.x.x.x.'], open: ['..............x.', '................'], tom: ['................', '................', '................', '..........x.x.xx'] },
    bass: { i: 'saw', p: ['R.RR8.R.R.RR8.R.', 'R.RR8.R.R.RR8.5.'] },
    comp: [{ i: 'pad', p: ['x---------------'], lo: 57, v: 1 }, { i: 'square', p: ['..o...o...o...o.'], lo: 69, v: 0.4 }],
    lead: { i: 'solo', n: ['a4*6! c5*2 e5*6 d5*2', 'c5*8! -*2 a4*2 c5*2 d5*2', 'e5*6! g5*2 e5*4 d5*2 c5*2', 'd5*10! -*2 b4*2 c5*2', 'a4*6! c5*2 a5*6 g5*2', 'f5*4! e5*4 c5*4 a4*2 c5*2', 'g5*6! e5*2 c5*4 d5*2 e5*2', 'd5*8! b4*4 g4*2 -*2'] },
    voice: { n: ['-*8 e5:ah*8', '-*8 c5:ah*6 -*2', '-*8 g4:oo*4 c5:oo*4', '-*8 d5:ah*6 -*2', '-*8 e5:ah*8', '-*8 f5:ah*6 -*2', '-*8 e5:oo*4 g5:oo*4', '-*4 g4:da - b4:da - d5:hey*4 -*4'] } },
  { id: 'sundrum', name: 'Sun drum', cols: ['#ffb03b', '#ff6a4d', '#5fd39a'], swing: 0.12, chords: [[A, 'm7'], [A, 'm7'], [A, 'm7'], [E, 'm7']],
    drums: { kick: [four], shaker: ['xoxoxxoxxoxoxxox'], conga: ['..x....x..x....x', '..x....x..xx...x'], congaHi: ['x..x..x....xx...', 'x..x..x.x..xx...'], rim: ['...x..x...x.x...'], clap: ['............x...'], open: [off], bell: ['x..x..x...x.x...', '................'] },
    bass: { i: 'round', p: ['R..R....8-.R..5.', 'R..R....8-.7..5.'] },
    comp: [{ i: 'epiano', p: ['x.....o...x.....', '..x...x.....o...'], lo: 57, v: 1 }],
    lead: { i: 'marimba', n: ['a4 - c5 - d5 e5 - a4 - c5 - d5 - c5 a4 -', 'a4 - c5 - d5 e5 - g5 - e5 - d5 - c5 a4 -', 'a4 - c5 - d5 e5 - a4 - c5 - d5 - c5 a4 -', 'b4 - d5 - e5 g5 - e5 - d5 - b4 - g4 b4 -', 'e5! - e5 - g5 a5 - e5 - g5 - e5 - d5 c5 -', 'a4 - c5 - d5 e5 - g5 - e5 - d5 - c5 a4 -', 'e5! - e5 - g5 a5 - c6 - a5 - g5 - e5 d5 -', 'e5 - g5 - b5 g5 - e5 - d5 - b4 - g4 e4 -'] },
    voice: { n: ['a4:oh*3 c5:oh*3 d5:oh*2 e5:ah*4 -*4', rest, 'a4:oh*3 c5:oh*3 e5:oh*2 g5:ah*4 -*4', '-*8 e5:yeah*2 d5:oh*2 b4:oh*4', 'a4:oh*3 c5:oh*3 d5:oh*2 e5:ah*4 -*4', '-*8 e5:hey*2 -*2 e5:hey*2 -*2', 'e5:oh*3 g5:oh*3 e5:oh*2 d5:ah*4 -*4', '-*8 b4:ah*2 d5:ah*2 e5:ah*4'] } },
  { id: 'planets', name: 'Paper planets', cols: ['#8fb4ff', '#ff9ede', '#a6ffe8'], swing: 0, duck: 0.8, chords: [[F, 'M7'], [A, 'm'], [C, 'M'], [G, 'M']],
    drums: { kick: [four], clap: [two], open: [off], hat: ['x.xxx.xxx.xxx.xx'], ride: ['x...x...x...x...'] },
    bass: { i: 'saw', p: ['..R.R.R...R.R.R.', '..R.R.R...R.8.5.'] },
    comp: [{ i: 'pad', p: ['x---------------'], lo: 60, v: 1 }],
    lead: { i: 'pluck', up: 0, n: ['a5! c5 f5 a5 c5 f5 a5! c5 e5 a5 c5 e5 c6! e5 a5 e5', 'a5! c5 e5 a5 c5 e5 a5! c5 e5 a5 c5 e5 b5! e5 a5 e5', 'g5! c5 e5 g5 c5 e5 g5! c5 e5 g5 c5 e5 a5! e5 g5 e5', 'g5! b4 d5 g5 b4 d5 g5! b4 d5 g5 b4 d5 a5! d5 b5 d5', 'c6! f5 a5 c6 f5 a5 c6! e5 a5 c6 e5 a5 b5! a5 e5 a5', 'c6! e5 a5 c6 e5 a5 c6! e5 a5 c6 e5 a5 e6! c6 a5 e5', 'e6! g5 c6 e6 g5 c6 e6! g5 c6 e6 g5 c6 d6! c6 g5 e5', 'd6! g5 b5 d6 g5 b5 d6! g5 b5 d6 g5 b5 g5! d5 b4 d5'] },
    voice: { n: ['a4:ah*8 c5:ah*8', 'e5:ah*12 -*4', 'e5:oo*8 g5:oo*8', 'd5:ah*12 -*4', 'a4:ah*8 c5:ah*8', 'e5:ah*8 a5:oo*8', 'g5:oo*8 e5:oo*8', 'd5:ah*8 b4:ah*4 -*4'] } },
  { id: 'socks', name: 'Sugar socks', cols: ['#ff7d5a', '#ffd44f', '#b07cff'], swing: 0.16, chords: [[A, 'm7'], [D, 'm9'], [A, 'm7'], [E, 'm7']],
    drums: { kick: ['x...x...x...x...', 'x...x..ox...x...'], snare: [two], clap: [two], hat: ['x.xxx.xxx.xxx.xx'], open: ['......x.......x.'], bell: ['..x...x...x...x.'] },
    bass: { i: 'slap', p: ['R..R.8.R..7.8.5.', 'R..R.8.R.5.7.8..'] },
    comp: [{ i: 'guitar', p: ['..xo.xo...xo.xx.', '..xo.xo...x.xo.x'], lo: 62, v: 1 }, { i: 'epiano', p: ['x.....x.........'], lo: 57, v: 0.6 }],
    lead: { i: 'brass', n: ['e5*2! -*2 e5 g5 - a5*3 -*6', '-*8 f5 - a5 - f5*2! -*2', 'e5*2! -*2 e5 g5 - a5*3 -*2 g5 - e5 -', 'd5 - e5 - g5*2! -*2 b4 - d5 - e5*2! -*2', 'a5*2! -*2 a5 c6 - a5*3 -*6', '-*4 d5 - f5 - a5*4! -*4', 'e5*2! -*2 e5 g5 - a5*3 -*2 c6 - a5 -', 'g5 e5 d5 - e5 d5 b4 - g4 - b4 - e5*2! -*2'] },
    voice: { n: ['-*8 e5:hey*2 -*6', '-*4 a4:da a4:da c5:ah*2 -*8', '-*8 e5:hey*2 -*2 g5:yeah*3 -', '-*12 b4:oh*2 d5:oh*2', '-*8 e5:hey*2 -*6', '-*4 a4:da a4:da d5:ah*2 -*2 f5:wow*4 -*2', '-*8 e5:hey*2 -*2 g5:yeah*3 -', 'e5:ba - e5:ba - d5:ah*2 -*2 e5:hey*4 -*4'] } },
];
/** The hidden record at the very back of the crate: the singer is a cat. */
export const MEOW: Track = { id: 'meow', name: 'Midnight meow', cols: ['#ffb86b', '#6b5cff', '#ff8fc6'], swing: 0.18, chords: [[A, 'm7'], [F, 'M7'], [A, 'm7'], [G, 'M6']],
  drums: { kick: [four], clap: [two], hat: ['x.xxx.xxx.xxx.xx'], open: [off], bell: ['..x....x..x....x'] }, bass: { i: 'round', p: ['R..R..8.R..5..7.'] }, comp: [{ i: 'epiano', p: ['x..x..o...x..x..'], lo: 57 }, { i: 'pad', p: ['x---------------'], lo: 60, v: 0.3 }],
  lead: { i: 'meow', n: ['a4*3! c5*3 e5*4 -*6', 'c5*3! a4*3 f4*4 -*6', 'a4*2! c5*2 d5*2 e5*4 -*6', 'g4*3! b4*3 d5*4 -*6', 'e5*3! d5*3 c5*4 -*6', 'f5*3! e5*3 c5*4 -*6', 'a4*2! c5*2 e5*2 g5*4 -*6', 'd5*3! b4*3 g4*6 -*4'] },
  voice: { n: ['-*12 a4:na - c5:na -', '-*12 c5:na - a4:na -', '-*12 a4:na - c5:na -', '-*12 b4:na - d5:na -'] } };
export const trackOf = (id: string): Track | undefined => TRACKS.find((t) => t.id === id) ?? (id === 'meow' ? MEOW : undefined);
