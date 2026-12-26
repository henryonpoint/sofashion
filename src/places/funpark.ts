import { store } from '../store';
import { makeSea } from '../view/sea';
import type { PlaceCode } from '../world/world';

/** What can be tapped: 'ride-coaster' 'ride-wheel' 'ride-carousel' 'ride-swing' 'ride-bumper' 'ride-flume', 'play-rings' 'play-strike' 'play-race', 'stand-floss' 'stand-corn' 'stand-lemon', 'glitter' 'moon' 'balloon' 'juggler'. All of it is set up by src/world/rides, which comes with the park and never before. */
const code: PlaceCode = async (w, p) => {
  const cold = store.get().season === 'winter'; const sea = makeSea(-26, 36, 190, cold ? '#a9d9e2' : '#8ce6da', cold ? '#5f93bf' : '#3aa5dc'); p.built.root.add(sea); let gone = false; p.leave(() => { gone = true; sea.geometry.dispose(); sea.material.dispose(); });
  p.ground((x, z) => (Math.abs(x + 21.5) < 2.3 && z < -10.3 ? 0.37 : 0)); const { Park } = await import('../world/rides'); if (!gone) new Park(w, p); // It adds itself to the place, and leaves with it.
};
export default code;
