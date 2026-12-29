import { Hall } from '../world/comet/room';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => { const g = new Play(w, p); new Hall(w, p, g); };
export default code;
