import { useEffect, useRef, useSyncExternalStore, type PointerEvent as Point, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { BONUS, count, cropOf, CUSTOMERS, FULL, listOf, TIP } from '../../game/farm';
import type { FarmCtl, FarmState } from '../../places/country';
import { Pic, type SheetProps } from '../App';
import { basketArt, cropArt } from '../art/farm';
import { Draw } from './cafemenu';
import './cafe.css';
import './farm.css';

const blank: FarmState = { phase: 'coming', patch: [], crops: [], want: null, made: {}, n: 0, moods: [] };
const FACE = { love: 'heart', giggle: 'laugh', silly: 'silly' } as const;
/** The farm stand: pick everything in the patch, then fill the baskets in the pictures. */
export default function Farm({ close, props }: SheetProps): ReactNode {
  const ctl = props as FarmCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => blank)); const down = useRef(false);
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]);
  if (!ctl) return null;
  // One finger can also sweep across the whole patch.
  const sweep = (e: Point): void => { if (!down.current) return; const i = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-i]')?.dataset.i; if (i) ctl.pick(+i); };
  if (s.phase === 'pick') return <div className="cafe-sheet farm">
    <div className="farm-top"><Pic n="t-basket" /><i style={{ width: `${(1 - s.patch.filter(Boolean).length / s.patch.length) * 100}%` }} role="img" aria-label={`${s.patch.filter(Boolean).length} left to pick`} /></div>
    <div className="opts"><div className="patch" onPointerDown={(e) => { down.current = true; sweep(e); }} onPointerMove={sweep} onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }} onPointerLeave={() => { down.current = false; }}>
      {s.patch.map((id, i) => <button key={i} data-i={i} className={id ? '' : 'gone'} disabled={!id} aria-label={id ? `Pick ${cropOf(id).name.toLowerCase()}` : 'Picked'} onClick={() => ctl.pick(i)}>{id && <Draw s={cropArt(id)} />}</button>)}
    </div></div>
  </div>;
  const right = !!s.want && s.phase === 'order' && Object.keys({ ...s.want, ...s.made }).every((k) => s.want![k] === s.made[k]); const list = listOf(s.made);
  return <div className="cafe-sheet farm">
    <ol className="cafe-hearts" aria-label={`Customer ${Math.min(CUSTOMERS, s.n + 1)} of ${CUSTOMERS}`}>{Array.from({ length: CUSTOMERS }, (_, i) => <li key={i} className={s.moods[i] ? 'on' : i === s.n && s.phase === 'order' ? 'now' : ''}><Pic n={s.moods[i] ? FACE[s.moods[i]!] : 'people'} /></li>)}</ol>
    {s.phase === 'done' ? <div className="cafe-end">
      <div className="cafe-won"><Pic n="coin" /><b>{TIP * CUSTOMERS + BONUS}</b><Pic n="star" /><b>1</b></div><p>What a day!</p>
      <div className="row"><button className="done" onClick={() => { sfx.sparkle(); ctl.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div>
    </div> : s.phase === 'order' && s.want ? <>
      <div className="cafe-build">
        <div className="ticket farm-want" aria-label="The order">{Object.entries(s.want).map(([id, n]) => <span key={id} className={s.made[id] === n ? 'ok' : ''} aria-label={`${n} ${cropOf(id).name.toLowerCase()}`}>{Array.from({ length: n }, (_, i) => <Draw key={i} s={cropArt(id)} />)}</span>)}</div>
      </div>
      <div className="farm-have" aria-label="Your basket">{Array.from({ length: FULL }, (_, i) => { const id = list[i]; return id ? <button key={i} aria-label={`Put back ${cropOf(id).name.toLowerCase()}`} onClick={() => ctl.take(id)}><Draw s={cropArt(id)} /></button> : <i key={i} />; })}</div>
      <div className="opts"><div className="farm-crates">{s.crops.map((id) => <button key={id} aria-label={cropOf(id).name} title={cropOf(id).name} disabled={list.length >= FULL} onClick={() => ctl.add(id)}><Draw s={cropArt(id)} /></button>)}</div></div>
      <div className="cafe-foot"><button className={right ? 'done wide ready' : 'done wide'} disabled={!count(s.made)} onClick={() => ctl.give()}><Pic n="t-basket" /> Give</button></div>
    </> : <div className="cafe-wait" role="status">{s.phase === 'react' ? <><Draw s={basketArt(list)} /><Pic n={FACE[s.moods[s.moods.length - 1] ?? 'love']} /></> : <span className="walk"><i /><i /><i /></span>}</div>}
  </div>;
}
