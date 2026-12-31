import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { WILD, type WildId } from '../../game/wild';
import { useSave } from '../../store';
import { FACTS } from '../../world/montana/valley/facts';
import { Pic, type SheetProps } from '../App';
import './mt-album.css';

/** The wildlife album: a page for everybody who lives in Bison valley. An empty page shows who it is waiting for, and when they like to come. */
const HOUR = { day: 'sun', sunset: 'sunset', night: 'moon' } as const;
export default function Album({ close }: SheetProps): ReactNode {
  const { wild } = useSave(); const [on, set] = useState<WildId | null>(null); const n = WILD.filter((id) => wild[id]).length;
  if (on) { const q = FACTS[on]; return <><h2>{q.name}</h2><div className="mtal one"><img src={wild[on]} alt={q.name} /><p>{q.fact}</p></div><div className="row" style={{ justifyContent: 'center' }}><button className="done" onClick={() => { sfx.pop(); set(null); }}>Back</button></div></>; }
  return <><h2>Wildlife album</h2><div className="mtal-n" aria-label={`${n} of ${WILD.length}`}><i style={{ width: `${n / WILD.length * 100}%` }} /><b>{n}/{WILD.length}</b></div>
    <div className="mtal">{WILD.map((id) => { const q = FACTS[id]; const u = wild[id]; return u ? <button key={id} aria-label={q.name} onClick={() => { sfx.snap(); set(id); }}><img src={u} alt="" /><b>{q.name}</b></button> : <div key={id} className="no"><span><Pic n={`ma-${id}`} /></span><b>{q.name}</b>{(q.when ?? q.hour) && <em>{q.when?.map((s) => <Pic key={s} n={s} />)}{q.hour?.map((h) => <Pic key={h} n={HOUR[h]} />)}</em>}</div>; })}</div>
    <div className="row" style={{ justifyContent: 'center' }}><button className="done" onClick={close}>Done</button></div></>;
}
