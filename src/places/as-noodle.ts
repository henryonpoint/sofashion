import { store } from '../store';
import { bayFolk } from '../world/asia/folk';
import { fold } from '../world/asia/night/fold';
import { start, Steam } from '../world/asia/night/kit';
import { pull } from '../world/asia/night/pull';
import { DISHES, serve, type Regular } from '../world/asia/night/serve';
import { table } from '../world/asia/night/table';
import { cookHere } from '../world/asia/night/stove';
import { carryOn } from '../world/stairs';
import type { PlaceCode } from '../world/world';

/** Always the same numbers, so that the regulars look the same every time she comes. */
const same = (n: number) => (): number => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const code: PlaceCode = (w, p) => {
  const k = start(w, p); const { g } = k; carryOn(p, g.fx); const now = store.get().season; const season = now === 'winter' ? 'autumn' : now; // coats hang by the door
  const steam = new Steam(k); steam.from.push({ at: [0.05, 1.25, -2.5], k: 1.1 }, { at: [0.62, 1.25, -2.5], k: 0.7 });
  const all: Regular[] = []; const SEAT: { at: [number, number, number]; ry: number; food: [number, number, number]; by: number; see: number; guy: boolean; old: boolean; seed: number }[] = [
    { at: [-1.58, 0.65, -0.93], ry: 58, food: [-0.98, 0.89, -0.78], by: -0.42, see: -0.98, guy: true, old: true, seed: 4711 }, { at: [1.78, 0.65, -0.93], ry: -58, food: [1.2, 0.89, -0.78], by: 0.66, see: 1.2, guy: false, old: false, seed: 888888 },
    { at: [2.5, 0.48, -1.6], ry: 6, food: [2.5, 0.75, -1.08], by: 1.05, see: 2.5, guy: true, old: false, seed: 31337 }, { at: [3.25, 0.48, -1.6], ry: -8, food: [3.2, 0.75, -1.08], by: 1.05, see: 2.7, guy: false, old: true, seed: 2718 },
  ];
  SEAT.forEach((s, i) => { const { look, outfit } = bayFolk(season, { spot: 'street', guy: s.guy, old: s.old, chance: same(s.seed) }); g.join(look, outfit, [s.at[0], s.at[2] + 0.5], s.ry, (q) => { q.sit(s.at, s.ry); all.push({ q, at: s.food, likes: i === 0 ? 0 : i === 1 ? 2 : i === 2 ? 1 : 3, by: s.by, see: s.see }); let t = 3 + i * 1.7; p.each((dt) => { if ((t -= dt) > 0) return; t = 4 + Math.random() * 4; if (!q.sitting) return; if (!k.act && Math.hypot(w.me.x - q.x, w.me.z - q.z) < 1.8 && Math.random() < 0.5) { w.say(q, DISHES[[0, 2, 1, 3][i]!]!.pics, 1.8); } else if (q.doll.pose === 'eat') q.doll.pose = 'sit'; }); }); });
  p.on('pull', pull(k, -0.45, steam)); p.on('fold', fold(k, 0.2, steam)); p.on('serve', () => serve(k, all)()); p.on('seat', table(k)); p.on('cook', cookHere(k));
};
export default code;
