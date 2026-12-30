import type { Club, Side } from './club';
import { STEMS, type Shout, type Stem, type Track } from './club-synth';

/** How long one record is the main one, in bars. */
export const VISIT = 24;
type Move = { bar: number; do: 'next' | 'fade' | 'off' | 'on' | 'hold' | 'let' | 'hit' | 'clean'; stems?: Stem[]; hit?: Shout };
/** What a good DJ does with one record: let it in, let it breathe, take the floor away, build up, drop, and bring the next one. */
export const PLAN: readonly Move[] = [
  { bar: 0, do: 'fade' }, { bar: 4, do: 'clean' }, { bar: 7, do: 'off', stems: ['drums', 'bass'] }, { bar: 9, do: 'on', stems: ['bass'] }, { bar: 9.75, do: 'hold' }, { bar: 11.9, do: 'let' },
  { bar: 14, do: 'hit', hit: 'trumpet' }, { bar: 16, do: 'off', stems: ['voice', 'lead'] }, { bar: 17.75, do: 'hit', hit: 'toms' }, { bar: 18, do: 'on', stems: ['voice', 'lead'] }, { bar: 19, do: 'next' }, { bar: 21, do: 'hit', hit: 'choir' }, { bar: 22, do: 'off', stems: ['voice'] },
];
/** Plays the desk by itself, and well. The room hears it when nobody stands there, and it is her helper when she only wants to enjoy it. */
export class Auto {
  /** Bars since this record became the main one. */ at = 4; private last = 0; private i: number; private gliding: { to: number; bars: number } | null = null; private ready = false;
  /** Called with what it is doing, so her hands can do it too. */ onMove: ((m: Move['do'], hit?: Shout) => void) | null = null;
  constructor(private club: Club, private next: () => Track) { this.last = club.beat() / 4; this.i = PLAN.findIndex((m) => m.bar >= this.at); }
  private get other(): Side { return this.club.front ? 0 : 1; }
  step(): void {
    const c = this.club; const now = c.beat() / 4; const d = Math.max(0, Math.min(1, now - this.last)); this.last = now; const front = c.front;
    if (c.filter) c.turn(Math.abs(c.filter) < 0.02 ? 0 : c.filter * 0.96);
    if (this.gliding) { const g = this.gliding; const s = Math.sign(g.to - c.fade); const x = c.fade + s * 2 * d / g.bars; c.cross(s > 0 ? Math.min(g.to, x) : Math.max(g.to, x)); if (c.fade === g.to) this.gliding = null; }
    this.at += d;
    if (this.at >= VISIT) { if (!this.ready) { this.at = VISIT - 4; return; } this.at -= VISIT; this.i = 0; }
    for (; this.i < PLAN.length && PLAN[this.i]!.bar <= this.at; this.i++) {
      const m = PLAN[this.i]!; this.onMove?.(m.do, m.hit);
      if (m.do === 'fade') { this.ready = false; const o = this.other; for (const s of STEMS) c.part(o, s, true); this.gliding = { to: o ? 1 : -1, bars: 4 }; }
      if (m.do === 'clean') for (const side of [0, 1] as const) for (const s of STEMS) c.part(side, s, true);
      if (m.do === 'off' || m.do === 'on') for (const s of m.stems!) c.part(front, s, m.do === 'on');
      if (m.do === 'hold') c.hold(true); if (m.do === 'let') c.hold(false); if (m.do === 'hit') c.hit(m.hit!);
      if (m.do === 'next') void c.load(this.other, this.next()).then(() => { this.ready = true; }, () => { this.ready = true; });
    }
  }
  /** Hands off: whatever it had begun is finished in a good way. */
  leave(): void { const c = this.club; if (c.holding) c.hold(false); this.gliding = null; for (const side of [0, 1] as const) for (const s of STEMS) c.part(side, s, true); c.cross(c.front ? 1 : -1); }
}
