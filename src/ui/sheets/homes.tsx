import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { homeKey, HOMES, isMine, type HomeDef } from '../../game/homes';
import { store, useSave } from '../../store';
import { leave } from '../../world/house';
import { Pic, type SheetProps } from '../App';
import './homes.css';

/** Pictures of all her homes, and the ones she can move into next. From a front door it also leads outside. */
export default function Homes({ w, close, props }: SheetProps): ReactNode {
  const s = useSave(); const here = w.place?.def.id; const from = props as { door?: string; pick?: string } | undefined; const door = from?.door; const out = door?.startsWith('beach') ? ['summer', 'Beach'] as const : door?.startsWith('country') ? ['t-barn', 'Countryside'] as const : door?.startsWith('neighborhood') ? ['h-bungalow', 'Neighborhood'] as const : ['street', 'Go outside'] as const; const [asked, setAsked] = useState(from?.pick ?? ''); const [no, setNo] = useState(0);
  const go = (to: string): void => { close(); w.busy = false; leave(w, to); };
  const pick = (h: HomeDef): void => {
    if (h.id === here) { sfx.pop(); close(); return; } if (isMine(h, s)) { sfx.pop(); go(`${h.id}.door`); return; }
    if (asked !== h.id) { sfx.tap(); setAsked(h.id); setNo(0); return; }
    if (!store.buy(homeKey(h.id), h.price)) { sfx.nope(); setNo(no + 1); return; } sfx.coin(); go(`${h.id}.door`);
  };
  return <><h2>My homes</h2><div className="opts"><div className="homes">
    {door && <button className="mine out" onClick={() => { sfx.pop(); go(door); }}><i><Pic n={out[0]} /></i><b>{out[1]}</b></button>}
    {HOMES.map((h) => { const mine = isMine(h, s); const ask = asked === h.id && !mine; const far = h.price - s.coins; return <button key={h.id} className={`${mine ? 'mine' : ''}${ask ? ' ask' : ''}`} aria-pressed={here === h.id} aria-label={mine ? h.name : `${h.name}, ${h.price} coins`} onClick={() => pick(h)}>
      <i><Pic n={h.icon} /></i><b>{h.name}</b>
      {mine ? <em className="go"><Pic n={here === h.id ? 'heart' : 'key'} /></em> : ask ? <em key={no} className={far > 0 ? `far${no ? ' no' : ''}` : 'buy'}>{far > 0 ? <><Pic n="coin" />{far} to go</> : <><Pic n="key" />Move in</>}</em> : <em><Pic n="coin" />{h.price}</em>}
    </button>; })}
  </div></div></>;
}
