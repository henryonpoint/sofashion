import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { DJ, POSTERS } from '../../game/records';
import type { DigCtl, PosterCtl } from '../../places/records';
import { ITEMS } from '../../view/build';
import { Pic, type SheetProps } from '../App';
import { ItemThumb } from '../Thumb';
import { useSave } from '../../store';
import './records.css';

const Arrow = ({ to }: { to: 1 | -1 }): ReactNode => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round"><path d={to > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>;
/** Flip through the crate and put a record on. */
function Dig({ c }: { c: DigCtl }): ReactNode {
  const s = useSyncExternalStore(c.s.sub, c.s.get); const play = s.phase === 'play';
  return <div className="mallshop records"><div className="head">{play && s.now !== null ? <img className="now" src={c.pics[s.now]} alt="" /> : <Pic n="s-mx-sleeve" />}<span>{play ? 'Now playing' : 'Pick a record'}</span><div className="pips" aria-label={`${Math.min(DJ, s.dj)} of ${DJ} records played`}>{Array.from({ length: DJ }, (_, i) => <i key={i} className={i < s.dj ? 'on' : ''}><Pic n="s-mx-record" /></i>)}</div></div>
    <div className="grid sleeves">{c.pics.map((x, i) => <button key={i} aria-label={`Record ${i + 1}`} aria-pressed={s.i === i} onClick={() => c.go(i)}><img src={x} alt="" /></button>)}</div>
    <div className="foot">{play ? <><button className="soft" onClick={() => { sfx.tap(); c.back(); }}>More records</button><button className="done" onClick={() => c.dance()}>Dance</button></> : <><button className="soft turn" aria-label="Back" onClick={() => c.go(s.i - 1)}><Arrow to={-1} /></button><button className="done" onClick={() => c.play()}>Play it</button><button className="soft turn" aria-label="Next" onClick={() => c.go(s.i + 1)}><Arrow to={1} /></button></>}</div></div>;
}
function Posters({ c }: { c: PosterCtl }): ReactNode {
  const s = useSyncExternalStore(c.s.sub, c.s.get); const save = useSave(); const [need, setNeed] = useState(0); useEffect(() => { setNeed(0); }, [s.id, save.coins]); const d = ITEMS[s.id]!; const mine = (id: string): boolean => s.sent.includes(id) || (!!ITEMS[id]!.price && save.owned.includes(`item:${id}`)); const cost = save.free ? 0 : d.price ?? 0;
  return <div className="mallshop"><div className="head"><span>{d.name}</span></div>
    <div className="grid">{POSTERS.map((i) => { const n = ITEMS[i]!; return <button key={i} aria-label={n.name} title={n.name} aria-pressed={s.id === i} onClick={() => c.pick(i)}><ItemThumb id={i} /><b>{mine(i) ? <Pic n="heart" /> : n.price && !save.free ? <><Pic n="coin" />{n.price}</> : 'Free'}</b></button>; })}</div>
    <div className="foot">{mine(s.id) ? <button className="done" disabled><Pic n="home" />In a box at home</button> : <button className="done" onClick={() => { if (!c.buy()) setNeed(cost - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>Buy <Pic n="coin" />{cost}</> : 'Take it home'}</button>}</div></div>;
}
export default function RecordsSheet({ close, props }: SheetProps): ReactNode {
  const c = props as DigCtl | PosterCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return !c ? null : c.kind === 'dig' ? <Dig c={c} /> : <Posters c={c} />;
}
