import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { garment } from '../../game/outfit';
import type { TryCtl, TryState } from '../../places/shoes';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { Wear } from '../Wear';
import './tryshoes.css';

const none: TryState = { boxes: [], on: -1, seen: [], walking: false }; const LIDS = ['#ff5a92', '#3fb596', '#f0a830'];
/** Three boxes of shoes at her feet. Open one, look, pick a color, walk the runway, and take them home or not. */
export default function TryShoes({ close, props }: SheetProps): ReactNode {
  const ctl = props as TryCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useSave();
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null;
  const now = s.boxes[s.on]; const g = now && garment.get(now.id); const mine = !!g && store.has(g.id, g.price);
  return <div className="tryshoes">
    <div className="boxes">{s.boxes.map((b, i) => { const q = garment.get(b.id)!; return <button key={b.id} aria-label={s.seen.includes(i) ? q.name : `Box ${i + 1}`} aria-pressed={s.on === i} disabled={s.walking} onClick={() => ctl.open(i)}>{s.seen.includes(i) ? <Wear g={q} col={b.col} /> : <svg viewBox="0 0 48 40" aria-hidden="true"><rect x="5" y="14" width="38" height="22" rx="3" fill={LIDS[i]} opacity=".45" /><rect x="2" y="7" width="44" height="11" rx="3" fill={LIDS[i]} /><path d="M24 12c-3-7-11-7-10-2 1 4 6 3 10 2zm0 0c3-7 11-7 10-2-1 4-6 3-10 2z" fill="#fff" /></svg>}</button>; })}</div>
    <div className="opts">{g && <><p>{g.name}</p><div className="dots" role="group" aria-label="Colors">{g.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={now.col === i} style={{ background: c[1] && c[1] !== c[0] ? `linear-gradient(135deg,${c[0]} 60%,${c[1]} 60%)` : c[0] }} onClick={() => ctl.color(i)} />)}</div></>}</div>
    <div className="foot">
      <button className="soft pic-only" aria-label="More boxes" title="More boxes" disabled={s.walking} onClick={() => ctl.more()}><Pic n="s-avbox" /></button>
      <button className="soft pic-only" aria-label="Walk the runway" title="Walk the runway" disabled={!g || s.walking} onClick={() => ctl.walk()}><Pic n="s-avwalk" /></button>
      {g && (mine ? <button className="done" disabled={s.walking} onClick={() => { sfx.pick(); close(); }}>Keep them on</button> : <button className="done" disabled={s.walking} aria-label={`Buy for ${g.price} coins`} onClick={() => ctl.buy()}>Buy <Pic n="coin" />{g.price}</button>)}
    </div>
  </div>;
}
