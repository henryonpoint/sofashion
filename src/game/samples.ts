import { CLOTHES, type Garment } from './outfit';
import { mixUp } from './work';
/** Tidying the sample closet: three rails, a heap of clothes, and a few things that have no business being there. */
export interface Rail { id: string; icon: string; name: string }
export interface Bit { key: string; pic: string; /** Rail it belongs on. null: not clothes at all. */ rail: string | null }
const KINDS: Record<string, Rail> = { top: { id: 'top', icon: 'g:plain-tee', name: 'Tops' }, bottom: { id: 'bottom', icon: 'g:cuffed-jeans', name: 'Bottoms' }, dress: { id: 'dress', icon: 'g:party-dress', name: 'Dresses' }, shoes: { id: 'shoes', icon: 'g:sneakers', name: 'Shoes' }, hat: { id: 'hat', icon: 'g:beret', name: 'Hats' }, bag: { id: 'bag', icon: 'g:tote', name: 'Bags' } };
const WEATHER: Rail[] = [{ id: 'beach', icon: 'summer', name: 'Beach' }, { id: 'warm', icon: 'winter', name: 'Snow' }];
export const ODD = ['k-banana', 't-duck', 't-cat', 'k-sandwich', 't-donut', 'k-lobby', 'k-plant'] as const;
const warm = (g: Garment): string | null => (g.warm ? 'warm' : g.beach ? 'beach' : null);
export function newHeap(rnd: () => number = Math.random): { rails: Rail[]; bits: Bit[] } {
  const all = CLOTHES.filter((g) => g.id !== 'swimsuit'); const byWeather = rnd() < 0.34;
  const rails = byWeather ? WEATHER : mixUp(Object.values(KINDS), rnd).slice(0, 3); const each = byWeather ? 4 : 3;
  const bits = rails.flatMap((r) => mixUp(all.filter((g) => (byWeather ? warm(g) === r.id : g.slot === r.id)), rnd).slice(0, each).map((g): Bit => ({ key: g.id, pic: `g:${g.id}`, rail: r.id })));
  return { rails, bits: mixUp([...bits, ...mixUp(ODD, rnd).slice(0, 2).map((o): Bit => ({ key: o, pic: o, rail: null }))], rnd) };
}
