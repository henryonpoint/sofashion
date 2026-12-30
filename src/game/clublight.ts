/** The one place that keeps the lights of the club kind to the eyes. Everything bright and big goes through here: no strobe, ever. */
/** From dark to full takes at least this long, in seconds. */
export const GLIDE = 0.4;
/** After it began to get brighter, a light waits this long before it may do so again: well under two flashes a second. */
export const REST = 0.8;
/** Changes smaller than this are breathing, not a flash. */
export const SOFT = 0.1;
/** One big light. Ask for any brightness from 0 to 1 at any moment; `step` says how bright it may be now. */
export class Glow {
  private low: number; private since = REST; private up = false;
  constructor(public now = 0) { this.low = now; }
  step(want: number, dt: number, calm = false): number {
    const t = Math.min(1, Math.max(0, want)); const most = dt / (calm ? GLIDE * 6 : GLIDE); this.since += dt; let d = Math.min(most, Math.max(-most, (t - this.now) * Math.min(1, dt * 7)));
    if (d < 0) { if (this.up) { this.up = false; } this.now += d; this.low = Math.min(this.low, this.now); return this.now; }
    if (!this.up) { if (this.since < REST) d = Math.min(d, Math.max(0, this.low + SOFT * 0.5 - this.now)); else if (this.now + d > this.low + SOFT * 0.5) { this.up = true; this.since = 0; } }
    this.now += d; if (this.up) this.low = this.now; return this.now;
  }
}
/** How fast patterns may wander over floor, walls and screens: whole turns for each quarter note. At 128 beats a minute this is about half a turn a second. */
export const TURN = 0.25;
/** The heartbeat of the lights: up and down once every two beats, soft on both sides. 0 to 1. */
export const breath = (beat: number): number => 0.5 + 0.5 * Math.cos(beat * Math.PI);
