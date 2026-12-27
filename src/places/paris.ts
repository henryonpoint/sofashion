import balcony from '../data/rooms/paris-balcony.json';
import bath from '../data/rooms/paris-bath.json';
import closet from '../data/rooms/paris-closet.json';
import bed from '../data/rooms/paris-bed.json';
import kitchen from '../data/rooms/paris-kitchen.json';
import living from '../data/rooms/paris.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** A Paris apartment over the roofs: painted mouldings, a marble fireplace, a pale kitchen and a small iron balcony. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: balcony as unknown as RoomDef, name: 'Balcony', icon: 'terrace' },
  ], { out: 'fr-quarter.home', outer: '#efe3cd', vista: { kind: 'roofs', z: -17, wide: 84, low: -14, high: 13, level: -2.6 } });
};
export default code;
