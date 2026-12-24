import bath from '../data/rooms/villa-bath.json';
import closet from '../data/rooms/villa-closet.json';
import bed from '../data/rooms/villa-bed.json';
import courtyard from '../data/rooms/villa-courtyard.json';
import kitchen from '../data/rooms/villa-kitchen.json';
import living from '../data/rooms/villa.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import { pool } from '../world/pool';
import type { PlaceCode } from '../world/world';

/** A villa by the sea: arches, terracotta and dark beams, and in the middle a courtyard with a pool under lemon trees. The front door is 'out', windows are 'curtain', the pool is 'float'. */
const code: PlaceCode = (w, p) => {
  pool(w, p, makeHouse(w, p, [
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: courtyard as unknown as RoomDef, name: 'Courtyard', icon: 'pool' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
  ], { out: 'beach.house', outer: '#f3e4cb', vista: { kind: 'sea', z: -17, wide: 96, low: -14, high: 13, level: -2.2 } }));
};
export default code;
