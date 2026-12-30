/** Draws the club's music: every stem of a track is worked out once, sample by sample, as a loop whose tails ring on into its own beginning. No page, no audio engine: it runs in a helper thread and in tests. */
export const SR = 32000;
/** Samples in a sixteenth note. A whole number, so that no loop ever drifts: 123.99 beats a minute. */
export const STEP = 3871; export const BAR = STEP * 16; export const BEAT = STEP * 4 / SR; export const BPM = 60 / BEAT;
export type Stem = 'drums' | 'bass' | 'chords' | 'lead' | 'voice';
export const STEMS: readonly Stem[] = ['drums', 'bass', 'chords', 'lead', 'voice'];
/** Bars in the loop of each stem. */
export const BARS: Record<Stem, number> = { drums: 4, bass: 4, chords: 4, lead: 8, voice: 8 };
export type Hit = 'kick' | 'clap' | 'snare' | 'hat' | 'open' | 'shaker' | 'rim' | 'conga' | 'congaHi' | 'tom' | 'bell' | 'ride';
export type Play = 'sub' | 'saw' | 'slap' | 'organ' | 'piano' | 'epiano' | 'pad' | 'stab' | 'strings' | 'guitar' | 'pluck' | 'marimba' | 'glass' | 'brass' | 'solo' | 'square' | 'flute' | 'meow' | 'round';
/** Chords are [root as a piano key from 28 to 40, kind], one a bar. Patterns are 16 letters a bar and go round. Bass: R root, 8 octave, 5 fifth, 7 seventh, 3 third, - holds on. Chords: x loud, o soft, - holds on. Tunes: `a4*3` a note for three sixteenths, `-*2` silence; words after a colon are sung. */
export interface Track {
  id: string; name: string; cols: [string, string, string]; /** How late every second sixteenth comes, 0 to 0.33. */ swing: number; chords: [number, string][];
  drums: Partial<Record<Hit, string[]>>; bass: { i: Play; p: string[] }; comp: { i: Play; p: string[]; lo: number; v?: number }[]; lead: { i: Play; n: string[]; up?: number; /** More lines that sound together with it. */ also?: string[][] }; voice: { i?: Play; n: string[]; also?: string[][] };
  /** Louder or softer than usual, in decibels. */ mix?: Partial<Record<Stem, number>>; /** How deep everything makes room for the kick, 0 to 1. */ duck?: number;
}
export const KINDS: Record<string, number[]> = { m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m9: [3, 7, 10, 14], M9: [4, 7, 11, 14], a9: [0, 2, 4, 7], M6: [0, 4, 7, 9], s4: [0, 5, 7] };

// ---------- small tools ----------
const T2 = Math.PI * 2; const { sin, exp, tanh, min, max, floor, abs, tan, PI, sqrt } = Math; export const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);
const NOTE: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitch(s: string): number { const m = /^([a-g])(#?)(\d)$/.exec(s); if (!m) throw new Error(`Not a note: ${s}`); return NOTE[m[1]!]! + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12; }
export interface Tone { at: number; len: number; key: number; word: string; v: number }
/** One bar of a tune. */
export function tones(bar: string): Tone[] {
  let at = 0; const out: Tone[] = [];
  for (const w of bar.trim().split(/\s+/)) { if (!w) continue; const m = /^([^*:!]+)(?::([a-z]+))?(?:\*(\d+))?(!?)$/.exec(w); if (!m) throw new Error(`Not a tone: ${w}`); const len = Number(m[3] ?? 1); if (m[1] !== '-') out.push({ at, len, key: pitch(m[1]!), word: m[2] ?? '', v: m[4] ? 1 : 0.82 }); at += len; }
  if (at !== 16) throw new Error(`A bar of ${at} steps: ${bar}`); return out;
}
/** The same numbers every time, so that a track always sounds as it was measured. */
export function dice(seed: number): () => number { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface Wet { L: Float32Array; R: Float32Array; n: number }
export const wet = (n: number): Wet => ({ L: new Float32Array(n), R: new Float32Array(n), n });
/** A filter that can be turned while it sounds. */
class Filter {
  private a = 0; private b = 0; private k = 1; private x1 = 0; private x2 = 0; private x3 = 0; band = 0;
  set(f: number, q: number): this { const g = tan(PI * min(0.46, max(10, f) / SR)); this.k = 1 / q; this.x1 = 1 / (1 + g * (g + this.k)); this.x2 = g * this.x1; this.x3 = g * this.x2; return this; }
  /** What is low; what is in the middle is left in `band`. */
  run(v: number): number { const v3 = v - this.b; const v1 = this.x1 * this.a + this.x2 * v3; const v2 = this.b + this.x2 * this.a + this.x3 * v3; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.band = v1 * this.k; return v2; }
  high(v: number): number { const l = this.run(v); return v - this.band - l; }
}
/** Rounds the corner of a saw so that it does not whistle. */
const blep = (p: number, d: number): number => (p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0);

// ---------- notes ----------
interface Way { /** 0 saw, 1 square */ wave: number; n: number; det: number; wide: number; cut: number; env: number; dec: number; q: number; a: number; d: number; s: number; r: number; v: number; sub?: number; vib?: number; drive?: number }
const WAYS: Partial<Record<Play, Way>> = {
  saw: { wave: 0, n: 2, det: 7, wide: 0, cut: 190, env: 1500, dec: 9, q: 1.3, a: 0.003, d: 5, s: 0.55, r: 0.03, v: 0.5, sub: 0.62, drive: 1.5 },
  round: { wave: 1, n: 1, det: 0, wide: 0, cut: 240, env: 620, dec: 11, q: 1.1, a: 0.004, d: 4, s: 0.6, r: 0.03, v: 0.5, sub: 0.7, drive: 1.3 },
  pad: { wave: 0, n: 5, det: 13, wide: 0.9, cut: 1250, env: 500, dec: 1.5, q: 0.7, a: 0.09, d: 0.5, s: 0.85, r: 0.35, v: 0.17 },
  stab: { wave: 0, n: 5, det: 11, wide: 0.8, cut: 700, env: 3600, dec: 9, q: 0.9, a: 0.003, d: 5, s: 0.35, r: 0.09, v: 0.2 },
  strings: { wave: 0, n: 4, det: 9, wide: 0.8, cut: 2600, env: 900, dec: 3, q: 0.6, a: 0.05, d: 1, s: 0.8, r: 0.16, v: 0.16, vib: 0.0035 },
  brass: { wave: 0, n: 3, det: 7, wide: 0.45, cut: 650, env: 2900, dec: 5, q: 0.8, a: 0.018, d: 4, s: 0.65, r: 0.06, v: 0.26, vib: 0.002 },
  solo: { wave: 0, n: 3, det: 9, wide: 0.4, cut: 1500, env: 1900, dec: 4, q: 0.9, a: 0.006, d: 2.5, s: 0.7, r: 0.09, v: 0.26, vib: 0.0045 },
  square: { wave: 1, n: 2, det: 6, wide: 0.5, cut: 1300, env: 2100, dec: 7, q: 0.8, a: 0.004, d: 3, s: 0.55, r: 0.07, v: 0.24, vib: 0.004 },
  pluck: { wave: 0, n: 3, det: 8, wide: 0.6, cut: 420, env: 5200, dec: 17, q: 1.0, a: 0.002, d: 7, s: 0.06, r: 0.12, v: 0.4 },
};
function put(o: Wet, i: number, l: number, r: number): void { const k = i % o.n; o.L[k]! += l; o.R[k]! += r; }
function buzz(o: Wet, w: Way, at: number, f: number, len: number, v: number, R: () => number, from: number): void {
  const N = floor((len + w.r * 4) * SR); const ph = Array.from({ length: w.n }, () => R()); const side = ph.map((_, i) => (w.n > 1 ? i / (w.n - 1) * 2 - 1 : 0)); const pan = side.map((s) => s * w.wide); const det = side.map((s) => 2 ** (s * w.det / 1200)); const amp = 1 / sqrt(w.n); const fl = new Filter(); const fr = new Filter(); const mono = !w.wide; let sp = 0; let ff = f;
  for (let i = 0; i < N; i++) {
    const t = i / SR; if (i % 16 === 0) { const c = w.cut + w.env * v * exp(-t * w.dec) + f * 0.6; fl.set(c, w.q); if (!mono) fr.set(c, w.q); ff = f * (from ? 2 ** (from * exp(-t * 26) / 12) : 1) * (w.vib ? 1 + w.vib * sin(T2 * 5.3 * t) * min(1, t * 3) : 1); }
    let l = 0; let r = 0; for (let k = 0; k < w.n; k++) { const d = ff * det[k]! / SR; let p = ph[k]! + d; if (p >= 1) p -= 1; ph[k] = p; let y = 2 * p - 1 - blep(p, d); if (w.wave) { const q = p < 0.5 ? p + 0.5 : p - 0.5; y -= 2 * q - 1 - blep(q, d); } const g = pan[k]!; l += y * (1 - max(0, g)); r += y * (1 + min(0, g)); }
    const e = min(1, t / w.a) * (w.s + (1 - w.s) * exp(-t * w.d)) * (t > len ? exp(-(t - len) / w.r) : 1) * min(1, (N - i) / 200); l = fl.run(l * amp); r = mono ? l : fr.run(r * amp);
    if (w.sub) { sp += ff / SR; l += sin(T2 * sp) * w.sub * 1.5; r = l; } if (w.drive) { l = tanh(l * w.drive) / w.drive; r = l; } put(o, at + i, l * e * v * w.v * 1.6, r * e * v * w.v * 1.6);
  }
}
/** A plain sound made of a formula of time. */
function shape(o: Wet, at: number, secs: number, pan: number, v: number, f: (t: number) => number): void { const N = floor(secs * SR); const l = v * (1 - max(0, pan)); const r = v * (1 + min(0, pan)); for (let i = 0; i < N; i++) { const y = f(i / SR) * min(1, i / 40) * min(1, (N - i) / 500); put(o, at + i, y * l, y * r); } }
/** A burst of noise that goes round and round, a little softer each time. */
function string(o: Wet, at: number, f: number, len: number, v: number, R: () => number, bright: number, pan: number): void {
  const long = SR / f - 0.5; const N = max(8, floor(long)); const fr = long - N; const line = new Float32Array(N); let lp = 0; let s = 0; for (let i = 0; i < N; i++) { lp += (R() * 2 - 1 - lp) * bright; line[i] = lp; s += lp; } for (let i = 0; i < N; i++) line[i]! -= s / N; let p = 0; let last = 0; let ap = 0;
  shape(o, at, len + 0.12, pan, v, (t) => { const a = line[p]!; const y = (a + ap) * 0.4975; ap = a; const q = y * (1 - fr) + last * fr; last = y; line[p] = q; p = (p + 1) % N; return a * (t > len ? exp(-(t - len) * 60) : 1) * 1.5; });
}
/** One note on any instrument. `len` in seconds. */
export function play(o: Wet, i: Play, at: number, key: number, len: number, v: number, R: () => number, pan = 0, from = 0): void {
  const f = hz(key); const w = WAYS[i]; if (w) { buzz(o, w, at, f, len, v, R, from); return; } const end = (t: number, r = 28): number => (t > len ? exp(-(t - len) * r) : 1);
  switch (i) {
    case 'sub': shape(o, at, len + 0.1, 0, v * 0.62, (t) => tanh((sin(T2 * f * t) + 0.42 * sin(T2 * 2 * f * t) * exp(-t * 4) + 0.2 * sin(T2 * 3 * f * t) * exp(-t * 7)) * 1.5) * 0.85 * end(t, 45) * (0.7 + 0.3 * exp(-t * 8))); break;
    case 'slap': { let n = 0; shape(o, at, len + 0.1, 0, v * 0.6, (t) => { const m = 2.6 * exp(-t * 22) + 0.5; n += (R() * 2 - 1 - n) * 0.5; return (tanh((sin(T2 * f * t + m * sin(T2 * f * 2 * t)) + 0.5 * sin(T2 * f * t)) * 1.1) * 0.8 + n * exp(-t * 260) * 0.35) * end(t, 60) * (0.45 + 0.55 * exp(-t * 6)); }); break; }
    case 'organ': shape(o, at, len + 0.08, pan, v * 0.34, (t) => (sin(T2 * f * t) + 0.55 * sin(T2 * f * 2 * t) + 0.32 * sin(T2 * f * 3 * t + 0.6) + 0.12 * sin(T2 * f * 4 * t) + 0.35 * sin(T2 * f * 6 * t) * exp(-t * 40)) * end(t, 50) * (0.75 + 0.25 * exp(-t * 12))); break;
    case 'piano': { const K = min(9, floor(13000 / f)); const A = Array.from({ length: K }, (_, k) => abs(sin((k + 1) * PI / 7.4)) / (k + 1) ** 0.75); const F = A.map((_, k) => f * (k + 1) * sqrt(1 + 0.0004 * (k + 1) ** 2)); for (const s of [-1, 1] as const) shape(o, at, min(1.5, len + 0.18), s * 0.55, v * 0.27, (t) => { let y = 0; for (let k = 0; k < K; k++) y += A[k]! * sin(T2 * F[k]! * (1 + s * 0.0007) * t + k) * exp(-t * (2 + f / 600 + k * 1.25)); return y * end(t, 22) * min(1, t * 700); }); break; }
    case 'epiano': for (const s of [-1, 1] as const) shape(o, at, min(2, len + 0.25), s * 0.5, v * 0.3, (t) => { const m = 1.7 * exp(-t * 5) + 0.3; return (sin(T2 * f * (1 + s * 0.0006) * t + m * sin(T2 * f * t)) + 0.16 * sin(T2 * f * 7 * t) * exp(-t * 22)) * exp(-t * 1.6) * end(t, 14) * (1 + 0.1 * s * sin(T2 * 5 * t)); }); break;
    case 'guitar': string(o, at, f, len, v * 0.62, R, 0.72, pan); break;
    case 'marimba': shape(o, at, 0.75, pan, v * 0.62, (t) => sin(T2 * f * t) * exp(-t * 7.5) + 0.3 * sin(T2 * f * 3.98 * t) * exp(-t * 24) + 0.1 * sin(T2 * f * 9.1 * t) * exp(-t * 60)); break;
    case 'glass': shape(o, at, 1.5, pan, v * 0.4, (t) => (sin(T2 * f * t + 0.9 * exp(-t * 7) * sin(T2 * f * 3.01 * t)) * exp(-t * 3.4) + 0.3 * sin(T2 * f * 2 * t) * exp(-t * 6)) * (1 + 0.05 * sin(T2 * 4 * t))); break;
    case 'flute': { let n = 0; shape(o, at, len + 0.1, pan, v * 0.42, (t) => { n += (R() * 2 - 1 - n) * 0.25; const x = f * (t + 0.00011 * sin(T2 * 5.2 * t) * min(1, t * 2.5)); return (sin(T2 * x) + 0.28 * sin(T2 * 2 * x) + 0.1 * sin(T2 * 3 * x) + n * (0.12 + 0.5 * exp(-t * 30))) * min(1, t * 30) * end(t, 26); }); break; }
    default: sing(o, at, key, len, v, 'meow', R);
  }
}
/** Three hills of a mouth, where each sits. Two of them make a word glide; h and d are how it starts. */
const MOUTH: Record<string, [number[], number[]?, string?]> = { ah: [[800, 1250, 2800]], oh: [[560, 900, 2700]], oo: [[370, 950, 2500]], eh: [[600, 1950, 2850]], ee: [[340, 2450, 3200]], hey: [[640, 1750, 2850], [380, 2400, 3100], 'h'], yeah: [[340, 2300, 3000], [820, 1350, 2800]], da: [[400, 1700, 2700], [820, 1280, 2800], 'd'], na: [[330, 1300, 2500], [800, 1300, 2800]], ba: [[320, 800, 2300], [800, 1250, 2800], 'd'], wow: [[370, 800, 2400], [820, 1250, 2700]], meow: [[420, 2300, 3100], [900, 1300, 2900]] };
export const WORDS = Object.keys(MOUTH);
/** A voice without a person: a buzz through a mouth. For chopped words, choirs and one funny cat. */
export function sing(o: Wet, at: number, key: number, len: number, v: number, word: string, R: () => number): void {
  const cat = word === 'meow'; const [A, B, hit] = MOUTH[word] ?? MOUTH.ah!; const f0 = hz(key); const N = floor((len + 0.09) * SR); const ph = [R(), R(), R()]; const det = [0.9965, 1, 1.0042]; const pan = [-0.55, 0, 0.55]; const fl = [0, 1, 2].map(() => [new Filter(), new Filter()] as const); const warm = [new Filter().set(520, 0.7), new Filter().set(520, 0.7)]; const Q = [4.5, 7, 8]; const G = [1.5, 0.93, 0.45]; const nz = new Filter().set(1900, 0.9); let f = f0;
  for (let i = 0; i < N; i++) {
    const t = i / SR; const u = min(1, t / len);
    if (i % 32 === 0) { // Words slide in from a little below, the way singers do; the cat goes up and comes down again.
      const slide = cat ? 5.5 * sin(PI * u ** 0.7) - 2 - 3.2 * max(0, u - 0.55) : -1.6 * exp(-t * 34); f = f0 * 2 ** ((slide + 0.22 * sin(T2 * 5.6 * t) * min(1, max(0, t - 0.12) * 5)) / 12);
      const k = B ? (word === 'hey' ? min(1, max(0, u - 0.3) * 1.8) : cat ? sin(PI * u) : min(1, t / (word === 'yeah' || word === 'wow' ? 0.13 : 0.045))) : 0; for (let j = 0; j < 3; j++) { let c = A[j]! + ((B?.[j] ?? A[j]!) - A[j]!) * k; if (j === 0) c = max(c, f * 1.02); fl[j]![0].set(c, Q[j]!); fl[j]![1].set(c, Q[j]!); } }
    let l = 0; let r = 0; for (let k = 0; k < 3; k++) { const d = f * det[k]! / SR; let p = ph[k]! + d; if (p >= 1) p -= 1; ph[k] = p; const y = 2 * p - 1 - blep(p, d); l += y * (1 - max(0, pan[k]!)); r += y * (1 + min(0, pan[k]!)); }
    let br = 0; if (hit) { nz.run(R() * 2 - 1); br = nz.band * (hit === 'h' ? 0.9 * exp(-t * 26) : 1.1 * exp(-t * 90)); } l = l * 0.36 + br; r = r * 0.36 + br; let a = warm[0]!.run(l) * 0.55; let b = warm[1]!.run(r) * 0.55;
    for (let j = 0; j < 3; j++) { const [x, y] = fl[j]!; x.run(l); y.run(r); a += x.band * G[j]!; b += y.band * G[j]!; } const e = min(1, t / 0.007) * (t > len ? exp(-(t - len) * 60) : 1) * min(1, (N - i) / 200) * (0.72 + 0.28 * exp(-t * 6)) * v; put(o, at + i, tanh(a * 0.9) * e, tanh(b * 0.9) * e);
  }
}

// ---------- drums: each is drawn once, then set down wherever it is written ----------
const SECS: Record<Hit, number> = { kick: 0.42, clap: 0.3, snare: 0.26, hat: 0.06, open: 0.2, shaker: 0.1, rim: 0.07, conga: 0.26, congaHi: 0.2, tom: 0.34, bell: 0.22, ride: 0.42 };
const SIDE: Partial<Record<Hit, number>> = { hat: 0.22, open: -0.18, shaker: -0.35, rim: 0.3, conga: -0.3, congaHi: 0.3, tom: 0.1, bell: 0.34, ride: 0.25 };
const HIGH: Partial<Record<Hit, [number, number]>> = { hat: [6800, 11500], open: [6200, 10500], shaker: [4600, 9500], ride: [5200, 10500], clap: [720, 5200], snare: [900, 7200] };
export function drum(k: Hit, R: () => number): Wet {
  const o = wet(floor(SECS[k] * SR)); const n = o.n; const pan = SIDE[k] ?? 0; const [h, c] = HIGH[k] ?? [900, 6000]; const hp = new Filter().set(h, 0.8); const lp = new Filter().set(c, 0.7); const hp2 = new Filter().set(h, 0.8); const lp2 = new Filter().set(c, 0.7); let ph = 0; let nz = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; const x = R() * 2 - 1; let y = 0; let y2: number | null = null;
    if (k === 'kick') { const f = 54.5 + 94 * exp(-t * 32) + 260 * exp(-t * 170); ph += f / SR; nz += (x - nz) * 0.5; y = tanh(sin(T2 * ph) * (1.5 + 1.1 * exp(-t * 18))) * exp(-max(0, t - 0.05) * 10.5) * 0.98 + nz * exp(-t * 420) * 0.32; }
    else if (k === 'clap') { const w = (t < 0.0105 ? exp(-t * 210) : t < 0.021 ? exp(-(t - 0.0105) * 210) : 0.95 * exp(-(t - 0.021) * 24)) * 0.95; y = lp.run(hp.high(x)) * w; y2 = lp2.run(hp2.high(R() * 2 - 1)) * w; }
    else if (k === 'snare') y = lp.run(hp.high(x)) * exp(-t * 19) * 0.8 + sin(T2 * (190 * t + 1.2 * (1 - exp(-t * 60)))) * exp(-t * 24) * 0.55;
    else if (k === 'hat' || k === 'open' || k === 'ride' || k === 'shaker') { let m = 0; if (k !== 'shaker') for (const q of [3170, 4231, 5387, 6619]) m += sin(T2 * q * t + 2.2 * sin(T2 * q * 1.483 * t)); const e = k === 'hat' ? exp(-t * 74) : k === 'open' ? exp(-t * 17) * min(1, t * 900) : k === 'ride' ? exp(-t * 9) : min(1, t / 0.018) * exp(-max(0, t - 0.018) * 46); y = lp.run(hp.high(x * 0.75 + m * (k === 'ride' ? 0.2 : 0.13))) * e; }
    else if (k === 'rim') y = (sin(T2 * 1720 * t) + 0.6 * sin(T2 * 1090 * t)) * exp(-t * 90) * 0.55;
    else if (k === 'conga' || k === 'congaHi') { const f = k === 'conga' ? 208 : 311; y = sin(T2 * (f * t + f * 0.0022 * (1 - exp(-t * 70)))) * exp(-t * (k === 'conga' ? 14 : 20)) * 0.75 + x * exp(-t * 190) * 0.18; }
    else if (k === 'tom') y = sin(T2 * (98 * t + 1.5 * (1 - exp(-t * 30)))) * exp(-t * 10) * 0.8;
    else y = (sin(T2 * 587 * t) + 0.7 * sin(T2 * 880 * t)) * exp(-t * 19) * 0.35;
    const g = min(1, i / 14) * min(1, (n - i) / 300); o.L[i] = y * g * (1 - max(0, pan)); o.R[i] = (y2 ?? y) * g * (1 + min(0, pan));
  }
  return o;
}
const LOUD: Record<Hit, number> = { kick: 1, clap: 0.6, snare: 0.6, hat: 0.44, open: 0.4, shaker: 0.36, rim: 0.36, conga: 0.46, congaHi: 0.4, tom: 0.5, bell: 0.22, ride: 0.24 };
const late = (s: number, swing: number): number => (s % 2 ? floor(swing * STEP) : 0);

// ---------- rooms and echoes, going round with the loop ----------
const V8 = new Array<number>(8).fill(0);
/** A soft hall: eight long pipes that feed each other. It starts with the end of the loop, so the loop begins inside its own tail. */
export function hall(o: Wet, mix: number, keep: number): void { if (WL.length < o.n) return;
  const D = [1423, 1657, 1877, 2053, 2251, 2399, 2617, 2797]; const line = D.map((d) => new Float32Array(d)); const p = D.map(() => 0); const lp = D.map(() => 0); let hx = 0; const run = min(o.n, floor(SR * 1.6));
  for (let j = -run; j < o.n; j++) { const i = j < 0 ? o.n + j : j; const inp = (o.L[i]! + o.R[i]!) * 0.5; hx += (inp - hx) * 0.035; const x = inp - hx; let s = 0; for (let k = 0; k < 8; k++) { lp[k]! += (line[k]![p[k]!]! - lp[k]!) * 0.42; V8[k] = lp[k]!; s += V8[k]!; } s *= 0.25; for (let k = 0; k < 8; k++) { line[k]![p[k]!] = (V8[k]! - s) * keep + x * 0.32; p[k] = p[k]! + 1 === D[k] ? 0 : p[k]! + 1; }
    if (j >= 0) { WL[i] = (V8[0]! + V8[2]! + V8[4]! - V8[6]!) * mix; WR[i] = (V8[1]! + V8[3]! - V8[5]! + V8[7]!) * mix; } }
  for (let i = 0; i < o.n; i++) { o.L[i]! += WL[i]!; o.R[i]! += WR[i]!; }
}
const WL = new Float32Array(BAR * 8); const WR = new Float32Array(BAR * 8);
/** Echoes that jump from side to side, three sixteenths apart. */
function echo(o: Wet, mix: number, back: number): void {
  const d = STEP * 3; const a = new Float32Array(d); const b = new Float32Array(d); WL.set(o.L); WR.set(o.R); let p = 0; let la = 0; let lb = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < o.n; i++) { const x = a[p]!; const y = b[p]!; la += (x - la) * 0.4; lb += (y - lb) * 0.4; a[p] = (WL[i]! + WR[i]!) * 0.5 + lb * back; b[p] = la; p = p + 1 === d ? 0 : p + 1; if (pass) { o.L[i]! += x * mix; o.R[i]! += y * mix; } }
}
/** Everything steps back for the kick and swells again behind it: that is what makes people bounce. */
function pump(o: Wet, kicks: number[], deep: number): void { if (!kicks.length || !deep) return; const g = new Float32Array(o.n).fill(1); const m = floor(SR * 0.24); for (const k of kicks) for (let i = 0; i < m; i++) { const t = i / m; const v = 1 - deep * min(1, i / 90) * (1 - t * t * (3 - 2 * t)); const j = (k + i) % o.n; if (v < g[j]!) g[j] = v; } for (let i = 0; i < o.n; i++) { o.L[i]! *= g[i]!; o.R[i]! *= g[i]!; } }
/** How strong it is to the ear, roughly: low rumble counts less. */
export function loudness(o: Wet): number { let s = 0; let a = 0; let b = 0; for (let i = 0; i < o.n; i++) { a += (o.L[i]! - a) * 0.03; b += (o.R[i]! - b) * 0.03; const x = o.L[i]! - a * 0.8; const y = o.R[i]! - b * 0.8; s += x * x + y * y; } return sqrt(s / o.n / 2); }
/** A very soft bend instead of a hard edge near full. */
export const bow = (x: number): number => (abs(x) > 0.6 ? Math.sign(x) * (0.6 + 0.4 * tanh((abs(x) - 0.6) / 0.4)) : x);

// ---------- a whole stem ----------
/** The chord tones around a height, so that chords move as little as they can. */
export const spread = (root: number, kind: string, lo: number): number[] => KINDS[kind]!.map((q) => { let n = root + q; while (n < lo) n += 12; while (n >= lo + 12) n -= 12; return n; }).sort((a, b) => a - b);
/** How far above the root a letter of a bass pattern is. */
export const bassStep = (c: string, kind: string): number => { const k = KINDS[kind]!.map((q) => q % 12); return c === '8' ? 12 : c === '5' ? 7 : c === '7' ? (k.includes(10) || k.includes(3) ? 10 : 9) : c === '3' ? (k.includes(3) ? 3 : 4) : 0; };
const hold = (p: string, s: number): number => { let n = 1; while (s + n < 16 && p[s + n] === '-') n++; return n; };
const GOAL: Record<Stem, number> = { drums: 0, bass: 0.098, chords: 0.112, lead: 0.112, voice: 0.106 };
export function stem(k: Track, which: Stem): Wet {
  const bars = BARS[which]; const o = wet(bars * BAR); const R = dice([...k.id].reduce((n, c) => n * 31 + c.charCodeAt(0), which.length)); const secs = (s: number): number => s * STEP / SR; const spot = (b: number, s: number): number => b * BAR + s * STEP + late(s, k.swing); const kicks: number[] = []; const kp = k.drums.kick; if (kp) for (let b = 0; b < bars; b++) [...kp[b % kp.length]!].forEach((c, s) => { if (c === 'x') kicks.push(spot(b, s)); }); const duck = k.duck ?? 0.7;
  if (which === 'drums') {
    for (const [h, pat] of Object.entries(k.drums) as [Hit, string[]][]) { const one = drum(h, R); const two = h === 'kick' || h === 'clap' ? one : drum(h, R); for (let b = 0; b < bars; b++) [...pat[b % pat.length]!].forEach((c, s) => { if (c === '.') return; const at = spot(b, s); const g = LOUD[h] * (c === 'x' ? 1 : 0.5) * (h === 'kick' ? 1 : 0.92 + R() * 0.16) * 0.74; const d = (s + b) % 2 ? two : one; for (let i = 0; i < d.n; i++) put(o, at + i, d.L[i]! * g, d.R[i]! * g); }); }
  } else if (which === 'bass') {
    for (let b = 0; b < bars; b++) { const p = k.bass.p[b % k.bass.p.length]!; const [root, kind] = k.chords[b % k.chords.length]!; [...p].forEach((c, s) => { if (c !== '.' && c !== '-') play(o, k.bass.i, spot(b, s), root + bassStep(c, kind), secs(hold(p, s)) * 0.92, s % 4 === 0 ? 1 : 0.86, R); }); }
    pump(o, kicks, duck * 0.9); for (let i = 0; i < o.n; i++) o.L[i] = o.R[i] = (o.L[i]! + o.R[i]!) / 2;
  } else if (which === 'chords') {
    for (const c of k.comp) for (let b = 0; b < bars; b++) { const p = c.p[b % c.p.length]!; const [root, kind] = k.chords[b % k.chords.length]!; const keys = spread(root, kind, c.lo); [...p].forEach((x, s) => { if (x === '.' || x === '-') return; const len = secs(hold(p, s)) * (c.i === 'pad' || c.i === 'strings' ? 1 : 0.9); keys.forEach((n, i) => play(o, c.i, spot(b, s) + (c.i === 'guitar' ? i * 130 : c.i === 'piano' ? i * 34 : 0), n, len, (x === 'x' ? 1 : 0.6) * (c.v ?? 1), R, (i / max(1, keys.length - 1) - 0.5) * 0.9)); }); }
    hall(o, 0.16, 0.86); pump(o, kicks, duck);
  } else {
    const lead = which === 'lead'; const L: Track['voice'] = lead ? k.lead : k.voice; const up = lead ? k.lead.up ?? 0 : 0;
    for (const line of [L.n, ...(L.also ?? [])]) for (let b = 0; b < bars; b++) { let last = 0; for (const n of tones(line[b % line.length]!)) { const at = spot(b, n.at); const key = n.key + up; if (L.i) play(o, L.i, at, key, secs(n.len) * 0.92, n.v, R, sin(n.at + b) * 0.25, L.i === 'solo' && last ? min(7, max(-7, last - key)) : 0); else sing(o, at, key, secs(n.len) * 0.9, n.v, n.word || 'ah', R); last = key; } }
    echo(o, lead ? 0.3 : 0.26, 0.42); hall(o, lead ? 0.12 : 0.17, 0.87); pump(o, kicks, duck * 0.45);
  }
  let g = 10 ** ((k.mix?.[which] ?? 0) / 20); if (which !== 'drums') { const q = loudness(o); g *= q > 1e-5 ? GOAL[which] / q : 0; }
  for (let i = 0; i < o.n; i++) { o.L[i] = bow(o.L[i]! * g); o.R[i] = bow(o.R[i]! * g); } return o;
}

// ---------- single sounds for the pads, the build-up and the records under her hand ----------
export type Shout = 'trumpet' | 'claps' | 'laser' | 'hey' | 'meow' | 'choir' | 'bells' | 'toms' | 'crash' | 'boom' | 'rise' | 'snare' | 'fresh' | 'wax' | 'roar';
export const SHOUTS: readonly Shout[] = ['trumpet', 'claps', 'laser', 'hey', 'meow', 'choir', 'bells', 'toms', 'crash', 'boom', 'rise', 'snare', 'fresh', 'wax', 'roar'];
export function shout(k: Shout): Wet {
  const R = dice(k.length * 97 + k.charCodeAt(1)); const secs = { trumpet: 1.5, claps: 1.1, laser: 0.7, hey: 0.8, meow: 1.0, choir: 2.2, bells: 2, toms: 1.2, crash: 2.6, boom: 1.6, rise: 2, snare: 0.26, fresh: 1.8, wax: 0.5, roar: 3.2 }[k]; const o = wet(floor(secs * SR)); const s = STEP; const lay = (h: Hit, at: number, v: number): void => { const d = drum(h, R); for (let i = 0; i < d.n && at + i < o.n; i++) put(o, at + i, d.L[i]! * v, d.R[i]! * v); };
  if (k === 'trumpet') { for (const [n, at, l] of [['a4', 0, 0.9], ['c5', 1, 0.9], ['e5', 2, 4]] as const) for (const u of [0, -12]) play(o, 'brass', at * s, pitch(n) + u, l * STEP / SR, u ? 0.7 : 1, R); play(o, 'brass', 2 * s, pitch('a5'), 4 * STEP / SR, 0.45, R); }
  if (k === 'claps') for (const [at, v] of [[0, 1], [2, 0.8], [3, 0.8], [4, 1.1]] as const) lay('clap', at * s, v);
  if (k === 'laser') { let p = 0; let q = 0; for (let i = 0; i < o.n; i++) { const t = i / SR; const f = 170 + 1750 * exp(-t * 9) * (1 + 0.12 * sin(T2 * 26 * t)); p += f / SR; q += f * 1.5 / SR; const e = exp(-t * 6.5) * min(1, i / 60) * min(1, (o.n - i) / 500); const y = (sin(T2 * p + 0.8 * sin(T2 * p)) * 0.6 + sin(T2 * q) * 0.25) * e; o.L[i] = y; o.R[i] = y; } }
  if (k === 'hey') for (const n of ['a3', 'e4', 'a4', 'c5']) sing(o, floor(R() * 260), pitch(n), 0.36, 0.7, 'hey', R);
  if (k === 'meow') play(o, 'meow', 0, pitch('a4'), 0.68, 1, R);
  if (k === 'choir') { sing(o, 0, pitch('a4'), 1.6, 0.8, 'ah', R); sing(o, 300, pitch('a4'), 1.6, 0.5, 'oo', R); }
  if (k === 'bells') ['a5', 'c6', 'e6', 'a6'].forEach((n, i) => play(o, 'glass', i * s, pitch(n), 0.5, 0.8, R, i / 3 - 0.5));
  if (k === 'toms') { [0, 1, 2, 3, 4, 6].forEach((n, i) => lay(i < 2 ? 'congaHi' : i < 4 ? 'conga' : 'tom', n * s, 1)); }
  if (k === 'snare') lay('snare', 0, 1);
  if (k === 'crash' || k === 'boom' || k === 'rise' || k === 'wax') { const h = new Filter().set(k === 'crash' ? 3800 : k === 'wax' ? 900 : 300, 0.7); const l = new Filter().set(k === 'crash' ? 9500 : k === 'wax' ? 4200 : 12000, 0.7); const h2 = new Filter().set(3800, 0.7); const l2 = new Filter().set(9500, 0.7); let p = 0; for (let i = 0; i < o.n; i++) { const t = i / SR; if (k === 'boom') { p += (38 + 72 * exp(-t * 7)) / SR; o.L[i] = o.R[i] = tanh(sin(T2 * p) * 1.4) * exp(-t * 3) * min(1, i / 60) * min(1, (o.n - i) / 800) * 0.9; continue; } const e = k === 'crash' ? exp(-t * 2.2) * min(1, i / 30) * min(1, (o.n - i) / 3000) : k === 'wax' ? 0.25 + (R() > 0.9993 ? 2 : 0) : 1; o.L[i] = l.run(h.high(R() * 2 - 1)) * e; o.R[i] = k === 'crash' ? l2.run(h2.high(R() * 2 - 1)) * e : k === 'rise' ? R() * 2 - 1 : o.L[i]!; } }
  // Hundreds of happy people, far enough away to be soft.
  if (k === 'roar') { for (let i = 0; i < 26; i++) sing(o, floor(R() * 0.7 * SR), 55 + R() * 17, 0.9 + R() * 1.2, 0.35, R() < 0.5 ? 'ah' : 'yeah', R); const a = new Filter().set(1300, 0.6); const h = new Filter().set(500, 0.6); for (let i = 0; i < o.n; i++) { const n = h.high(a.run(R() * 2 - 1)) * 1.6; o.L[i]! += n; o.R[i]! += n * 0.8 + (R() - 0.5) * 0.1; } for (let i = 0; i < o.n; i++) { const t = i / o.n; const e = min(1, t * 5) * (1 - t) ** 1.4; o.L[i]! *= e; o.R[i]! *= e; } }
  // What is on the record while she turns it by hand: once round is 1.8 seconds, and something is happening everywhere.
  if (k === 'fresh') { for (const n of ['a3', 'e4', 'a4']) sing(o, 0, pitch(n), 0.42, 0.8, 'ah', R); for (const n of ['a4', 'c5', 'e5']) play(o, 'stab', floor(0.47 * SR), pitch(n), 0.3, 1, R); for (const n of ['a3', 'c4', 'a4']) sing(o, floor(0.9 * SR), pitch(n), 0.38, 0.8, 'yeah', R); for (const n of ['a4', 'e5']) play(o, 'brass', floor(1.34 * SR), pitch(n), 0.36, 1, R); lay('snare', floor(0.44 * SR), 0.7); lay('clap', floor(1.3 * SR), 0.7); }
  if (['trumpet', 'laser', 'hey', 'meow', 'choir', 'bells', 'claps', 'roar'].includes(k)) { const d = o.n; const long = wet(max(d, floor(SR * 1.8))); long.L.set(o.L); long.R.set(o.R); hall(long, 0.2, 0.84); for (let i = 0; i < 1500; i++) { const e = i / 1500; long.L[long.n - 1 - i]! *= e; long.R[long.n - 1 - i]! *= e; } return even(long, k === 'choir' ? 0.5 : 0.8); }
  return even(o, k === 'boom' || k === 'fresh' ? 0.9 : k === 'rise' || k === 'wax' ? 0.5 : 0.8);
}
function even(o: Wet, top: number): Wet { let p = 1e-6; for (let i = 0; i < o.n; i++) p = max(p, abs(o.L[i]!), abs(o.R[i]!)); for (let i = 0; i < o.n; i++) { o.L[i]! *= top / p; o.R[i]! *= top / p; } return o; }
/** One tile of her grid by itself, the moment she touches it. */
export interface Bite { hit?: Hit; play?: Play; key?: number; word?: string }
export function bite(q: Bite): Wet { const R = dice(7); if (q.hit) return drum(q.hit, R); const o = wet(floor(SR * 0.7)); if (q.word) sing(o, 0, q.key!, 0.3, 0.8, q.word, R); else play(o, q.play!, 0, q.key!, 0.24, 0.8, R); for (let i = 0; i < 900; i++) { o.L[o.n - 1 - i]! *= i / 900; o.R[o.n - 1 - i]! *= i / 900; } return even(o, 0.7); }
