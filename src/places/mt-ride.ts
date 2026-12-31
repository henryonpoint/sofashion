// The trail ride from the river ranch: along the water, over a log bridge, through the pines and up to a view.
import { store } from '../store';
import { build } from '../world/montana/ranch/country';
import { life } from '../world/montana/ranch/ridefun';
import { Valley } from '../world/montana/ranch/valley';
import { Pals } from '../world/ride/friend';
import { bloom } from '../world/ride/meadow';
import { Trail } from '../world/ride/trail';
import { Grass, Shade, Woods } from '../world/ride/woods';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = async (w, p) => {
  const { season } = store.get(); const l = new Valley(); const shade = new Shade(l); const t = await Trail.make(w, p, l, shade, [0, 84], Math.PI); const { g } = t; const woods = new Woods(g, l, shade); const { land, green } = build(g, l, woods, season); p.leave(() => shade.dispose());
  const grass = new Grass(g, l, season, ...green, { bloom, open: (x, z) => (z > 76 || Math.hypot(x + 62, z + 50) < 36 ? 0.25 : 0.9) });
  t.also(() => { shade.begin(); land.step(t.eye.x, t.eye.z); woods.step(t.eye); grass.step(t.eye); }); life(t, season); t.also(() => shade.end());
  t.begin(); new Pals(t);
};
export default code;
