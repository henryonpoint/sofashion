// The garden valley: blossom, koi, a garden of gravel she rakes herself, and a tiny train.
import { store } from '../store';
import { Kit } from '../world/campus/kit';
import type { PlaceCode } from '../world/world';
import { SandBed } from '../world/asia/garden/sand';
import { level, valley } from '../world/asia/garden/valley';
import { walks } from '../world/asia/garden/walks';

const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const season = store.get().season; const v = valley(k.g, season); p.ground(level); p.each(() => v.glow.step());
  const sand = new SandBed(k, season); p.on('rake', () => sand.start()); walks(k, v, season); // also: 'koi', 'tok', 'dango', 'train', 'home'
};
export default code;
