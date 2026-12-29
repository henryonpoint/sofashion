import { Crowd } from '../world/comet/crowd';
import { Dinner } from '../world/comet/dinner';
import { Evening } from '../world/comet/evening';
import { HERS, Hall } from '../world/comet/room';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import '../world/comet/comet.css';

const code: PlaceCode = async (w, p) => {
  const g = new Play(w, p); const hall = new Hall(w, p, g); const crowd = new Crowd(hall); const dinner = new Dinner(hall, crowd); for (const id of HERS) p.on(id, () => { void dinner.start(id); });
  new Evening(hall, crowd, dinner); await crowd.ready;
};
export default code;
