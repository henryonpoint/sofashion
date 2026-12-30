/** Instruments for the music: each note is drawn once into memory and then played back at nearby pitches. Runs in a helper thread, so the game never stutters. */
export type Inst = 'ep' | 'nylon' | 'uke' | 'pizz' | 'vibe' | 'glock' | 'flute' | 'pad' | 'bass' | 'upright' | 'marimba' | 'soft' | 'acc' | 'harpsi' | 'piano' | 'sax' | 'mandolin' | 'koto' | 'shaku';
export type Drum = 'kick' | 'snare' | 'hat' | 'open' | 'shaker' | 'clap' | 'rim' | 'block' | 'ride' | 'swish' | 'pat';
export const SR = 32000;
const hz = (n: number): number => 440 * 2 ** ((n - 69) / 12);
const draw = (secs: number, f: (t: number, i: number) => number): Float32Array => { const n = Math.floor(SR * secs); const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / SR, i) * Math.min(1, i / 48) * Math.min(1, (n - i) / 1600); return d; };
/** A plucked string: a burst of noise going round and round, a little softer each time. */
function string(f: number, secs: number, bright: number, keep: number): Float32Array {
  const long = SR / f + 0.5; const N = Math.max(8, Math.floor(long)); const frac = long - N;
  // Half a sample is lost in the averaging below.
  const line = new Float32Array(N + 1); let s = 0; let lp = 0; for (let i = 0; i < N; i++) { lp += ((Math.random() * 2 - 1) - lp) * bright; line[i] = lp; s += lp; } for (let i = 0; i < N; i++) line[i]! -= s / N;
  let p = 0; let last = 0; let ap = 0; let peak = 0.001; const d = draw(secs, () => { const a = line[p]!; const b = line[(p + 1) % N]!; let y = (a * 0.5 + b * 0.5) * keep; ap = y * (1 - frac) + last * frac; last = y; y = ap; line[p] = y; p = (p + 1) % N; const v = Math.abs(a); if (v > peak) peak = v; return a; }); for (let i = 0; i < d.length; i++) d[i] = d[i]! / peak * 0.8; return d;
}
/** One cycle of a buzzy tone, read back at any speed. */
const cycle = (n: number, fall: number): Float32Array => { const w = new Float32Array(2049); for (let i = 0; i < 2049; i++) for (let k = 1; k <= n; k++) w[i]! += Math.sin(i / 2048 * k * Math.PI * 2) / k ** fall; return w; };
const read = (w: Float32Array, p: number): number => { const x = (p - Math.floor(p)) * 2048; const i = x | 0; return w[i]! + (w[i + 1]! - w[i]!) * (x - i); };
const S = Math.sin; const T2 = Math.PI * 2; const E = Math.exp;
const make = {
  ep: (f) => draw(2.8, (t) => { const m = 1.9 * E(-t * 3.4) + 0.35; return (S(T2 * f * t + m * S(T2 * f * t)) * 0.75 + S(T2 * f * 2.003 * t) * 0.10 * E(-t * 2) + S(T2 * f * 7 * t) * 0.10 * E(-t * 14)) * E(-t * 1.5) * (1 + 0.07 * S(T2 * 4.6 * t)) * 0.8; }),
  soft: (f) => draw(1.4, (t) => { let y = 0; for (let n = 1; n < 8; n += 1) y += S(T2 * f * n * t) / n ** 1.35 * E(-t * (1.8 + n * 1.2)); return y * 0.55 * Math.min(1, t * 90); }),
  nylon: (f) => string(f, 1.9, 0.42, 0.9965), uke: (f) => string(f, 1.0, 0.6, 0.992), pizz: (f) => { const d = string(f, 0.42, 0.35, 0.982); for (let i = 0; i < d.length; i++) d[i]! *= E(-i / SR * 6); return d; },
  vibe: (f) => draw(2.8, (t) => (S(T2 * f * t) * E(-t * 1.5) + 0.22 * S(T2 * f * 3.99 * t) * E(-t * 7)) * (1 + 0.16 * S(T2 * 5.2 * t)) * 0.62),
  glock: (f) => draw(1.6, (t) => (S(T2 * f * t) * E(-t * 3.2) + 0.16 * S(T2 * f * 2.756 * t) * E(-t * 9)) * 0.7),
  marimba: (f) => draw(0.9, (t) => (S(T2 * f * t) * E(-t * 6.5) + 0.20 * S(T2 * f * 3.98 * t) * E(-t * 26)) * 0.85),
  flute: (f) => { let n = 0; return draw(1.9, (t) => { const v = 0.0045 * S(T2 * 5.1 * t) * Math.min(1, t * 2.2); n += (Math.random() * 2 - 1 - n) * 0.16; const a = Math.min(1, t * 13); return (S(T2 * f * t + v * f * 0.9) + 0.22 * S(T2 * 2 * f * t) + 0.05 * S(T2 * 3 * f * t) + n * 0.22 * (0.4 + E(-t * 14))) * a * E(-Math.max(0, t - 0.25) * 1.5) * 0.5; }); },
  pad: (f) => { const w = cycle(7, 1.7); return draw(6, (t) => (read(w, f * 0.9965 * t) + read(w, f * t + 0.31) + read(w, f * 1.0038 * t + 0.67)) * 0.18 * Math.min(1, t / 0.7) * Math.min(1, (6 - t) / 1.6)); },
  bass: (f) => draw(1.7, (t) => Math.tanh((S(T2 * f * t) * 0.8 + 0.50 * S(T2 * 2 * f * t) * E(-t * 3) + 0.24 * S(T2 * 3 * f * t) * E(-t * 6) + 0.10 * S(T2 * 4 * f * t) * E(-t * 9)) * 1.2) * E(-t * 1.7) * 0.72),
  upright: (f) => { const d = string(f, 1.3, 0.16, 0.993); for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = d[i]! * 0.30 + (S(T2 * f * t) * 0.8 + 0.55 * S(T2 * 2 * f * t) * E(-t * 4) + 0.2 * S(T2 * 3 * f * t) * E(-t * 8)) * E(-t * 2.8) * 0.62 * Math.min(1, t * 130); } return d; },
} as Record<Inst, (f: number) => Float32Array>;
/** Reeds: two of them, a little apart, so they shimmer. */
make.acc = (f) => { const w = cycle(Math.min(16, Math.floor(15000 / f)), 0.95); const off = 1.6 + f * 0.0045; return draw(3.4, (t) => (read(w, f * t) + 0.8 * read(w, (f + off) * t + 0.3) + 0.3 * read(w, f * 0.5 * t + 0.6)) * 0.24 * Math.min(1, t / 0.028) * (0.86 + 0.14 * E(-t * 9)) * Math.min(1, (3.4 - t) / 0.5)); };
/** Quills on thin strings, with a second set an octave up. */
make.harpsi = (f) => { const a = string(f, 1.7, 0.94, 0.9955); const b = string(f * 2, 1.7, 0.9, 0.993); for (let i = 0; i < a.length; i++) a[i] = (a[i]! * 0.72 + b[i]! * 0.34) * (1 - 0.3 * E(-i / SR * 60)); return a; };
make.piano = (f) => { const N = Math.min(11, Math.floor(15000 / f)); const amp = Array.from({ length: N }, (_, i) => Math.abs(S((i + 1) * Math.PI / 7.6)) / (i + 1) ** 0.95 * (f < 200 && i === 0 ? 0.7 : 1)); const at = amp.map((_, i) => f * (i + 1) * Math.sqrt(1 + 0.00035 * (i + 1) ** 2)); let n = 0; return draw(2.6, (t) => { let y = 0; for (let k = 0; k < N; k++) y += amp[k]! * (S(T2 * at[k]! * t) + 0.6 * S(T2 * at[k]! * 1.0011 * t)) * E(-t * (1.1 + f / 520 + k * 0.75)); n += (Math.random() * 2 - 1 - n) * 0.09; return (y * 0.62 + n * E(-t * 55) * 0.8) * 0.42 * Math.min(1, t * 260); }); };
/** What a tenor horn does to its overtones: three soft hills. */
export const hornAt = (hz: number): number => 1.0 * E(-(((hz - 520) / 330) ** 2)) + 0.55 * E(-(((hz - 1250) / 420) ** 2)) + 0.26 * E(-(((hz - 2600) / 700) ** 2)) + 0.05;
make.sax = (f) => { const w = new Float32Array(2049); const top = Math.min(18, Math.floor(15000 / f)); for (let i = 0; i < 2049; i++) for (let k = 1; k <= top; k++) w[i]! += S(i / 2048 * k * T2 + k * k * 0.4) * hornAt(f * k); let p = 0; for (const v of w) p = Math.max(p, Math.abs(v)); let n = 0; return draw(2.6, (t) => { const v = 0.0042 / T2 / 5 * S(T2 * 5.1 * t) * Math.min(1, Math.max(0, t - 0.22) * 3) * T2; n += (Math.random() * 2 - 1 - n) * 0.3; return (read(w, f * (t + 0.0025 * E(-t * 30) + v * 0.6)) / p + n * 0.09) * Math.min(1, t / 0.035) * E(-Math.max(0, t - 0.5) * 1.0) * 0.56; }); };
/** Two thin strings side by side, struck again and again so that the note keeps singing. */
make.mandolin = (f) => { const a = string(f, 0.8, 0.8, 0.991); const b = string(f * 1.004, 0.8, 0.74, 0.991); const gap = Math.floor(SR * 0.082); const n = Math.floor(SR * 1.5); const d = new Float32Array(n); let peak = 0.001; for (let k = 0; k * gap < n; k++) { const v = (k ? 0.5 : 1) * E(-k * 0.075) * (k % 2 ? 0.82 : 1); const o = k * gap; for (let i = 0; i < a.length && o + i < n; i++) d[o + i]! += (a[i]! + b[i]!) * v * Math.min(1, i / 60); } for (const v of d) peak = Math.max(peak, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = d[i]! / peak * 0.75 * Math.min(1, (n - i) / 4000); return d; };
/** A long silk string over a wooden body: bright when plucked, then it bends a hair and rings on. */
make.koto = (f) => { const a = string(f, 2.4, 0.78, 0.9972); const n = a.length; const d = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const t = i / SR; const q = i - 9 * S(T2 * 4.4 * t) * Math.min(1, t * 2) * E(-t * 1.6) - 9; const k = Math.max(0, Math.floor(q)); const v = a[k]! + ((a[k + 1] ?? 0) - a[k]!) * Math.max(0, q - k); lp += (v - lp) * 0.55; d[i] = (lp + 0.25 * S(T2 * f * t) * E(-t * 3)) * (1 + 0.5 * E(-t * 40)) * 0.72 * Math.min(1, i / 40) * Math.min(1, (n - i) / 5000); } return d; };
/** A bamboo flute: breath first, the tone slides up into place, and the shaking comes late. */
make.shaku = (f) => { let n = 0; let b = 0; return draw(3.4, (t) => { const v = 0.008 / T2 / 4.6 * S(T2 * 4.6 * t) * Math.min(1, Math.max(0, t - 0.8) * 1.2) * T2; const u = f * (t - 0.0035 * (1 - E(-t * 12)) + v * 0.5); n += (Math.random() * 2 - 1 - n) * 0.22; b += (n - b) * 0.1; const a = Math.min(1, t / 0.12); return ((S(T2 * u) + 0.3 * S(T2 * 2 * u + 0.4) + 0.1 * S(T2 * 3 * u)) * a + (n - b) * (0.16 + 0.5 * E(-t * 9))) * E(-Math.max(0, t - 0.9) * 1.25) * 0.5; }); };
const hiss = (secs: number, hp: number, lp: number, decay: number, gain: number, attack = 0): Float32Array => { let a = 0; let b = 0; return draw(secs, (t) => { const x = Math.random() * 2 - 1; a += (x - a) * hp; b += (x - a - b) * lp; return b * E(-Math.max(0, t - attack) * decay) * (attack ? Math.min(1, t / attack) : 1) * gain; }); };
const drum: Record<Drum, () => Float32Array> = {
  kick: () => draw(0.32, (t) => S(T2 * (54 * t + 60 * (1 - E(-t * 34)) / 34 * 1.6)) * E(-t * 12) * 0.95), snare: () => { const h = hiss(0.24, 0.12, 0.5, 21, 0.9); for (let i = 0; i < h.length; i++) { const t = i / SR; h[i]! += S(T2 * 186 * t) * E(-t * 32) * 0.35; } return h; },
  hat: () => hiss(0.07, 0.72, 0.9, 72, 1.0), open: () => hiss(0.24, 0.68, 0.9, 17, 0.8), shaker: () => hiss(0.10, 0.55, 0.7, 48, 0.9, 0.022), clap: () => { const h = hiss(0.22, 0.20, 0.55, 24, 1.3); for (let i = 0; i < 960; i++) h[i]! *= 0.35 + 0.65 * Math.abs(S(i / 960 * Math.PI * 3)); return h; },
  ride: () => { const h = hiss(1.1, 0.72, 0.95, 5.5, 0.34); const P = [2960, 3730, 4410, 5230, 6170, 7480]; for (let i = 0; i < h.length; i++) { const t = i / SR; let y = 0; for (let k = 0; k < 6; k++) y += S(T2 * P[k]! * t + k) * E(-t * (4 + k)); h[i]! += y * 0.075 * (0.4 + 0.6 * E(-t * 30)); } return h; },
  /** Wire brushes on a drum: a long stroke, and a pat. */
  swish: () => hiss(0.42, 0.34, 0.5, 9, 0.55, 0.13), pat: () => { const h = hiss(0.16, 0.24, 0.5, 30, 0.9); for (let i = 0; i < h.length; i++) { const t = i / SR; h[i]! += S(T2 * 205 * t) * E(-t * 40) * 0.2; } return h; },
  rim: () => draw(0.07, (t) => (S(T2 * 1720 * t) + 0.6 * S(T2 * 1130 * t)) * E(-t * 95) * 0.45), block: () => draw(0.14, (t) => (S(T2 * 880 * t) + 0.35 * S(T2 * 1410 * t)) * E(-t * 42) * 0.5),
};
/** "ep60" is an electric piano at middle C, "kick" is a drum. */
export function drawNote(key: string): Float32Array { const m = /^([a-z]+)(\d+)$/.exec(key); return m ? make[m[1] as Inst](hz(Number(m[2]))) : drum[key as Drum](); }
