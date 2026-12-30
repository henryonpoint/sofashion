// The hot springs in the hills: a robe, a foot bath with friends, the big steaming pool, cold milk, a massage chair and table tennis.
import { store } from '../store';
import { Kit } from '../world/campus/kit';
import type { PlaceCode } from '../world/world';
import { bayFolk } from '../world/asia/folk';
import { baths } from '../world/asia/garden/baths';
import { Bathers, footBath, hotPool, massage, milk, pingpong, robes } from '../world/asia/garden/onsen';
import { noShoes } from '../world/asia/garden/inside';
import { robe } from '../world/asia/garden/robe';

const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const { season } = store.get(); const b = baths(k.g, season); p.each(() => b.glow.step()); const all = new Bathers(k);
  robes(k, all); footBath(k, all, b.foot); hotPool(k, all, b.ripple); milk(k); massage(k); pingpong(k); // 'robe', 'foot', 'pool', 'milk', 'chair', 'pingpong'
  const { look } = bayFolk(season, { spot: 'garden', guy: true, old: true }); k.g.join(look, noShoes(robe(true, 1)), [-4.15, -2.3], 10, (q) => q.sit([-4.15, 0.46, -2.62], 10)); // a guest who rests after his bath
};
export default code;
