import bath from '../data/rooms/nyloft-bath.json';
import bed from '../data/rooms/nyloft-bed.json';
import kitchen from '../data/rooms/nyloft-kitchen.json';
import living from '../data/rooms/nyloft.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The New York loft: a very high living room with giant steel windows, a big kitchen with a long table, and a bedroom with a bathroom. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
  ], { out: 'street.home', outer: '#efe9df', vista: { kind: 'skyline', z: -17, wide: 96, low: -20, high: 14, level: -1.4 } });
};
export default code;
