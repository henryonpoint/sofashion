import bath from '../data/rooms/family-bath.json';
import closet from '../data/rooms/family-closet.json';
import bed from '../data/rooms/family-bed.json';
import big from '../data/rooms/family-big.json';
import den from '../data/rooms/family-den.json';
import dining from '../data/rooms/family-dining.json';
import kitchen from '../data/rooms/family-kitchen.json';
import powder from '../data/rooms/family-powder.json';
import small from '../data/rooms/family-small.json';
import living from '../data/rooms/family.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The family house on two floors: downstairs a powder room, kitchen, long dining room and living room, and up the stairs a den, the main bedroom with a bathroom and two kids' rooms. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: powder as unknown as RoomDef, name: 'Powder room', icon: 'powder' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: den as unknown as RoomDef, name: 'Upstairs den', icon: 'book' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: small as unknown as RoomDef, name: 'Little kids room', icon: 'kids' },
    { def: big as unknown as RoomDef, name: 'Big kids room', icon: 'kids' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' },
  ], { out: 'neighborhood.family', outer: '#f3eee6', vista: { kind: 'garden', z: -17, wide: 130, low: -14, high: 13, level: 0.2 } });
};
export default code;
