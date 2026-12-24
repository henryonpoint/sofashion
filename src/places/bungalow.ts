import bath from '../data/rooms/bungalow-bath.json';
import closet from '../data/rooms/bungalow-closet.json';
import bed from '../data/rooms/bungalow-bed.json';
import dining from '../data/rooms/bungalow-dining.json';
import kitchen from '../data/rooms/bungalow-kitchen.json';
import patio from '../data/rooms/bungalow-patio.json';
import powder from '../data/rooms/bungalow-powder.json';
import living from '../data/rooms/bungalow.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import { pool } from '../world/pool';
import type { PlaceCode } from '../world/world';

/** The bungalow: a very big living room with a powder room, dining room, kitchen, bedroom with a bathroom, and a terrace with a pool. The front door is 'out', windows are 'curtain', the pool is 'float'. */
const code: PlaceCode = (w, p) => {
  pool(w, p, makeHouse(w, p, [{ def: powder as unknown as RoomDef, name: 'Powder room', icon: 'powder' },
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' },
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: patio as unknown as RoomDef, name: 'Pool', icon: 'pool' }],
    { out: 'neighborhood.bungalow', outer: '#f6eee2', vista: { kind: 'garden', z: -17, wide: 100, low: -14, high: 13, level: 0.2 } }));
};
export default code;
