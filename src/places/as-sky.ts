import bath from '../data/rooms/as-sky-bath.json';
import bed from '../data/rooms/as-sky-bed.json';
import closet from '../data/rooms/as-sky-closet.json';
import garden from '../data/rooms/as-sky-garden.json';
import kitchen from '../data/rooms/as-sky-kitchen.json';
import living from '../data/rooms/as-sky.json';
import type { RoomDef } from '../game/types';
import '../world/asia/homes/far';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her apartment high over Lantern Bay: walls of glass with the harbor behind them, a crescent sofa, a round tub with a view, a dressing room, and a garden in the sky. The front door is 'out', windows are 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [
    { def: kitchen as unknown as RoomDef, name: 'Kitchen', icon: 'd-kitchen' },
    { def: living as unknown as RoomDef, name: 'Living room', icon: 'sofa' },
    { def: garden as unknown as RoomDef, name: 'Sky garden', icon: 'terrace' },
    { def: bed as unknown as RoomDef, name: 'Bedroom', icon: 'd-rest' },
    { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' },
    { def: closet as unknown as RoomDef, name: 'Dressing room', icon: 'hanger' },
  ], { out: 'as-harbor.home', outer: '#efe4d2', vista: { kind: 'harbor', z: -17, wide: 112, low: -14, high: 15, level: -4.4 } });
};
export default code;
