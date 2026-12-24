import bath from '../data/rooms/home-bath.json';
import bed from '../data/rooms/home-bed.json';
import kitchen from '../data/rooms/home-kitchen.json';
import living from '../data/rooms/home.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her apartment, where a new game begins: bedroom with a bathroom, living room and kitchen, high over the city. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' }],
    { out: 'street.home', outer: '#d8b996', vista: { kind: 'city', z: -15, wide: 60, low: -20, high: 13, level: -1.6 } });
};
export default code;
