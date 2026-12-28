import { tone } from '../../audio/sfx';
import type { CarLook } from '../../game/cars';

/** A short honk for each horn. Never loud: these are heard many times in a row. */
export function honk(kind: CarLook['horn']): void {
  const n = (f: number, at: number, len = 0.16, vol = 0.075, type: OscillatorType = 'triangle', to = f): void => tone(f, to, len, vol, type, at);
  if (kind === 'beep') { for (const at of [0, 0.17]) { n(466, at, 0.12); n(587, at, 0.12, 0.05, 'square'); } }
  else if (kind === 'toot') { n(233, 0, 0.42, 0.1); n(294, 0.01, 0.42, 0.08); n(349, 0.02, 0.4, 0.06); }
  else if (kind === 'melody') { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { n(f, i * 0.12, 0.15, 0.075); n(f / 2, i * 0.12, 0.13, 0.04, 'square'); }); }
  else if (kind === 'duck') { for (const at of [0, 0.2]) { n(340, at, 0.15, 0.085, 'sawtooth', 250); n(520, at, 0.1, 0.04, 'square', 360); } }
  else if (kind === 'bell') { for (const at of [0, 0.13, 0.42]) { n(1568, at, 0.5, 0.05, 'sine'); n(3140, at, 0.25, 0.02, 'sine'); } }
  else { n(392, 0, 0.2); n(494, 0.01, 0.2, 0.05); n(330, 0.24, 0.42); n(415, 0.25, 0.42, 0.05); }
}
