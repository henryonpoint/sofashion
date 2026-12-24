import bath from '../data/rooms/dorm-bath.json';
import room from '../data/rooms/dorm.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her dorm room: one room in the residence hall, with a tiny bathroom through the opening. Everything it does is in world/house.ts, which handles 'out' and 'curtain'. */
const code: PlaceCode = (w, p) => { makeHouse(w, p, [{ def: room as unknown as RoomDef, name: 'Dorm room', icon: 'home' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }], { out: 'street.dorm' }); };
export default code;
