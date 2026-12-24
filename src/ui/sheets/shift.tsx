import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as Point, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { BONUS, canServe, CUSTOMERS, EMPTY, openDrinks, openToppings, openTreats, SIZES, STEPS, TIP, type Step } from '../../game/cafe';
import type { ShiftCtl, ShiftState } from '../../places/cafe';
import { Pic, type SheetProps } from '../App';
import { cupArt, toppingArt, treatArt } from '../art/cafe';
import { Draw } from './cafemenu';
import './cafe.css';

const blank: ShiftState = { phase: 'coming', made: { ...EMPTY }, want: null, step: null, n: 0, moods: [], visit: 0 };
const names: Record<Step, string> = { size: 'Cup', drink: 'Drink', top: 'On top', treat: 'Treat' };
interface Choice { id: string; name: string; art: string; col?: number }
/** Behind the counter: read the picture order, build it, ring the bell. */
export default function Shift({ close, props }: SheetProps): ReactNode {
  const ctl = props as ShiftCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => blank)); const [at, setAt] = useState<Step | null>(null); const [ghost, setGhost] = useState<{ art: string; x: number; y: number } | null>(null); const drag = useRef<{ c: Choice; x: number; y: number; far: boolean } | null>(null); const skip = useRef(false);
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]);
  useEffect(() => setAt(null), [s.step, s.n, s.phase]);
  if (!ctl) return null;
  const m = s.made; const step = at ?? s.step ?? 'treat'; const full = !!(m.size && m.drink && m.top && m.treat);
  const list: Choice[] = step === 'size' ? SIZES.map((x) => ({ id: x.id, name: x.name, art: cupArt({ size: x.id, drink: '', top: '' }) }))
    : step === 'drink' ? openDrinks(s.visit).map((x) => ({ id: x.id, name: x.name, art: cupArt({ size: m.size || 'm', drink: x.id, top: '' }) }))
      : step === 'top' ? openToppings(s.visit).map((x) => ({ id: x.id, name: x.name, art: toppingArt(x.id, m.drink || 'latte') }))
        : [{ id: 'none', name: 'No treat', art: treatArt('none') }, ...openTreats(s.visit).map((x) => ({ id: x.id, name: x.name, art: treatArt(x.id) }))];
  const pick = (c: Choice): void => { if (s.phase !== 'order') return; sfx.tap(); ctl.pick(step, c.id, c.col); };
  // A picture can also be dragged up onto the counter.
  const hold = (c: Choice) => ({
    onPointerDown: (e: Point) => { drag.current = { c, x: e.clientX, y: e.clientY, far: false }; },
    onPointerMove: (e: Point) => { const d = drag.current; if (!d) return; if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) { d.far = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine */ } sfx.pick(); } if (d.far) setGhost({ art: c.art, x: e.clientX, y: e.clientY }); },
    onPointerUp: (e: Point) => { const d = drag.current; drag.current = null; setGhost(null); if (!d) return; skip.current = true; setTimeout(() => { skip.current = false; }, 400); const over = document.elementFromPoint(e.clientX, e.clientY); if (!d.far || !over?.closest('.panel') || Math.hypot(e.clientX - d.x, e.clientY - d.y) < 60) pick(c); },
    onPointerCancel: () => { drag.current = null; setGhost(null); }, onClick: () => { if (!skip.current) pick(c); },
  });
  return <div className="cafe-sheet shift">
    <ol className="cafe-hearts" aria-label={`Customer ${Math.min(CUSTOMERS, s.n + 1)} of ${CUSTOMERS}`}>{Array.from({ length: CUSTOMERS }, (_, i) => <li key={i} className={s.moods[i] ? 'on' : i === s.n && s.phase === 'order' ? 'now' : ''}>{s.moods[i] ? <Pic n={{ love: 'heart', giggle: 'laugh', silly: 'silly' }[s.moods[i]!]} /> : <Pic n="people" />}</li>)}</ol>
    {s.phase === 'done' ? <div className="cafe-end">
      <div className="cafe-won"><Pic n="coin" /><b>{TIP * CUSTOMERS + BONUS}</b><Pic n="star" /><b>1</b></div>
      <p>Five happy customers!</p>
      <div className="row"><button className="done" onClick={() => { sfx.sparkle(); ctl.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div>
    </div> : s.phase === 'order' && s.want ? <>
      <div className="cafe-build">
        <div className="ticket" aria-label="The order"><Draw s={cupArt(s.want)} />{s.want.treat !== 'none' && <Draw s={treatArt(s.want.treat)} />}</div>
        <div className="steps">{STEPS.map((k) => <button key={k} aria-label={names[k]} aria-pressed={k === step} disabled={k !== 'size' && !m.size} className={m[k] ? 'set' : ''} onClick={() => { sfx.tap(); setAt(k); }}>
          <Draw s={k === 'size' ? cupArt({ size: m.size || 'm', drink: '', top: '' }) : k === 'drink' ? (m.drink ? cupArt({ size: 'm', drink: m.drink, top: '' }) : '<path d="M16 5c5 7 8 10 8 14a8 8 0 0 1-16 0c0-4 3-7 8-14z" fill="#e3cfe0"/>') : k === 'top' ? (m.top ? toppingArt(m.top, m.drink || 'latte') : '<path d="M6 24c0-5 4-5 4-8 0-4 4-3 6-9 2 6 6 5 6 9 0 3 4 3 4 8z" fill="#e3cfe0"/>') : m.treat ? treatArt(m.treat, m.col) : '<circle cx="16" cy="16" r="10" fill="#e3cfe0"/><circle cx="16" cy="16" r="3.500" fill="#fff"/>'} /></button>)}</div>
      </div>
      <div className="opts"><div className={`cafe-pics n${list.length}${s.visit === 0 && s.n === 0 ? ' first' : ''}`} role="group" aria-label={names[step]}>{list.map((c) => <button key={`${step}${c.id}`} aria-label={c.name} title={c.name} aria-pressed={m[step] === c.id} {...hold(c)}><Draw s={c.art} /></button>)}</div></div>
      <div className="cafe-foot"><button className={full ? 'done wide ready' : 'done wide'} disabled={!canServe(m)} onClick={() => ctl.serve()}><Pic n="bell" /> Serve</button></div>
    </> : <div className="cafe-wait" role="status">{s.phase === 'react' && s.want ? <><Draw s={cupArt(s.made)} />{s.made.treat && s.made.treat !== 'none' && <Draw s={treatArt(s.made.treat)} />}<Pic n={{ love: 'heart', giggle: 'laugh', silly: 'silly' }[s.moods[s.moods.length - 1] ?? 'love']} /></> : <span className="walk"><i /><i /><i /></span>}</div>}
    {ghost && <div className="cafe-ghost" style={{ left: ghost.x, top: ghost.y }}><Draw s={ghost.art} /></div>}
  </div>;
}
