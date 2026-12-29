import { audio } from './engine';
import { sfx, soundOn, tone } from './sfx';

/** Sounds of her kitchen: a sizzle, a pour, sugar that cracks, a brass bell. All made here. */
function hiss(secs: number, vol: number, f0: number, f1: number, q = 0.8, grain = 0, wait = 0): void {
  if (!soundOn()) return; const a = audio(); if (!a) return; const { c, fx } = a; const n = Math.floor(c.sampleRate * secs); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); let g = 1;
  for (let i = 0; i < n; i++) { if (grain && i % 90 === 0) g = Math.random() < grain ? 0.4 + Math.random() * 1.4 : 0.22; const k = i / n; d[i] = (Math.random() * 2 - 1) * g * Math.min(1, k * 12) * Math.min(1, (1 - k) * 4); }
  const s = c.createBufferSource(); s.buffer = b; const l = c.createBiquadFilter(); l.type = 'bandpass'; l.Q.value = q; const t = c.currentTime + wait; l.frequency.setValueAtTime(f0, t); l.frequency.exponentialRampToValueAtTime(f1, t + secs); const v = c.createGain(); v.gain.value = vol; s.connect(l).connect(v).connect(fx); s.start(t); s.onended = () => { s.disconnect(); l.disconnect(); v.disconnect(); };
}
/** Everybody at once: "Yes, chef!" as a warm little chord. */
export const yes = (): void => { ([[262, 330], [330, 392], [392, 494], [523, 659]] as const).forEach(([a, b], i) => { tone(a, a * 1.03, 0.11, 0.085, 'triangle', i * 0.012); tone(b, b * 1.12, 0.20, 0.10, 'triangle', 0.15 + i * 0.012); tone(b * 2, b * 2.2, 0.16, 0.028, 'sine', 0.15); }); };
export const sizzle = (k = 1): void => hiss(0.42, 0.10 * k, 5200, 3900, 0.5, 0.22);
export const baste = (): void => { hiss(0.30, 0.17, 3200, 6200, 0.6, 0.35); tone(520, 300, 0.10, 0.05); };
export const pour = (): void => { hiss(0.34, 0.05, 700, 1000, 2.4); const f = 260 + Math.random() * 120; tone(f, f * 1.5, 0.11, 0.055); };
export const squeeze = (k = 0): void => { tone(190 + k * 60, 330 + k * 110, 0.13, 0.075, 'sine'); hiss(0.10, 0.03, 900, 1700, 1.6); };
export const dab = (k = 0): void => tone(620 + k * 240, 1180 + k * 260, 0.07, 0.075, 'sine');
export const thread = (k = 0): void => { tone(1300 + k * 900, 1650 + k * 900, 0.09, 0.028, 'sine'); hiss(0.07, 0.022, 6500, 8000, 2); };
export const shave = (): void => hiss(0.13, 0.13, 2100, 3600, 1.1, 0.5);
export const scrape = (k = 0): void => { hiss(0.12, 0.09, 1200 + k * 700, 1700 + k * 900, 1.8, 0.4); };
export const foam = (): void => { hiss(0.22, 0.055, 1500, 2300, 1.2, 0.3); tone(150, 175, 0.16, 0.05, 'triangle'); };
export const fold = (): void => { hiss(0.16, 0.07, 700, 420, 0.9); tone(300, 440, 0.09, 0.055); };
export const breath = (k: number): void => { hiss(0.2, 0.05, 500 + k * 500, 700 + k * 700, 1.5); tone(240 + k * 420, 262 + k * 450, 0.17, 0.045); };
export const drip = (k = 0): void => { tone(900 + k * 500, 1500 + k * 500, 0.045, 0.085); tone(1500 + k * 400, 1100, 0.05, 0.035, 'sine', 0.05); };
export const squeak = (k = 0): void => { tone(1500 + k * 500, 1900 + k * 500, 0.07, 0.035, 'triangle'); };
export const gold = (): void => { for (let i = 0; i < 4; i++) { const f = 1900 + Math.random() * 1900; tone(f, f * 1.02, 0.16, 0.025, 'sine', i * 0.045); } };
/** The bell on the pass. */
export const ding = (): void => { for (const [m, v, l] of [[1, 0.17, 1.5], [2.76, 0.06, 0.8], [5.4, 0.03, 0.4], [1.004, 0.10, 1.4]] as const) tone(1568 * m, 1567 * m, l, v, 'sine'); };
/** Copper pans: a scale of five. */
export const pan = (i: number, wait = 0): void => { const f = [392, 440, 523, 587, 784][i % 5]!; for (const [m, v, l] of [[1, 0.15, 0.7], [2.4, 0.06, 0.35], [4.1, 0.03, 0.2]] as const) tone(f * m, f * m * 0.996, l, v, 'sine', wait); };
export const domeUp = (): void => { tone(660, 1320, 0.32, 0.05, 'sine'); tone(1320, 2640, 0.4, 0.03, 'sine', 0.06); hiss(0.4, 0.04, 2500, 6000, 0.8, 0, 0.05); };
export const mmm = (): void => { tone(196, 262, 0.28, 0.10, 'triangle'); tone(262, 233, 0.34, 0.10, 'triangle', 0.27); tone(392, 466, 0.5, 0.03, 'sine', 0.2); sfx.sparkle(); };
