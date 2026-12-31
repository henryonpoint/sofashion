// Bison valley: a wide golden valley full of wild animals. A path with a lookout, a safari in an old yellow bus, a long lens, an album, and a canyon with a waterfall.
import { Play } from '../world/play';
import { valley } from '../world/montana/valley/land';
import { Valley } from '../world/montana/valley/wild';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const v = valley(g); v.meadow.look(0, -27, 46); const wild = new Valley(g); (window as unknown as { wild: Valley }).wild = wild;
  p.each((dt) => { v.water.step(dt); wild.step(dt, performance.now() / 1000); if (!w.focus) v.meadow.look(w.me.x, -27, 46); });
};
export default code;
