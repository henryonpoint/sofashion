import type { Season } from '../game/types';
import type { Place } from '../world/world';
import { sfx, type Ground } from './sfx';

let far = 0; let lx = 0; let lz = 0;
/** What she is walking on: the topmost painted ground under her, or the floor of the room. */
export function groundAt(p: Place, x: number, z: number, season: Season): Ground {
  const d = p.def; if (d.room) return d.room.floorPat === 'planks' ? 'wood' : d.room.floorPat === 'plain' ? 'rug' : 'tile'; let c = '';
  for (const g of d.ground ?? []) if (x >= g.r[0] && z >= g.r[1] && x <= g.r[2] && z <= g.r[3]) c = g.c;
  if (/sand/.test(c)) return 'sand'; if (/grass/.test(c)) return season === 'winter' ? 'snow' : 'grass'; return 'stone';
}
/** Call every frame with where she is. A soft step every half metre or so. */
export function footsteps(p: Place, x: number, z: number, season: Season): void {
  const d = Math.hypot(x - lx, z - lz); lx = x; lz = z; if (d > 0.5) { far = 0; return; } if (!d) { far = 0.3; return; } far += d; if (far > 0.52) { far = 0; sfx.step(groundAt(p, x, z, season)); }
}
