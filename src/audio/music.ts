import { audio, room, whenTouched } from './engine';
import { drawNote, SR, type Drum, type Inst } from './notes';

/** Background music, played live from a few soft instruments. Chords, bass and drums follow a mood; the tune is made up as it goes, so it never repeats exactly. */
export const Q: Record<string, number[]> = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], M9: [2, 4, 7, 11], m7: [0, 3, 7, 10], m9: [2, 3, 7, 10], m11: [3, 5, 7, 10], D7: [0, 4, 7, 10], D9: [2, 4, 7, 10], D13: [4, 9, 10, 14], b9: [1, 4, 7, 10], s9: [2, 5, 7, 10], a9: [0, 2, 4, 7], M6: [0, 4, 7, 9], m6: [0, 3, 7, 9], hd: [0, 3, 6, 10], s4: [0, 5, 7], s2: [0, 2, 7] };
type Chord = [deg: number, kind: string, bars?: number];
/** Rhythms are written as 16 steps a bar, or 12 for a waltz (`three`). Chords: x loud, o soft, 0-4 one note. Bass: R root, 3 third, 5 fifth, 8 octave, a leads into the next chord. */
interface Mood {
  bpm: number; swing?: number; key: number; A: Chord[]; B: Chord[]; cut?: number;
  comp: { i: Inst; p: string; v: number; lo?: number; strum?: number }[]; bass: { i: Inst; p: string; v: number };
  drums?: Partial<Record<Drum, string>>; dv?: number; lead: { i: Inst; v: number; lo: number; busy: number };
  three?: true; /** Steps of the key a tune may use, when it is not one of the five-note ones. */ scale?: number[];
  /** Bars of every eight in which the band is silent and only the tune may sound. It also makes the tune slow. */ still?: number[];
}
const I_VI: Chord[] = [[0, 'M9'], [9, 'm9'], [2, 'm9'], [7, 'D13']];
export const MOODS = {
  home: { bpm: 76, swing: 0.16, key: 53, A: [[0, 'M9'], [4, 'm7', 0.5], [9, 'D7', 0.5], [2, 'm9'], [10, 'M9', 0.5], [7, 's9', 0.5]], B: [[5, 'M9'], [4, 'm7'], [2, 'm9'], [7, 's9', 0.5], [7, 'D9', 0.5]], cut: 3600,
    comp: [{ i: 'ep', p: 'x.....o...x.....', v: 0.55, lo: 55 }, { i: 'pad', p: 'x...............', v: 0.16, lo: 55 }], bass: { i: 'bass', p: 'R.....R...5...a.', v: 0.62 }, drums: { kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' }, dv: 0.42, lead: { i: 'vibe', v: 0.34, lo: 69, busy: 0.4 } },
  street: { bpm: 104, key: 50, A: [[0, 'a9'], [9, 'm7'], [5, 'M9'], [7, 'M6']], B: [[2, 'm9'], [7, 's9'], [4, 'm7'], [9, 'm7'], [5, 'M9'], [7, 's9']], cut: 5200,
    comp: [{ i: 'nylon', p: '0.2.3.1.4.2.3.1.', v: 0.42, lo: 57 }, { i: 'ep', p: 'x.......o.......', v: 0.30, lo: 54 }], bass: { i: 'bass', p: 'R...R...R..5..a.', v: 0.55 }, drums: { kick: 'x.......x.x.....', clap: '....x.......x...', shaker: 'x.xxx.xxx.xxx.xx' }, dv: 0.36, lead: { i: 'marimba', v: 0.36, lo: 69, busy: 0.55 } },
  streetNight: { bpm: 82, swing: 0.12, key: 51, A: [[0, 'M9'], [2, 'm9'], [9, 'm9'], [5, 'M9']], B: [[8, 'M9'], [10, 'D9'], [0, 'M9', 2]], cut: 2700,
    comp: [{ i: 'ep', p: 'x.....x.........', v: 0.50, lo: 54 }, { i: 'pad', p: 'x...............', v: 0.22, lo: 54 }], bass: { i: 'bass', p: 'R.......R.5.....', v: 0.6 }, drums: { kick: 'x.........x.....', rim: '....x.......x...', hat: '..x...x...x...x.' }, dv: 0.3, lead: { i: 'vibe', v: 0.36, lo: 67, busy: 0.34 } },
  cafe: { bpm: 68, key: 48, A: [[0, 'M9'], [9, 'b9'], [2, 'm9'], [7, 'D13']], B: [[4, 'm7'], [9, 'b9'], [2, 'm9'], [7, 'D13'], [0, 'M9', 2]], cut: 5000,
    comp: [{ i: 'nylon', p: 'x..x..x...x..x..', v: 0.42, lo: 55, strum: 0.006 }], bass: { i: 'upright', p: 'R..55...R..55...', v: 0.6 }, drums: { rim: 'x..x..x...x..x..', shaker: 'xoxoxoxoxoxoxoxo', kick: 'x..xx..xx..xx..x' }, dv: 0.26, lead: { i: 'vibe', v: 0.38, lo: 67, busy: 0.6 } },
  boutique: { bpm: 114, key: 45, A: [[8, 'M9'], [10, 'M6'], [0, 'm9'], [3, 'M9']], B: [[5, 'm9'], [10, 's9'], [3, 'M9'], [8, 'M9']], cut: 4600,
    comp: [{ i: 'ep', p: '..x..x....x..o..', v: 0.44, lo: 55 }, { i: 'pad', p: 'x...............', v: 0.18, lo: 57 }], bass: { i: 'bass', p: 'R..R..8.R..R..8.', v: 0.58 }, drums: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', hat: 'x.x.x.x.x.x.x.x.' }, dv: 0.42, lead: { i: 'glock', v: 0.22, lo: 72, busy: 0.45 } },
  salon: { bpm: 90, swing: 0.1, key: 56, A: I_VI, B: [[5, 'M9'], [5, 'm6'], [4, 'm7'], [9, 'm9'], [2, 'm9'], [7, 'D13']], cut: 4000,
    comp: [{ i: 'ep', p: 'x..o....x..o....', v: 0.46, lo: 54 }, { i: 'nylon', p: '....2.4.....3.1.', v: 0.26, lo: 60 }], bass: { i: 'bass', p: 'R..R....5..R..a.', v: 0.56 }, drums: { kick: 'x..x....x.......', rim: '....x.......x..o', shaker: 'x.x.x.x.x.x.x.x.' }, dv: 0.34, lead: { i: 'flute', v: 0.26, lo: 67, busy: 0.4 } },
  park: { bpm: 88, key: 55, A: [[0, 'a9'], [5, 'M9'], [0, 'a9'], [7, 'M6']], B: [[9, 'm7'], [5, 'M9'], [2, 'm7'], [7, 's9']], cut: 5600,
    comp: [{ i: 'nylon', p: '0.2.1.3.2.4.1.3.', v: 0.5, lo: 55 }], bass: { i: 'upright', p: 'R.......5.......', v: 0.5 }, drums: { shaker: '..o...o...o...o.' }, dv: 0.3, lead: { i: 'flute', v: 0.30, lo: 69, busy: 0.45 } },
  beach: { bpm: 100, swing: 0.08, key: 48, A: [[0, 'M6'], [9, 'm7'], [5, 'M6'], [7, 'D7']], B: [[5, 'M6'], [0, 'M6'], [2, 'm7'], [7, 'D7']], cut: 5600,
    comp: [{ i: 'uke', p: 'x...x.o..oo.x.o.', v: 0.42, lo: 62, strum: 0.014 }], bass: { i: 'upright', p: 'R.....5.R.....5.', v: 0.54 }, drums: { shaker: 'x.o.x.o.x.o.x.o.', block: '....x.......x.o.', kick: 'x.......x.......' }, dv: 0.28, lead: { i: 'marimba', v: 0.42, lo: 67, busy: 0.55 } },
  pets: { bpm: 108, swing: 0.14, key: 58, A: [[0, 'M6'], [4, 'm7'], [5, 'M6'], [7, 'D7']], B: [[9, 'm7'], [2, 'D7'], [5, 'M6', 0.5], [7, 'D7', 0.5], [0, 'M6']], cut: 5000,
    comp: [{ i: 'pizz', p: '....x.......x...', v: 0.42, lo: 57 }, { i: 'marimba', p: '0...2...1...3.2.', v: 0.20, lo: 62 }], bass: { i: 'upright', p: 'R.......5.....a.', v: 0.58 }, drums: { block: 'x..o..x...x.o...', shaker: '..x...x...x...x.', kick: 'x.......x.......' }, dv: 0.26, lead: { i: 'glock', v: 0.24, lo: 72, busy: 0.6 } },
  jukebox: { bpm: 100, swing: 0.3, key: 48, A: [[0, 'M6'], [9, 'm7'], [2, 'm7'], [7, 'D9']], B: [[5, 'M6'], [5, 'm6'], [0, 'M6'], [9, 'D7'], [2, 'D9'], [7, 'D9']], cut: 4200,
    comp: [{ i: 'soft', p: '..x...x...x...x.', v: 0.32, lo: 57 }, { i: 'ep', p: 'x...............', v: 0.34, lo: 52 }], bass: { i: 'upright', p: 'R...5...8...5.a.', v: 0.62 }, drums: { snare: '....x.......x...', hat: 'x..xx..xx..xx..x', kick: 'x.......x.......' }, dv: 0.36, lead: { i: 'soft', v: 0.32, lo: 64, busy: 0.6 } },
  soul: { bpm: 84, swing: 0.14, key: 49, A: [[2, 'm9'], [7, 'D13'], [0, 'M9'], [9, 'b9']], B: [[5, 'M9'], [4, 'm7'], [2, 'm9'], [7, 's9']], cut: 3800,
    comp: [{ i: 'ep', p: 'x..o..x...o.....', v: 0.52, lo: 54 }], bass: { i: 'bass', p: 'R..R..5.R..8..a.', v: 0.62 }, drums: { kick: 'x..x....x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' }, dv: 0.42, lead: { i: 'flute', v: 0.28, lo: 65, busy: 0.5 } },
  disco: { bpm: 116, key: 52, A: [[2, 'm9'], [7, 'D9'], [0, 'M9'], [9, 'm7']], B: [[5, 'M9'], [7, 'D9'], [4, 'm7'], [9, 'm9']], cut: 5000,
    comp: [{ i: 'nylon', p: 'x.xo..x.x.xo..x.', v: 0.28, lo: 62, strum: 0.004 }, { i: 'pad', p: 'x...............', v: 0.22, lo: 57 }], bass: { i: 'bass', p: 'R.8.R.8.5.8.R.8.', v: 0.56 }, drums: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.' }, dv: 0.42, lead: { i: 'soft', v: 0.28, lo: 67, busy: 0.6 } },
  dream: { bpm: 88, key: 50, A: [[5, 'M9'], [0, 'M9'], [7, 's9'], [9, 'm9']], B: [[2, 'm9'], [5, 'M9'], [0, 'M9', 2]], cut: 3400,
    comp: [{ i: 'pad', p: 'x...............', v: 0.34, lo: 55 }, { i: 'soft', p: '0.1.2.3.4.3.2.1.', v: 0.22, lo: 62 }], bass: { i: 'bass', p: 'R.......R.......', v: 0.56 }, drums: { kick: 'x.......x.......', snare: '........x.......', shaker: 'o.o.o.o.o.o.o.o.' }, dv: 0.3, lead: { i: 'glock', v: 0.2, lo: 74, busy: 0.4 } },
  // The restaurant on the lake: a grand piano by candlelight, over soft strings.
  starlight: { bpm: 66, swing: 0.05, key: 48, A: [[0, 'M9'], [9, 'm9'], [5, 'M9'], [7, 's9']], B: [[2, 'm9'], [7, 'D13'], [4, 'm7'], [9, 'm9'], [5, 'M9'], [7, 's9'], [0, 'M9', 2]], cut: 4800,
    comp: [{ i: 'piano', p: '0...2.1.3...1.2.', v: 0.34, lo: 55 }, { i: 'pad', p: 'x...............', v: 0.2, lo: 60 }], bass: { i: 'upright', p: 'R.......5.......', v: 0.42 }, drums: { swish: '....o.......o...' }, dv: 0.16, lead: { i: 'piano', v: 0.34, lo: 72, busy: 0.5 } },
  // France: an accordion waltz, a small band in a cellar (its steps are swung eighths, so a bar here is two of theirs), and a harpsichord for the palace.
  musette: { bpm: 166, key: 57, three: true, scale: [0, 2, 3, 5, 7, 8, 11], A: [[0, 'm', 2], [7, 'D7', 2], [5, 'm'], [0, 'm'], [7, 'D7'], [0, 'm']], B: [[3, 'M6', 2], [10, 'D7'], [3, 'M'], [8, 'M'], [5, 'm'], [7, 'D7', 2]], cut: 5200,
    comp: [{ i: 'nylon', p: '....x...o...', v: 0.40, lo: 57, strum: 0.007 }, { i: 'acc', p: '....x...o...', v: 0.13, lo: 55 }], bass: { i: 'upright', p: 'R...........', v: 0.62 }, drums: { swish: '....o.......', pat: '........o...' }, dv: 0.2, lead: { i: 'acc', v: 0.26, lo: 69, busy: 0.7 } },
  jazzclub: { bpm: 63, swing: 0.2, key: 50, A: [[0, 'm9', 0.5], [8, 'D13', 0.5], [2, 'hd', 0.5], [7, 'b9', 0.5], [0, 'm9', 0.5], [5, 'D9', 0.5], [3, 'M9', 0.5], [7, 'b9', 0.5]], B: [[5, 'm9'], [0, 'm9'], [8, 'M9', 0.5], [1, 'M9', 0.5], [2, 'hd', 0.5], [7, 'b9', 0.5]], cut: 4600,
    comp: [{ i: 'piano', p: 'x..o......x..o..', v: 0.40, lo: 55 }], bass: { i: 'upright', p: 'R.3.5.a.R.5.3.a.', v: 0.62 }, drums: { ride: 'x.xxx.xxx.xxx.xx', pat: '..x...x...x...x.', swish: 'o...o...o...o...', kick: 'o.......o.......' }, dv: 0.34, lead: { i: 'sax', v: 0.30, lo: 60, busy: 0.6 } },
  baroque: { bpm: 88, key: 55, scale: [0, 2, 4, 5, 7, 9, 11], A: [[0, 'M', 0.5], [5, 'M', 0.5], [2, 'm', 0.5], [7, 'M', 0.5], [0, 'M', 0.5], [9, 'm', 0.5], [2, 'D7', 0.5], [7, 'M', 0.5]], B: [[9, 'm', 0.5], [4, 'D7', 0.5], [9, 'm', 0.5], [2, 'D7', 0.5], [7, 'M', 0.5], [0, 'M', 0.5], [2, 'm', 0.5], [7, 'D7', 0.5]], cut: 6200,
    comp: [{ i: 'harpsi', p: '0.1.2.1.3.2.1.2.', v: 0.30, lo: 60 }, { i: 'pad', p: 'x...............', v: 0.12, lo: 55 }], bass: { i: 'harpsi', p: 'R...3...R...5...', v: 0.40 }, lead: { i: 'flute', v: 0.30, lo: 71, busy: 0.7 } },
  // Italy: a warm waltz by the sea, mandolin over a guitar.
  mandolin: { bpm: 126, key: 55, three: true, scale: [0, 2, 4, 5, 7, 9, 11], A: [[0, 'M', 2], [7, 'D7', 2], [2, 'm'], [7, 'D7'], [0, 'M', 2]], B: [[5, 'M', 2], [0, 'M'], [9, 'm'], [2, 'm'], [7, 'D7'], [0, 'M', 2]], cut: 5600,
    comp: [{ i: 'nylon', p: '0...x.1.x.2.', v: 0.38, lo: 57, strum: 0.01 }, { i: 'acc', p: '....o...o...', v: 0.09, lo: 57 }], bass: { i: 'upright', p: 'R...........', v: 0.58 }, drums: { shaker: 'o.o.o.o.o.o.' }, dv: 0.18, lead: { i: 'mandolin', v: 0.34, lo: 69, busy: 0.7 } },
  /* Lantern Bay: the lit city after dark, the food street, the garden and the bath, the mountains in the mist. */
  neoncity: { bpm: 98, key: 51, A: [[5, 'M9'], [4, 'm7', 0.5], [9, 'm9', 0.5], [2, 'm9'], [7, 'D13', 0.5], [0, 'M9', 0.5]], B: [[8, 'M9'], [10, 'D9'], [7, 'm7'], [0, 'D9'], [5, 'M9'], [7, 's9']], cut: 4200,
    comp: [{ i: 'ep', p: 'x..o..x...o.x...', v: 0.46, lo: 56 }, { i: 'nylon', p: '..2.3..1..2.3.1.', v: 0.26, lo: 63 }, { i: 'pad', p: 'x...............', v: 0.16, lo: 56 }], bass: { i: 'bass', p: 'R..R..8.R..5..a.', v: 0.62 }, drums: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.' }, dv: 0.38, lead: { i: 'vibe', v: 0.34, lo: 68, busy: 0.55 } },
  nightmarket: { bpm: 92, swing: 0.14, key: 50, A: [[0, 'M6'], [9, 'm7'], [5, 'a9'], [7, 's4']], B: [[2, 'm7'], [9, 'm7'], [5, 'M9'], [7, 'D9'], [0, 'M6', 2]], cut: 4400,
    comp: [{ i: 'koto', p: '0..2.1..3..2.1..', v: 0.40, lo: 60 }, { i: 'marimba', p: 'x..x..o...x..o..', v: 0.22, lo: 57 }, { i: 'pad', p: 'x...............', v: 0.12, lo: 55 }], bass: { i: 'upright', p: 'R.....R.5...R.a.', v: 0.62 }, drums: { kick: 'x.....x...x.....', block: '..x...x..x....x.', shaker: 'xoxoxoxoxoxoxoxo', rim: '....x.......x...' }, dv: 0.32, lead: { i: 'flute', v: 0.34, lo: 69, busy: 0.55 } },
  zen: { bpm: 50, key: 50, A: [[0, 's4'], [0, 's4'], [5, 's2'], [5, 's2'], [7, 's4'], [7, 's4'], [0, 's2', 2]], B: [[9, 'm7'], [9, 'm7'], [2, 's4'], [2, 's4'], [5, 's2'], [7, 's4'], [0, 's2', 2]], cut: 4000, scale: [0, 2, 5, 7, 9], still: [1, 3, 5, 6, 7],
    comp: [{ i: 'koto', p: '0..1..2.....4...', v: 0.50, lo: 57 }, { i: 'pad', p: 'x...............', v: 0.09, lo: 55 }], bass: { i: 'koto', p: 'R...............', v: 0.34 }, lead: { i: 'shaku', v: 0.36, lo: 67, busy: 0.1 } },
  mistpeaks: { bpm: 60, key: 53, A: [[0, 'a9'], [9, 'm7'], [5, 's2'], [7, 's4']], B: [[2, 's4'], [9, 'm7'], [5, 'a9'], [7, 's4'], [0, 's2', 2]], cut: 3600, scale: [0, 2, 4, 7, 9], still: [3, 7],
    comp: [{ i: 'koto', p: '0.1.2.3.4...2...', v: 0.40, lo: 57 }, { i: 'pad', p: 'x...............', v: 0.24, lo: 53 }], bass: { i: 'upright', p: 'R.......5.......', v: 0.42 }, lead: { i: 'shaku', v: 0.32, lo: 70, busy: 0.2 } },
  /* Montana: fingers on a big guitar and a soft fiddle, snow falling past the window, the last hour at the fire, and steam over a wide white land. */
  mountain: { bpm: 86, swing: 0.06, key: 55, A: [[0, 'a9'], [5, 's2'], [0, 'M6'], [7, 's4', 0.5], [7, 'M', 0.5]], B: [[9, 'm7'], [5, 'M9'], [0, 'a9'], [7, 'M'], [9, 'm7'], [5, 's2'], [7, 's4'], [0, 'a9']], cut: 5400,
    comp: [{ i: 'steel', p: '0.2.1.3.0.2.1.2.', v: 0.46, lo: 55 }, { i: 'nylon', p: 'x.......o.......', v: 0.16, lo: 62, strum: 0.022 }], bass: { i: 'steel', p: 'R.......5.......', v: 0.46 }, drums: { pat: '....o.......o...', shaker: '..o...o...o...o.' }, dv: 0.18, lead: { i: 'fiddle', v: 0.26, lo: 67, busy: 0.4 } },
  snowfall: { bpm: 63, key: 53, A: [[0, 'M9'], [9, 'm9'], [5, 'M9'], [7, 's4']], B: [[2, 'm9'], [9, 'm7'], [5, 's2'], [7, 's9'], [0, 'M9', 2]], cut: 5600, scale: [0, 2, 4, 7, 9], still: [7],
    comp: [{ i: 'piano', p: '0...2..1..3...2.', v: 0.36, lo: 60 }, { i: 'pad', p: 'x...............', v: 0.12, lo: 57 }, { i: 'glock', p: '......3.......4.', v: 0.09, lo: 77 }], bass: { i: 'piano', p: 'R...............', v: 0.34 }, lead: { i: 'glock', v: 0.17, lo: 77, busy: 0.2 } },
  campfire: { bpm: 72, swing: 0.1, key: 50, A: [[0, 'a9'], [9, 'm7'], [5, 'M9'], [7, 's4']], B: [[2, 'm7'], [5, 'M9'], [9, 'm7'], [7, 'M'], [5, 's2'], [7, 's4'], [0, 'a9', 2]], cut: 3800,
    comp: [{ i: 'nylon', p: '0..2.3..1..2.4..', v: 0.50, lo: 55 }, { i: 'pad', p: 'x...............', v: 0.10, lo: 54 }], bass: { i: 'upright', p: 'R.......5.....a.', v: 0.44 }, drums: { swish: '....o.......o...' }, dv: 0.14, lead: { i: 'steel', v: 0.34, lo: 67, busy: 0.3 } },
  geyserland: { bpm: 56, key: 52, A: [[0, 's2', 2], [5, 'M9', 2], [9, 'm7', 2], [7, 's4', 2]], B: [[5, 'M9', 2], [2, 's4', 2], [9, 'm9', 2], [0, 's2', 2]], cut: 3900, scale: [0, 2, 4, 7, 9], still: [3, 7],
    comp: [{ i: 'pad', p: 'x...............', v: 0.36, lo: 50 }, { i: 'vibe', p: '0.....2.....3...', v: 0.24, lo: 64 }, { i: 'steel', p: '..1.......2.....', v: 0.22, lo: 57 }], bass: { i: 'bass', p: 'R...............', v: 0.36 }, lead: { i: 'flute', v: 0.26, lo: 71, busy: 0.2 } },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;
/** Evens out how loud the moods are, set by measuring them. */
const VOL: Record<MoodName, number> = { home: 0.87, street: 0.95, streetNight: 0.91, cafe: 1.11, boutique: 0.74, salon: 0.90, park: 1.46, beach: 1.26, pets: 1.31, jukebox: 0.99, soul: 0.80, disco: 0.85, dream: 1.20, musette: 1.26, jazzclub: 1.32, baroque: 1.7, mandolin: 1.3, starlight: 1.3, neoncity: 0.69, nightmarket: 1.1, zen: 1.7, mistpeaks: 1.42, mountain: 1.36, snowfall: 2.2, campfire: 1.55, geyserland: 1.45 };
/** What the record players and jukeboxes play, by ItemDef.tune. */
export const TUNES: MoodName[] = ['jukebox', 'soul', 'disco', 'beach', 'cafe', 'dream'];
/** Which mood suits a place. New places get one from their name, or from being a room or a street. */
export function moodFor(id: string, night: boolean, street = /street|avenue|town|square|plaza|market/.test(id)): MoodName {
  if (/^as-/.test(id)) return /garden|tea|onsen|house|bath/.test(id) ? 'zen' : /mountain|peak/.test(id) ? 'mistpeaks' : /night|noodle/.test(id) ? 'nightmarket' : /harbor|island/.test(id) && !night ? 'beach' : 'neoncity';
  if (/^mt-/.test(id)) return /geyser|spring/.test(id) ? 'geyserland' : /slope|ski|lift/.test(id) ? 'snowfall' : /house|lodge|cabin/.test(id) ? (night ? 'campfire' : 'snowfall') : /valley/.test(id) ? (night ? 'geyserland' : 'mountain') : /ranch|barn|river/.test(id) ? (night ? 'campfire' : 'mountain') : night ? 'snowfall' : 'mountain';
  if (/^it-/.test(id)) return 'mandolin'; if (id === 'comet' || (night && /^(library|stacks)$/.test(id))) return 'starlight';
  const fr = /^(fr-|paris|champs|versailles)/.test(id); if (fr) return /versailles|gallery/.test(id) ? 'baroque' : /jazz/.test(id) ? 'jazzclub' : /mode/.test(id) ? 'boutique' : /vintage/.test(id) ? 'jukebox' : /cafe|bistro|macarons|cinema|country/.test(id) || !night ? 'musette' : 'jazzclub';
  const l: [RegExp, MoodName][] = [[/caf|bakery|diner|food|books|florist|cinema|grocery|market/, 'cafe'], [/pet/, 'pets'], [/boutique|shop|mall|store|runway|studio|atelier|jewels|candy|toys|showhome|workshop|denim|perfume|shoes|motors/, 'boutique'], [/salon|spa|hair|nail/, 'salon'], [/beach|pool|pier|waterpark/, 'beach'], [/funpark/, 'disco'], [/park|campus|field|garden|neighborhood|country|farm|lake/, night ? 'streetNight' : 'park'], [/arcade|club|party|bowling|karaoke/, 'disco'], [/furniture/, 'boutique'], [/subway|garage/, 'soul'], [/office|work/, 'soul']];
  return l.find(([r]) => r.test(id))?.[1] ?? (street ? (night ? 'streetNight' : 'street') : 'home');
}

/* ---------- Notes are drawn by a helper thread (see notes.ts). Until one is ready, its nearest neighbour plays instead ---------- */
type Ctx = BaseAudioContext; const drawn = new Map<string, Float32Array>(); const asked = new Set<string>(); const bufs = new WeakMap<Ctx, Map<string, AudioBuffer>>(); let helper: Worker | null | undefined;
function ask(key: string): void {
  if (asked.has(key)) return; asked.add(key);
  if (helper === undefined) try { helper = new Worker(new URL('./notes.worker.ts', import.meta.url), { type: 'module' }); helper.onmessage = (e: MessageEvent<{ key: string; d: Float32Array }>) => drawn.set(e.data.key, e.data.d); helper.onerror = () => { helper = null; for (const k of asked) if (!drawn.has(k)) asked.delete(k); }; } catch { helper = null; }
  if (helper) helper.postMessage(key); else drawn.set(key, drawNote(key));
}
export function sample(c: Ctx, key: string, now = false): AudioBuffer | null { let m = bufs.get(c); if (!m) bufs.set(c, m = new Map()); let b = m.get(key); if (!b) { let d = drawn.get(key); if (!d && now) drawn.set(key, d = drawNote(key)); if (!d) { ask(key); return null; } b = c.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); m.set(key, b); } return b; }

/** The five notes that suit a mood: minor or major. */
const scaleOf = (m: Mood): number[] => (m.A.some(([d, k]) => d === 0 && k.startsWith('m')) ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]);
/** What is sounding: when the bar began, seconds a step, how much odd steps come late, steps into the bar, the notes of the chord and those that go with it (0-11). */
export interface Moment { t0: number; step: number; swing: number; s: number; bar: number; half: number; root: number; tones: number[]; scale: number[] }
/** Plays one mood, a bar at a time, a moment ahead of the clock. */
export class Player {
  readonly gain: GainNode; private cut: BiquadFilterNode; private send: GainNode; private bar = 0; private next: number; private m: Mood; private line: { at: number; len: number; p: number; v: number }[][] = []; private sect = 0; private lay = { drums: 1, lead: false, second: true, high: 0 }; private bpm: number; private live = new Set<AudioBufferSourceNode>(); private N: number; private log: { t0: number; list: Chord[]; b: number }[] = [];
  /** Instruments and drums the band leaves out, because she plays them. */
  readonly hush = new Set<Inst | Drum>();
  constructor(readonly c: Ctx, out: AudioNode, rv: AudioNode, readonly name: MoodName, readonly night = false, at = c.currentTime + 0.12, private whole = false) {
    this.m = MOODS[name]; this.N = this.m.three ? 12 : 16; this.bpm = this.m.bpm * (night ? 0.94 : 1); this.next = at; this.gain = c.createGain(); this.cut = c.createBiquadFilter(); this.cut.type = 'lowpass'; this.cut.Q.value = 0.3; this.cut.frequency.value = (this.m.cut ?? 4500) * (night ? 0.8 : 1.6); this.send = c.createGain(); this.send.gain.value = night ? 0.30 : 0.2; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 58; hp.Q.value = 0.5; this.cut.connect(hp).connect(this.gain); this.gain.connect(out); this.gain.connect(this.send); this.send.connect(rv);
  }
  /** Write the music up to this time. */
  fill(until: number): void { if (this.next < this.c.currentTime - 0.3) this.next = this.c.currentTime + 0.1; while (this.next < until) this.play(); }
  fade(to: number, secs: number): void { const g = this.gain.gain; const t = this.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs); }
  stop(): void { for (const s of this.live) try { s.stop(); } catch { /* already over */ } this.live.clear(); this.gain.disconnect(); this.send.disconnect(); this.cut.disconnect(); }
  private hit(b: AudioBuffer, t: number, v: number, rate = 1, len = 0): void {
    const c = this.c; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const g = c.createGain(); const at = Math.max(c.currentTime, t + (Math.random() - 0.5) * 0.010); g.gain.setValueAtTime(v * (0.88 + Math.random() * 0.24), at); const full = b.duration / rate; if (len && len < full) { g.gain.setValueAtTime(v, at + len); g.gain.linearRampToValueAtTime(0.0001, at + len + 0.12); } s.connect(g).connect(this.cut); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; s.start(at); if (len && len < full) s.stop(at + len + 0.14);
  }
  private note(i: Inst, n: number, t: number, v: number, len = 0): void {
    const base = Math.round(n / 5) * 5; let b = sample(this.c, `${i}${base}`, this.whole); let from = base; for (let d = 5; !b && d <= 15; d += 5) for (const q of [base - d, base + d]) if (!b && drawn.has(`${i}${q}`)) { b = sample(this.c, `${i}${q}`); from = q; }
    if (b) this.hit(b, t, v, 2 ** ((n - from) / 12), len);
  }
  /** The chord at each half bar, for one eight-bar part. */
  private chords(list: Chord[]): Chord[] { const out: Chord[] = []; while (out.length < 16) for (const c of list) for (let k = 0; k < (c[2] ?? 1) * 2; k++) out.push(c); return out.slice(0, 16); }
  /** The music at a moment: which chord, and how far into the bar. For playing along. */
  where(t: number): Moment | null {
    const l = [...this.log].reverse().find((q) => q.t0 <= t + 0.001); if (!l) return null; const m = this.m; const step = 60 / this.bpm / 4; const s = (t - l.t0) / step; if (s > this.N + 0.5) return null; const i = l.b * 2 + (s >= 8 && !m.three ? 1 : 0); const [deg, kind] = l.list[i]!; const mod = (n: number): number => ((n % 12) + 12) % 12;
    const tones = Q[kind]!.map((q) => mod(m.key + deg + q)); const scale = (m.scale ?? scaleOf(m)).map((q) => mod(m.key + q)).filter((q) => !tones.some((k) => mod(k - q) === 1 || mod(q - k) === 1)); return { t0: l.t0, step, swing: (m.swing ?? 0) * 1.6, s, bar: this.bar, half: i, root: mod(m.key + deg), tones, scale: [...new Set([...tones, ...scale])] };
  }
  /** One note or drum of her own, through the same room as the band. */
  strike(i: Inst | Drum, n: number, t: number, v: number, len = 0): void { if (n < 0) { const b = sample(this.c, i, this.whole); if (b) this.hit(b, t, v); } else this.note(i as Inst, n, t, v, len); }
  /** Where her own instrument can join in. */
  get into(): AudioNode { return this.cut; }
  private play(): void {
    const m = this.m; const step = 60 / this.bpm / 4; const b = this.bar % 8; const cycle = Math.floor(this.bar / 32); const part = Math.floor(this.bar / 8) % 4; const list = this.chords(part === 2 ? m.B : m.A);
    if (b === 0) { // Every eight bars something joins or drops out.
      const r = Math.random(); const first = this.bar === 0; this.lay = { drums: first ? 0.6 : part === 3 && r < 0.6 ? 0.45 : 1, lead: !first && (part === 1 || part === 2 || r < 0.35) && !(cycle % 3 === 2 && part === 1), second: !first && (part !== 0 || r < 0.6), high: Math.random() < 0.4 ? 5 : 0 }; this.line = this.lay.lead ? this.tune(list, part) : [];
      this.sect++;
    }
    const N = this.N; const half = m.three ? 99 : 8; const t0 = this.next; this.log.push({ t0, list, b }); if (this.log.length > 4) this.log.shift(); const at = (s: number): number => t0 + (s + (s % 2 ? (m.swing ?? 0) * 1.6 : 0)) * step;
    const ch = (s: number): Chord => list[b * 2 + (s >= half ? 1 : 0)]!; const v = VOL[this.name] * 0.5;
    const still = !!m.still?.includes(b);
    m.comp.forEach((c, k) => {
      if (still || this.hush.has(c.i) || (k && !this.lay.second && c.i !== 'pad')) return;
      for (let s = 0; s < N; s++) { const x = c.p[s]!; if (x === '.') continue; const [deg, kind] = ch(s); const lo = c.lo ?? 55; const notes = Q[kind]!.map((q) => { let n = m.key + deg + q; while (n < lo) n += 12; while (n >= lo + 12) n -= 12; return n; }).sort((a, z) => a - z); const loud = c.v * v * (c.i === 'pad' ? 0.8 : 1);
        if (x === 'x' || x === 'o') { const up = c.p.slice(0, s).replace(/\./g, '').length % 2 === 1; (up && c.strum ? [...notes].reverse() : notes).forEach((n, i) => this.note(c.i, n, at(s) + i * (c.strum ?? 0.003), loud * (x === 'x' ? 0.62 : 0.36), c.i === 'pad' ? step * 16 * Math.min(1, ch(s)[2] ?? 1) : c.i === 'soft' ? step * 1.4 : c.i === 'acc' ? step * 1.7 : 0)); if (c.i === 'pad' && ch(8) !== ch(0) && s === 0) { const [d2, k2] = ch(8); for (const q of Q[k2]!) { let n = m.key + d2 + q; while (n < lo) n += 12; while (n >= lo + 12) n -= 12; this.note(c.i, n, at(8), loud * 0.5, step * 8); } } }
        else { const i = Number(x); this.note(c.i, notes[i % notes.length]! + (i >= notes.length ? 12 : 0), at(s), loud * (s % 4 ? 0.62 : 0.8)); } }
    });
    if (!still && !this.hush.has(m.bass.i)) for (let s = 0; s < N; s++) { const x = m.bass.p[s]!; if (x === '.') continue; const [deg, kind] = ch(s); let r = m.key + deg; while (r >= 41) r -= 12; while (r < 29) r += 12; const nx = s < half && !m.three ? ch(8) : list[(b * 2 + 2) % 16]!; let n = x === '5' ? r + (r > 36 ? -5 : 7) : x === '8' ? r + 12 : x === '3' ? r + (Q[kind]!.find((q) => q === 3 || q === 4) ?? 7) : r; if (x === 'a') { let q = m.key + nx[0]; while (q >= 41) q -= 12; while (q < 29) q += 12; n = q + (Math.random() < 0.5 ? -1 : 2); if (q === r) n = r + 7; } let hold = 1; while (s + hold < N && m.bass.p[s + hold] === '.') hold++; this.note(m.bass.i, n, at(s), m.bass.v * v * (s ? 0.62 : 0.74), hold * step * 0.94); }
    const fill = b === 7 && Math.random() < 0.6;
    for (const [k, p] of Object.entries(m.drums ?? {})) for (let s = 0; s < N; s++) { const x = p[s]; if (x === '.' || !x) { if (!(fill && s > 12 && (k === 'snare' || k === 'rim' || k === 'block'))) continue; } if (this.hush.has(k as Drum)) continue; const quiet = this.night ? 0.62 : 1; if (this.lay.drums < 0.5 && (k === 'kick' || k === 'snare' || k === 'clap')) continue; const kv = { kick: 0.62, snare: 0.44, hat: 0.17, open: 0.15, shaker: 0.22, clap: 0.30, rim: 0.34, block: 0.30, ride: 0.2, swish: 0.42, pat: 0.42 }[k] ?? 0.3; const smp = sample(this.c, k, this.whole); if (smp) this.hit(smp, at(s), kv * (m.dv ?? 0.4) * this.lay.drums * quiet * (x === 'x' ? (s % 4 ? 0.8 : 1) : 0.5)); }
    if (!this.hush.has(m.lead.i)) for (const n of this.line[b] ?? []) this.note(m.lead.i, n.p, at(n.at), m.lead.v * v * n.v * 1.25, n.len * step);
    this.bar++; this.next = t0 + step * N;
  }
  /** Make up eight bars of tune: a short idea, an answer, the idea again, and an ending that comes to rest. */
  private tune(list: Chord[], part: number): { at: number; len: number; p: number; v: number }[][] {
    const m = this.m; const L = m.lead; const pick = <X>(l: readonly X[]): X => l[Math.floor(Math.random() * l.length)]!; const N = this.N; const CELLS: number[][] = m.still ? [[0], [0, 8], [4], [0, 6, 8], [8]] : m.three ? [[0, 2, 4, 6, 8, 10], [0, 4, 6, 8, 10], [0, 4, 8], [0, 6, 8, 10], [2, 4, 6, 8, 10], [0, 8, 10]] : m.scale ? [[0, 2, 4, 6, 8, 12], [0, 4, 6, 8, 10, 12], [0, 2, 4, 8, 10, 12], [0, 6, 8, 12, 14]] : L.busy > 0.5 ? [[0, 3, 6, 10, 12], [0, 4, 6, 8, 14], [2, 4, 6, 10, 12, 14], [0, 2, 4, 8, 11], [0, 6, 8, 10, 12]] : [[0, 6, 12], [0, 4, 10], [2, 6, 8], [0, 3, 8], [4, 8, 14]]; const ENDS = m.still ? [[0], [0, 10], []] : m.three ? [[0, 8], [0, 4], [0]] : [[0, 4], [0, 6], [0], [0, 3, 6]];
    const idea = [pick(CELLS), pick(ENDS)]; const answer = [pick(CELLS), pick(ENDS)]; const bars = [idea[0]!, idea[1]!, idea[0]!, answer[1]!, part === 2 ? answer[0]! : idea[0]!, idea[1]!, answer[0]!, [0]]; const lo = L.lo + this.lay.high * 0; const scale = m.scale ?? scaleOf(m);
    let p = lo + 4 + Math.floor(Math.random() * 5); let dir = Math.random() < 0.5 ? 1 : -1; const memory = new Map<string, number>();
    return bars.map((cells, bar) => cells.map((s, i) => {
      const [deg, kind] = list[bar * 2 + (s >= 8 && !m.three ? 1 : 0)]!; const tones = Q[kind]!.map((q) => (m.key + deg + q) % 12); const strong = s % 8 === 0 || i === cells.length - 1; const ok = (n: number): boolean => { const k = ((n % 12) + 12) % 12; if (tones.includes(k)) return true; if (strong) return false; const rel = (((n - m.key) % 12) + 12) % 12; return scale.includes(rel) && !tones.some((q) => (q - k + 12) % 12 === 1 || (k - q + 12) % 12 === 1); };
      // Coming back to the idea uses the same shape, bent to fit the new chords.
      const key = `${bar % 2}|${s}|${cells.length}`; const old = memory.get(key); let want = old !== undefined && bar !== 6 ? old : p + dir * (Math.random() < 0.7 ? 2 : 4); if (want > lo + 15) { dir = -1; want = lo + 11; } if (want < lo) { dir = 1; want = lo + 3; } if (Math.random() < 0.3) dir = -dir as 1 | -1;
      if (bar === 7) { const root = m.key + deg; want = p; for (const q of [7, 4, 0]) { let n = root + q; while (n < lo) n += 12; if (Math.abs(n - p) < 7) want = n; } }
      let n = want; for (let d = 0; d < 7; d++) { if (ok(want + d * dir)) { n = want + d * dir; break; } if (ok(want - d * dir)) { n = want - d * dir; break; } } p = n; if (old === undefined) memory.set(key, n); const nextAt = cells[i + 1] ?? N; return { at: s, len: Math.max(1.6, Math.min(10, (nextAt - s) * 0.92)), p: n, v: (s % 4 ? 0.74 : 0.95) * (0.9 + 0.15 * Math.sin(bar)) };
    }));
  }
}

/* ---------- The one player the game uses ---------- */
const LEVEL = 0.44; let want = true; let mood: MoodName = 'home'; let night = false; let tuneN: number | null = null; let now: Player | null = null; let timer = 0; let rv: ConvolverNode | null = null; const old = new Set<Player>(); let hush = 0; let here = ''; let resting = false;
function sync(): void {
  const a = want && !resting ? audio() : null; const name = tuneN === null ? mood : TUNES[tuneN]!; const dim = tuneN === null ? night : false;
  if (!a) { if (now) leave(now, 0.4); now = null; return; }
  if (now && now.name === name && now.night === dim) return;
  if (!rv) { rv = room(a.c, 1.9, 0.62); rv.connect(a.music); }
  if (now) leave(now, 1.6); now = new Player(a.c, a.music, rv, name, dim, a.c.currentTime + (old.size ? 0.7 : 0.15)); now.gain.gain.value = 0; now.fade(LEVEL * (tuneN === null ? 1 : 1.12), 1.8); tick(); if (!timer) timer = window.setInterval(tick, 140);
}
function leave(p: Player, secs: number): void { p.fade(0, secs); old.add(p); setTimeout(() => { p.stop(); old.delete(p); }, secs * 1000 + 250); }
function tick(): void { if (document.hidden) return; if (!now) { if (!old.size) { clearInterval(timer); timer = 0; } return; } if (now.c.state === 'running') now.fill(now.c.currentTime + 0.75); if (hush && performance.now() > hush) { hush = 0; now.fade(LEVEL, 1.2); } }
export const music = {
  /** Change to the music that suits a place. Crossfades by itself. */
  place(id: string, dark = false, street?: boolean): void { mood = moodFor(id, dark, street); night = dark; if (id !== here) tuneN = null; here = id; whenTouched(sync); },
  on(v: boolean): void { want = v; whenTouched(sync); },
  /** Something else plays here, a club for example: the background stays silent until it is over, whatever the switches do. */
  rest(v: boolean): void { resting = v; whenTouched(sync); },
  /** A record or jukebox in the room, 0 to 5. null goes back to the place's own music. */
  tune(n: number | null): void { tuneN = n === null ? null : ((Math.round(n) % TUNES.length) + TUNES.length) % TUNES.length; whenTouched(sync); },
  /** The band itself, to play along with. Null while there is no sound. */
  band: (): Player | null => now,
  /** The band in front of her instead of in the background. */
  near(v: boolean): void { hush = 0; now?.fade(LEVEL * (v ? 1.5 : 1), 0.7); },
  /** Step back for a moment, for a big sound or a show. */
  duck(secs = 2): void { if (now) { now.fade(LEVEL * 0.35, 0.25); hush = performance.now() + secs * 1000; } },
};
