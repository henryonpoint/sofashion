import map from '../data/roads/france.json';
import type { RoadMapDef } from '../game/roads';
import { Driving } from '../world/drive';
import { layRoads } from '../world/drive/road';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => { const d = new Driving(w, p, map as unknown as RoadMapDef); layRoads(d.g, d.roads, { road: '#9a93a0', edge: '#f1e6d2', dash: '#fff6ec' }); };
export default code;
