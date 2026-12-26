import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { bare } from '../../game/restyle';
import { priceOf, type RoomSet } from '../../game/showhome';
import { useSave } from '../../store';
import { ITEMS } from '../../view/build';
import { Pic, type SheetProps } from '../App';
import { ItemThumb } from '../Thumb';
import './showroom.css';

export interface SetView { set: RoomSet; look: number; at: number; /** The first piece of a visit is a present. */ gift: boolean; sent: number[] }
export interface SetCtl { get(): SetView; sub(f: () => void): () => void; pick(i: number): void; look(i: number): void; send(): boolean; stop(): void }
/** Everything in one show room. Tap a piece here or in the room, change the colors, and have it sent home in a moving box. */
export default function ShowSet({ props }: SheetProps): ReactNode {
  const c = props as SetCtl; const save = useSave(); const s = useSyncExternalStore(c.sub, c.get); const [need, setNeed] = useState(0); useEffect(() => () => c.stop(), [c]); useEffect(() => { setNeed(0); }, [s.at, save.coins]);
  const d = ITEMS[s.set.l[s.at]![0]]!; const price = s.gift ? 0 : priceOf(d.cat, d.place); const seen = new Set<string>(); const list = s.set.l.map((p, i) => ({ id: p[0], i })).filter((q) => !seen.has(q.id) && !!seen.add(q.id));
  return <div className="showroom"><div className="head"><span>{d.name}</span><div className="cols" role="group" aria-label="Colors of the room">{s.set.wall[1].map((k, i) => <button key={i} aria-label={`Colors ${i + 1}`} aria-pressed={s.look === i} onClick={() => c.look(i)}><i style={{ background: `linear-gradient(135deg, ${bare(k[1]!)} 50%, ${bare(s.set.floor[1][i]![0]!)} 50%)` }} /></button>)}</div></div>
    <div className="list">{list.map(({ id, i }) => <button key={id} title={ITEMS[id]!.name} aria-label={ITEMS[id]!.name} aria-pressed={s.set.l[s.at]![0] === id} onClick={() => c.pick(i)}><ItemThumb id={id} />{s.sent.includes(i) && <b><Pic n="home" /></b>}</button>)}</div>
    <div className="foot"><button className="done" onClick={() => { if (!c.send()) setNeed(price - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : s.gift ? <><Pic n="gift" />Take it home, free</> : <><Pic n="home" />Send home <Pic n="coin" />{price}</>}</button></div></div>;
}
