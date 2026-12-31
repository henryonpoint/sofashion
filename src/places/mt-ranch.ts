// The river ranch: a red barn, calves and hens, a clear river, big peaks behind it all.
import type { PlaceCode } from '../world/world';
import { Play } from '../world/play';
import { scene } from '../world/montana/ranch/scene';

const code: PlaceCode = (w, p) => { const g = new Play(w, p); const v = scene(g); p.each((dt) => v.flames.step(dt)); for (const a of ['stars', 'dance', 'ride', 'calves', 'hens', 'supper', 'raft', 'fish']) p.on(a, () => {}); };
export default code;
