import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { MacaronCtl } from '../../places/fr-macarons';
import { useSave } from '../../store';
import { FLAVORS, NAMES, RIBBONS, TOPS } from '../../world/france/macaron';
import { Pic, type SheetProps } from '../App';
import './records.css';
import './toys.css';
import './fr-macaron.css';

const Mac = ({ f }: { f: number }): ReactNode => { const [c, cream] = FLAVORS[f]!; return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 23h24v1.500c0 2-3 3-12 3s-12-1-12-3z" fill={c} /><path d="M3.500 20.500q1.500-2.500 3-1 1.500-1.500 3 0 1.500-1.500 3 0 1.700-1.500 3.500 0 1.700-1.500 3.500 0 1.500-1.500 3 0 1.500-1.500 3 0 1.500-1.500 3 1l-.5 3H4z" fill={cream} stroke="#54306b1f" strokeWidth=".6" /><path d="M4 18c0-7 5-12 12-12s12 5 12 12c0 1.500-24 1.500-24 0z" fill={c} stroke="#54306b22" strokeWidth=".7" /><path d="M8 13c1.300-2.500 3.300-3.800 5.500-4.300" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.800" strokeLinecap="round" /></svg>; };
const TopPic = ({ id }: { id: string }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true">{id === 'berry' ? <><path d="M16 29C8 23 6 17 8 12.500c2-3.500 14-3.500 16 0 2 4.500 0 10.500-8 16.500z" fill="#e8384f" /><path d="M16 11 9 8.500l4-.5 3-4.500L19 8l4 .5z" fill="#6fa37a" stroke="#6fa37a" strokeWidth="1.500" strokeLinejoin="round" /><path d="M12.500 16v1M19.500 16v1M16 20v1" stroke="#ffd9a0" strokeWidth="1.800" strokeLinecap="round" /></> : id === 'heart' ? <><path d="M16 14v15" stroke="#e0a93a" strokeWidth="2.200" strokeLinecap="round" /><path d="M16 22C7 16 6 11 8 7.500c2-3 6-2.500 8 1 2-3.500 6-4 8-1 2 3.500 1 8.500-8 14.500z" fill="#ff5a92" /></> : <><path d="M16 16 5 9v14zM16 16l11-7v14z" fill="#ff9ebd" stroke="#ff9ebd" strokeWidth="2.500" strokeLinejoin="round" /><circle cx="16" cy="16" r="3.600" fill="#ff7fa8" /></>}</svg>;

/** Two games at the tea room: a tower she builds macaron by macaron, and a box of six to take along. */
export default function Macaron({ close, props }: SheetProps): ReactNode {
  const c = props as MacaronCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Counter c={c} /> : null;
}
function Counter({ c }: { c: MacaronCtl }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const save = useSave(); const [need, setNeed] = useState(0); useEffect(() => { setNeed(0); }, [save.coins, s.mode]); const cost = c.cost();
  if (s.phase === 'party') return <div className="mallshop fr-mac"><div className="won"><p>Tea time!</p></div></div>;
  if (s.phase === 'done') return <div className="mallshop fr-mac"><div className="won"><p>Delicious!</p>{s.mode === 'tower' && <small><Pic n="home" />{s.full ? 'The box at home is full' : 'One more in a box at home'}</small>}</div><div className="foot"><button className="soft" onClick={() => { sfx.tap(); c.again(); }}>Make another</button></div></div>;
  const pay = (word: string): ReactNode => <button className="done" onClick={() => { if (!c.finish()) setNeed(cost - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>{word} <Pic n="coin" />{cost}</> : word}</button>;
  return <div className="mallshop fr-mac"><div className="flavors" role="group" aria-label="Flavors">{FLAVORS.map((_, i) => <button key={i} aria-label={NAMES[i]} aria-pressed={s.pick === i} onClick={() => c.flavor(i)}><Mac f={i} /></button>)}</div>
    {s.ready ? <div className="last">{s.mode === 'tower' ? <div className="pick" role="group" aria-label="On top">{TOPS.map((x) => <button key={x} aria-label={{ berry: 'Strawberry', heart: 'Heart', bow: 'Bow' }[x]} aria-pressed={s.top === x} onClick={() => c.crown(x)}><TopPic id={x} /></button>)}</div> : <div className="pick" role="group" aria-label="Ribbon">{RIBBONS.map((x, i) => <button key={x} aria-label={`Ribbon ${i + 1}`} aria-pressed={s.ribbon === x} onClick={() => c.tie(x)}><i style={{ background: x }} /></button>)}</div>}{(s.mode === 'tower' ? s.top : s.ribbon) && pay(s.mode === 'tower' ? 'Serve it' : 'Take it')}</div>
      : <div className="last"><div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={s.all} aria-valuenow={s.n}><i style={{ width: `${s.n / s.all * 100}%` }} /></div><button className="dice" aria-label="Surprise" onClick={() => c.dice()}><Pic n="k-shuffle" /></button></div>}</div>;
}
