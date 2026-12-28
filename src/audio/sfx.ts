import { audio } from './engine';

/** Every sound is made here from soft bells, filtered air and little voices. Nothing is downloaded. */
let on = true;
export const setSound = (v: boolean): void => { on = v; };
/** For sounds that are made elsewhere (cars). */
export const soundOn = (): boolean => on;

const MAX_VOICES = 26;
let ends: number[] = [];
let air: AudioBuffer | null = null; let claps: AudioBuffer | null = null;
type Out = { c: AudioContext; fx: GainNode; t: number };
/** Evens out how loud the sounds are, in decibels, set by measuring them (dev/sound.html). */
const TRIM: Record<string, number> = { tap: 10, drop: -7, woof: -5, splash: 5, steam: 6, coffee: 8, snip: 8, munch: 10, brush: 7, bubbles: 5, water: 4, shake: 7, whoosh: 9, zip: 11, applause: 12, purr: 6, step: -3 };
let cur = ''; const trims = new Map<string, GainNode>();
function trimmed(c: AudioContext, fx: GainNode): GainNode { const d = TRIM[cur]; if (!d) return fx; let g = trims.get(cur); if (!g) { g = c.createGain(); g.gain.value = 10 ** (d / 20); g.connect(fx); trims.set(cur, g); } return g; }
/** Ready to play, unless sound is off or too much is already sounding. */
function begin(wait: number, len: number): Out | null {
  if (!on) return null; const a = audio(); if (!a) return null; const now = a.c.currentTime; ends = ends.filter((e) => e > now); if (ends.length >= MAX_VOICES) return null;
  const t = now + wait + 0.003; ends.push(t + len); return { c: a.c, fx: trimmed(a.c, a.fx), t };
}
const wob = (k = 0.03): number => 1 + (Math.random() * 2 - 1) * k;
function env(c: AudioContext, t: number, vol: number, attack: number, len: number): GainNode { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); return g; }

/** A gliding note. `lp` rounds it off. */
function glide(f0: number, f1: number, len: number, vol = 0.12, o: { type?: OscillatorType; wait?: number; attack?: number; lp?: number } = {}): void {
  const a = begin(o.wait ?? 0, len); if (!a) return; const { c, t } = a; const s = c.createOscillator(); s.type = o.type ?? 'sine'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + len);
  const g = env(c, t, vol, o.attack ?? 0.006, len); if (o.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; s.connect(q).connect(g); } else s.connect(g); g.connect(a.fx); s.start(t); s.stop(t + len + 0.03);
}
/** One plain note for a place's own code: from, to, seconds, loudness, kind, delay. */
export const tone = (f0: number, f1: number, len: number, vol = 0.12, type: OscillatorType = 'sine', wait = 0): void => glide(f0, f1, len, vol, { type, wait, lp: 5200 });
/** A small struck bar: the wood of a marimba (`wood`) or the glass of a music box. */
function bell(f: number, len: number, vol = 0.09, wait = 0, wood = false): void {
  const a = begin(wait, len); if (!a) return; const { c, t } = a; for (const [r, v, l] of wood ? [[1, 1, 1], [3.98, 0.22, 0.22]] as const : [[1, 1, 1], [2.756, 0.20, 0.45], [5.404, 0.07, 0.2]] as const) { const s = c.createOscillator(); s.frequency.value = f * r; const g = env(c, t, vol * v, 0.003, len * l); s.connect(g).connect(a.fx); s.start(t); s.stop(t + len * l + 0.03); }
}
/** Air through a filter: whooshes, steps, water, scissors. */
function puff(f0: number, f1: number, len: number, vol: number, o: { type?: BiquadFilterType; q?: number; wait?: number; attack?: number; flutter?: number } = {}): void {
  const a = begin(o.wait ?? 0, len); if (!a) return; const { c, t } = a;
  if (!air) { air = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = air; s.loop = true; const q = c.createBiquadFilter(); q.type = o.type ?? 'bandpass'; q.Q.value = o.q ?? 1; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len); const g = env(c, t, vol, o.attack ?? 0.006, len); s.connect(q).connect(g);
  if (o.flutter) { const m = c.createGain(); m.gain.value = 0.6; const l = c.createOscillator(); l.frequency.value = o.flutter; const d = c.createGain(); d.gain.value = 0.4; l.connect(d).connect(m.gain); g.connect(m).connect(a.fx); l.start(t); l.stop(t + len + 0.03); } else g.connect(a.fx);
  s.start(t, Math.random()); s.stop(t + len + 0.03);
}
/** An animal's voice: a buzzy note shaped by a mouth that opens and closes. */
function voice(pitch: [number, number][], mouth: [number, number][], len: number, vol: number, wait = 0, rough = 0): void {
  const a = begin(wait, len); if (!a) return; const { c, t } = a; const k = wob(0.07); const s = c.createOscillator(); s.type = 'sawtooth'; const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 3.2; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 3200;
  pitch.forEach(([u, f], i) => { if (i) s.frequency.linearRampToValueAtTime(f * k, t + u * len); else s.frequency.setValueAtTime(f * k, t); }); mouth.forEach(([u, f], i) => { if (i) f1.frequency.linearRampToValueAtTime(f, t + u * len); else f1.frequency.setValueAtTime(f, t); });
  const vib = c.createOscillator(); vib.frequency.value = 6.5; const vd = c.createGain(); vd.gain.value = rough ? 0 : 9; vib.connect(vd).connect(s.frequency); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * (rough ? 0.08 : 0.22)); g.gain.setValueAtTime(vol, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f1).connect(f2).connect(g).connect(a.fx); const dry = c.createGain(); dry.gain.value = 0.10; s.connect(dry).connect(f2); s.start(t); vib.start(t); s.stop(t + len + 0.03); vib.stop(t + len + 0.03);
}
const G = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
export type Ground = 'wood' | 'tile' | 'stone' | 'grass' | 'sand' | 'snow' | 'rug';

const all = {
  tap: (): void => { bell(660 * wob(), 0.09, 0.055, 0, true); puff(2600, 1800, 0.02, 0.02); },
  pop: (): void => { glide(300 * wob(), 720, 0.085, 0.13); puff(1500, 2600, 0.03, 0.03); },
  sparkle: (): void => { [4, 6, 7].forEach((n, i) => bell(G[n]! * 2, 0.55, 0.034, i * 0.055)); puff(5200, 8200, 0.35, 0.008, { attack: 0.08 }); },
  shuffle: (): void => { [0, 1, 2, 3, 4, 5].forEach((n, i) => bell(G[n]!, 0.24, 0.05, i * 0.045, true)); },
  giggle: (): void => { [0, 1, 2, 3].forEach((i) => voice([[0, 520 - i * 24], [0.5, 640 - i * 30], [1, 560 - i * 30]], [[0, 1000], [0.5, 1500], [1, 1100]], 0.085, 0.10, i * 0.105, 1)); },
  coin: (): void => { bell(1318.5, 0.16, 0.055); bell(1975.5, 0.5, 0.055, 0.07); },
  star: (): void => { [3, 5, 6, 7].forEach((n, i) => bell(G[n]! * (i === 3 ? 1.5 : 1), 0.8, 0.055, i * 0.085)); puff(4200, 9000, 0.6, 0.008, { attack: 0.2 }); },
  /** A shop door: two small brass bells and a soft hinge. */
  door: (): void => { bell(1174.66 * wob(0.01), 0.8, 0.038); bell(1567.98, 1.0, 0.034, 0.11); bell(1174.66, 0.7, 0.014, 0.24); puff(320, 220, 0.16, 0.03, { type: 'lowpass' }); },
  drop: (): void => { glide(190 * wob(), 88, 0.13, 0.22, { lp: 700 }); puff(900, 300, 0.05, 0.07, { type: 'lowpass' }); },
  pick: (): void => { puff(500, 1700, 0.11, 0.05, { q: 1.6 }); glide(280, 520, 0.09, 0.08); },
  nope: (): void => { bell(330, 0.16, 0.07, 0, true); bell(277, 0.22, 0.07, 0.11, true); },
  ding: (): void => { bell(1567.98, 1.1, 0.06); bell(3135.96, 0.4, 0.010); },
  splash: (): void => { puff(700, 2600, 0.22, 0.09, { q: 0.7 }); for (let i = 0; i < 5; i++) { const f = 500 + Math.random() * 900; glide(f, f * 1.7, 0.06, 0.035, { wait: 0.05 + i * 0.055 }); } },
  steam: (): void => { puff(3200, 5200, 0.8, 0.035, { q: 0.6, attack: 0.08 }); },
  /** Beans, then the pour, then a puff of milk steam. About two seconds. */
  coffee: (): void => { puff(260, 420, 0.7, 0.10, { q: 1.4, flutter: 31, attack: 0.05 }); puff(900, 620, 0.9, 0.035, { q: 2.5, wait: 0.75, attack: 0.15, flutter: 11 }); puff(3400, 5600, 0.7, 0.030, { q: 0.7, wait: 1.35, attack: 0.12 }); },
  snip: (): void => { for (const w of [0, 0.11]) { puff(5200, 3600, 0.035, 0.07, { q: 3, wait: w }); puff(7600, 6000, 0.02, 0.05, { q: 5, wait: w + 0.038 }); glide(3100, 2600, 0.03, 0.010, { wait: w + 0.036 }); } },
  dryer: (): void => { puff(620, 760, 1.0, 0.075, { q: 0.6, attack: 0.18 }); glide(168, 176, 1.0, 0.018, { type: 'triangle', attack: 0.2, lp: 500 }); },
  meow: (): void => { const l = 0.44 * wob(0.16); voice([[0, 560], [0.28, 800], [0.55, 740], [1, 470]], [[0, 700], [0.3, 1900], [0.6, 1500], [1, 800]], l, 0.20); },
  mew: (): void => voice([[0, 780], [0.4, 1010], [1, 760]], [[0, 1200], [0.4, 2300], [1, 1300]], 0.2, 0.14),
  woof: (): void => { const n = Math.random() < 0.5 ? 1 : 2; for (let i = 0; i < n; i++) { voice([[0, 210], [0.25, 340], [1, 150]], [[0, 500], [0.25, 1050], [1, 450]], 0.15, 0.34, i * 0.21, 1); puff(900, 380, 0.08, 0.06, { q: 1, wait: i * 0.21 }); } },
  purr: (): void => { for (const w of [0, 0.62, 1.25]) puff(210, 170, 0.6, 0.15, { type: 'lowpass', wait: w, attack: 0.12, flutter: w === 0.62 ? 22 : 25 }); },
  munch: (): void => { for (const w of [0, 0.05]) puff(1500 * wob(0.2), 800, 0.045, 0.06, { q: 1.6, wait: w }); },
  brush: (): void => { puff(1800, 3600, 0.24, 0.035, { q: 0.8, attack: 0.06 }); },
  bubbles: (): void => { for (let i = 0; i < 4; i++) { const f = 420 + Math.random() * 1000; glide(f, f * 1.9, 0.05, 0.035, { wait: i * 0.05 + Math.random() * 0.04 }); } },
  /** A shower for about a second. */
  water: (): void => { puff(2400, 2600, 1.0, 0.040, { q: 0.4, attack: 0.12 }); puff(700, 640, 1.0, 0.025, { q: 1, attack: 0.12, flutter: 9 }); },
  shake: (): void => { for (let i = 0; i < 7; i++) puff(700 + (i % 2) * 500, 500, 0.075, 0.075, { q: 0.9, wait: i * 0.075 }); },
  whoosh: (): void => puff(400, 1800, 0.28, 0.05, { q: 1.1, attack: 0.12 }),
  camera: (): void => { puff(3800, 2400, 0.03, 0.11, { q: 1.4 }); puff(2200, 1500, 0.045, 0.09, { q: 1.4, wait: 0.075 }); glide(140, 90, 0.05, 0.08, { wait: 0.075 }); },
  /** The tiny tick as a dragged thing moves to a new spot. */
  snap: (): void => bell(1500, 0.03, 0.03, 0, true),
  zip: (): void => puff(1300, 4200, 0.3, 0.035, { q: 3, attack: 0.03, flutter: 58 }),
  applause: (): void => {
    const a = begin(0, 2.4); if (!a) return; const { c, t } = a;
    if (!claps) { const n = Math.floor(c.sampleRate * 2.4); claps = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = claps.getChannelData(ch); for (let k = 0; k < 170; k++) { const at = Math.floor(Math.min(0.97, Math.random() ** 0.9) * n * 0.95); const f = 900 + Math.random() * 1500; const v = (0.3 + Math.random() * 0.7) * Math.sin(Math.min(1, at / n * 6 + 0.25) * Math.PI / 2) * (1 - at / n) ** 0.8; let y = 0; let z = 0; const w = 2 * Math.PI * f / c.sampleRate; for (let i = 0; i < 900 && at + i < n; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / 130); z += w * (x - y - z * 0.6); y += w * z; d[at + i]! += y * v * 0.2; } } } }
    const s = c.createBufferSource(); s.buffer = claps; const g = c.createGain(); g.gain.value = 0.26; const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 5200; s.connect(q).connect(g).connect(a.fx); s.start(t);
  },
  undo: (): void => { bell(G[3]!, 0.12, 0.055, 0, true); bell(G[1]!, 0.16, 0.055, 0.06, true); },
  /** One quiet footstep. */
  step: (on_: Ground = 'wood'): void => {
    const v = 0.8 + Math.random() * 0.4;
    if (on_ === 'grass') puff(1500 * wob(0.2), 700, 0.09, 0.026 * v, { q: 0.7, attack: 0.02 }); else if (on_ === 'sand') puff(1000 * wob(0.2), 500, 0.12, 0.03 * v, { q: 0.6, attack: 0.03 }); else if (on_ === 'snow') { puff(1100, 700, 0.10, 0.045 * v, { q: 1.6, attack: 0.03, flutter: 70 }); } else if (on_ === 'rug') puff(300, 160, 0.07, 0.045 * v, { type: 'lowpass' });
    else { const f = on_ === 'wood' ? 170 : on_ === 'tile' ? 260 : 210; glide(f * wob(0.08), f * 0.55, 0.055, 0.050 * v, { lp: 600 }); puff(on_ === 'tile' ? 2400 : 1300, 700, 0.025, 0.020 * v, { q: 1.2 }); }
  },
};
/** Play one by name: `sfx.pop()`. */
export const sfx = Object.fromEntries(Object.entries(all).map(([k, f]) => [k, (...a: unknown[]) => { cur = k; try { (f as (...a: unknown[]) => void)(...a); } finally { cur = ''; } }])) as typeof all;
