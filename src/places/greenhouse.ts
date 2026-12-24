import bath from '../data/rooms/greenhouse-bath.json';
import bed from '../data/rooms/greenhouse-bed.json';
import garden from '../data/rooms/greenhouse-garden.json';
import kitchen from '../data/rooms/greenhouse-kitchen.json';
import living from '../data/rooms/greenhouse.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** The greenhouse: a glass house full of plants to live in, a small kitchen, a bedroom with painted garden walls, a bathroom and a garden. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: garden as unknown as RoomDef, name: 'Garden', icon: 'terrace' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
  ], { out: 'country.house', outer: '#fbf8f1', vista: { kind: 'garden', z: -17, wide: 104, low: -14, high: 13, level: 0.2 } });
};
export default code;
