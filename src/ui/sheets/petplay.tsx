import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { PlayCtl, PlayState } from '../../places/petgarden';
import { Pic, type SheetProps } from '../App';
import './petplay.css';

const none: PlayState = { mode: 'course', phase: 'play', got: 0, snacks: 0, word: '', coins: 0, who: '', list: [] };
/** A low panel, so the whole lawn stays in sight: which pet, the course or a ball, and how far it has got. */
export default function PetPlaySheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as PlayCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null;
  if (s.phase === 'won') return <div className="petplay"><div className="won"><Pic n="s-rosette" /><div><p>{s.word}</p><span><Pic n="coin" /><b>{s.coins}</b></span></div></div><div className="row"><button className="done" onClick={() => ctl.again()}>Again</button><button className="soft" onClick={() => { sfx.pick(); close(); }}>Take the ribbon</button></div></div>;
  return <div className="petplay">
    <div className="top"><div className="tabs" role="group" aria-label="Game"><button aria-pressed={s.mode === 'course'} aria-label="Pet course" title="Pet course" onClick={() => ctl.mode('course')}><Pic n="s-hoop" /></button><button aria-pressed={s.mode === 'ball'} aria-label="Throw a ball" title="Throw a ball" onClick={() => ctl.mode('ball')}><Pic n="t-ball" /></button></div>
      <div className="steps" aria-label={`${s.got}`}>{(s.mode === 'course' ? [1, 2, 3, 4, 5] : [1, 2, 3]).map((i) => <i key={i} className={i <= s.got ? 'on' : ''} />)}</div></div>
    <div className="pals" role="group" aria-label="Pets">{s.list.map((q) => <button key={q.id} aria-pressed={q.id === s.who} aria-label={q.name} onClick={() => ctl.who(q.id)}><i style={{ background: q.col }}><Pic n="paw" /></i><b>{q.name}</b></button>)}</div>
  </div>;
}
