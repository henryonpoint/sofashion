import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { FOLDS, MILKS } from '../../game/latte';
import { CUPS, type LatteCtl, type LatteState } from '../../places/cafeup';
import { Pic, type SheetProps } from '../App';
import './latte.css';

const none: LatteState = { milk: 0, fold: 2, tool: 'pour', cup: 0, phase: 'draw', word: '', coins: 0, any: false };
/** Draw with milk right on the cup. Here she only picks the milk, the stick, and how often a stroke repeats. */
export default function LatteSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as LatteCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]);
  if (!ctl) return null; if (s.phase === 'look') return <div className="latte"><div className="won"><div className="bob"><Pic n="s-latteheart" /></div></div></div>;
  if (s.phase === 'done') return <div className="latte"><div className="won"><p>{s.word}</p><div className="prize"><Pic n="coin" /><b>{s.coins}</b></div><div className="row"><button className="done" onClick={() => { sfx.pick(); close(); }}>Sip it</button><button className="soft" onClick={() => { sfx.tap(); ctl.again(); }}>Again</button></div></div></div>;
  return <div className="latte">
    <div className="line first" role="group" aria-label="Milk">{MILKS.map((m, i) => <button key={m.id} className="jug" aria-label={m.name} title={m.name} aria-pressed={s.tool === 'pour' && s.milk === i} onClick={() => ctl.set({ milk: i, tool: 'pour' })}><i style={{ background: m.c }} /></button>)}</div>
    <div className="line" role="group" aria-label="Pattern"><button aria-label="Stir" title="Stir" aria-pressed={s.tool === 'swirl'} onClick={() => ctl.set({ tool: 'swirl' })}><Pic n="s-stir" /></button>{FOLDS.map((f) => <button key={f} aria-label={{ 1: 'Free', 2: 'Mirror', 6: 'Flower' }[f]} title={{ 1: 'Free', 2: 'Mirror', 6: 'Flower' }[f]} aria-pressed={s.fold === f} onClick={() => ctl.set({ fold: f })}><Pic n={`s-fold${f}`} /></button>)}<span />{CUPS.map((c, i) => <button key={c} className="cup" aria-label={`Cup ${i + 1}`} aria-pressed={s.cup === i} onClick={() => ctl.set({ cup: i })}><i style={{ background: c }} /></button>)}</div>
    <div className="foot"><button className="soft" aria-label="Start over" disabled={!s.any} onClick={() => ctl.clear()}><Pic n="s-fresh" /></button><button className="done" onClick={() => ctl.done()}>All done</button></div>
  </div>;
}
