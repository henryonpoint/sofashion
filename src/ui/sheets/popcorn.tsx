import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { DRINKS, FLAVORS } from '../../game/cinema';
import type { CornGame } from '../../places/cinema';
import { useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './fun.css';

/** Popcorn: hold to pop, shake a flavor over it, choose a drink, and carry it all away. */
export default function Popcorn({ close, props }: SheetProps): ReactNode {
  const g = props as CornGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); return g ? <Corn g={g} close={close} /> : null;
}
function Corn({ g, close }: { g: CornGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const { coins } = useSave(); const ready = s.fill > 0.25; const free = (q: { price: number }, other: number): boolean => coins >= q.price + other; const pf = FLAVORS[s.flavor]!.price; const pd = s.drink === null ? 0 : DRINKS[s.drink]!.price;
  const chip = (q: { name: string; pic: string; price: number }, on: boolean, ok: boolean, f: () => void): ReactNode => <button key={q.name} className={`fun-chip${on ? ' on' : ''}`} aria-label={q.name} aria-pressed={on} disabled={!ok} onClick={f}><Pic n={q.pic} />{q.price > 0 && <small><Pic n="coin" />{q.price}</small>}</button>;
  return <div className="fun corn"><div className="fun-row">{FLAVORS.map((q, i) => chip(q, s.flavor === i && s.mix > 0.02, free(q, pd), () => g.flavor(i)))}</div><div className="fun-row">{DRINKS.map((q, i) => chip(q, s.drink === i, free(q, pf), () => g.drink(i)))}</div>
    <div className="fun-row end"><button className="fun-hold" style={{ ['--k' as string]: s.fill }} aria-label="Pop more corn" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); g.pour(true); }} onPointerUp={() => g.pour(false)} onPointerCancel={() => g.pour(false)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') g.pour(true); }} onKeyUp={() => g.pour(false)}><Pic n="s-corn-butter" /></button><button className="done" disabled={!ready} onClick={() => { g.take(); close(); }}>Take it{s.cost > 0 && <span className="fun-cost"><Pic n="coin" />{s.cost}</span>}</button></div></div>;
}
