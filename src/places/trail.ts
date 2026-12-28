import { store } from '../store';
import { plant } from '../world/ride/country';
import { Meadow } from '../world/ride/meadow';
import { Trail } from '../world/ride/trail';
import { Grass, Shade, Woods } from '../world/ride/woods';
import type { PlaceCode } from '../world/world';

/** Open country behind the stable, to ride through. */
const code: PlaceCode = async (w, p) => {
  const { season } = store.get(); const t = await Trail.make(w, p, (l) => new Shade(l), [0, 89], Math.PI); const { g, l, shade } = t; const land = new Meadow(g, l, season); const woods = new Woods(g, l, shade); plant(l, land, woods, season);
  land.done(); woods.done(); const grass = new Grass(g, l, season, land.c('grass'), land.c('grass2')); p.leave(() => shade.dispose());
  t.also(() => { shade.begin(); land.step(t.eye.x, t.eye.z); woods.step(t.eye); shade.end(); grass.step(t.eye); });
  t.begin();
};
export default code;
