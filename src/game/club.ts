/** The big dance club. Every set is a good set: they are only counted, and the club gets grander. */
export interface Fame { id: string; name: string; need: number }
export const FAME: readonly Fame[] = [{ id: 'new', name: 'New DJ', need: 0 }, { id: 'resident', name: 'House DJ', need: 3 }, { id: 'headliner', name: 'Headliner', need: 8 }, { id: 'legend', name: 'Superstar', need: 16 }];
export const fameOf = (sets: number, free = false): number => (free ? FAME.length - 1 : FAME.reduce((n, t, i) => (sets >= t.need ? i : n), 0));
/** What the last set made her, if it was something new. */
export const famed = (before: number, after: number): Fame | null => { const l = fameOf(after); return l > fameOf(before) ? FAME[l]! : null; };
/** The music as the room feels it, asked every frame. `beat` counts quarter notes and goes on smoothly; `energy` 0 to 1 is how wild it is; `build` 0 to 1 climbs before a drop. */
export interface Pulse { beat: number; bar: number; energy: number; build: number; /** Colors of the song. */ cols: readonly [string, string, string] }
/** What the music side gives the room. */
export interface Sound { pulse(): Pulse; /** The great moment. Returns how to stop listening. */ onDrop(f: () => void): () => void; stop(): void }
/** What the room gives the DJ. Everything is calm by itself when nobody asks. */
export interface Floor { /** All arms up for some seconds. */ hands(secs: number): void; jump(secs: number): void; wave(): void; /** Phone lights in the dark, 0 or 1. */ lights(on: boolean): void; clap(secs: number): void; confetti(): void; smoke(): void; beams(look: number): void; screen(look: number): void; /** Everybody puts headphones on: a silent disco. */ headphones(on: boolean): void; /** Golden evening light, whatever the time of day is; null follows the day again. */ gold(on: boolean | null): void }
