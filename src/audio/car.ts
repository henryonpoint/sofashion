import type { CarLook } from '../game/cars';
import { audio } from './engine';
import { soundOn, tone } from './sfx';

/** Everything a car says: a soft hum that follows its speed, horns, doors, the roof, grass under the wheels, the turn signal. All of it obeys the sound switch. */
interface Hum { c: AudioContext; low: OscillatorNode; mid: OscillatorNode; soft: BiquadFilterNode; out: GainNode; air: GainNode; wind: BiquadFilterNode; grass: GainNode; noise: AudioBufferSourceNode; seen: number; v: number; push: number; timer: ReturnType<typeof setInterval> }
let hum: Hum | null = null; let hiss: AudioBuffer | null = null;
function noise(c: AudioContext): AudioBuffer { if (hiss && hiss.sampleRate === c.sampleRate) return hiss; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { y += (Math.random() * 2 - 1 - y) * 0.45; d[i] = y; } return (hiss = b); }
function start(c: AudioContext, fx: GainNode): Hum {
  const out = c.createGain(); out.gain.value = 0; const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 260; soft.Q.value = 0.3; const low = c.createOscillator(); low.type = 'triangle'; low.frequency.value = 70; const mid = c.createOscillator(); mid.type = 'sine'; mid.frequency.value = 140; const m = c.createGain(); m.gain.value = 0.42; low.connect(soft); mid.connect(m).connect(soft); soft.connect(out).connect(fx);
  const src = c.createBufferSource(); src.buffer = noise(c); src.loop = true; const wind = c.createBiquadFilter(); wind.type = 'bandpass'; wind.Q.value = 0.5; wind.frequency.value = 500; const air = c.createGain(); air.gain.value = 0; src.connect(wind).connect(air).connect(fx); const leaf = c.createBiquadFilter(); leaf.type = 'bandpass'; leaf.frequency.value = 2300; leaf.Q.value = 0.8; const grass = c.createGain(); grass.gain.value = 0; src.connect(leaf).connect(grass).connect(fx); low.start(); mid.start(); src.start();
  // If nobody calls for a moment (she left, or the game is paused) it goes quiet by itself.
  const h: Hum = { c, low, mid, soft, out, air, wind, grass, noise: src, seen: performance.now(), v: 0, push: 0, timer: setInterval(() => { if (performance.now() - h.seen > 350 || !soundOn()) quiet(); }, 200) }; return h;
}
/** Stops the hum and frees everything. Call it when she gets out; it also stops by itself when `drive` is no longer called. */
export function quiet(): void { const h = hum; if (!h) return; hum = null; clearInterval(h.timer); const t = h.c.currentTime; for (const g of [h.out, h.air, h.grass]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.07); } for (const s of [h.low, h.mid, h.noise]) s.stop(t + 0.5); h.low.onended = () => { h.out.disconnect(); h.air.disconnect(); h.grass.disconnect(); }; }
/**
 * Call every frame while she drives: speed in m/s, the car's top speed, and what it is. It is loudest while picking up speed and sinks to almost nothing at an even pace, so it never drones; standing still it is silent.
 * `kind`: 'volt' sings very softly and higher, 'scooter' purrs. `grass`: the wheels are off the road.
 */
export function drive(v: number, top: number, kind = '', grass = false): void {
  const now = performance.now(); const s = Math.abs(v); if (!soundOn()) { quiet(); return; } if (!hum) { if (s < 0.3) return; const a = audio(); if (!a || a.c.state !== 'running') return; hum = start(a.c, a.fx); }
  const h = hum; const dt = Math.min(0.1, Math.max(0.001, (now - h.seen) / 1000)); h.seen = now; const acc = Math.max(0, (s - h.v) / dt); h.v = s; h.push += (Math.min(1, acc / 3.5) - h.push) * Math.min(1, dt * 3); const k = Math.min(1, s / Math.max(1, top)); const t = h.c.currentTime; const to = (p: AudioParam, x: number, q = 0.09): void => { p.setTargetAtTime(x, t, q); };
  // Three soft gears, so the note rises and settles instead of climbing for ever.
  const gear = kind === 'volt' ? k * 1.4 : k < 0.3 ? k / 0.3 * 0.8 : k < 0.62 ? 0.35 + (k - 0.3) / 0.32 * 0.6 : 0.5 + (k - 0.62) / 0.38 * 0.5; const f = kind === 'volt' ? 170 + gear * 150 : kind === 'scooter' ? 92 + gear * 62 : 56 + gear * 40; const on = Math.min(1, s / 1.2); const small = kind === 'volt' ? 0.35 : 1;
  to(h.low.frequency, f, 0.16); to(h.mid.frequency, f * 2.005, 0.16); to(h.soft.frequency, 190 + gear * 190 + h.push * 220, 0.15); to(h.out.gain, on * small * (0.013 + h.push * 0.075), 0.14); to(h.wind.frequency, 320 + k * 620, 0.2); to(h.air.gain, on * k * k * 0.030, 0.2); to(h.grass.gain, grass ? on * (0.02 + k * 0.05) * (0.75 + 0.25 * Math.sin(now * 0.021)) : 0, 0.06);
}

type Out = { c: AudioContext; fx: GainNode; t: number };
const ready = (): Out | null => { if (!soundOn()) return null; const a = audio(); return a ? { c: a.c, fx: a.fx, t: a.c.currentTime + 0.005 } : null; };
/** One note of a horn: several waves through a round filter, with a soft start and end. */
function blow(a: Out, f: number, wait: number, len: number, vol: number, o: { type?: OscillatorType; lp?: number; bend?: number; wob?: number } = {}): void {
  const { c } = a; const t = a.t + wait; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.018); g.gain.setValueAtTime(vol * 0.9, t + Math.max(0.03, len - 0.07)); g.gain.linearRampToValueAtTime(0, t + len); const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp ?? 1800; q.Q.value = 0.6; q.connect(g).connect(a.fx); const all: AudioScheduledSourceNode[] = [];
  for (const [k, v] of [[1, 0.7], [1.004, 0.4]] as const) { const s = c.createOscillator(); s.type = o.type ?? 'square'; s.frequency.setValueAtTime(f * k * (o.bend ?? 1), t); s.frequency.exponentialRampToValueAtTime(f * k, t + 0.05); const w = c.createGain(); w.gain.value = v; if (o.wob) { const l = c.createOscillator(); l.frequency.value = 6; const d = c.createGain(); d.gain.value = o.wob; l.connect(d).connect(s.frequency); all.push(l); } s.connect(w).connect(q); all.push(s); }
  for (const s of all) { s.start(t); s.stop(t + len + 0.03); } all[all.length - 1]!.onended = () => { g.disconnect(); };
}
function rush(a: Out, f0: number, f1: number, wait: number, len: number, vol: number, q = 1): void { const { c } = a; const t = a.t + wait; const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.03, len * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(a.fx); s.start(t, Math.random()); s.stop(t + len + 0.02); s.onended = () => { g.disconnect(); }; }

let last = 0;
/** Her horn. Tapping very fast does not pile up. */
export function horn(kind: CarLook['horn'] = 'beep'): void {
  const now = performance.now(); if (now - last < 110) return; const a = ready(); if (!a) return; last = now;
  if (kind === 'toot') { blow(a, 233, 0, 0.16, 0.07, { type: 'sawtooth', lp: 1300, bend: 0.9 }); blow(a, 311, 0.20, 0.34, 0.075, { type: 'sawtooth', lp: 1300, bend: 0.9 }); }
  else if (kind === 'melody') [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((f, i) => blow(a, f, i * 0.13, i === 4 ? 0.34 : 0.115, 0.045, { lp: 2400 }));
  else if (kind === 'duck') for (const w of [0, 0.2]) { const { c } = a; const t = a.t + w; const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(330, t); s.frequency.linearRampToValueAtTime(395, t + 0.04); s.frequency.linearRampToValueAtTime(265, t + 0.15); const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 3.4; b.frequency.setValueAtTime(850, t); b.frequency.linearRampToValueAtTime(1500, t + 0.05); b.frequency.linearRampToValueAtTime(900, t + 0.15); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.28, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.17); s.connect(b).connect(g).connect(a.fx); s.start(t); s.stop(t + 0.19); s.onended = () => { g.disconnect(); }; }
  else if (kind === 'bell') for (const [i, f] of [1568, 1568, 2093].entries()) for (const [k, v] of [[1, 0.075], [2.76, 0.02]] as const) tone(f * k, f * k * 0.999, i === 2 ? 0.9 : 0.4, v, 'sine', i * 0.11);
  else if (kind === 'french') { blow(a, 392, 0, 0.2, 0.05, { lp: 1500, bend: 0.97 }); blow(a, 494, 0, 0.2, 0.035, { lp: 1500, bend: 0.97 }); blow(a, 294, 0.24, 0.36, 0.055, { lp: 1400, bend: 1.03 }); blow(a, 370, 0.24, 0.36, 0.035, { lp: 1400, bend: 1.03 }); }
  else { blow(a, 440, 0, 0.12, 0.05, { lp: 1700 }); blow(a, 554.4, 0, 0.12, 0.04, { lp: 1700 }); blow(a, 440, 0.17, 0.22, 0.055, { lp: 1700 }); blow(a, 554.4, 0.17, 0.22, 0.045, { lp: 1700 }); }
}
/** A solid, soft car door. */
export function door(shut = true): void { const a = ready(); if (!a) return; if (shut) { rush(a, 700, 260, 0, 0.13, 0.20, 0.7); tone(105, 58, 0.16, 0.20, 'sine', 0.01); rush(a, 2300, 1600, 0.035, 0.04, 0.07, 2); } else { rush(a, 1900, 2500, 0, 0.04, 0.09, 2.5); rush(a, 500, 900, 0.05, 0.16, 0.05, 0.8); } }
/** The roof folding down or up: about a second of quiet motor, a flap of cloth and a click. */
export function roof(down = true): void { const a = ready(); if (!a) return; const { c, t } = a; const s = c.createOscillator(); s.type = 'triangle'; s.frequency.setValueAtTime(down ? 215 : 185, t); s.frequency.linearRampToValueAtTime(down ? 180 : 225, t + 0.95); const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 620; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.08); g.gain.setValueAtTime(0.035, t + 0.88); g.gain.linearRampToValueAtTime(0, t + 1.0); s.connect(q).connect(g).connect(a.fx); s.start(t); s.stop(t + 1.05); s.onended = () => { g.disconnect(); }; rush(a, 480, 1100, 0.25, 0.55, 0.05, 0.6); rush(a, 1800, 1200, 1.0, 0.05, 0.10, 2); tone(160, 95, 0.09, 0.09, 'sine', 1.0); }
/** The turn signal: `on` is the higher tick. Call it whenever the light changes. */
export function tick(on = true): void { const a = ready(); if (!a) return; rush(a, on ? 2900 : 2100, on ? 2500 : 1800, 0, 0.022, 0.07, 3); }
/** A seat belt clicking shut. */
export function belt(): void { const a = ready(); if (!a) return; rush(a, 900, 1500, 0, 0.12, 0.03, 0.8); rush(a, 3200, 2400, 0.15, 0.03, 0.12, 2.5); tone(880, 620, 0.05, 0.03, 'triangle', 0.155); }
