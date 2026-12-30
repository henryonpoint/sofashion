import { store } from '../store';
import { crossing, Dance, drinks, little, runway, type Neon } from '../world/asia/neon/acts';
import { City } from '../world/asia/neon/city';
import { Crossing } from '../world/asia/neon/folk';
import { Life } from '../world/asia/neon/life';
import { Screens } from '../world/asia/neon/screens';
import { Kit } from '../world/campus/kit';
import type { PlaceCode } from '../world/world';

/** Where Lantern Bay begins: everybody crosses at once, and the great screens show whoever stands below. */
const code: PlaceCode = (w, p) => {
  const { season } = store.get(); const k = new Kit(w, p); const { g } = k; const cross = new Crossing(g, season, innerHeight < 480 ? 22 : 27); const city = new City(g, cross);
  const screens = new Screens(g, [{ at: [0, 4.5, -13.2], w: 4.0, h: 5.0, show: 'all', round: 36, back: 0 }, { at: [-8.6, 6.2, -12.75], w: 4.4, h: 3.2, show: 'face', back: 1 }, { at: [8.8, 5.6, -12.55], w: 4.6, h: 3.4, show: 'face', back: 3 }]);
  p.each(() => { screens.on = Math.abs(w.cam.position.x) < 3.5 + w.cam.aspect * 11; });
  const n: Neon = { k, cross, city, screens, life: new Life(k, season) }; const dance = new Dance(n);
  p.on('cross', () => crossing(n)); p.on('screen', () => runway(n)); p.on('drinks', () => drinks(n)); p.on('crew', () => dance.open()); const s = little(n); p.on('tea', s.tea); p.on('cat', s.cat);
};
export default code;
