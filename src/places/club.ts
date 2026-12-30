import { Vector3 } from 'three';
import { newFame } from '../world/setplayed';
import { Bar } from '../world/club/bar';
import { party, Wings } from '../world/club/moments';
import { Dancer } from '../world/club/moves';
import type { Person } from '../world/person';
import { sfx } from '../audio/sfx';
import { store } from '../store';
import { detail } from '../world/lod';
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
  const mates = new Troupe(w, p, g, room.crowd, [0, 5.4]); const dance = new Dance(w, room, mates); const go = new GoButton(w.pins.root.parentElement!, () => dance.start()); p.leave(() => { mates.leave(); go.gone(); });
  const v = new Vector3(); const seen = (x: number, z: number): boolean => { v.set(x, 0.8, z).project(w.cam); return Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.2 && v.z < 1; };
  p.each((dt) => { mates.step(dt, sound.pulse().beat); const free = !w.busy && !w.focus && !w.grab; if (!w.focus) mates.roam(seen); go.show(free && !w.me.sitting && w.me.doll.group.position.y < 0.1); });
  /** She dances, plays or is celebrated: a second tap must not start it, or anything else, again. */
  const taken = (): boolean => dance.on || dance.grand || dance.party;
  const bar = new Bar(w, p, g, room, mates); const wings = new Wings(w, p, g); p.on('bar', () => { if (!taken()) bar.open(); }); p.on('wings', () => { if (taken()) return; bar.close(); wings.pose(); });
  w.pins.root.classList.add('dusk'); p.leave(() => w.pins.root.classList.remove('dusk'));
  // While she dances, drinks, poses or is celebrated, nothing points anywhere else.
  p.each(() => { w.pins.root.classList.toggle('hush', dance.on || dance.party || dance.grand || bar.on || wings.on); }); p.leave(() => w.pins.root.classList.remove('hush'));
  // Whoever else is here dances as well: neighbors, friends she brought along.
  const folk = new Map<Person, Dancer>(); p.each((dt) => { const { beat } = sound.pulse(); bar.tempo(beat); const more = p.people.length - mates.all.length - 2; mates.most = more > 0 ? Math.max(5, 8 - more * 1.5 | 0) : 8; for (const q of p.people) { if (q === bar.person || mates.all.some((m) => m.q === q)) continue; let d = folk.get(q); if (!d) { d = new Dancer(); d.lag = 0.03 * (folk.size % 4); folk.set(q, d); } if (q.doll.tune && q.doll.tune !== d.tune) continue; q.doll.tune = d.tune; if (dance.on) dance.room4(q, dt); const free = !q.walking && !q.sitting && (q.doll.pose === 'idle' || q.doll.pose === 'dance'); const chat = !dance.on && Math.hypot(q.x - w.me.x, q.z - w.me.z) < 1.5; if (free && dance.leads) { if (d.id !== dance.me.id || !d.on) d.go(dance.me.id); d.lag = 0; } else if (free && (!d.on || d.since > 16)) d.go(CALM[Math.floor(Math.random() * CALM.length)]!); d.want = free ? (chat ? 0.3 : 0.9) : 0; d.step(dt, beat); } });
  p.each(() => { for (const q of p.people) if (!mates.all.some((m) => m.q === q)) detail(q.doll.group, false, w.focus && !dance.on ? 1 : 1.5); });
  p.leave(() => { for (const [q, d] of folk) if (q.doll.tune === d.tune) q.doll.tune = null; });
  // The music is far away outside and opens up when she comes in.
  const air = sound as { through?(a: 'open' | 'far', secs?: number): void }; let far = w.me.x > 13; if (far) { air.through?.('far', 0.05); if (store.get().plan?.place !== 'club') w.me.go(p.grid, [4.2, 5.0]); } p.each(() => { const q = w.me.x > (far ? 12.4 : 13.6); if (q !== far) { far = q; air.through?.(q ? 'far' : 'open', q ? 1 : 2.4); } });
  // Two secrets: the prism sings when it is touched, and somebody sleeps on the sofa in spite of the music.
  let song = 0; p.on('prism', () => { sfx.sparkle(); sfx.ding(); room.spin(); room.ray.look(++song); g.fx.burst([0, 5.2, MID], { n: 26, up: 0.8, out: 2.2, fall: 0.5, secs: 2.6, size: 0.1, cols: ['#ff7ac8', '#ffd45e', '#8ff0dc', '#7ab8ff', '#c79bff'] }); g.fx.secret('club-prism', [0, 4.4, MID]); });
  const cat = p.built.props.get('cat'); let nap = 0; p.each((_, t) => { cat?.scale.set(1, 1 + Math.sin(t * 1.6) * 0.03, 1); }); p.on('cat', (t) => { g.fx.jump(cat, 0.08); if (++nap % 3) sfx.purr(); else sfx.meow(); w.say(new Vector3(t.at[0], 0.95, t.at[2]), [nap % 3 ? 'sleep' : 'music', 'heart'], 2); w.me.act('laugh', 1.2); g.fx.secret('club-cat', [t.at[0], 0.8, t.at[2]]); });
  p.on('out', () => { void w.go('beach.club'); });
  p.on('dj', () => { if (w.busy || taken()) return; bar.close(); dance.show = 1; dance.grand = true; mates.gather([0, 3.6], 0, 'around'); playSet(w, p, room, sound, () => { dance.show = 0; dance.grand = false; mates.free(); const f = newFame(); if (f) party(w, room, dance, f); }); });
  const booth = buildBooth(); booth.position.set(0, 1.1, MID); p.built.root.add(booth); p.each((dt) => booth.step(dt, sound.pulse())); p.leave(() => booth.dispose());
  if (import.meta.env.DEV) (window as unknown as { club: unknown }).club = { room, g, sound, mates, dance, look: store.me };
};
export default code;
