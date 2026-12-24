import balcony from '../data/rooms/loft-balcony.json';
import bed from '../data/rooms/loft-bed.json';
import living from '../data/rooms/loft.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The loft: living room and kitchen, bedroom, and a balcony over the city. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: living as unknown as RoomDef, name: 'Living room', icon: 'd-kitchen' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: balcony as unknown as RoomDef, name: 'Balcony', icon: 'balcony' }],
    { out: 'street.home', outer: '#a9b9f0', vista: { kind: 'city', z: -15, wide: 60, low: -20, high: 13, level: -1.6 } });
};
export default code;
