/** One audio engine for sounds and music. It starts at the first touch, obeys the phone's silent switch and stops in the background. */
let ctx: AudioContext | null = null;
let touched = false;
const wait = new Set<() => void>();
let fx: GainNode | null = null; let song: GainNode | null = null;

/** A soft little room for both sounds and music to ring in. */
export function room(c: BaseAudioContext, secs = 1.1, dark = 0.55): ConvolverNode {
  const n = Math.floor(c.sampleRate * secs); const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; const k = dark + (1 - dark) * 0 + t * 0.35; y += (Math.random() * 2 - 1 - y) * (1 - Math.min(0.95, k)); d[i] = y * (1 - t) ** 3.2 * Math.min(1, i / 300) * 0.9; } }
  const v = c.createConvolver(); v.normalize = true; v.buffer = b; return v;
}
/** Null until the first touch, or if the phone has no sound. */
export function audio(): { c: AudioContext; fx: GainNode; music: GainNode } | null {
  if (!touched) return null;
  if (!ctx) {
    // On iPhones this makes the game obey the silent switch.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    try { if (nav.audioSession) nav.audioSession.type = 'ambient'; } catch { /* older phones */ }
    try { ctx = new AudioContext(); } catch { return null; }
    // A gentle limit at the end, so many sounds together never crackle.
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 10; lim.attack.value = 0.003; lim.release.value = 0.18; lim.connect(ctx.destination);
    fx = ctx.createGain(); song = ctx.createGain(); const send = ctx.createGain(); const rv = room(ctx); send.gain.value = 0.22; fx.connect(lim); fx.connect(send); send.connect(rv); rv.connect(lim); song.connect(lim);
  }
  if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => { /* the next touch tries again */ });
  return { c: ctx, fx: fx!, music: song! };
}
/** Run once sound is allowed to start. */
export const whenTouched = (f: () => void): void => { if (touched) f(); else wait.add(f); };
const touch = (): void => { touched = true; const l = [...wait]; wait.clear(); for (const f of l) f(); if (ctx && ctx.state !== 'running') audio(); };
if (typeof document !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'keydown'] as const) addEventListener(e, touch, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => { /* fine */ }); });
}
