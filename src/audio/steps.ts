import type { GroundDef, Season } from '../game/types';
import type { Place } from '../world/world';
import { sfx, type Ground } from './sfx';

let far = 0; let lx = 0; let lz = 0;
/** Is this point on a painted piece of ground: a rectangle, an outline, or a ribbon of some width? */
function on(g: GroundDef, x: number, z: number): boolean {
  if (g.r) return x >= g.r[0] && z >= g.r[1] && x <= g.r[2] && z <= g.r[3]; const q = g.pts ?? []; let inside = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [ax = 0, az = 0] = q[i]!; const [bx = 0, bz = 0] = q[j]!;
    if (g.w) { if (!i) continue; const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1; const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); if (Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z) < g.w / 2) return true; }
    else if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}
/** What she is walking on: the topmost painted ground under her, or the floor of the room. */
export function groundAt(p: Place, x: number, z: number, season: Season): Ground {
  const d = p.def; if (d.room) return d.room.floorPat === 'planks' ? 'wood' : d.room.floorPat === 'plain' ? 'rug' : 'tile'; let c = '';
  for (const g of d.ground ?? []) if ((!g.season || g.season.includes(season)) && on(g, x, z)) c = g.water ? 'water' : g.c;
  if (/sand|water/.test(c)) return 'sand'; if (/grass/.test(c)) return season === 'winter' ? 'snow' : 'grass'; return 'stone';
}
/** Call every frame with where she is. A soft step every half metre or so. */
export function footsteps(p: Place, x: number, z: number, season: Season): void {
  const d = Math.hypot(x - lx, z - lz); lx = x; lz = z; if (d > 0.5) { far = 0; return; } if (!d) { far = 0.3; return; } far += d; if (far > 0.52) { far = 0; sfx.step(groundAt(p, x, z, season)); }
}
