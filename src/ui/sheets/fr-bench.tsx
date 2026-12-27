import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { EMPTY, type BenchCtl, type Chip } from '../../world/france/bench';
import { Pic, type SheetProps } from '../App';
import './fr-bench.css';

const Look = ({ q }: { q: Chip }): ReactNode => (q.svg ? <span className="pic" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 32 32" aria-hidden="true">${q.svg}</svg>` }} /> : q.pic ? <Pic n={q.pic} /> : <i style={{ background: q.c }} />);
/** The low panel under things she makes by hand in France: a breakfast tray, a crêpe, a silk scarf. */
export default function FrBench({ close, props }: SheetProps): ReactNode {
  const ctl = props as BenchCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => EMPTY));
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null; const cls = `frb ${ctl.look}`;
  if (s.phase === 'busy') return <div className={cls}><div className="frb-wait" role="status" aria-label="Almost there"><i /><i /><i /></div></div>;
  if (s.phase === 'done' && s.won) return <div className={cls}><div className="frb-won"><p>{s.won.text}</p>{(s.won.coins > 0 || s.won.stars > 0) && <div className="frb-prize"><Pic n="coin" /><b>{s.won.coins}</b>{s.won.stars > 0 && <><Pic n="star" /><b>{s.won.stars}</b></>}</div>}
    <div className="row">{s.won.does.map((b, i) => <button key={b.id} className={i ? 'soft' : 'done'} onClick={() => { sfx.pick(); ctl.act(b.id); close(); }}>{b.label}</button>)}<button className="soft" onClick={() => ctl.again()}>Again</button></div></div></div>;
  return <div className={cls}>
    {s.order.length > 0 && <div className="frb-order" role="group" aria-label="The order">{s.order.map((o, i) => <span key={i} className={o.ok ? 'ok' : ''}><Pic n={o.pic} />{o.ok && <svg className="yes" viewBox="0 0 16 16" aria-label="There"><path d="M3.500 8.500l3 3 6-7" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>)}</div>}
    {s.steps.length > 0 && <ol className="frb-steps">{s.steps.map((x, i) => <li key={x} className={i === s.at ? 'now' : i < s.at ? 'was' : ''}><Pic n={x} /></li>)}</ol>}
    {s.chips.length > 0 && <div className={s.chips[0]!.c ? 'dots' : 'frb-chips'} style={{ ['--n' as string]: s.cols }}>{s.chips.map((q) => <button key={q.id} aria-label={q.name} title={q.name} aria-pressed={q.on} style={q.c ? { background: q.c } : undefined} onClick={() => ctl.pick(q.id)}>{!q.c && <Look q={q} />}{!!q.n && <b>{q.n}</b>}</button>)}</div>}
    <div className="frb-foot">{s.undo && <button className="soft back" aria-label="Undo" onClick={() => ctl.undo()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" /></svg></button>}{s.next && <button className="done" disabled={!s.ready} onClick={() => ctl.next()}>{s.next}</button>}</div>
  </div>;
}
