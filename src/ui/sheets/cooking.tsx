import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { CookCtl, CookState } from '../../world/cooking';
import { Pic, type SheetProps } from '../App';
import './cooking.css';

const none: CookState = { phase: 'cook', name: '', recipe: '', i: 0, steps: [], word: '', k: 0, chips: [], chip: '', free: false, ready: false, stars: 0, spark: 0 };
/** Two verbs with a picture of their own, though the hand moves the same. */
const OWN: Record<string, string> = { whisk: 'whisk', squeeze: 'squeeze', coat: 'coat', brush: 'brush' };
const STAR = 'M16 3l4 8.600 9.300 1.100-6.900 6.400 1.900 9.300L16 23.800 7.700 28.400l1.900-9.300-6.900-6.400 9.300-1.100z';
/** Beside the counter: which step this is, what to do, and the ingredients to choose from. All the work is done with the finger on the food. */
export default function CookingSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as CookCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null;
  if (s.phase === 'end') return <div className="ck end"><div className="stars" role="img" aria-label={`${s.stars} of 3 stars`}>{[1, 2, 3].map((n) => <svg key={n} viewBox="0 0 32 32" className={n <= s.stars ? 'on' : ''} style={{ '--n': n } as CSSProperties}><path d={STAR} /></svg>)}</div><h3>{s.name}</h3><button className="done" onClick={() => { sfx.pick(); close(); }}>Enjoy</button></div>;
  const q = s.steps[s.i];
  return <div className="ck">
    <ol aria-label={`Step ${s.i + 1} of ${s.steps.length}`}>{s.steps.map((_, j) => <li key={j} className={j < s.i ? 'past' : j === s.i ? 'now' : ''} style={{ '--k': j < s.i ? 1 : j === s.i ? s.k : 0 } as CSSProperties}><i /></li>)}</ol>
    <div className="line">
      <div className={s.k >= 1 ? 'show full' : 'show'} key={s.i}>{q && <Pic n={`ck-${OWN[q.do] ?? q.move}`} />}</div><p aria-live="polite">{s.word}</p>
      {s.free && <button className="done" disabled={!s.ready} onClick={() => ctl.next()}>Done</button>}
      {s.spark > 0 && <span className="spark" key={`s${s.spark}`} aria-hidden="true"><svg viewBox="0 0 32 32"><path d={STAR} /></svg></span>}
    </div>
    {s.chips.length > 0 && <div className="chips">{s.chips.map((c) => <button key={c.id} aria-label={c.name} title={c.name} aria-pressed={s.chip === c.id} onClick={() => ctl.pick(c.id)}><Pic n={`i-${c.id}`} /></button>)}</div>}
  </div>;
}
