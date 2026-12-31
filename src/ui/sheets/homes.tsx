import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { groupOf, GROUPS, homeKey, HOMES, isMine, type HomeDef, type HomeGroup } from '../../game/homes';
import { store, useSave } from '../../store';
import { leave } from '../../world/house';
import { Pic, type SheetProps } from '../App';
import './homes.css';

const TABS: Record<HomeGroup, [pic: string, name: string]> = { city: ['h-penthouse', 'City'], water: ['h-beach', 'Water'], country: ['h-cottage', 'Country'], france: ['f-eiffel', 'France'], italy: ['i-lemon', 'Italy'], asia: ['as-lantern', 'Lantern Bay'], montana: ['mt-peak', 'Montana'] };
/** Pictures of all her homes, and the ones she can move into next, in the city, by the water and in the country. From a front door it also leads outside, first in its group. It opens at the group of the door she came from, `at` or `pick`. */
export default function Homes({ w, close, props }: SheetProps): ReactNode {
  const s = useSave(); const here = w.place?.def.id; const from = props as { door?: string; pick?: string; at?: string } | undefined; const door = from?.door; const out = door?.startsWith('fr-versailles') ? ['f-palace', 'Gardens'] as const : door?.startsWith('fr-champs') ? ['f-arc', 'Champs-Élysées'] as const : door?.startsWith('fr-') ? ['f-mill', 'Montmartre'] as const : door?.startsWith('it-') ? ['i-village', 'Harbor village'] as const : door?.startsWith('as-harbor') ? ['as-ferry', 'Harbor'] as const : door?.startsWith('as-') ? ['as-garden', 'Garden valley'] as const : door?.startsWith('mt-') ? ['mt-lodge', 'Big Sky'] as const : door?.startsWith('beach') ? ['summer', 'Beach'] as const : door?.startsWith('country') ? ['t-barn', 'Countryside'] as const : door?.startsWith('sorority') ? ['so-house', 'Starlight House'] as const : door?.startsWith('neighborhood') ? ['h-bungalow', 'Garden Lane'] as const : ['street', 'Go outside'] as const; const [asked, setAsked] = useState(from?.pick ?? ''); const [no, setNo] = useState(0);
  const first = groupOf(from?.at ?? HOMES.find((h) => h.id === from?.pick)?.door ?? HOMES.find((h) => h.id === here)?.door ?? 'street'); const [tab, setTab] = useState(first); const box = useRef<HTMLDivElement>(null);
  const show = (g: HomeGroup, smooth: boolean): void => { const o = box.current; const to = o?.querySelector<HTMLElement>(`[data-group=${g}]`); if (o && to) o.scrollTo({ top: g === GROUPS[0] ? 0 : to.offsetTop + 4, behavior: smooth ? 'smooth' : 'auto' }); };
  useEffect(() => { if (first !== GROUPS[0]) show(first, false); }, []); // eslint-disable-line
  /** The tab follows the pictures. */
  const scrolled = (): void => { const o = box.current; if (!o) return; const y = o.scrollTop + o.clientHeight * 0.4; const end = o.scrollTop + o.clientHeight > o.scrollHeight - 6; let g: HomeGroup = GROUPS[0]; for (const q of GROUPS) { const e = o.querySelector<HTMLElement>(`[data-group=${q}]`); if (e && (end || e.offsetTop <= y)) g = q; } setTab(g); };
  const go = (to: string): void => { close(); w.busy = false; leave(w, to); };
  const pick = (h: HomeDef): void => {
    if (h.id === here) { sfx.pop(); close(); return; } if (isMine(h, s)) { sfx.pop(); go(`${h.id}.door`); return; }
    if (asked !== h.id) { sfx.tap(); setAsked(h.id); setNo(0); return; }
    if (!store.buy(homeKey(h.id), h.price)) { sfx.nope(); setNo(no + 1); return; } sfx.coin(); go(`${h.id}.door`);
  };
  const card = (h: HomeDef): ReactNode => { const mine = isMine(h, s); const ask = asked === h.id && !mine; const far = h.price - s.coins; return <button key={h.id} className={`${mine ? 'mine' : ''}${ask ? ' ask' : ''}`} aria-pressed={here === h.id} aria-label={mine ? h.name : `${h.name}, ${h.price} coins`} onClick={() => pick(h)}>
    <i><Pic n={h.icon} /></i><b>{h.name}</b>
    {mine ? <em className="go"><Pic n={here === h.id ? 'heart' : 'key'} /></em> : ask ? <em key={no} className={far > 0 ? `far${no ? ' no' : ''}` : 'buy'}>{far > 0 ? <><Pic n="coin" />{far} to go</> : <><Pic n="key" />Move in</>}</em> : <em><Pic n="coin" />{h.price}</em>}
  </button>; };
  return <><h2>My homes</h2>
    <div className="home-tabs" role="tablist">{GROUPS.map((g) => <button key={g} role="tab" aria-selected={tab === g} aria-label={TABS[g][1]} onClick={() => { sfx.tap(); show(g, true); }}><Pic n={TABS[g][0]} /><span>{TABS[g][1]}</span></button>)}</div>
    <div className="opts homes-list" ref={box} onScroll={scrolled}>
      {GROUPS.map((g) => <section key={g} data-group={g} aria-label={TABS[g][1]}>{door && g === first && <button className="mine out" onClick={() => { sfx.pop(); go(door); }}><i><Pic n={out[0]} /></i><b>{out[1]}</b></button>}<div className="homes">{HOMES.filter((h) => groupOf(h.door) === g && (!h.sisters || isMine(h, s))).map(card)}</div></section>)}
    </div></>;
}
