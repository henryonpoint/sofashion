// The green island: a fishing village on stilts, a quiet beach, a ridge over the bays, and the ferry back to the city.
import { sfx } from '../audio/sfx';
import type { Spot2 } from '../game/types';
import { store } from '../store';
import { bayFolk } from '../world/asia/folk';
import { afloat, bob, ferry, junk, sampan } from '../world/asia/harbor/boats';
import { deep, floor, ground, isle, GRILL } from '../world/asia/harbor/isle';
import { Desk } from '../world/asia/harbor/kit';
import { landed, Trip } from '../world/asia/harbor/ride';
import { grill, kite, lookout, pool } from '../world/asia/harbor/shore';
import { LOW, Skyline } from '../world/asia/harbor/skyline';
import { Water } from '../world/asia/harbor/water';
import { Play } from '../world/play';
import type { PlaceCode } from '../world/world';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const photos = (urls: string[]): void => w.sheet('as-photos', { urls }); const desk = new Desk(g, photos); p.ground(floor); const sea = new Water(g, deep, [-60, -40, 80, 4], 1.4); const v = isle(g); const s = store.get().season;
  const boat = afloat(g, ferry(), -5.6, LOW, -10.4); const red = afloat(g, junk(), 44, LOW, -60); const small = [afloat(g, sampan(), -14.4, LOW, -8.4, 0.3), afloat(g, sampan('#b98a5f', '#e0806a'), -24.4, LOW, -10.2, -0.2)]; sea.lamp(0, -14, -4, 1.6, 0.4, '#ff9a5a'); sea.lamp(1, -6, -6, 1.2, 0.5, '#ffc477');
  let city: Skyline | null = null; const trip = new Trip(g, desk, sea, boat, { way: -1, to: 'as-harbor.as-island', ashore: [-6, -2.4], boats: [{ o: red, x: -34, z: -70 }], photos: (l) => { landed(); photos(l); }, sea: (on) => { if (on) city ??= new Skyline(g); v.backdrop.visible = !on; city?.show(on); } }); const urls = landed(); if (urls.length) g.later(1.4, () => { if (!w.busy) photos(urls); });
  // Up on the ridge the picture goes up with her.
  const view = p.def.view!; const tall = view.portrait; const [y0, y1] = [view.y ?? 2.65, tall?.y ?? 3.6]; p.leave(() => { view.y = y0; if (tall) tall.y = y1; });
  p.each((dt, t) => { sea.step(store.get().time); v.step(); if (trip.riding) city?.step(dt); else bob(boat, t, LOW, 0.6); bob(red, t, LOW, 1.5); for (const o of small) bob(o, t, LOW); if (!trip.riding) red.position.x = 46 + Math.sin(t * 0.02) * 10; const h = ground(w.me.x, w.me.z); view.y = y0 + h; if (tall) tall.y = y1 + h; });
  p.on('ferry', () => trip.start()); p.on('grill', grill(g, desk)); p.on('kite', kite(g, desk)); p.on('pool', pool(g, desk)); p.on('look', lookout(g, desk));
  p.on('towel', (t) => { sfx.pop(); w.me.sit([t.at[0], ground(t.at[0], t.at[2]) + 0.06, t.at[2] + 0.15], t.id === 'towel0' ? -5 : 6, 'lie'); });

  // ---------- who lives here ----------
  void w.pets.add({ id: 'isle-cat', kind: 'cat', name: '', col: 1, wear: [], ear: 0, tail: 0, along: false }, [-16.2, -1.2], 20).then((a) => { if (a) p.each(() => { if (!desk.on) w.pets.potter(a, [-21, -1.4, -11.8, 1.6]); }); }).catch(() => { /* the cat sleeps somewhere else today */ });
  const cook = bayFolk(s, { spot: 'green' }); g.join(cook.look, cook.outfit, [GRILL.x + 1.3, GRILL.z - 0.78], 0, (q) => { let n = 1; p.each((dt) => { if ((n -= dt) < 0) { n = 3 + Math.random() * 5; q.act(desk.id === 'grill' || Math.random() < 0.6 ? 'work' : 'wave', 2.2); } }); });
  const gran = bayFolk(s, { old: true }); g.join(gran.look, gran.outfit, [-18.5, -2.75], 0, (q) => q.sit([-18.5, 0.43, -2.75], 6));
  for (const [spot, l] of [['green', [[17, 0.4], [26, 0.2], [10, 1.6], [-2, 1.2]]], ['beach', [[4, -2.4], [12.2, 0.4], [0.4, 0.4]]]] as [('green' | 'beach'), Spot2[]][]) { if (spot === 'beach' && (w.life.meeting.with.length || store.get().plan?.place === 'as-island')) continue; /* with two friends there is company enough */ const f = bayFolk(s, { spot }); g.join(f.look, f.outfit, l[0]!, 0, (q) => { let n = 2 + Math.random() * 3; let i = 1; p.each((dt) => { if (!q.walking && !q.sitting && (n -= dt) < 0) { n = 7 + Math.random() * 8; q.go(p.grid, l[i++ % l.length]!); } }); }); }
};
export default code;
