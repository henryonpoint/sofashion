import { Vector3 } from 'three';
import { newFame } from '../world/setplayed';
import { Bar } from '../world/club/bar';
import { party, Wings } from '../world/club/moments';
import { Dancer } from '../world/club/moves';
import type { Person } from '../world/person';
import { store } from '../store';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';
import { playSet, startSound } from '../world/dj';
import { buildBooth } from '../world/dj/booth';
import { Room } from '../world/club/room';
import { Dance } from '../world/club/dance';
import { GoButton } from '../world/club/hud';
import { Troupe } from '../world/club/people';
import { MID } from '../world/club/hall';

const CALM = ['step', 'shoulder', 'disco', 'wave', 'roll', 'swing', 'glide', 'twist', 'hands'];
/** Prism: the big round dance club. */
const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); Room.ground(p); const sound = startSound(w, p); const room = new Room(w, p, g, sound);
  const mates = new Troupe(w, p, g, room.crowd, [0, 5.4]); const dance = new Dance(w, room, mates); const go = new GoButton(w.pins.root.parentElement!, () => dance.start()); p.on('dance', () => dance.start()); p.leave(() => { mates.leave(); go.gone(); });
  const v = new Vector3(); const seen = (x: number, z: number): boolean => { v.set(x, 0.8, z).project(w.cam); return Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.2 && v.z < 1; };
  p.each((dt) => { mates.step(dt, sound.pulse().beat); const free = !w.busy && !w.focus && !w.grab; if (!w.focus) mates.roam(seen); go.show(free && !w.me.sitting && w.me.doll.group.position.y < 0.1); });
  const bar = new Bar(w, p, g); const wings = new Wings(w, p, g); void wings;
  // Whoever else is here dances as well: neighbors, friends she brought along.
  const folk = new Map<Person, Dancer>(); p.each((dt) => { const { beat } = sound.pulse(); bar.tempo(beat); for (const q of p.people) { if (q === bar.person || mates.all.some((m) => m.q === q)) continue; let d = folk.get(q); if (!d) { d = new Dancer(); d.lag = 0.03 * (folk.size % 4); folk.set(q, d); } if (q.doll.tune && q.doll.tune !== d.tune) continue; q.doll.tune = d.tune; const free = !q.walking && !q.sitting && (q.doll.pose === 'idle' || q.doll.pose === 'dance'); const chat = !dance.on && Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.5; if (free && (!d.on || d.since > 16)) d.go(CALM[Math.floor(Math.random() * CALM.length)]!); d.want = free ? (chat ? 0.3 : 0.9) : 0; d.step(dt, beat); } });
  p.leave(() => { for (const [q, d] of folk) if (q.doll.tune === d.tune) q.doll.tune = null; });
  // The music is far away outside and opens up when she comes in.
  const air = sound as { through?(a: 'open' | 'far', secs?: number): void }; let far = w.me.x > 13; if (far) { air.through?.('far', 0.05); w.me.go(p.grid, [8.2, 3.9]); } p.each(() => { const q = w.me.x > (far ? 12.4 : 13.6); if (q !== far) { far = q; air.through?.(q ? 'far' : 'open', q ? 1 : 2.4); } });
  p.on('out', () => { void w.go('beach'); });
  p.on('dj', () => { if (w.busy || dance.on) return; dance.show = 1; dance.grand = true; mates.gather([0, 3.6], 0, 'around'); playSet(w, p, room, sound, () => { dance.show = 0; dance.grand = false; mates.free(); const f = newFame(); if (f) party(w, room, dance, f); }); });
  const booth = buildBooth(); booth.position.set(0, 1.1, MID); p.built.root.add(booth); p.each((dt) => booth.step(dt, sound.pulse())); p.leave(() => booth.dispose());
  if (import.meta.env.DEV) (window as unknown as { club: unknown }).club = { room, g, sound, mates, dance, look: store.me };
};
export default code;
