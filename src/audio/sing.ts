import { audio, room } from './engine';

/** A soft singing voice without words: a buzz shaped by three resonances, the way a mouth does it. One note at a time, sliding from note to note. Nothing is recorded. */
const SHAPES = { ooh: [340, 820, 2500, 0.9, 0.3, 0.05], ah: [760, 1220, 2750, 0.8, 0.5, 0.14] } as const;
export class Singer {
  private n: { c: AudioContext; a: OscillatorNode; b: OscillatorNode; lfo: OscillatorNode; dep: GainNode; f: BiquadFilterNode[]; k: GainNode[]; out: GainNode; rv: ConvolverNode; all: AudioNode[] } | null = null; private last = 0;
  constructor(private vol = 0.72) {}
  private get way(): Singer['n'] {
    if (this.n) return this.n; const q = audio(); if (!q) return null; const c = q.c; const a = c.createOscillator(); const b = c.createOscillator(); a.type = 'sawtooth'; b.type = 'triangle'; b.detune.value = 6; const lfo = c.createOscillator(); lfo.frequency.value = 5.4; const dep = c.createGain(); dep.gain.value = 0; lfo.connect(dep); dep.connect(a.detune); dep.connect(b.detune);
    const src = c.createGain(); src.gain.value = 0.5; a.connect(src); b.connect(src); const out = c.createGain(); out.gain.value = 0; const f: BiquadFilterNode[] = []; const k: GainNode[] = []; for (let i = 0; i < 3; i++) { const x = c.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = [5, 7, 9][i]!; x.frequency.value = SHAPES.ooh[i]!; const y = c.createGain(); y.gain.value = SHAPES.ooh[i + 3]!; src.connect(x).connect(y).connect(out); f.push(x); k.push(y); }
    // A little of the plain low tone keeps it warm.
    const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 620; const wg = c.createGain(); wg.gain.value = 0.34; src.connect(warm).connect(wg).connect(out); const rv = room(c, 1.8, 0.6); const send = c.createGain(); send.gain.value = 0.5; out.connect(q.music); out.connect(send).connect(rv).connect(q.music); a.start(); b.start(); lfo.start(); return this.n = { c, a, b, lfo, dep, f, k, out, rv, all: [src, warm, wg, send, ...f, ...k] };
  }
  /** Sing this note (as a piano key number), or be quiet with null. */
  sing(key: number | null): void {
    const w = this.way; if (!w) return; const t = w.c.currentTime; if (key === null) { if (this.last) { this.last = 0; w.out.gain.setTargetAtTime(0, t, 0.09); } return; } if (key === this.last) return; const hz = 440 * 2 ** ((key - 69) / 12); const fresh = !this.last; this.last = key;
    for (const o of [w.a, w.b]) { o.frequency.cancelScheduledValues(t); if (fresh) o.frequency.setValueAtTime(hz * 0.965, t); o.frequency.setTargetAtTime(hz, t, fresh ? 0.035 : 0.028); } w.out.gain.cancelScheduledValues(t); if (!fresh) w.out.gain.setTargetAtTime(this.vol * 0.55, t, 0.012); w.out.gain.setTargetAtTime(this.vol, t + (fresh ? 0 : 0.045), 0.04);
    // The first resonance follows a high note, as singers do: every note is then about as loud as the next.
    const ah = [Math.max(600, hz * 1.04), SHAPES.ah[1], SHAPES.ah[2]];
    // Every note opens from "ooh" to "ah": that is the "la".
    for (let i = 0; i < 3; i++) { w.f[i]!.frequency.cancelScheduledValues(t); w.f[i]!.frequency.setTargetAtTime(SHAPES.ooh[i]!, t, 0.01); w.f[i]!.frequency.setTargetAtTime(ah[i]!, t + 0.05, 0.07); w.k[i]!.gain.cancelScheduledValues(t); w.k[i]!.gain.setTargetAtTime(SHAPES.ah[i + 3]!, t, 0.06); } w.dep.gain.cancelScheduledValues(t); w.dep.gain.setTargetAtTime(3, t, 0.02); w.dep.gain.setTargetAtTime(17, t + 0.28, 0.16);
  }
  stop(): void { const w = this.n; this.n = null; this.last = 0; if (!w) return; w.out.gain.setTargetAtTime(0, w.c.currentTime, 0.06); setTimeout(() => { for (const o of [w.a, w.b, w.lfo]) { o.stop(); o.disconnect(); } w.dep.disconnect(); for (const n of w.all) n.disconnect(); w.out.disconnect(); w.rv.disconnect(); }, 500); }
}
