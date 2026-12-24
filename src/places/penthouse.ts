import roof from '../data/rooms/penthouse-roof.json';
import bath from '../data/rooms/penthouse-bath.json';
import closet from '../data/rooms/penthouse-closet.json';
import dining from '../data/rooms/penthouse-dining.json';
import kitchen from '../data/rooms/penthouse-kitchen.json';
import powder from '../data/rooms/penthouse-powder.json';
import bed from '../data/rooms/penthouse-bed.json';
import living from '../data/rooms/penthouse.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The penthouse: a great room, dining room, kitchen, bedroom with a bathroom, a powder room, and a roof terrace with a hot tub. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: powder as unknown as RoomDef, name: 'Powder room', icon: 'powder' }, { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' }, { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: roof as unknown as RoomDef, name: 'Terrace', icon: 'terrace' }],
    { out: 'street.home', outer: '#e6dccb', vista: { kind: 'city', z: -17, wide: 96, low: -20, high: 13, level: -1.6 } });
};
export default code;
