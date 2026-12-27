import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { GownCtl } from '../../places/fr-mode';
import { useSave } from '../../store';
import { CUTS, DYES, FABRICS, PINS, TRIMS, type GownPlan } from '../../world/france/gown';
import { Pic, type SheetProps } from '../App';
import { cloth } from './toys';
import './fr-gown.css';

const SAY = { ball: 'Ball gown', bias: 'Evening gown', pouf: 'Party dress', suit: 'Skirt suit', bow: 'Bows', rose: 'Roses', pearl: 'Pearls' } as const;
const sw = (f: string, a: string, b: string): ReactNode => <i className="sw" style={f === 'gloss' ? { background: `linear-gradient(115deg, #0001 10%, #fffb 32%, #0000 52%, #fff7 70%, #0001 90%), ${a}` } : cloth(f, a, b)} />;
/** The four cuts in her colors. */
function Cut({ id, p }: { id: GownPlan['cut']; p: GownPlan }): ReactNode {
  const a = p.main; const b = p.second; const k = { stroke: '#54306b33', strokeWidth: 0.8, strokeLinejoin: 'round' as const };
  return <svg viewBox="0 0 32 32" aria-hidden="true">{id === 'ball' ? <><path d="M13 13h6c2 6 7 11 11 15-8 3-20 3-28 0 4-4 9-9 11-15z" fill={a} {...k} /><path d="M13 13h6c2 5 5 8 7 10-6 2-14 2-20 0 2-2 5-5 7-10z" fill={b} {...k} /><path d="M11 5q2.500 2 5 0 2.500 2 5 0l-2 8h-6z" fill={a} {...k} /><circle cx="9.500" cy="7" r="2.600" fill={b} {...k} /><circle cx="22.500" cy="7" r="2.600" fill={b} {...k} /></>
    : id === 'bias' ? <><path d="M11 9 3 29h26L21 9z" fill={b} {...k} /><path d="M12.500 12h7c1.500 5 0 9 3 17h-13c3-8 1.500-12 3-17z" fill={a} {...k} /><path d="M13.500 2.500 11.500 7q2.500 1.500 4.500 0 2 1.500 4.500 0l-2-4.500M11.500 7l1 5h7l1-5q-2.500 1.500-4.500 0-2 1.500-4.500 0z" fill={a} {...k} /></>
      : id === 'pouf' ? <><path d="M8 19c-3 2-4 5-5 7 8 3 18 3 26 0-1-2-2-5-5-7z" fill={a} {...k} /><path d="M10 15c-3 2-4 4-5 6 7 2.500 15 2.500 22 0-1-2-2-4-5-6z" fill={b} {...k} /><path d="M13 12c-3 1-5 3-6 5 6 2 12 2 18 0-1-2-3-4-6-5z" fill={a} {...k} /><path d="M11 5q2.500 2 5 0 2.500 2 5 0l-2 7h-6z" fill={a} {...k} /><circle cx="8.500" cy="7" r="3.200" fill={a} {...k} /><circle cx="23.500" cy="7" r="3.200" fill={a} {...k} /></>
        : <><path d="M12.500 15h7l6 13c-6 2-13 2-19 0z" fill={b} {...k} /><path d="M12 6 7.500 8 6 17l2.500.500L10.500 12M20 6l4.500 2L26 17l-2.500.500L21.500 12" fill={a} {...k} /><path d="M12 6h8l-.5 7 3 5c-4 1.500-9 1.500-13 0l3-5z" fill={a} {...k} /><path d="m12 6 4 5 4-5z" fill={b} {...k} /><ellipse cx="16" cy="3.600" rx="7" ry="1.500" fill={a} {...k} /></>}</svg>;
}
const TrimPic = ({ id, c }: { id: string; c: string }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true">{id === 'bow' ? <><path d="M16 15 5 8v14zM16 15l11-7v14zM14 17l-4 10M18 17l4 10" fill={c} stroke={c} strokeWidth="2.500" strokeLinejoin="round" /><circle cx="16" cy="15" r="3.500" fill={c} stroke="#0003" /></> : id === 'rose' ? <><path d="M7 21c-3 0-5 2-5 5 4 1 7-1 8-3M25 21c3 0 5 2 5 5-4 1-7-1-8-3" fill="#6fa37a" /><circle cx="16" cy="15" r="10" fill={c} /><path d="M16 15a3 3 0 1 1 3 3 6 6 0 1 1-8-6M8 18c2 5 10 7 15 1" fill="none" stroke="#0003" strokeWidth="1.800" strokeLinecap="round" /></> : <>{[[16, 9], [10, 12], [22, 12], [10, 18], [22, 18], [16, 21], [16, 15], [16, 27]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.300" fill={c} stroke="#54306b33" />)}</>}</svg>;
const Dots = ({ v, set, label }: { v: string; set: (c: string) => void; label: string }): ReactNode => <div className="dots" role="group" aria-label={label}>{DYES.map((c, i) => <button key={c} aria-label={`${label} ${i + 1}`} aria-pressed={v === c} style={{ background: c }} onClick={() => set(c)} />)}</div>;

/** Cut, cloth, trimming; then she pins it on with her own finger, and the house gives a show. */
export default function Gown({ close, props }: SheetProps): ReactNode {
  const c = props as GownCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Studio c={c} /> : null;
}
function Studio({ c }: { c: GownCtl }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const save = useSave(); const [tab, go] = useState(0); const [need, setNeed] = useState(0); useEffect(() => { setNeed(0); }, [save.coins]); useEffect(() => { if (s.phase === 'design') go(0); }, [s.phase]); const p = s.plan; const cost = c.cost();
  if (s.phase === 'show') return <div className="mallshop fr-gown small"><div className="won"><p>Your show!</p></div></div>;
  if (s.phase === 'done') return <div className="mallshop fr-gown small"><div className="won"><p>Bravo!</p><small><Pic n="home" />{s.full ? 'The box at home is full' : 'Also in a box at home'}</small></div><div className="foot"><button className="soft" onClick={() => { sfx.tap(); c.again(); }}>Make another</button></div></div>;
  if (s.phase === 'pin') return <div className="mallshop fr-gown small"><div className="pins6" role="progressbar" aria-label="Pinned on" aria-valuemin={0} aria-valuemax={PINS} aria-valuenow={s.n}>{Array.from({ length: PINS }, (_, i) => <i key={i} className={i < s.n ? 'in' : ''}><TrimPic id={p.trim} c={p.tint} /></i>)}</div><button className="big" aria-label="Pin the next one" onClick={() => c.pin()}><span><TrimPic id={p.trim} c={p.tint} /></span></button></div>;
  return <div className="mallshop fr-gown"><div className="tabs" role="group" aria-label="Steps">{[<Cut key="a" id={p.cut} p={p} />, <span key="b">{sw(p.cloth, p.main, p.second)}</span>, <i key="c" className="sw" style={{ background: p.second, borderRadius: '50%' }} />, <TrimPic key="d" id={p.trim} c={p.tint} />].map((x, i) => <button key={i} aria-label={['Cut', 'Fabric', 'Second color', 'Trimming'][i]} aria-pressed={tab === i} onClick={() => { sfx.tap(); go(i); }}>{x}</button>)}</div>
    <div className="body">
      {tab === 0 && <div className="five" style={{ ['--n' as string]: 5 }}>{CUTS.map((x) => <button key={x} aria-label={SAY[x]} aria-pressed={p.cut === x} onClick={() => c.change({ cut: x })}><Cut id={x} p={p} /></button>)}<button aria-label="Surprise" onClick={() => c.dice()}><Pic n="k-shuffle" /></button></div>}
      {tab === 1 && <><div className="five cl">{FABRICS.map((x) => <button key={x} aria-label={x === 'gloss' ? 'satin' : x} aria-pressed={p.cloth === x} onClick={() => c.change({ cloth: x })}>{sw(x, p.main, p.second)}</button>)}</div><Dots label="Color" v={p.main} set={(main) => c.change({ main })} /></>}
      {tab === 2 && <Dots label="Second color" v={p.second} set={(second) => c.change({ second })} />}
      {tab === 3 && <><div className="five tr" style={{ ['--n' as string]: 3 }}>{TRIMS.map((x) => <button key={x} aria-label={SAY[x]} aria-pressed={p.trim === x} onClick={() => c.change({ trim: x })}><TrimPic id={x} c={p.tint} /></button>)}</div><Dots label="Trimming color" v={p.tint} set={(tint) => c.change({ tint })} /></>}
    </div>
    <div className="foot">{tab < 3 ? <button className="done" onClick={() => { sfx.tap(); go(tab + 1); }}>Next</button> : <button className="done" onClick={() => { if (!c.make()) setNeed(cost - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>Pin it on <Pic n="coin" />{cost}</> : 'Pin it on'}</button>}</div></div>;
}
