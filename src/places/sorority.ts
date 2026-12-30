import { Mirrors } from '../world/sorority/mirror';
import { House } from '../world/sorority/rooms';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const h = new House(w, p); const glass = new Mirrors(w, p); for (let i = 0; i < 4; i++) glass.hang('dressing', -2.38 + i * 0.92, 0.99, 0.78, 1.34, -2.704, 'arch'); glass.hang('foyer', 0.05, 1.33, 0.56, 0.56, -2.745, 'oval'); glass.hang('living', 2.35, 1.56, 0.89, 1.22, -2.712, 'arch');
  p.on('out', () => { void w.go('campus.sorority'); });
  p.on('up', () => {}); p.on('down', () => {});
  if (import.meta.env.DEV) (window as unknown as { so: unknown }).so = { h };
};
export default code;
