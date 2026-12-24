import balcony from '../data/rooms/loft-balcony.json';
import bath from '../data/rooms/loft-bath.json';
import bed from '../data/rooms/loft-bed.json';
import kitchen from '../data/rooms/loft-kitchen.json';
import living from '../data/rooms/loft.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The loft: living room, kitchen, bedroom with a bathroom, and a balcony over the city. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: balcony as unknown as RoomDef, name: 'Balcony', icon: 'balcony' }],
    { out: 'street.home', outer: '#e9e3d9', vista: { kind: 'city', z: -15, wide: 60, low: -20, high: 13, level: -1.6 } });
};
export default code;
