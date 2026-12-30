import { clay, marble } from '../world/college/art';
import { Class } from '../world/college/class';
import { drape, dye } from '../world/college/fashion';
import { card, sunroom } from '../world/college/interiors';
import { greet, staff } from '../world/college/staff';
import type { PlaceCode } from '../world/world';

/** The studio: fashion, art and interiors, six tables. */
const code: PlaceCode = (w, p) => {
  const c = new Class(w, p);
  p.on('class:marble', () => c.run('marble', marble)); p.on('class:clay', () => c.run('clay', clay));
  p.on('class:card', () => c.run('card', card)); p.on('class:sunroom', () => c.run('sunroom', sunroom));
  p.on('class:drape', () => c.run('drape', drape)); p.on('class:dye', () => c.run('dye', dye));
  staff(c, ['co-art', [1.35, -2.1], 20], [['co-ivy', [-4.1, -1.2], 160], ['co-june', [6.7, -1.0], 190]]); greet(c, [['co-studio', 'heart'], ['co-clay', 'co-marble']]);
};
export default code;
