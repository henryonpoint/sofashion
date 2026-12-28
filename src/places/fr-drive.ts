import map from '../data/roads/france.json';
import type { RoadMapDef } from '../game/roads';
import { resolveColor } from '../view/shapes';
import { Driving } from '../world/drive';
import { Land } from '../world/drive/land';
import { layRoads } from '../world/drive/road';
import type { PlaceCode } from '../world/world';

const c = (n: string): string => resolveColor(n, []);
const code: PlaceCode = (w, p) => {
  const d = new Driving(w, p, map as unknown as RoadMapDef); const grass = c('grass'); const land = new Land(d.g, d.roads, { ground: () => grass });
  layRoads(land, { road: c('road'), dash: '#fff6ec', line: '#efe6f2', curb: c('kerb'), walk: c('walk'), path: c('path'), rail: '#fff6ec' }); land.done(); d.also(() => land.step(d.s.x, d.s.z, false));
};
export default code;
