import bath from '../data/rooms/tokyo-bath.json';
import bed from '../data/rooms/tokyo-bed.json';
import kitchen from '../data/rooms/tokyo-kitchen.json';
import living from '../data/rooms/tokyo.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The city flat with straw mats: low furniture and paper screens, a bedroom, a small kitchen, and a bathroom of cedar and slate. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
  ], { out: 'street.home', outer: '#e6dfd3', vista: { kind: 'city', z: -17, wide: 84, low: -16, high: 13, level: -1 } });
};
export default code;
