import roof from '../data/rooms/penthouse-roof.json';
import bed from '../data/rooms/penthouse-bed.json';
import living from '../data/rooms/penthouse.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The penthouse: a great room, a bedroom, and a roof terrace with a hot tub. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: roof as unknown as RoomDef, name: 'Terrace', icon: 'terrace' }],
    { out: 'street.home', outer: '#f3cfe2', vista: { kind: 'city', z: -17, wide: 74, low: -20, high: 13, level: -1.6 } });
};
export default code;
