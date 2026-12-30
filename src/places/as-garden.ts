// The garden valley: blossom, koi, a garden of gravel she rakes herself, and a tiny train.
import { store } from '../store';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import { level, valley } from '../world/asia/garden/valley';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const v = valley(g, store.get().season); p.ground(level);
  p.each(() => v.glow.step());
};
export default code;
