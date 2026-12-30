// The tea house: a bowl of matcha, sweets like flowers, one branch in a vase, and the garden outside.
import { store } from '../store';
import { Kit } from '../world/campus/kit';
import type { PlaceCode } from '../world/world';
import { lent, noShoes } from '../world/asia/garden/inside';
import { guests, ikebana, porch, sweets, whisking } from '../world/asia/garden/tea';
import { tearoom } from '../world/asia/garden/tearoom';

const code: PlaceCode = (w, p) => {
  const k = new Kit(w, p); const { season } = store.get(); const r = tearoom(k.g, season); p.each(() => r.glow.step());
  /* Shoes stay at the door. */ lent(w, p, () => noShoes(store.me.outfit), noShoes); whisking(k); sweets(k, season); ikebana(k, season); porch(k, r.ripple); guests(k, season); // 'whisk', 'sweets', 'branch', 'porch', 'bell'
};
export default code;
