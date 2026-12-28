import type { StopDef } from '../../../game/roads';
import type { Company } from '../along';
import type { Driving } from '../index';
import { movie } from './movie';
import { snack } from './snack';
import { wash } from './wash';

/** Puts up every stop this map has. Loaded after the drive has begun, so the road is there first. */
export function stops(d: Driving, c: Company): void { const by = (act: string): StopDef | undefined => d.map.stops.find((s) => s.act === act); const [a, b, m] = [by('snack'), by('wash'), by('movie')]; if (a) snack(d, c, a); if (b) wash(d, c, b); if (m) movie(d, c, m); }
