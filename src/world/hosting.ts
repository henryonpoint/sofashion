import { store } from '../store';
import type { House } from './house';
import type { Place, World } from './world';

/** A party planned for this home begins when she comes in. Everything for it is loaded only then. */
export function hosting(w: World, p: Place, h: House): void {
  const { plan } = store.get(); if (plan?.kind !== 'party' || plan.place !== p.def.id) return;
  void import('./party/host').then((m) => { if (w.place === p) m.host(w, p, h); }).catch((e: unknown) => console.error(e));
}
