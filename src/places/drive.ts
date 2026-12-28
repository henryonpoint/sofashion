import map from '../data/roads/home.json';
import type { RoadMapDef } from '../game/roads';
import { resolveColor } from '../view/shapes';
import { Driving } from '../world/drive';
import { Land } from '../world/drive/land';
import { layRoads } from '../world/drive/road';
import { build, ground, WALKS } from '../world/drive/town/build';
import { around } from '../world/sky';
import type { PlaceCode } from '../world/world';

const c = (n: string): string => resolveColor(n, []);
const code: PlaceCode = (w, p) => {
  const d = new Driving(w, p, map as unknown as RoadMapDef); const land = new Land(d.g, d.roads, { ground: ground(), bed: c('sand') }); around.open = [0.2, 0.7];
  layRoads(land, { road: c('road'), dash: '#fff6ec', line: '#efe6f2', curb: c('kerb'), walk: c('walk'), path: c('path'), rail: '#fff6ec', own: { avenue: { walk: '#f6d9e6' } } }, WALKS);
  const t = build(d, land); d.also((dt) => t.s.step(dt));
};
export default code;
