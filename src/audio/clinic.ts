import { audio } from './engine';
import { sfx, soundOn, tone } from './sfx';

/** Sounds of the exam room: hearts, tummies, hiccups and springs. All made here. */
const thud = (f: number, vol: number, wait = 0): void => { tone(f, f * 0.62, 0.13, vol, 'sine', wait); tone(f * 2.02, f * 1.2, 0.07, vol * 0.25, 'triangle', wait); };
/** Lub-dub. `loud` 0 to 1: how close the stethoscope is. */
export const heart = (loud: number): void => { const v = 0.05 + loud * 0.30; thud(88, v); thud(112, v * 0.72, 0.19); };
export const gurgle = (loud = 1): void => { const v = 0.10 * loud; for (let i = 0; i < 6; i++) { const f = 110 + Math.random() * 130; tone(f, f * (Math.random() < 0.5 ? 1.7 : 0.6), 0.09 + Math.random() * 0.08, v, 'sine', i * 0.085); } };
export const hic = (): void => { tone(330, 720, 0.075, 0.16, 'triangle'); tone(720, 420, 0.05, 0.07, 'sine', 0.075); };
export const boing = (k = 1): void => { for (let i = 0; i < 5; i++) tone(170 * k + i * 26, 330 * k + i * 30, 0.09, 0.13 * (1 - i * 0.17), 'triangle', i * 0.075); };
export const beep = (hi = false): void => { tone(hi ? 1320 : 880, hi ? 1320 : 880, 0.10, 0.09, 'sine'); if (hi) tone(1760, 1760, 0.16, 0.09, 'sine', 0.12); };
export const creak = (k: number): void => tone(180 + k * 420, 210 + k * 470, 0.09, 0.05 + k * 0.05, 'triangle');
/** A cork leaving a bottle. */
export const plop = (): void => { tone(260, 980, 0.07, 0.2, 'sine'); tone(980, 1300, 0.05, 0.08, 'sine', 0.06); };
export const ribbit = (): void => { for (const w of [0, 0.17]) for (let i = 0; i < 5; i++) tone(190 + i * 16, 250 + i * 18, 0.026, 0.11, 'sawtooth', w + i * 0.026); };
export const gulp = (): void => { tone(320, 150, 0.09, 0.14, 'sine'); tone(150, 380, 0.08, 0.10, 'sine', 0.1); };
export const burp = (): void => { for (let i = 0; i < 7; i++) tone(140 - i * 5, 118 - i * 4, 0.04, 0.09, 'sawtooth', i * 0.036); sfx.bubbles(); };
export const hum = (): void => { tone(420, 1180, 0.5, 0.05, 'sine'); tone(840, 2200, 0.5, 0.02, 'sine'); };
export const flash = (): void => { tone(1500, 2600, 0.12, 0.07, 'sine'); tone(2600, 900, 0.35, 0.05, 'sine', 0.1); };
export const stitch = (): void => { tone(900, 1300, 0.05, 0.07, 'triangle'); tone(500, 420, 0.06, 0.05, 'sine', 0.05); };
/** Cloth or tape rolling off: a short breath of air. */
export function rip(k = 1): void { if (!soundOn()) return; const a = audio(); if (!a) return; const { c, fx } = a; const n = Math.floor(c.sampleRate * 0.11); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) * (0.6 + 0.4 * Math.sin(i * 0.05)); const s = c.createBufferSource(); s.buffer = b; const q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = 1500 + k * 1400; q.Q.value = 0.8; const g = c.createGain(); g.gain.value = 0.16; s.connect(q).connect(g).connect(fx); s.onended = () => { s.disconnect(); q.disconnect(); g.disconnect(); }; s.start(); }
export const achoo = (): void => { tone(420, 760, 0.42, 0.07, 'triangle'); tone(900, 260, 0.16, 0.16, 'triangle', 0.5); rip(1.4); };
/** A few notes of the song that got stuck in somebody's ear. */
const SONG = [523, 659, 784, 659, 880, 784, 659, 587]; export const song = (i: number, vol = 0.09): void => { const f = SONG[i % SONG.length]!; tone(f, f, 0.24, vol, 'triangle'); tone(f * 2, f * 2, 0.16, vol * 0.3, 'sine'); };
/** The bones of a small skeleton: a xylophone. */
export const bone = (i: number, wait = 0): void => { const f = [523, 587, 659, 784, 880, 1047, 1175, 1319][i % 8]!; tone(f, f * 0.995, 0.16, 0.12, 'sine', wait); tone(f * 3.9, f * 3.9, 0.04, 0.04, 'sine', wait); };
/** La, la, laaa: the singer has her voice back. */
export const sing = (): void => { ([[659, 0.26, 0], [784, 0.26, 0.28], [1047, 1.1, 0.56]] as const).forEach(([f, l, w]) => { for (const [m, v] of [[1, 0.13], [2, 0.05], [3, 0.03], [1.006, 0.06]] as const) tone(f * m, f * m * 1.002, l, v, 'triangle', w); }); };
/** An owl, or a wooden train: one soft low note through the hands. */
export const hoot = (f: number): void => { tone(f, f * 0.94, 0.24, 0.12, 'sine'); tone(f * 2, f * 1.9, 0.16, 0.03, 'sine'); };
