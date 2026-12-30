import type { Outfit } from '../../game/outfit';
import { garment } from '../../game/outfit';
import { kit } from '../../game/guys';
import { store } from '../../store';
import { askPicture, keptPicture, picKey } from '../../view/wearpic';
import type { Place, World } from '../world';
import { button, el, pic } from './desk';

/** What she puts on for a set: big headphones, one of three pairs of sunglasses, and if she likes a stage outfit. Only her figure wears it; her own clothes are never touched and are back afterwards. */
export interface Gear { cans: number; shades: number; tint: number; clothes: number }
export const SHADES = ['moon-shades', 'superstar-shades', 'disco-visor'] as const;
const STAGE: (readonly string[] | null)[] = [null, ['metallic-shell:0', 'parachute-pants:0', 'platform-sneakers:0'], ['metallic-dress:0', 'disco-platforms:0']];
let last: Gear = { cans: 0, shades: 0, tint: 0, clothes: 0 };
export function outfitFor(g: Gear, own: Outfit, ears = true): Outfit {
  const s = STAGE[g.clothes]; const o: Outfit = s ? { ...kit([...s]) } : { ...own }; if (s && own.clip) o.clip = own.clip; if (s && own.jewelry) o.jewelry = own.jewelry; delete o.bag; delete o.hat;
  return { ...o, ...kit([...(ears ? [`big-headphones:${g.cans}`] : []), `${SHADES[g.shades]}:${g.tint}`]) };
}
export class Wear {
  gear: Gear = { ...last }; private own = store.me.outfit; private here = true; private on: () => void; ears = true;
  constructor(private w: World, p: Place) { this.on = store.sub(() => { if (this.here && store.me.outfit !== this.own) { this.own = store.me.outfit; this.put(); } }); p.leave(() => this.off()); }
  put(): void { if (this.here) void this.w.me.doll.dress(store.me.look, outfitFor(this.gear, this.own, this.ears)).catch(() => { /* not on this device: she plays as she is */ }); }
  off(): void { if (!this.here) return; this.here = false; this.on(); void this.w.dress().catch(() => { /* as she is */ }); }
}
const SAME = 'Your own clothes';
/** Which picture a garment has; it comes when it is drawn. */
function picture(b: HTMLElement, id: string, col: number): void { const g = garment.get(id)!; const k = picKey(g, col); const show = (u: string): void => { b.innerHTML = `<img alt="" src="${u}">`; }; const u = keptPicture(k); if (u) show(u); else askPicture(k, g, col, show); }
/** The wardrobe behind the stage. One tap on the big button is enough: something good is chosen already. */
export function dressUp(wear: Wear, nights: { id: string; pic: string; name: string }[], go: (night: string) => void): HTMLElement {
  const g = wear.gear; const sheet = el('dj-sheet dj-dress'); let night = nights[0]?.id ?? ''; const redo: (() => void)[] = [];
  const row = (cls: string, n: number, on: () => number, set: (i: number) => void, draw: (b: HTMLElement, i: number) => void, name: (i: number) => string): void => { const box = el(cls); const l = Array.from({ length: n }, (_, i) => { const b = button('', '', name(i), () => { set(i); for (const f of redo) f(); wear.put(); }); box.append(b); return b; }); redo.push(() => l.forEach((b, i) => { const v = String(on() === i); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); draw(b, i); })); sheet.append(box); };
  const cols = (id: string) => (b: HTMLElement, i: number): void => { const c = garment.get(id)!.cols[i]!; b.innerHTML = `<u style="background:linear-gradient(135deg,${c[0]} 50%,${c[1] ?? c[0]} 50%)"></u>`; };
  sheet.append(el('dj-head', `<span class="dj-name"><i style="width:36px;height:36px">${pic('x-dj-cans')}</i><span>DJ look</span></span>`));
  row('dj-cols', 6, () => g.cans, (i) => { g.cans = i; }, cols('big-headphones'), (i) => `Headphones color ${i + 1}`);
  row('dj-wear', 3, () => g.shades, (i) => { g.shades = i; }, (b, i) => { const k = `${i}:${g.tint}`; if (b.dataset.k !== k) { b.dataset.k = k; picture(b, SHADES[i]!, g.tint); } }, (i) => garment.get(SHADES[i]!)!.name);
  row('dj-cols', 6, () => g.tint, (i) => { g.tint = i; }, (b, i) => cols(SHADES[g.shades]!)(b, i), (i) => `Glasses color ${i + 1}`);
  row('dj-wear', 3, () => g.clothes, (i) => { g.clothes = i; }, (b, i) => { if (b.dataset.k) return; b.dataset.k = '1'; const s = STAGE[i]; if (s) { const [id, c] = s[0]!.split(':'); picture(b, id!, +c!); } else b.innerHTML = pic('heart'); }, (i) => (i ? garment.get(STAGE[i]![0]!.split(':')[0]!)!.name : SAME));
  if (nights.length > 1) { const box = el('dj-wear'); box.style.gridTemplateColumns = `repeat(${nights.length},1fr)`; for (const n of nights) { const b = button('', pic(n.pic), n.name, () => { night = n.id; for (const q of box.children) q.setAttribute('aria-pressed', String(q === b)); }); b.setAttribute('aria-pressed', String(n.id === night)); box.append(b); } sheet.append(box); }
  const b = button('dj-pill go dj-go', `${pic('x-dj-ok')}<span>Showtime</span>`, 'Showtime', () => { last = { ...g }; go(night); }); sheet.append(b); for (const f of redo) f(); return sheet;
}
