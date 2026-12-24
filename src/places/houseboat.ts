import bath from '../data/rooms/houseboat-bath.json';
import bed from '../data/rooms/houseboat-bed.json';
import deck from '../data/rooms/houseboat-deck.json';
import kitchen from '../data/rooms/houseboat-kitchen.json';
import living from '../data/rooms/houseboat.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** A houseboat between tall narrow houses: low blue rooms with round windows, and a deck with a rope rail. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: deck as unknown as RoomDef, name: 'Deck', icon: 'terrace' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
  ], { out: 'beach.house', outer: '#2f4a63', vista: { kind: 'canal', z: -17, wide: 90, low: -14, high: 13, level: -0.4 } });
};
export default code;
