/** Every sound is made here from simple tones. Nothing is downloaded. */
let ctx: AudioContext | null = null;
let on = true;
export const setSound = (v: boolean): void => { on = v; };

function ready(): AudioContext | null {
  if (!on) return null;
  if (!ctx) {
    // On iPhones this makes the game obey the silent switch.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    try { if (nav.audioSession) nav.audioSession.type = 'ambient'; } catch { /* older phones */ }
    try { ctx = new AudioContext(); } catch { return null; }
  }
  if (ctx.state !== 'running') void ctx.resume();
  return ctx;
}
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });

function tone(f0: number, f1: number, len: number, vol = 0.16, type: OscillatorType = 'sine', wait = 0): void {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + wait;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
const scale = [523, 587, 659, 784, 880, 1047];
export const sfx = {
  tap: (): void => tone(620, 900, 0.07, 0.09),
  pop: (): void => { tone(340, 760, 0.09, 0.18); tone(900, 1250, 0.06, 0.05, 'triangle', 0.04); },
  sparkle: (): void => { [2, 4, 5].forEach((n, i) => tone(scale[n]! * 2, scale[n]! * 2, 0.28, 0.06, 'triangle', i * 0.06)); },
  shuffle: (): void => { scale.forEach((f, i) => tone(f, f * 1.01, 0.2, 0.08, 'triangle', i * 0.05)); },
  giggle: (): void => { [0, 1, 2, 3].forEach((i) => tone(760 - i * 40, 980 - i * 50, 0.075, 0.09, 'triangle', i * 0.095)); },
  undo: (): void => tone(700, 380, 0.11, 0.1),
};
