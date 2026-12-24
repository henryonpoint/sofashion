import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Showroom } from '../../places/furniture';
import { useSave } from '../../store';
import { ITEMS } from '../../view/build';
import { FOR_SALE } from '../../view/forsale';
import { bare } from '../../game/restyle';
import { COLSETS } from '../../view/shapes';
import { Pic, type SheetProps } from '../App';
import { ItemThumb } from '../Thumb';
import './showroom.css';

const none = { id: 'clam-chair', col: 0, trying: false };
/** Pick something, see it turn on the stage, try it, and buy it for the home. */
export default function ShowroomSheet({ close, props }: SheetProps): ReactNode {
  const c = props as Showroom | undefined; const save = useSave(); const s = useSyncExternalStore(c?.sub ?? (() => () => {}), c?.get ?? (() => none)); const [need, setNeed] = useState(0);
  useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); useEffect(() => { setNeed(0); }, [s.id, save.coins]); if (!c) return null;
  const d = ITEMS[s.id]!; const mine = (id: string): boolean => save.free || save.owned.includes(`item:${id}`); const cols = COLSETS[d.cols] ?? [];
  return <div className="showroom"><div className="head"><span>{d.name}</span>{cols.length > 1 && <div className="cols" role="group" aria-label="Color">{cols.slice(0, 4).map((k, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={s.col === i} onClick={() => c.color(i)}><i style={{ background: `linear-gradient(135deg, ${bare(k[0]!)} 50%, ${bare(k[1] ?? k[0]!)} 50%)` }} /></button>)}</div>}</div>
    <div className="list">{FOR_SALE.map((i) => <button key={i.id} title={i.name} aria-label={mine(i.id) ? `${i.name}, yours` : `${i.name}, ${i.price} coins`} aria-pressed={s.id === i.id} onClick={() => c.pick(i.id)}><ItemThumb id={i.id} /><b>{mine(i.id) ? <Pic n="heart" /> : <><Pic n="coin" />{i.price}</>}</b></button>)}</div>
    <div className="foot">{d.seats?.length ? <button className="soft" onClick={() => c.sit()}>{s.trying ? 'Get up' : 'Try it'}</button> : null}{mine(d.id) ? <button className="done" disabled>Yours</button> : <button className="done" onClick={() => { if (!c.buy()) setNeed(d.price! - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : <>Buy <Pic n="coin" />{d.price}</>}</button>}</div></div>;
}
