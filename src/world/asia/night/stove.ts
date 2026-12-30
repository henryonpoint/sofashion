import type { Kit } from '../../campus/kit';
import type { Decorator } from '../../decorate';
import { recipe } from '../../../game/pantry';
import { sfx } from '../../../audio/sfx';
import { loadFood } from '../../food';
import { upright, v3 } from './kit';

/** Dishes of the bay that she can cook here, on a work top that is put up in the free middle of the room. */
const BOOK: [string, string][] = [['scallion-noodles', 'Noodles'], ['soup-dumplings', 'Dumplings'], ['tom-yum', 'Tom yum'], ['tteokbokki', 'Rice cakes'], ['okonomiyaki', 'Pancake'], ['egg-tarts', 'Egg tarts'], ['kaya-toast', 'Toast'], ['satay', 'Satay']];
export function cookHere(k: Kit): () => void {
  const { w, p } = k; let loading = false; const X = 0.55;
  const fake = { w, p, at: { x: X, z: 0 }, room: { w: 7.4, d: 3.7 }, furniture: { root: p.built.root, live: new Map(), pose: () => ({ x: 0, y: 0, z: 0, rot: 0 }) }, state: { items: [] }, hold: () => {}, colours: () => [] } as unknown as Decorator;
  const go = async (id: string): Promise<void> => {
    const r = recipe(id); if (!r || loading) return; loading = true; k.close();
    try { const [{ cook }] = await Promise.all([import('../../cooking'), loadFood()]); if (!w.busy && w.place === p) cook(fake, r, () => { sfx.pop(); }); } finally { loading = false; }
  };
  return () => { if (loading || k.act) return; w.me.faceAngle(0); void loadFood().then(() => { if (k.act || w.busy || w.place !== p) return; const f = upright(); k.open({ view: { at: v3(w.me.x, 1.05, w.me.z), tall: 2.2, wide: f ? 1.6 : 2.2, pitch: 9, ease: 5 }, knobs: BOOK.map(([id, label]) => ({ pic: `r-${id}`, label, tap: () => void go(id) })) }); }).catch(() => {}); };
}
