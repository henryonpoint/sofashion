import spots from '../../data/parking.json';
import { myCar } from '../../game/cars';
import type { Spot2 } from '../../game/types';
import { store } from '../../store';
import { buildCar } from '../../view/cars';
import type { Place, World } from '../world';
import { setOff } from './trip';

const SPOTS = spots as unknown as Record<string, { at: Spot2; ry: number; stand: Spot2 }>;
/** Her car waits for her outdoors, wherever she goes. A tap and she drives off. */
export function parked(w: World, p: Place): void {
  const s = SPOTS[p.def.id]; const c = myCar(store.get()); if (!s || !c) return; const v = buildCar(c.model, c.look); v.group.position.set(s.at[0], 0, s.at[1]); v.group.rotation.y = s.ry * Math.PI / 180; p.built.root.add(v.group); v.step(0, { v: 0, steer: 0 }); p.leave(() => v.dispose());
  const [l, h, wide] = v.size; p.grid.block(s.at[0], s.at[1], wide, l, s.ry * Math.PI / 180); p.tap({ id: 'mycar', label: 'Drive', icon: 'c-key', at: [s.at[0], 0, s.at[1]], box: [wide, h, l], ry: s.ry, stand: s.stand, act: 'drive' }); p.on('drive', () => setOff(w));
}
