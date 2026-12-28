import { store } from '../store';
import { makeSea } from '../view/sea';
import { glow } from '../world/ride/country';
import { Pals } from '../world/ride/friend';
import { seaside } from '../world/ride/seaside';
import { build, HOME, line, Marks, Sand, Shore } from '../world/ride/shore';
import { Trail } from '../world/ride/trail';
import { Shade, Woods } from '../world/ride/woods';
import { around } from '../world/sky';
import type { PlaceCode } from '../world/world';

/** A long empty beach to ride along, at the edge of the water and in it. */
const code: PlaceCode = async (w, p) => {
  const { season } = store.get(); const winter = season === 'winter'; const l = new Shore(); const shade = new Shade(l); const t = await Trail.make(w, p, l, shade, [HOME[0], line(HOME[0]) + 6.5], -Math.PI / 2 - 0.5); const { g } = t; around.open = [0.22, 0.78]; around.sun = 52;
  const land = new Sand(g, l, season); const woods = new Woods(g, l, shade); const lights = build(l, land, woods, season); land.done(); woods.done(); p.leave(() => shade.dispose());
  const sea = g.add(makeSea(0, 190, 520, winter ? '#a9d9e2' : '#8ce6da', winter ? '#5f93bf' : '#3aa5dc', 1)); g.keep(sea.material);
  for (const at of lights) w.extraLamps.push({ at, col: '#ffcf8a', r: 5.5 }); const shine = g.add(glow(l, lights));
  const marks = new Marks(g, l); t.onHoof = (x, z, a, on, k) => { if (on === 'sand' || on === 'water') marks.add(x, z, a, on === 'water', k); };
  t.also((dt) => { shine.visible = store.get().time !== 'day'; shade.begin(); land.step(t.eye.x, t.eye.z); woods.step(t.eye); marks.step(dt); });
  // Rings where a horse stands in the water.
  let ring = 0; t.also((dt) => { if ((ring -= dt) > 0) return; ring = 0.7; for (const [s, k] of [[t.s, t.horse.size] as const, ...(t.pals?.l ?? []).map((q) => [q.s, q.h.size] as const)]) if (l.wet(s.x, s.z) > 0.18) marks.add(s.x, s.z, 0, true, 1.5 * k); }); seaside(t, season, (at) => g.fx.secret('shore-arch', at)); t.also(() => shade.end());
  t.begin(); new Pals(t);
};
export default code;
