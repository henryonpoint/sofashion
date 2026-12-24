import bath from '../data/rooms/brownstone-bath.json';
import closet from '../data/rooms/brownstone-closet.json';
import bed from '../data/rooms/brownstone-bed.json';
import dining from '../data/rooms/brownstone-dining.json';
import kitchen from '../data/rooms/brownstone-kitchen.json';
import living from '../data/rooms/brownstone.json';
import type { RoomDef } from '../game/types';
import { sfx } from '../audio/sfx';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** A brownstone in deep colors: a bay window to sit in, a dining room between bookcases, and stairs up to the bedroom. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
  ], { out: 'street.home', outer: '#8e4f3f', vista: { kind: 'terrace', z: -17, wide: 84, low: -12, high: 13, level: -1 } });
  // The cushioned seat in the bay window.
  p.on('bay', () => { sfx.pop(); const [x, , z] = p.def.taps!.find((t) => t.id === 'bay')!.at; w.me.sit([x, 0.53, z], 0); });
};
export default code;
