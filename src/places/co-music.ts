import { sfx, tone } from '../audio/sfx';
import { hire, stay } from '../world/crew';
import { Class } from '../world/college/class';
import { compose, conduct, FLUTE, PLAYERS, sound, STAGE, STICK, VIOLIN } from '../world/college/music';
import { greet, staff } from '../world/college/staff';
import { detail } from '../world/lod';
import type { Person } from '../world/person';
import type { PlaceCode } from '../world/world';

/** The music room: four players on a small stage, a wall to write tunes on, a place for whoever conducts. */
const code: PlaceCode = (w, p) => {
  const c = new Class(w, p); const { fx } = c.g; const band: (Person | null)[] = [null, null, null, null];
  const SEAT = [['co-june', [-2.0, -2.15], 25], ['co-theo', [-1.05, -2.65], 8], ['co-noa', [0.05, -2.7], -8], ['co-ivy', [0.95, -3.75], -14]] as const; const HOLD = [null, FLUTE, VIOLIN, STICK];
  SEAT.forEach(([id, [x, z], face], i) => { void hire(w, p, id, [x, z], face).then((q) => { if (!q) return; band[i] = q; stay(q, [x, STAGE, z], face, 'hold'); detail(q.doll.group, false); const h = HOLD[i]; if (h) q.doll.give(c.g.make(h, null)); }).catch(() => { /* one player less */ }); });
  p.on('class:compose', () => c.run('compose', compose(() => band))); p.on('class:conduct', () => c.run('conduct', conduct(() => band)));
  staff(c, ['co-music', [2.6, -1.2], -10], []); greet(c, [['co-music', 'heart'], ['co-compose', 'co-conduct']]);
  // left alone, they practice, each a little on their own
  let wait = 3; let k = 0; p.each((dt) => { if (c.on || (wait -= dt) > 0) return; wait = 1.6 + (k % 3); const i = k++ % 4; const q = band[i]; if (!q) return; [0, 4, 7, 9].forEach((n, j) => { if (i !== 3 || j < 2) sound(i, n + (k % 2) * 5, 0.3, 0.3, j * 0.16); }); fx.burst([q.x, 1.72, q.z], { n: 3, up: 0.7, out: 0.2, fall: 0.3, size: 0.07, cols: [PLAYERS[i]!.col] }); });
  let n = 0; p.on('piano', () => { const l = [0, 4, 7, 12, 11, 7, 5, 9, 12, 14, 12, 7]; for (let j = 0; j < 3; j++) { const f = 261.63 * 2 ** (l[(n + j) % 12]! / 12); tone(f, f, 0.7, 0.08, 'triangle', j * 0.17); } n += 3; fx.burst([5.5, 1.3, 0.9], { n: 5, up: 0.9, out: 0.3, size: 0.08, cols: ['#e8b04a', '#8e2f4f', '#fff6e0'] }); if (n % 12 === 0) sfx.applause(); });
};
export default code;
