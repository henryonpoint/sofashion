import balcony from '../data/rooms/champs-balcony.json';
import bath from '../data/rooms/champs-bath.json';
import bed from '../data/rooms/champs-bed.json';
import closet from '../data/rooms/champs-closet.json';
import dining from '../data/rooms/champs-dining.json';
import kitchen from '../data/rooms/champs-kitchen.json';
import living from '../data/rooms/champs.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The grand apartment on the avenue: gilded panels, a piano, a painted dining room, and a balcony between living room and bedroom that looks at the arch and the tower. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: balcony as unknown as RoomDef, name: 'Balcony', icon: 'terrace' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' },
  ], { out: 'fr-champs.home', outer: '#f3e9d7', vista: { kind: 'avenue', z: -17, wide: 84, low: -14, high: 15, level: -3.2 } });
};
export default code;
