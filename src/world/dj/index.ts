import type { Floor, Pulse, Sound } from '../../game/club';
import type { Place, World } from '../world';

// Small stand-ins until the DJ side is ready. Same names, same promises.
const BPM = 122; const COLS: Pulse['cols'][] = [['#ff5fae', '#7a6bff', '#5fe0ff'], ['#ffb14d', '#ff5f8f', '#a06bff'], ['#5fe0c8', '#5a8bff', '#ff8fd8']];
/** House music by itself. Here: only a silent beat that climbs and drops every 32 bars. */
export function startSound(_w: World, p: Place): Sound {
  const drops = new Set<() => void>(); let beat = 0; const out = { beat: 0, bar: 0, energy: 0.5, build: 0, cols: COLS[0]! };
  p.each((dt) => { const was = beat; beat += dt * BPM / 60; const b = beat % 128; out.beat = beat; out.bar = Math.floor(beat / 4); out.build = b > 112 ? (b - 112) / 16 : 0; out.energy = b < 48 ? 1 - b / 160 : b < 80 ? 0.45 : 0.55 + out.build * 0.3; out.cols = COLS[Math.floor(beat / 128) % 3]!; if (Math.floor(was / 128) !== Math.floor(beat / 128)) for (const f of drops) f(); });
  return { pulse: () => out, onDrop: (f) => { drops.add(f); return () => { drops.delete(f); }; }, stop: () => { drops.clear(); } };
}
/** She steps up as DJ. */
export function playSet(_w: World, _p: Place, _floor: Floor, _sound: Sound, done: () => void): void { done(); }
