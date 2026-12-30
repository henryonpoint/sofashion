import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import { startSound } from '../world/dj';
import { buildBooth } from '../world/dj/booth';
import { Room } from '../world/club/room';
import { MID } from '../world/club/hall';

/** Prism: the big round dance club. */
const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); Room.ground(p); const sound = startSound(w, p); const room = new Room(w, p, g, sound);
  const booth = buildBooth(); booth.position.set(0, 1.1, MID); p.built.root.add(booth); p.each((dt) => booth.step(dt, sound.pulse())); p.leave(() => booth.dispose());
  if (import.meta.env.DEV) (window as unknown as { club: unknown }).club = { room, g, sound };
};
export default code;
