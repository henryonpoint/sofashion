import { AREAS, areaOf } from '../../data/travel';
import { HOMES } from '../../game/homes';
import type { Place, World } from '../world';
import { setOff } from './trip';

/** The outdoor place to park at for `to`: a shop's part of town, or where the door of a home is. The campus has no cars: she parks downtown and walks in under the arch. */
export const parkFor = (to: string): string => { const a = areaOf(to); if (a === 'campus') return 'street'; if (a !== 'home') return a; const h = HOMES.find((q) => q.id === to); return h?.sisters ? parkFor('sorority') : (h?.door ?? 'street').split('.')[0]!; };
/** Whether she can get there by car from here: another part of the same country. */
export const canDrive = (here: string, to: string): boolean => { const [a, b] = [parkFor(here), parkFor(to)]; const city = (id: string): string => AREAS.find((q) => q.to === id)?.city ?? ''; return a !== b && city(a) === city(b); };
/** What she drives there for, once parked: a shop or one of her homes. */
let then = '';
/** Drives to the part of town `to` is in; from the car she walks on and goes in. */
export function driveTo(w: World, to: string): void { const stop = parkFor(to); then = stop === to ? '' : to; setOff(w, { to: stop }); }
/** On arrival. Whoever stops somewhere else on the way has changed her mind. */
export function goIn(w: World, p: Place, came: boolean): void {
  const id = p.def.id; if (id === 'drive' || id === 'fr-drive') return; const to = then; then = ''; if (!to || !came || parkFor(to) !== id) return;
  const [, id2] = (HOMES.find((h) => h.id === to)?.door ?? '').split('.'); const door = p.def.taps.find((q) => q.act.split(/[:.]/)[1] === to || q.id === id2 || q.id === to); const at = door?.stand; const enter = (): void => { void w.go(id2 ? `${to}.door` : to); };
  let t = 0; let off = false; p.each((dt) => { if (off || w.busy) return; if (w.me.walking) { off = true; return; } if ((t += dt) < 0.9) return; off = true; if (at) w.me.go(p.grid, at, enter); else enter(); });
}
