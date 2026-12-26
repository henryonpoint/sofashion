import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { BLANKS, DYES, PRINTS, slotOf } from '../../game/denim';
import { fabric, FABRICS, hasMotif, MOTIFS, shapeOf, twoTone } from '../../game/design';
import type { DenimCtl } from '../../places/denim';
import { useSave } from '../../store';
import { askPicture, clothChips, keptPicture, picKey } from '../../view/wearpic';
import { Pic, type SheetProps } from '../App';
import './records.css';
import './toys.css';
import './denim.css';

function Blank({ cut }: { cut: string }): ReactNode { const g = shapeOf(cut)!; const key = picKey(g, 0); const [u, set] = useState(keptPicture(key)); useEffect(() => (u ? undefined : askPicture(key, g, 0, set)), [key]); // eslint-disable-line
  return u ? <img src={u} alt="" draggable={false} /> : null; }
/** Hang something up, dip it, print it, press a picture on it, wear it out. */
export default function DenimSheet({ close, props }: SheetProps): ReactNode { const c = props as DenimCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Bench c={c} close={close} /> : null; }
function Bench({ c, close }: { c: DenimCtl; close: () => void }): ReactNode {
  const s = useSyncExternalStore(c.s.sub, c.s.get); const save = useSave(); const [t, go] = useState(0); const [second, setSecond] = useState(false); const [need, setNeed] = useState(0); const d = s.d; useEffect(() => { setNeed(0); }, [save.coins, d.cut]); const two = twoTone(d); const part = second && two ? 'b' : 'a'; const cost = c.cost(); const chest = hasMotif(slotOf(d.cut)); const tab = t === 3 && !chest ? 0 : t;
  const [cloth, setCloth] = useState<string[]>([]); useEffect(() => { if (tab < 2) return; const h = setTimeout(() => setCloth(clothChips(d.a, d.b, tab === 3 ? { mark: true, fab: d.fab } : {})), 40); return () => clearTimeout(h); }, [tab, d.a, d.b, tab === 3 ? d.fab : 0]); // eslint-disable-line
  if (s.phase === 'done') return <div className="mallshop"><div className="won"><p>Made by you!</p><small><Pic n="hanger" />Saved in your closet</small></div><div className="foot two"><button className="soft" onClick={() => { sfx.tap(); c.again(); }}>Make another</button><button className="done" onClick={close}>Wear it out</button></div></div>;
  const tabs: [string, ReactNode][] = [['Piece', <Pic key="p" n="s-mx-jeans" />], ['Dye', <i key="d" className="sw" style={{ background: two ? `linear-gradient(135deg,${d.a} 50%,${d.b} 50%)` : d.a, borderRadius: '50%' }} />], ['Print', <Pic key="f" n="s-mx-fabric" />], ...(chest ? [['Picture', <Pic key="m" n="heart" />] as [string, ReactNode]] : [])];
  return <div className="mallshop denim"><div className="tabs" role="group" aria-label="Steps">{tabs.map(([n, x], i) => <button key={n} aria-label={n} title={n} aria-pressed={tab === i} onClick={() => { sfx.tap(); if (i !== tab) setCloth([]); go(i); }}>{x}</button>)}</div>
    <div className="body">
      {tab === 0 && <div className="five" style={{ ['--n' as string]: 4 }}>{BLANKS.map((x) => <button key={x} aria-label={shapeOf(x)!.name} title={shapeOf(x)!.name} aria-pressed={d.cut === x} onClick={() => c.change({ cut: x }, 'swap')}><Blank cut={x} /></button>)}</div>}
      {tab === 1 && <>{two && <div className="duo" role="group" aria-label="Which color">{(['a', 'b'] as const).map((x) => <button key={x} aria-pressed={part === x} onClick={() => { sfx.tap(); setSecond(x === 'b'); }}><i style={{ background: d[x] }} />{x === 'a' ? 'Main' : 'Second'}</button>)}</div>}<div className="dots" role="group" aria-label="Dye">{DYES.map((x, i) => <button key={x} aria-label={`Dye ${i + 1}`} aria-pressed={d[part] === x} style={{ background: x }} onClick={() => c.change({ [part]: x }, part === 'a' ? 'dye' : 'print')} />)}</div></>}
      {tab === 2 && <div className="five" style={{ ['--n' as string]: 4 }}>{PRINTS.map((n) => <button key={n} aria-label={fabric(n).name} title={fabric(n).name} aria-pressed={d.fab === n} onClick={() => c.change({ fab: n }, 'print')}><i className={n === 1 ? 'sw jean' : 'sw'} style={cloth.length === FABRICS.length ? { backgroundImage: `url(${cloth[FABRICS.findIndex((f) => f.n === n)]})`, backgroundSize: 'cover' } : { background: d.a }} /></button>)}</div>}
      {tab === 3 && <div className="five" style={{ ['--n' as string]: 4 }}>{MOTIFS.map((n, i) => <button key={n} aria-label={n} title={n} aria-pressed={d.motif === i} onClick={() => c.change({ motif: i }, 'press')}><i className="sw" style={cloth.length === MOTIFS.length ? { backgroundImage: `url(${cloth[i]})`, backgroundSize: 'cover' } : { background: d.a }} /></button>)}</div>}
    </div>
    {s.full && <p className="note" role="status">Your closet is full of designs</p>}
    <div className="foot"><button className="done" onClick={() => { if (!c.wear()) setNeed(Math.max(0, cost - save.coins)); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>Wear it <Pic n="coin" />{cost}</> : 'Wear it'}</button></div></div>;
}
