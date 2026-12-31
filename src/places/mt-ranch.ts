// The river ranch: a red barn, calves and hens, a clear river, big peaks behind it all.
import type { PlaceCode } from '../world/world';
import { Play } from '../world/play';
import { Hud } from '../world/rides/kit';
import { store } from '../store';
import { stars } from '../world/montana/nature';
import { Trip } from '../world/montana/ranch/raft';
import { scene } from '../world/montana/ranch/scene';

const code: PlaceCode = (w, p) => {
  const g = new Play(w, p); const v = scene(g); stars(g); p.each((dt) => v.flames.step(dt)); const hud = new Hud(w.pins.root.parentElement!); p.leave(() => hud.gone());
  const gift = (id: string, coins = 10, n = 1): void => { if (store.once(id)) store.earn(coins, n); };
  const trip = new Trip(g, v, hud, (urls) => { if (urls.length) w.sheet('mt-ranch', { urls }); }); trip.finish = () => gift('mt:raft', 15, 2); p.each((dt, t) => trip.step(dt, t)); p.on('raft', () => trip.start());
  for (const a of ['stars', 'dance', 'ride', 'calves', 'hens', 'supper', 'fish']) p.on(a, () => {});
  if (import.meta.env.DEV) (window as unknown as { mr: unknown }).mr = { trip };
};
export default code;
