import type { Place, World } from '../world';
import { Day } from './day';
import { mascot } from './mascot';
import { play } from './play';
import { paint, snacks, stands } from './seats';
import { show } from './show';
import { band, cheer } from './squad';

/** Game day at Maple Hill: everything that moves on the field. Loaded a moment after she has arrived. */
export function start(w: World, p: Place): void { const d = new Day(w, p); play(d); cheer(d); band(d); mascot(d); stands(d); paint(d); snacks(d); show(d); if (import.meta.env.DEV) Object.assign(window, { day: d }); }
