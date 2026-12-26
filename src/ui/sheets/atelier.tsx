import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import type { Choice, CraftCtl, CraftState } from '../../world/atelier';
import { Pic, type SheetProps } from '../App';
import './atelier.css';

const none: CraftState = { v: {}, count: [], undo: false, step: 0, phase: 'make', won: null };
const Look = ({ q }: { q: Choice }): ReactNode => (q.svg ? <span className="pic" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 32 32" aria-hidden="true">${q.svg}</svg>` }} /> : q.pic ? <Pic n={q.pic} /> : <i style={{ background: q.c }} />);
/** Making something step by step: a jewel, a scent, a surfboard. What there is to choose comes from the place. */
export default function Atelier({ close, props }: SheetProps): ReactNode {
  const ctl = props as CraftCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none));
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); if (!ctl) return null; const cls = `atelier ${ctl.look}`;
  if (s.phase === 'look') return <div className={cls}><div className="wait" role="status" aria-label="Almost there"><i /><i /><i /></div></div>;
  if (s.phase === 'done' && s.won) return <div className={cls}><div className="won"><p>{s.won.text}</p><div className="prize"><Pic n="coin" /><b>{s.won.coins}</b>{s.won.stars > 0 && <><Pic n="star" /><b>{s.won.stars}</b></>}</div>
    <div className="row">{s.won.does.map((b, i) => <button key={b.id} className={i ? 'soft' : 'done'} onClick={() => { sfx.pick(); ctl.act(b.id); close(); }}>{b.label}</button>)}<button className="soft" onClick={() => ctl.again()}>Again</button></div></div></div>;
  const step = ctl.steps[s.step]!; const last = s.step === ctl.steps.length - 1;
  return <div className={cls}>
    <div className="steps" role="group" aria-label="Steps">{ctl.steps.map((x, i) => <button key={x.name} aria-label={x.name} title={x.name} aria-pressed={i === s.step} onClick={() => ctl.go(i)}><Look q={x} /></button>)}</div>
    <div className="opts">{step.groups.map((g) => <div key={g.k} role="group" className={g.kind === 'dots' ? 'dots' : 'picks'} style={{ ['--n' as string]: g.n ?? 4 }}>{g.list.map((q, i) => g.kind === 'dots'
      ? <button key={q.name} aria-label={q.name} title={q.name} aria-pressed={s.v[g.k] === i} style={{ background: q.c }} onClick={() => ctl.pick(g.k, i)} />
      : <button key={q.name} aria-label={q.name} title={q.name} aria-pressed={g.add ? undefined : s.v[g.k] === i} onClick={() => ctl.pick(g.k, i)}><Look q={q} />{g.add && !!s.count[i] && <b>{s.count[i]}</b>}</button>)}</div>)}</div>
    <div className="foot">{s.undo && <button className="soft back" aria-label="Undo" onClick={() => ctl.undo()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" /></svg></button>}<button className="done" onClick={() => (last ? ctl.done() : ctl.go(s.step + 1))}>{last ? 'All done' : 'Next'}</button></div>
  </div>;
}
