import { audio } from './engine';
import { soundOn, tone } from './sfx';

/** What a horse sounds like: hooves on every ground, a soft snort, a whinny, crunching. All made here, and all of it obeys the sound switch. */
export type Under = 'grass' | 'path' | 'wood' | 'stone' | 'water' | 'snow' | 'straw' | 'sand';
let hiss: AudioBuffer | null = null; let last = 0;
interface Puff { f: number; to?: number; len: number; vol: number; q?: number; type?: BiquadFilterType; wait?: number; attack?: number; /** Trembles this often a second. */ flap?: number }
function puff({ f, to = f, len, vol, q = 1, type = 'bandpass', wait = 0, attack = 0.004, flap = 0 }: Puff): void {
  if (!soundOn()) return; const a = audio(); if (!a) return; const { c, fx } = a; if (!hiss || hiss.sampleRate !== c.sampleRate) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + wait + 0.004; const s = c.createBufferSource(); s.buffer = hiss; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g);
  let out: AudioNode = g; let l: OscillatorNode | null = null; if (flap) { const m = c.createGain(); m.gain.value = 0.5; l = c.createOscillator(); l.frequency.setValueAtTime(flap, t); l.frequency.linearRampToValueAtTime(flap * 0.6, t + len); const d = c.createGain(); d.gain.value = 0.5; l.connect(d).connect(m.gain); g.connect(m); out = m; l.start(t); l.stop(t + len + 0.02); } out.connect(fx); s.start(t, Math.random() * 0.8); s.stop(t + len + 0.02); s.onended = () => { out.disconnect(); };
}
const wob = (k = 0.08): number => 1 + (Math.random() * 2 - 1) * k;
/** One hoof comes down. `k`: how hard, 0 to 1. */
export function hoof(on: Under, k = 0.5): void {
  const now = performance.now(); if (now - last < 24) return; last = now; const v = 0.5 + k * 0.7;
  if (on === 'grass') { tone(118 * wob(), 62, 0.09, 0.075 * v, 'sine'); puff({ f: 900 * wob(0.2), len: 0.05, vol: 0.022 * v, q: 0.7 }); }
  else if (on === 'path') { tone(165 * wob(), 88, 0.075, 0.085 * v, 'sine'); puff({ f: 1700 * wob(0.2), len: 0.035, vol: 0.040 * v, q: 0.8 }); }
  else if (on === 'wood') { tone(255 * wob(0.05), 172, 0.13, 0.11 * v, 'triangle'); tone(520 * wob(0.05), 400, 0.05, 0.045 * v, 'sine'); puff({ f: 1400, len: 0.025, vol: 0.04 * v }); }
  else if (on === 'stone') { tone(980 * wob(), 760, 0.045, 0.05 * v, 'triangle'); tone(240 * wob(), 160, 0.05, 0.06 * v, 'sine'); puff({ f: 2900, len: 0.022, vol: 0.04 * v }); }
  else if (on === 'water') { puff({ f: 700 * wob(0.3), to: 2300, len: 0.20, vol: 0.085 * v, q: 0.7, attack: 0.012 }); tone(340 * wob(0.2), 760, 0.09, 0.022 * v, 'sine', 0.05); }
  else if (on === 'snow') { puff({ f: 520 * wob(0.1), to: 1300, len: 0.11, vol: 0.060 * v, q: 1.4, attack: 0.02 }); tone(90, 60, 0.07, 0.05 * v, 'sine'); }
  else if (on === 'sand') { puff({ f: 620 * wob(0.2), to: 380, len: 0.10, vol: 0.055 * v, q: 0.7, attack: 0.01 }); tone(96 * wob(), 58, 0.09, 0.075 * v, 'sine'); }
  else { puff({ f: 1500 * wob(0.3), to: 900, len: 0.10, vol: 0.035 * v, q: 0.6, attack: 0.012 }); tone(110, 70, 0.07, 0.05 * v, 'sine'); }
}
/** Soft air through a big nose. */
export function snort(k = 1): void { puff({ f: 520, to: 260, len: 0.42, vol: 0.12 * k, q: 0.9, attack: 0.05, flap: 24 }); puff({ f: 1500, to: 800, len: 0.25, vol: 0.03 * k, q: 0.6, attack: 0.03 }); }
/** A quiet, low "hello" from the throat. */
export function nicker(): void { if (!soundOn()) return; for (let i = 0; i < 7; i++) tone(210 + 40 * Math.sin(i * 0.6), 165 + 34 * Math.sin(i * 0.6), 0.075, 0.075 * Math.sin((i + 1) / 8 * Math.PI), 'triangle', i * 0.082); puff({ f: 420, to: 320, len: 0.6, vol: 0.035, attack: 0.1, flap: 12 }); }
/** A whinny, softened: high at first, then trembling down. */
export function whinny(): void {
  if (!soundOn()) return; const a = audio(); if (!a) return; const { c, fx } = a; const t = c.currentTime + 0.01; const k = wob(0.06); const s = c.createOscillator(); s.type = 'sawtooth'; const f = [[0, 560], [0.12, 1080], [0.32, 1180], [0.6, 860], [0.95, 560], [1.25, 330]] as const; for (const [u, h] of f) if (u) s.frequency.linearRampToValueAtTime(h * k, t + u); else s.frequency.setValueAtTime(h * k, t);
  const v = c.createOscillator(); v.frequency.setValueAtTime(15, t); v.frequency.linearRampToValueAtTime(9, t + 1.2); const vd = c.createGain(); vd.gain.setValueAtTime(10, t); vd.gain.linearRampToValueAtTime(85, t + 0.5); v.connect(vd).connect(s.frequency); const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 0.9; b.frequency.setValueAtTime(1300, t); b.frequency.linearRampToValueAtTime(700, t + 1.2); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.10, t + 0.08); g.gain.linearRampToValueAtTime(0.075, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.28); const m = c.createGain(); m.gain.value = 0.7; const md = c.createGain(); md.gain.value = 0.3; v.connect(md).connect(m.gain); s.connect(b).connect(lp).connect(m).connect(g).connect(fx); s.start(t); v.start(t); s.stop(t + 1.32); v.stop(t + 1.32); s.onended = () => g.disconnect(); puff({ f: 1500, to: 700, len: 1.0, vol: 0.02, attack: 0.1, flap: 12 });
}
/** Teeth in a carrot. */
export function crunch(): void { for (let i = 0; i < 3; i++) puff({ f: 2600 * wob(0.25), to: 1300, len: 0.055, vol: 0.10, q: 0.8, wait: i * 0.052 }); tone(230, 120, 0.06, 0.05, 'triangle'); for (let i = 0; i < 3; i++) puff({ f: 1300 * wob(0.2), len: 0.07, vol: 0.035, q: 0.8, wait: 0.34 + i * 0.26 }); }
/** One stroke of the brush. */
export function stroke(): void { puff({ f: 2100 * wob(0.15), to: 3200, len: 0.22, vol: 0.040, q: 0.7, attack: 0.07 }); }
/** Two fingers and a lot of air. */
export function whistle(): void { tone(1250, 2050, 0.20, 0.06, 'sine'); tone(2050, 1300, 0.16, 0.055, 'sine', 0.22); tone(1300, 2300, 0.30, 0.06, 'sine', 0.40); }
/** A small wave runs up the sand and back. */
export function wash(k = 1): void { puff({ f: 420, to: 1500, len: 2.2, vol: 0.055 * k, q: 0.5, attack: 0.9 }); puff({ f: 2600, to: 900, len: 2.6, vol: 0.022 * k, q: 0.5, attack: 0.5, wait: 1.2 }); }
/** A gull, some way off. */
export function gull(k = 1): void { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const f = 1050 * wob(0.08); tone(f, f * 1.35, 0.07, 0.020 * k, 'triangle', i * 0.27); tone(f * 1.35, f * 0.8, 0.17, 0.020 * k, 'triangle', i * 0.27 + 0.07); } }
/** A sheep says hello. */
export function baa(k = 1): void { if (!soundOn()) return; for (let i = 0; i < 9; i++) tone((330 - i * 7) * k, (285 - i * 7) * k, 0.062, 0.05 * Math.sin((i + 1) / 10 * Math.PI) + 0.01, 'sawtooth', i * 0.055); }
/** Some bird in some tree, far enough away to be soft. */
export function bird(): void { const f = 2300 + Math.random() * 1500; const n = 2 + Math.floor(Math.random() * 4); const up = Math.random() < 0.5; for (let i = 0; i < n; i++) tone(f * (1 + i * 0.05 * (up ? 1 : -1)), f * (up ? 1.22 : 0.84), 0.07 + Math.random() * 0.05, 0.010, 'sine', i * (0.11 + Math.random() * 0.03)); }
/** A cricket on a warm night. */
export function cricket(): void { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tone(4200, 4260, 0.022, 0.0055, 'sine', i * 0.24 + j * 0.036); }
