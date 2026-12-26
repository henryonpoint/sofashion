import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { CANDIES, PACKS, price, ROOM, type Pack } from '../../game/candy';
import type { MixCtl } from '../../places/candy';
import { useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './records.css';
import './toys.css';
import './candy.css';

const One = ({ i, c }: { i: number; c: string }): ReactNode => [<circle key="0" r="6.500" fill={c} />, <path key="1" d="M0 6C-10-1-5-9 0-3.500 5-9 10-1 0 6z" fill={c} />, <path key="2" d="M0-8l2.300 5 5.400.600-4 3.700 1.100 5.400L0 4l-4.800 2.700 1.100-5.400-4-3.700 5.400-.600z" fill={c} />, <path key="3" d="M0-8c2 5 6 6 6 10A6 6 0 0 1-6 2c0-4 4-5 6-10z" fill={c} />, <rect key="4" x="-8" y="-5" width="16" height="10" rx="5" fill={c} />, <g key="5"><circle r="7" fill="#fff" stroke="#e9d5dc" /><path d="M0 0C3-3 0-6-3-6M0 0c4 1 6-2 6-5M0 0c-1 4 2 6 5 5M0 0c-4 0-6 2-6 5" stroke="#ff4f5f" strokeWidth="2.200" fill="none" /></g>, <rect key="6" x="-6.500" y="-6.500" width="13" height="13" rx="2.500" fill={c} />, <circle key="7" r="5.500" fill="none" stroke={c} strokeWidth="4" />][i];
const Candy = ({ i }: { i: number }): ReactNode => { const l = CANDIES[i]!.cols; return <svg viewBox="0 0 40 40" aria-hidden="true">{[[12, 25, 0], [28, 25, 1], [20, 13, 2]].map(([x, y, n]) => <g key={n} transform={`translate(${x} ${y}) rotate(${n! * 40 - 30})`}><One i={i} c={l[n! % l.length]!} /></g>)}</svg>; };
const Wrap = ({ p }: { p: Pack }): ReactNode => (p === 'bag' ? <Pic n="s-mx-bag" /> : <svg viewBox="0 0 32 32" aria-hidden="true">{p === 'box' ? <><path d="M16 29C-2 17 3 3 11 4c3 0 4 2 5 4 1-2 2-4 5-4 8-1 13 13-5 25z" fill="#e8384f" /><path d="M16 24C5 16 7 8 11.500 8c2.500 0 3.500 2 4.500 4 1-2 2-4 4.500-4C25 8 27 16 16 24z" fill="#ffd9e2" /></> : <><rect x="7" y="8" width="18" height="21" rx="4" fill="#d9f1f7" /><path d="M7 17h18v8a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="#ffd34d" /><rect x="6" y="4" width="20" height="5" rx="2" fill="#2fa79a" /></>}</svg>);
/** Something to fill, eight jars to scoop from, and the scale. */
export default function CandySheet({ close, props }: SheetProps): ReactNode { const c = props as MixCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Mix c={c} close={close} /> : null; }
function Mix({ c, close }: { c: MixCtl; close: () => void }): ReactNode {
  const s = useSyncExternalStore(c.s.sub, c.s.get); const save = useSave(); const [need, setNeed] = useState(0); useEffect(() => { setNeed(0); }, [save.coins, s.n]); const full = s.n >= ROOM[s.pack]; const cost = save.free ? 0 : price(s.n);
  if (s.phase === 'done') return <div className="mallshop"><div className="won"><p>Looks delicious!</p></div><div className="foot two"><button className="soft" onClick={() => { sfx.tap(); c.take(); close(); }}>Take it along</button><button className="done" onClick={() => { sfx.pick(); c.give(); close(); }}><Pic n="gift" />Give it away</button></div></div>;
  return <div className="mallshop candy"><div className="tabs" role="group" aria-label="What to fill">{PACKS.map((x) => <button key={x} aria-label={{ bag: 'Paper bag', box: 'Heart box', jar: 'Jar' }[x]} aria-pressed={s.pack === x} onClick={() => c.pack(x)}><Wrap p={x} /></button>)}</div>
    <div className="body"><div className="five" style={{ ['--n' as string]: 4 }}>{CANDIES.map((x, i) => <button key={x.id} aria-label={x.name} title={x.name} disabled={full} onClick={() => c.pour(i)}><Candy i={i} /></button>)}</div></div>
    <div className="bar" role="progressbar" aria-label="How full it is" aria-valuemin={0} aria-valuemax={ROOM[s.pack]} aria-valuenow={s.n}><i style={{ width: `${s.n / ROOM[s.pack] * 100}%` }} /></div>
    <div className="foot"><button className="soft undo" aria-label="Undo" disabled={!s.n} onClick={() => c.back()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" /></svg></button><button className="done" disabled={!s.n} onClick={() => { if (!c.done()) setNeed(cost - save.coins); }}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>Tie a bow <Pic n="coin" />{cost}</> : 'Tie a bow'}</button></div></div>;
}
