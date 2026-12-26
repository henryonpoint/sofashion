import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { STUFF } from '../../game/spa';
import { GLOWS, type SpaCtl, type SpaState } from '../../places/spa';
import { Pic, type SheetProps } from '../App';
import './spa.css';

const none: SpaState = { phase: 'mix', k: 0, last: -1, any: false, glow: 0, word: '', coins: 0 };
const STEP = { spread: ['s-mask', 'Spread it on'], relax: ['s-tea', 'Relax'], peel: ['s-peel', 'Pull it down'] } as const;
/** A low panel for everything in the spa: the bowl, the mask, the steamed-up glass and the pool. */
export default function SpaSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as SpaCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null; const { phase } = s; const end = (): void => { ctl.next(); close(); };
  if (phase === 'steam') return <div className="spa"><div className="say"><Pic n="s-steam" /><p>Draw on the glass</p></div><div className="row"><button className="soft" onClick={() => ctl.fresh()}>More steam</button><button className="done" onClick={end}>All done</button></div></div>;
  if (phase === 'float') return <div className="spa"><div className="dots4" role="group" aria-label="Water light">{GLOWS.map((c, i) => <button key={c} aria-label={`Light ${i + 1}`} aria-pressed={s.glow === i} onClick={() => ctl.glow(i)}><i style={{ background: c }} /></button>)}</div><div className="row"><button className="done" onClick={end}>All done</button></div></div>;
  if (phase === 'won') return <div className="spa">{s.word ? <><div className="say"><Pic n="s-glow" /><p>{s.word}</p><span><Pic n="coin" /><b>{s.coins}</b></span></div><div className="row"><button className="done" onClick={() => { sfx.pick(); ctl.jar(); close(); }}>Take a jar</button><button className="soft" onClick={() => ctl.again()}>Again</button></div></> : <div className="say"><Pic n="s-glow" /></div>}</div>;
  if (phase === 'mix') return <div className="spa"><div className="stuff" role="group" aria-label="Mix">{STUFF.map((q, i) => <button key={q.id} aria-label={q.name} title={q.name} onClick={() => ctl.add(i)}><i style={{ background: q.c }} /><b>{q.name}</b></button>)}</div><div className="row"><button className="done" disabled={!s.any} onClick={() => ctl.next()}>Put it on</button></div></div>;
  const [pic, word] = STEP[phase]; return <div className="spa"><div className="say"><Pic n={pic} /><p>{word}</p></div><div className="bar" role="progressbar" aria-valuenow={Math.round(s.k * 100)} style={{ '--k': s.k } as CSSProperties}><i /></div></div>;
}
