import { Vector3 } from 'three';
import { store } from '../store';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import { startSound } from '../world/dj';
import { buildBooth } from '../world/dj/booth';
import { Room } from '../world/club/room';
import { Dance } from '../world/club/dance';
import { GoButton } from '../world/club/hud';
import { Troupe } from '../world/club/people';
import { MID } from '../world/club/hall';

/** Prism: the big round dance club. */
const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); Room.ground(p); const sound = startSound(w, p); const room = new Room(w, p, g, sound);
  const mates = new Troupe(w, p, g, room.crowd, [0, 5.4]); const dance = new Dance(w, room, mates); const go = new GoButton(w.pins.root.parentElement!, () => dance.start()); p.on('dance', () => dance.start()); p.leave(() => { mates.leave(); go.gone(); });
  const v = new Vector3(); const seen = (x: number, z: number): boolean => { v.set(x, 0.8, z).project(w.cam); return Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.2 && v.z < 1; };
  p.each((dt) => { mates.step(dt, sound.pulse().beat); const free = !w.busy && !w.focus && !w.grab; if (!w.focus) mates.roam(seen); go.show(free && !w.me.sitting && w.me.doll.group.position.y < 0.1); });
  const booth = buildBooth(); booth.position.set(0, 1.1, MID); p.built.root.add(booth); p.each((dt) => booth.step(dt, sound.pulse())); p.leave(() => booth.dispose());
  if (import.meta.env.DEV) (window as unknown as { club: unknown }).club = { room, g, sound, mates, dance, look: store.me };
};
export default code;
