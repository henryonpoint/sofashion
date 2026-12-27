import type { Moment, Player } from '../../audio/music';
import { hornAt, type Drum, type Inst } from '../../audio/notes';

/** Playing along with the band in the cellar club. Whatever she touches lands on the next beat that swings, on a note of the chord that sounds then: it cannot be wrong. No three, no React. */
export const TOOLS = ['piano', 'bass', 'brushes', 'sax'] as const; export type Tool = (typeof TOOLS)[number];
/** What the band leaves out while she has it. */
export const LEAVES: Record<Tool, (Inst | Drum)[]> = { piano: ['piano'], bass: ['upright'], brushes: ['ride', 'pat', 'swish', 'kick'], sax: ['sax'] };
/** Keys of the piano: the first three are chords of the left hand, the others single notes. */
export const KEYS = 11; export const HANDS = 3; export const STRINGS = 4; export const DRUMS = ['swish', 'pat', 'ride', 'kick'] as const;
const LATE = 0.055;
/** The next moment to come in at: on the beat, or on the late half of it (`fine`: also in between, as three to a beat). A touch that is a hair late still counts for the beat it was meant for. */
export function nextBeat(m: Moment, t: number, fine: boolean): number {
  const s = (t - LATE - m.t0) / m.step; const b = Math.floor(s / 2) * 2; const off = 1 + m.swing; for (const q of fine ? [0, off / 2, off, 2, 2 + off / 2] : [0, off, 2, 2 + off]) if (b + q >= s) return m.t0 + (b + q) * m.step; return t;
}
/** Every note from `lo` up that goes with the chord; on a strong beat only those in it. */
export function ladder(m: Moment, lo: number, n: number, strong = false): number[] { const l: number[] = []; const set = strong ? m.tones : m.scale; for (let k = lo; l.length < n; k++) if (set.includes(k % 12)) l.push(k); return l; }
const near = (l: readonly number[], n: number): number => l.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
/** Key `k` of the piano: the notes of a chord, laid close together, or one note. */
export function keyNotes(m: Moment, k: number, strong: boolean): number[] {
  if (k < HANDS) { const lo = 50 + k * 4; return m.tones.map((q) => { let n = q; while (n < lo) n += 12; return n; }).sort((a, b) => a - b); }
  const n = ladder(m, 65, KEYS - HANDS)[k - HANDS]!; return [strong ? near(ladder(m, 60, 14, true), n) : n];
}
/** String `k` of the bass: root, third, fifth and the root above. */
export function stringNote(m: Moment, k: number): number { let r = m.root; while (r < 29) r += 12; const third = [3, 4].map((q) => (m.root + q) % 12).find((q) => m.tones.includes(q)); const fifth = [7, 6].map((q) => (m.root + q) % 12).find((q) => m.tones.includes(q)); const up = (pc: number | undefined): number => { if (pc === undefined) return r + 12; let n = pc; while (n < r) n += 12; return n; }; return [r, up(third), up(fifth), r + 12][k]!; }
/** How high the horn plays when her finger is at `h`, 0 low to 1 high. */
export const hornNote = (m: Moment, h: number, strong: boolean): number => { const l = ladder(m, 53, 19, strong).filter((n) => n <= 81); return l[Math.round(Math.max(0, Math.min(1, h)) * (l.length - 1))]!; };
const strongAt = (m: Moment): boolean => { const q = Math.round((m.s % 4) * 10) / 10; return q < 0.15 || q > 3.85; };

/** What she plays, sent to the band's room. */
export class Jam {
  private busy = new Map<string, number>(); private horn: Horn | null = null; /** Notes so far, for the applause. */ count = 0;
  constructor(readonly band: () => Player | null, readonly tell: (n: number, wait: number) => void = () => {}) {}
  private when(fine: boolean): { p: Player; m: Moment; t: number } | null { const p = this.band(); if (!p) return null; const now = p.c.currentTime + 0.012; const a = p.where(now); if (!a) return null; const t = Math.max(now, nextBeat(a, now, fine)); return { p, m: p.where(t + 0.004) ?? a, t }; }
  /** The same key twice on one beat is one note. */
  private once(k: string, t: number): boolean { if (Math.abs((this.busy.get(k) ?? -1) - t) < 0.03) return false; this.busy.set(k, t); this.count++; return true; }
  key(k: number): number[] { const q = this.when(true); if (!q || !this.once(`k${k}`, q.t)) return []; const l = keyNotes(q.m, k, strongAt(q.m)); l.forEach((n, i) => q.p.strike('piano', n, q.t + i * 0.006, l.length > 1 ? 0.17 : 0.36)); this.tell(k / (KEYS - 1), q.t - q.p.c.currentTime); return l; }
  string(k: number): number { const q = this.when(false); if (!q || !this.once(`s${k}`, q.t)) return 0; const n = stringNote(q.m, k); q.p.strike('upright', n, q.t, 0.34, q.m.step * 3.4); this.tell(k / 3, q.t - q.p.c.currentTime); return n; }
  drum(k: number): void { const q = this.when(true); if (!q || !this.once(`d${k}`, q.t)) return; q.p.strike(DRUMS[k]!, -1, q.t, [0.42, 0.4, 0.17, 0.42][k]!); this.tell(k / 3, q.t - q.p.c.currentTime); }
  /** The horn sounds while a finger is down: `h` 0 to 1, or null to breathe. Call it every frame. */
  blow(h: number | null): number { const p = this.band(); if (!p) return 0; if (h === null) { this.horn?.play(null, 0); return 0; } if (!this.horn || this.horn.of !== p) { this.horn?.stop(); this.horn = new Horn(p); } const q = this.when(true); if (!q) return 0; const n = hornNote(q.m, h, strongAt(q.m)); if (this.horn.play(n, q.t)) { this.count++; this.tell(h, q.t - p.c.currentTime); } return n; }
  stop(): void { this.horn?.stop(); this.horn = null; this.busy.clear(); }
}

/** One long breath: a reed shaped by the same hills as the drawn notes, sliding from note to note, with a slow shake on long ones. */
export class Horn {
  private o: OscillatorNode; private lfo: OscillatorNode; private dep: GainNode; private g: GainNode; private all: AudioNode[]; private last = 0; private at = 0;
  constructor(readonly of: Player) {
    const c = of.c; const o = this.o = c.createOscillator(); const K = 22; const re = new Float32Array(K); const im = new Float32Array(K); for (let k = 1; k < K; k++) { const a = hornAt(220 * k); re[k] = Math.cos(k * k * 0.4) * a; im[k] = Math.sin(k * k * 0.4) * a; } o.setPeriodicWave(c.createPeriodicWave(re, im)); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3300; lp.Q.value = 0.4;
    this.lfo = c.createOscillator(); this.lfo.frequency.value = 5.2; this.dep = c.createGain(); this.dep.gain.value = 0; this.lfo.connect(this.dep).connect(o.detune); this.g = c.createGain(); this.g.gain.value = 0; o.connect(lp).connect(this.g).connect(of.into); o.start(); this.lfo.start(); this.all = [o, lp, this.lfo, this.dep, this.g];
  }
  /** True when this began a new note. */
  play(n: number | null, t: number): boolean {
    const now = this.of.c.currentTime; const v = this.g.gain; if (n === null) { if (this.last) { this.last = 0; v.cancelScheduledValues(now); v.setTargetAtTime(0, now, 0.05); this.dep.gain.cancelScheduledValues(now); } return false; }
    if (n === this.last || t < this.at) return false; const fresh = !this.last; this.last = n; this.at = t + 0.02; const f = 440 * 2 ** ((n - 69) / 12); const q = this.o.frequency; q.cancelScheduledValues(t); if (fresh) q.setValueAtTime(f * 0.94, t); q.setTargetAtTime(f, t, fresh ? 0.028 : 0.014);
    // High notes carry further, so they are blown softer.
    const loud = 0.21 * Math.min(1, (330 / f) ** 0.3); if (fresh) { v.cancelScheduledValues(t); v.setTargetAtTime(loud, t, 0.022); } else { v.setTargetAtTime(loud * 0.72, t, 0.008); v.setTargetAtTime(loud, t + 0.03, 0.03); } const d = this.dep.gain; d.cancelScheduledValues(t); d.setTargetAtTime(2, t, 0.02); d.setTargetAtTime(20, t + 0.3, 0.18); return true;
  }
  stop(): void { const c = this.of.c; this.g.gain.setTargetAtTime(0, c.currentTime, 0.04); setTimeout(() => { this.o.stop(); this.lfo.stop(); for (const n of this.all) n.disconnect(); }, 300); }
}
