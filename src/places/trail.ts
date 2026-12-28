import { store } from '../store';
import { glow, plant } from '../world/ride/country';
import { Pals } from '../world/ride/friend';
import { fun } from '../world/ride/fun';
import { Country } from '../world/ride/map';
import { Meadow } from '../world/ride/meadow';
import { Trail } from '../world/ride/trail';
import { Grass, Shade, Woods } from '../world/ride/woods';
import type { PlaceCode } from '../world/world';

/** Open country behind the stable, to ride through. */
const code: PlaceCode = async (w, p) => {
  const { season } = store.get(); const l = new Country(); const shade = new Shade(l); const t = await Trail.make(w, p, l, shade, [0, 89], Math.PI); const { g } = t; const land = new Meadow(g, l, season); const woods = new Woods(g, l, shade); const lights = plant(l, land, woods, season);
  land.done(); woods.done(); const grass = new Grass(g, l, season, land.c('grass'), land.c('grass2')); p.leave(() => shade.dispose());
  for (const at of lights) w.extraLamps.push({ at, col: '#ffcf8a', r: 5.5 });
  const shine = g.add(glow(l, lights));
  t.also(() => { shine.visible = store.get().time !== 'day'; shade.begin(); land.step(t.eye.x, t.eye.z); woods.step(t.eye); grass.step(t.eye); }); fun(t, season, { deer: (at) => g.fx.secret('trail-deer', at), star: (at) => g.fx.secret('trail-star', at) }); t.also(() => shade.end());
  t.begin(); new Pals(t);
};
export default code;
