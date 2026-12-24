import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as Press, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { PIT, PRIZE_COINS } from '../../game/claw';
import type { Dir } from '../../game/dance';
import { BALLS, BOARD } from '../../game/drop';
import { garment } from '../../game/outfit';
import type { ArcadeGame, ClawGame, DanceGame, DropGame } from '../../places/arcade';
import { ITEMS } from '../../view/build';
import { Pic, type SheetProps } from '../App';
import { ItemThumb, WearThumb } from '../Thumb';
import './arcade.css';

/** The panel under the three games: a joystick, four big arrows, or a slider. */
export default function Arcade({ close, props }: SheetProps): ReactNode {
  const g = props as ArcadeGame | undefined; useEffect(() => { if (!g) close(); return () => g?.stop(); }, [g, close]); if (!g) return null;
  return g.game === 'claw' ? <Claw g={g} close={close} /> : g.game === 'dance' ? <Dance g={g} close={close} /> : <Drop g={g} close={close} />;
}
const Prize = ({ coins, stars }: { coins: number; stars: number }): ReactNode => <div className="prize"><Pic n="coin" /><b>{coins}</b>{stars > 0 && <><Pic n="star" /><b>{stars}</b></>}</div>;
/** Where a finger is on a pad, from -1 to 1 both ways. */
const spot = (e: Press<HTMLDivElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); const k = (v: number, a: number, l: number): number => Math.max(-1, Math.min(1, ((v - a - 34) / Math.max(1, l - 68)) * 2 - 1)); return [k(e.clientX, r.left, r.width), k(e.clientY, r.top, r.height)]; };
const at = (x: number): string => `calc(34px + (100% - 68px) * ${(x + 1) / 2})`;
const PLUSH: Record<string, string> = { heart: 's-heart', star: 's-star', cloud: 's-cloud', berry: 's-strawberry', moon: 's-moon' };

function Claw({ g, close }: { g: ClawGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const q = s.prize; const [on, setOn] = useState(false); useEffect(() => { setOn(false); }, [q]);
  if (s.phase === 'won' && q) return <div className="arcade-sheet"><div className="won"><div className="big">{q.kind === 'plush' ? <Pic n={PLUSH[q.id]!} /> : q.kind === 'wear' ? <WearThumb id={q.id} /> : <ItemThumb id={q.id} />}</div><p>{q.kind === 'plush' ? 'So soft!' : q.kind === 'wear' ? garment.get(q.id)?.name : ITEMS[q.id]?.name}</p><Prize coins={PRIZE_COINS} stars={s.star ? 1 : 0} />
    <div className="row"><button className="done" style={{ width: 'auto' }} onClick={() => { sfx.tap(); g.again(); }}>Again</button>{q.kind === 'wear' && !on ? <button className="soft" onClick={() => { g.wear(); setOn(true); }}>Wear it</button> : <button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button>}</div></div></div>;
  const busy = s.phase !== 'aim'; const move = (e: Press<HTMLDivElement>): void => { const [x, y] = spot(e); g.move(x * PIT.x, y * PIT.z); };
  return <div className="arcade-sheet"><div className="top">{s.list.filter((x) => x.kind !== 'plush').map((x) => <span className="tile" key={x.id}>{x.kind === 'wear' ? <WearThumb id={x.id} /> : <ItemThumb id={x.id} />}</span>)}<span className="tile"><Pic n="s-heart" /></span></div>
    <div className={`pad${busy ? ' off' : ''}`} aria-label="Move the claw" role="application" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}><i className="knob" style={{ left: at(s.x / PIT.x), top: at(s.z / PIT.z) }} /></div>
    <button className="done" disabled={busy} onClick={() => g.grab()}>Grab!</button></div>;
}

const ARROWS = ['s-left', 's-down', 's-up-arrow', 's-right']; const NAMES = ['Left', 'Down', 'Up', 'Right']; const KEYS: Record<string, Dir> = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
function Dance({ g, close }: { g: DanceGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const lane = useRef<HTMLDivElement>(null); const goals = useRef<(HTMLSpanElement | null)[]>([]); const play = s.phase === 'play';
  const step = (d: Dir): void => { g.press(d); const e = goals.current[d]; if (e) { e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 130); } }; const go = useRef(step); go.current = step;
  useEffect(() => { const f = (e: KeyboardEvent): void => { const d = KEYS[e.key]; if (d === undefined || e.repeat) return; e.preventDefault(); go.current(d); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  // The arrows are moved by hand each frame, in time with the place itself.
  useEffect(() => {
    if (!play) return; let id = 0; const list = g.notes(); const els = [...lane.current!.querySelectorAll<HTMLElement>('[data-n]')];
    const f = (): void => { const h = lane.current?.clientHeight ?? 0; const t = g.time(); const done = g.done(); els.forEach((e, i) => { const n = list[i]; if (!n) return; const k = (n.t - t) / 1.7; const show = k < 1.1 && k > -0.18 && !done.has(i); e.style.visibility = show ? 'visible' : 'hidden'; if (show) { e.style.transform = `translate(${n.dir * 100}%,${h - 58 - k * (h - 20)}px)`; e.style.opacity = k < 0 ? String(Math.max(0, 1 + k * 6)) : '1'; } }); id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id);
  }, [g, play]);
  if (s.phase === 'won' && s.won) return <div className="arcade-sheet"><div className="won"><div className="big"><Pic n="s-dance" /></div><p>{s.hits > 30 ? 'Dance queen!' : 'Great moves!'}</p><Prize {...s.won} /><div className="row"><button className="done" style={{ width: 'auto' }} onClick={() => { sfx.tap(); g.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div></div></div>;
  return <div className="arcade-sheet dance"><div className="lane" ref={lane}>{ARROWS.map((n, i) => <span key={n} className="goal" ref={(e) => { goals.current[i] = e; }} style={{ transform: `translateX(${i * 100}%)` }}><Pic n={n} /></span>)}{g.notes().map((n, i) => <span key={i} data-n style={{ visibility: 'hidden' }}><Pic n={ARROWS[n.dir]!} /></span>)}{s.run > 0 && s.run % 8 === 0 && <div className="say" key={s.run}>{s.run} in a row!</div>}</div>
    <div className="keys">{ARROWS.map((n, i) => <button key={n} aria-label={NAMES[i]} onPointerDown={(e) => { e.preventDefault(); step(i as Dir); }} onClick={(e) => { if (e.detail === 0) step(i as Dir); }}><Pic n={n} /></button>)}</div></div>;
}

function Drop({ g, close }: { g: DropGame; close: () => void }): ReactNode {
  const s = useSyncExternalStore(g.s.sub, g.s.get); const m = BOARD.w - 0.06;
  if (s.phase === 'won') return <div className="arcade-sheet"><div className="won"><div className="big"><Pic n="s-drop" /></div><p>What a song!</p><Prize coins={s.coins} stars={1} /><div className="row"><button className="done" style={{ width: 'auto' }} onClick={() => { sfx.tap(); g.again(); }}>Again</button><button className="soft" onClick={() => { sfx.tap(); close(); }}>All done</button></div></div></div>;
  return <div className="arcade-sheet"><div className="top"><div className="balls" role="img" aria-label={`${s.left} balls left`}>{Array.from({ length: BALLS }, (_, i) => <i key={i} className={i < s.left ? 'on' : ''} />)}</div><div className="sum"><Pic n="coin" />{s.coins}</div></div>
    <div className="pad" aria-label="Choose where to drop" role="application" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); g.aim(spot(e)[0] * m); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) g.aim(spot(e)[0] * m); }}><i className="slot" /><i className="knob" style={{ left: at(s.x / m), top: '50%' }} /></div>
    <button className="done" disabled={!s.left} onClick={() => g.drop()}>Drop!</button></div>;
}
