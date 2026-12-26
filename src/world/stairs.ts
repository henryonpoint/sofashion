import { sfx } from '../audio/sfx';
import { trip } from '../game/subway';
import type { Part } from '../game/types';
import type { Fx } from './fx';
import { Person } from './person';
import type { Place, World } from './world';

/** The subway entrance on a street: she walks down out of sight and is at the station, or comes up from it. `at` is the middle of the `subway-entry` thing. */
export function subwayStairs(w: World, p: Place, at: [x: number, z: number], stop: string): void {
  const top = at[0] - 1.25; const END = 2.0; const door = p.def.arrive.subway!.at; let way = 0; let k = 0;
  const under = Person.ground; p.ground((x, z) => (way && x > top && Math.abs(z - at[1]) < 0.6 ? -(x - top) * 0.72 : under?.(x, z) ?? 0)); // call this after the place's own p.ground
  const step = (): void => { const m = w.me; const u = Math.min(1, k / 0.35); m.x = door[0] + k; m.z = door[1] + (at[1] - door[1]) * u; m.faceAngle(way > 0 ? 90 : -90); m.doll.pose = 'walk'; };
  p.on('down', () => { if (way) return; w.busy = true; way = 1; k = 0; sfx.pop(); });
  // Just arrived by train: walk up into the light.
  if (Math.hypot(w.me.x - door[0], w.me.z - door[1]) < 0.02) { way = -1; k = END; step(); }
  p.each((dt) => {
    if (!way) return; const m = w.me; k += way * dt * 1.35; if (way < 0) w.busy = true;
    if (k <= 0) { way = 0; m.put(door, -60); w.busy = false; return; }
    if (k >= END) { way = 0; k = 0; m.doll.pose = 'idle'; trip.at = stop; void w.go('subway.street'); return; }
    step();
  });
}
/** A cake or a bag of candy she is carrying out of a shop: the next place outside puts it in her hand. */
export const takeaway: { parts: Part[] | null; sc?: number } = { parts: null };
/** Outside the shop she still carries it, and through the next door too, for as long as she holds it. */
export function carryOn(p: Place, fx: Fx): void {
  const { parts, sc = 0.5 } = takeaway; takeaway.parts = null; takeaway.sc = undefined; if (!parts) return; let left = 1; fx.hold({ parts, sc }, 40, false); p.each(() => { left = fx.holds(parts); }); p.leave(() => { if (left > 0) { takeaway.parts = parts; takeaway.sc = sc; } });
}
