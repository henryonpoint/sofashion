import { audio } from '../../audio/engine';
import { soundOn } from '../../audio/sfx';

/** Soft rain on tall windows, for as long as it rains. */
export class Rain {
  private n: { s: AudioBufferSourceNode; g: GainNode; c: AudioContext } | null = null;
  start(): void {
    if (this.n) return; const a = audio(); if (!a) return; const { c } = a; const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = b.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = q * 1.6 + (Math.random() < 0.0007 ? (Math.random() - 0.5) * 1.4 : 0); } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[d.length - 4000 + i] = d[d.length - 4000 + i]! * (1 - k) + d[i]! * k; }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 4000 / c.sampleRate; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200; const g = c.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(a.fx); s.start(); this.n = { s, g, c };
  }
  step(dt: number, k: number): void { if (!this.n) return; const { g } = this.n; g.gain.value += ((soundOn() ? k * 0.13 : 0) - g.gain.value) * Math.min(1, dt * 1.2); }
  stop(): void { if (!this.n) return; this.n.s.stop(); this.n.g.disconnect(); this.n = null; }
}
