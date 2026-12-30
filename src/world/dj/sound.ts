import { audio } from '../../audio/engine';
import { music } from '../../audio/music';
import { Club, type Air } from '../../audio/club';
import { Auto } from '../../audio/club-auto';
import { recordOf } from '../../audio/club-mix';
import type { Track } from '../../audio/club-synth';
import { TRACKS } from '../../audio/club-tracks';
import type { Pulse, Sound } from '../../game/club';
import { store } from '../../store';
import type { Place } from '../world';

/** The house music of the club: it mixes itself until she takes over. Without any sound on the device the beat goes on in silence. */
export class ClubSound implements Sound {
  /** Colors of a special evening, instead of the record's. */ tint: readonly [string, string, string] | null = null;
  club: Club; auto: Auto | null = null; /** Which track she is mixing with right now is up to her. */ private deck: Track[] = []; private subs = new Set<() => void>(); private over = false; private seen = { beat: 0, at: 0 }; private slip = 0; private now: Pulse = { beat: 0, bar: 0, energy: 0.5, build: 0, cols: TRACKS[0]!.cols }; private air: Air = 'open';
  constructor() { music.rest(true); this.club = this.make(0); this.open(TRACKS[Math.floor(Math.random() * TRACKS.length)]!); this.auto = new Auto(this.club, this.next); }
  private make(beat: number): Club { const a = audio(); if (a) return new Club(a.c, a.music, a.fx, beat); const q = new OfflineAudioContext(1, 128, 44100); return new Club(q, q.destination, q.destination, beat, false, true); }
  private open(t: Track): void { this.club.fade = -1; void this.club.load(0, t); }
  /** Every record once before one comes again; her own are among them. */
  next = (): Track => { const on = this.club.decks.map((d) => d.track?.id); if (!this.deck.length) this.deck = [...TRACKS, ...store.get().mixes.map(recordOf)].sort(() => Math.random() - 0.5); const i = Math.max(0, this.deck.findIndex((t) => !on.includes(t.id))); return this.deck.splice(i, 1)[0] ?? TRACKS[0]!; };
  /** Somebody stands at the desk, or it plays alone. */
  hands(free: boolean): void { this.auto?.leave(); this.auto = free ? new Auto(this.club, this.next) : null; }
  through(a: Air, secs?: number): void { this.air = a; this.club.through(a, secs); }
  step(dt: number): void {
    if (this.over) return;
    if (this.club.silent && audio()) { const old = this.club; const free = !!this.auto; const beat = this.now.beat; this.club = this.make(beat); this.club.fade = old.fade; if (this.air !== 'open') this.club.through(this.air); old.decks.forEach((d, i) => { if (d.track) void this.club.load(i as 0 | 1, d.track); }); for (const f of this.subs) this.club.onDrop(f); old.stop(0); this.auto = free ? new Auto(this.club, this.next) : null; }
    const s = store.get(); this.club.switches(s.music, s.sound); this.auto?.step(); this.club.step(dt);
    // The clock of the sound may stand still for a while, after a phone call for example: the room dances on and then finds back into step.
    const at = performance.now() / 1000; const c = this.club; let b: number; const still = !c.silent && c.c.state !== 'running'; if (still) b = this.seen.beat + (this.seen.at ? Math.min(0.1, at - this.seen.at) : 0) * 124 / 60; else { const q = c.beat(); const off = this.seen.beat - q; if (this.seen.at && Math.abs(off - this.slip) > 1) { const bars = Math.round((off - this.slip) / 4); if (bars > 0) c.skip(bars); this.slip = this.seen.beat - c.beat(); } b = c.beat() + this.slip; this.slip *= Math.exp(-dt * 2); }
    b = Math.max(b, this.seen.at ? this.seen.beat : -1e9); this.seen = { beat: b, at }; const f = c.decks[c.front].track ?? c.decks[c.front ? 0 : 1].track; this.now = { beat: b, bar: Math.floor(b / 4), energy: c.energy, build: c.build, cols: this.tint ?? f?.cols ?? this.now.cols };
  }
  pulse(): Pulse { return this.now; }
  onDrop(f: () => void): () => void { this.subs.add(f); const off = this.club.onDrop(f); return () => { this.subs.delete(f); off(); this.club.offDrop(f); }; }
  stop(): void { if (this.over) return; this.over = true; this.auto = null; this.club.stop(); this.subs.clear(); music.rest(false); }
}
/** One for the whole visit; it steps before everything else in the room. */
export function startSound(p: Place): ClubSound { const s = new ClubSound(); p.each((dt) => s.step(dt)); p.leave(() => s.stop()); return s; }
