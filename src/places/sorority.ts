import { House } from '../world/sorority/rooms';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const h = new House(w, p);
  p.on('out', () => { void w.go('campus.sorority'); });
  p.on('up', () => {}); p.on('down', () => {});
  if (import.meta.env.DEV) (window as unknown as { so: unknown }).so = { h };
};
export default code;
