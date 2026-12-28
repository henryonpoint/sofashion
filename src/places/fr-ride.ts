import { store } from '../store';
import { build, Vale } from '../world/france/vale';
import { life } from '../world/france/vale-fun';
import { Pals } from '../world/ride/friend';
import { bloom } from '../world/ride/meadow';
import { Trail } from '../world/ride/trail';
import { Grass, Shade, Woods } from '../world/ride/woods';
import type { PlaceCode } from '../world/world';

/** Through lavender and sunflowers, behind the French farm. */
const code: PlaceCode = async (w, p) => {
  const { season } = store.get(); const l = new Vale(); const shade = new Shade(l); const t = await Trail.make(w, p, l, shade, [0, 80], Math.PI); const { g } = t; const woods = new Woods(g, l, shade); const { land, rows } = build(g, l, woods, season); p.leave(() => shade.dispose());
  const grass = new Grass(g, l, season, land.c('grass'), land.c('grass2'), { bloom, open: (_x, z) => (z > 62 ? 0.2 : 0.9) });
  t.also(() => { shade.begin(); land.step(t.eye.x, t.eye.z); woods.step(t.eye); grass.step(t.eye); for (const r of rows) r.step(t.eye); }); life(t, season, (at) => g.fx.secret('fr-mill', at)); t.also(() => shade.end());
  t.begin(); new Pals(t);
};
export default code;
