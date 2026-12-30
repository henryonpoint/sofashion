import bath from '../data/rooms/starlight-bath.json';
import room from '../data/rooms/starlight.json';
import { sfx } from '../audio/sfx';
import type { RoomDef } from '../game/types';
import { makeHouse } from '../world/house';
import type { PlaceCode } from '../world/world';

/** Her own room upstairs in Starlight House, with a seat in the bay window and a small bathroom. The door leads back to the dressing room, where her sisters are: it is 'out', the bathroom window is 'curtain'. */
const code: PlaceCode = (w, p) => {
  makeHouse(w, p, [{ def: room as unknown as RoomDef, name: 'My room', icon: 'd-rest' }, { def: bath as unknown as RoomDef, name: 'Bathroom', icon: 'd-bath' }], { out: 'sorority.room', outer: '#d5c8ec' });
  // The cushioned seat in the bay window.
  p.on('bay', () => { sfx.pop(); const [x, , z] = p.def.taps!.find((t) => t.id === 'bay')!.at; w.me.sit([x, 0.53, z], 0); });
};
export default code;
