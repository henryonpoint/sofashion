import map from '../data/roads/home.json';
import type { RoadMapDef } from '../game/roads';
import { Driving } from '../world/drive';
import { layRoads } from '../world/drive/road';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => { const d = new Driving(w, p, map as unknown as RoadMapDef); layRoads(d.g, d.roads, { road: '#8d86a3', edge: '#efe6f2', dash: '#fff6ec' }); };
export default code;
