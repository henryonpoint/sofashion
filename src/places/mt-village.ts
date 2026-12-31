import { store } from '../store';
import { ground } from '../world/montana/village/land';
import { scene } from '../world/montana/village/scene';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const season = store.get().season; const v = scene(g, season); p.ground(ground); void w;
  p.each((_dt, t) => v.step(t));
};
export default code;
