import bath from '../data/rooms/beachhouse-bath.json';
import closet from '../data/rooms/beachhouse-closet.json';
import bed from '../data/rooms/beachhouse-bed.json';
import deck from '../data/rooms/beachhouse-deck.json';
import dining from '../data/rooms/beachhouse-dining.json';
import kitchen from '../data/rooms/beachhouse-kitchen.json';
import living from '../data/rooms/beachhouse.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import { pool } from '../world/pool';
import type { PlaceCode } from '../world/world';

/** The beach house: bedroom with a bathroom, living and dining room, kitchen, and a deck by the sea with a pool she floats in. The front door is 'out', windows are 'curtain', the pool is 'float'. */
const code: PlaceCode = (w, p) => {
  const h = makeHouse(w, p, [{ def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }, { def: closet as unknown as RoomDef, name: 'Closet', icon: 'hanger' }, { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' }, { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' }, { def: dining as unknown as RoomDef, name: 'Dining room', icon: 'dining' }, { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' }, { def: deck as unknown as RoomDef, name: 'Pool', icon: 'pool' }],
    { out: 'beach.house', outer: '#cfc3b2', vista: { kind: 'sea', z: -17, wide: 90, low: -14, high: 13, level: -0.4 } });
  pool(w, p, h);
};
export default code;
