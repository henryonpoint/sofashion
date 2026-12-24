import room from '../data/rooms/home.json';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her first apartment: one room. Everything it does is in world/house.ts, which handles 'out' and 'curtain'. */
const code: PlaceCode = (w, p) => { makeHouse(w, p, [{ def: room as unknown as RoomDef, name: 'Home', icon: 'home' }], { out: 'street.home' }); };
export default code;
