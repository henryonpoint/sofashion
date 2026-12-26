import { audio } from '../../audio/engine';
import { sfx, tone } from '../../audio/sfx';
import { store } from '../../store';

/** Kitchen sounds: single ones, and the hiss and bubbling that go on while something cooks. */
let noise: AudioBuffer | null = null;
const air = (c: AudioContext): AudioBuffer => { if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noise; };
function burst(f0: number, f1: number, len: number, vol: number, type: BiquadFilterType = 'bandpass', q = 1, wait = 0): void {
  if (!store.get().sound) return; const a = audio(); if (!a) return; const { c } = a; const t = c.currentTime + wait + 0.002; const s = c.createBufferSource(); s.buffer = air(c); const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(a.fx); s.start(t, Math.random()); s.stop(t + len + 0.02);
}
const NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export const snd = {
  /** A knife through something crisp, down on the wood. */
  chop: (soft = false): void => { burst(soft ? 1400 : 3600, 700, soft ? 0.05 : 0.045, soft ? 0.1 : 0.16, 'bandpass', 0.8); burst(420, 180, 0.07, 0.34, 'lowpass', 1, 0.022); tone(210, 120, 0.06, 0.12, 'triangle', 0.02); },
  scrape: (): void => burst(2600, 4200, 0.16, 0.05, 'bandpass', 1.6), rasp: (): void => { burst(3000, 5200, 0.09, 0.09, 'bandpass', 2.2); }, crack: (): void => { burst(5200, 1800, 0.035, 0.24, 'bandpass', 1.4); burst(3800, 1500, 0.03, 0.16, 'bandpass', 2, 0.04); }, plop: (): void => { tone(260, 90, 0.09, 0.16); tone(500, 900, 0.05, 0.05, 'sine', 0.06); },
  pop: (n: number): void => { const f = NOTES[n % NOTES.length]!; tone(f * 0.72, f, 0.07, 0.12); tone(f, f, 0.22, 0.05, 'triangle', 0.05); }, thump: (): void => { tone(120, 62, 0.13, 0.28); burst(300, 140, 0.09, 0.16, 'lowpass'); }, squish: (): void => { burst(500, 1300, 0.12, 0.14, 'bandpass', 2.4); tone(180, 120, 0.1, 0.08); }, grain: (): void => burst(5200, 7000, 0.05, 0.035, 'highpass', 0.8), sizzle: (): void => { burst(3800, 6200, 0.7, 0.1, 'highpass', 0.6); }, pour: (): void => burst(700, 1300, 0.22, 0.045, 'bandpass', 2.5),
  /** She hums a few notes to herself. */
  hum: (): void => { const l = [[0, 2, 4, 2], [4, 3, 2, 0], [0, 4, 3, 4]][Math.floor(Math.random() * 3)]!; l.forEach((n, i) => { const f = NOTES[n]! / 1.5; tone(f * 0.985, f, 0.3, 0.075, 'triangle', i * 0.27); }); }, hooray: (): void => { sfx.star(); [0, 2, 4, 5, 7].forEach((n, i) => tone(NOTES[n]!, NOTES[n]!, 0.5, 0.07, 'triangle', i * 0.09)); },
};
/** A sound that goes on: `sizzle`, `boil`, `whir` or `fire`. `level` 0 is silent. */
export class Hum {
  private g: GainNode | null = null; private s: { stop(): void }[] = []; private want = 0; constructor(private kind: 'sizzle' | 'boil' | 'whir' | 'fire') {}
  set level(v: number) {
    if (!store.get().sound) v = 0; if (Math.abs(v - this.want) < 0.02 && (v > 0) === (this.want > 0)) return; this.want = v; const a = audio(); if (!a) return; const { c } = a;
    if (!this.g) { if (!v) return; const g = this.g = c.createGain(); g.gain.value = 0; g.connect(a.fx); const n = c.createBufferSource(); n.buffer = air(c); n.loop = true; const f = c.createBiquadFilter(); const K = { sizzle: ['highpass', 3400, 0.6], boil: ['lowpass', 520, 3], whir: ['bandpass', 900, 1.4], fire: ['lowpass', 300, 0.5] } as const; const [t, q, r] = K[this.kind]; f.type = t; f.frequency.value = q; f.Q.value = r; const m = c.createGain(); m.gain.value = 0.7; const o = c.createOscillator(); o.frequency.value = this.kind === 'boil' ? 7.3 : this.kind === 'whir' ? 24 : 11; const d = c.createGain(); d.gain.value = this.kind === 'fire' ? 0.15 : 0.34; o.connect(d).connect(m.gain); n.connect(f).connect(m).connect(g); n.start(0, Math.random()); o.start(); this.s.push(n, o); if (this.kind === 'whir') { const b = c.createOscillator(); b.type = 'triangle'; b.frequency.value = 172; const e = c.createGain(); e.gain.value = 0.35; b.connect(e).connect(g); b.start(); this.s.push(b); } }
    const loud = { sizzle: 0.075, boil: 0.22, whir: 0.1, fire: 0.09 }[this.kind]; this.g.gain.setTargetAtTime(v * loud, c.currentTime, 0.09);
  }
  stop(): void { const { g } = this; if (!g) return; this.g = null; const c = g.context; g.gain.setTargetAtTime(0, c.currentTime, 0.06); const l = this.s; this.s = []; setTimeout(() => { for (const q of l) try { q.stop(); } catch { /* already */ } g.disconnect(); }, 400); this.want = 0; }
}
