import { audio, room } from './engine';
import { sample } from './music';
import type { Drum, Inst } from './notes';
import { sfx } from './sfx';

/** Written-down music, for films and songs: it follows a clock from outside, so pictures and notes stay together. */
export interface Voice { i: Inst | 'drums'; v: number; /** Beats to wait before it starts. */ at?: number;
  /** Notes with spaces between: `c4`, `f#4*2` (two beats), `-*3` (silence), `c4+e4+g4` (together). For drums, one line per drum: `kick x...x...`, each letter `step` beats, x loud and o soft. */
  n: string; step?: number; /** Half steps up or down. */ up?: number }
export interface Score { bpm: number; parts: Voice[]; /** Sounds at a second of the film. */ sounds?: [number, keyof typeof sfx][] }
export interface Note { t: number; key: string; n: number; v: number; len: number }
const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitchOf(s: string): number { const m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw new Error(`Not a note: ${s}`); return STEP[m[1]!]! + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12; }
/** Every note with its second, earliest first. */
export function notesOf(s: Score): Note[] {
  const out: Note[] = []; const b = 60 / s.bpm;
  for (const p of s.parts) {
    if (p.i === 'drums') { const st = (p.step ?? 0.25) * b; for (const l of p.n.split('\n')) { const [d, pat] = l.trim().split(/\s+/) as [Drum | '', string?]; if (!d || !pat) continue; [...pat].forEach((c, k) => { if (c === 'x' || c === 'o') out.push({ t: (p.at ?? 0) * b + k * st, key: d, n: -1, v: p.v * (c === 'x' ? 1 : 0.5), len: 0 }); }); } continue; }
    let t = (p.at ?? 0) * b; for (const w of p.n.split(/[\s|]+/)) { if (!w) continue; const [names, len = '1'] = w.split('*') as [string, string?]; const L = Number(len) * b; if (names !== '-') for (const q of names.split('+')) out.push({ t, key: p.i, n: pitchOf(q) + (p.up ?? 0), v: p.v, len: L }); t += L; }
  }
  return out.sort((x, y) => x.t - y.t);
}
export class ScorePlayer {
  readonly notes: Note[]; private k = 0; private s = 0; private out: { c: AudioContext; g: GainNode; rv: ConvolverNode } | null = null; private live = new Set<AudioBufferSourceNode>();
  constructor(private score: Score, private vol = 0.5) { this.notes = notesOf(score); }
  private get way(): { c: AudioContext; g: GainNode; rv: ConvolverNode } | null { if (this.out) return this.out; const a = audio(); if (!a) return null; const g = a.c.createGain(); g.gain.value = this.vol; const rv = room(a.c, 1.7, 0.6); const send = a.c.createGain(); send.gain.value = 0.24; g.connect(a.music); g.connect(send); send.connect(rv); rv.connect(a.music); this.out = { c: a.c, g, rv }; return this.out; }
  /** Have every note drawn before it is needed. */
  warm(): void { const w = this.way; if (w) for (const n of this.notes) sample(w.c, n.n < 0 ? n.key : `${n.key}${Math.round(n.n / 5) * 5}`); }
  /** Call every frame with the second the film is at. */
  tick(t: number): void {
    const w = this.way; for (const l = this.score.sounds ?? []; this.s < l.length && l[this.s]![0] <= t; this.s++) if (t - l[this.s]![0] < 0.4) (sfx[l[this.s]![1]] as () => void)();
    for (; this.k < this.notes.length && this.notes[this.k]!.t < t + 0.13; this.k++) { const n = this.notes[this.k]!; if (!w || t - n.t > 0.2) continue; this.play(w, n, w.c.currentTime + Math.max(0, n.t - t)); }
  }
  private play(w: { c: AudioContext; g: GainNode }, n: Note, at: number): void {
    const base = Math.round(n.n / 5) * 5; const b = sample(w.c, n.n < 0 ? n.key : `${n.key}${base}`); if (!b) return; const s = w.c.createBufferSource(); s.buffer = b; const rate = n.n < 0 ? 1 : 2 ** ((n.n - base) / 12); s.playbackRate.value = rate; const g = w.c.createGain(); g.gain.setValueAtTime(n.v, at);
    if (n.len && n.len < b.duration / rate) { g.gain.setValueAtTime(n.v, at + n.len * 0.96); g.gain.linearRampToValueAtTime(0.0001, at + n.len * 0.96 + 0.16); } s.connect(g).connect(w.g); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; s.start(at); if (n.len) s.stop(at + n.len + 0.3);
  }
  to(t: number): void { this.k = this.notes.findIndex((n) => n.t >= t); if (this.k < 0) this.k = this.notes.length; const l = this.score.sounds ?? []; this.s = l.findIndex((x) => x[0] >= t); if (this.s < 0) this.s = l.length; }
  loud(v: number, secs = 0.4): void { const w = this.out; if (!w) return; const q = w.g.gain; const t = w.c.currentTime; q.cancelScheduledValues(t); q.setValueAtTime(q.value, t); q.linearRampToValueAtTime(v * this.vol, t + secs); }
  stop(): void { const w = this.out; this.k = this.notes.length; this.s = Infinity; if (!w) return; this.loud(0, 0.25); setTimeout(() => { for (const s of this.live) try { s.stop(); } catch { /* over already */ } this.live.clear(); w.g.disconnect(); w.rv.disconnect(); }, 320); this.out = null; }
}
