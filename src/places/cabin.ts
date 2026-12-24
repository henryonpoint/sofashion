import bath from '../data/rooms/cabin-bath.json';
import bed from '../data/rooms/cabin-bed.json';
import deck from '../data/rooms/cabin-deck.json';
import kitchen from '../data/rooms/cabin-kitchen.json';
import living from '../data/rooms/cabin.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** A cabin in the snow: a wooden room with a window up to the roof, a stone fire, stairs up to the bedroom, and a hot tub outside. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: deck as unknown as RoomDef, name: 'Deck', icon: 'terrace' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
  ], { out: 'country.house', outer: '#e8eef5', vista: { kind: 'snow', z: -17, wide: 100, low: -14, high: 15, level: 0.4 } });
};
export default code;
