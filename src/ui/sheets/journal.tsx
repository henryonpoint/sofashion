import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { EARNED, FREE, MAX_PAGES, MAX_STICKERS, pageAt, PAPERS, turnBy, withPage, type JournalPage, type Sticker } from '../../game/journal';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import { STORIES } from '../stories';
import './books.css';

/** Her journal. A sticker from the tray lands on the page; on the page it can be moved, turned, made bigger and thrown away. */
export default function JournalSheet({ props }: SheetProps): ReactNode {
  const save = useSave(); const [n, setN] = useState(0); const [on, setOn] = useState<number | null>(null); const [live, setLive] = useState<JournalPage | null>(null); const box = useRef<HTMLDivElement>(null); const drag = useRef<{ i: number; dx: number; dy: number } | null>(null); const [papers, setPapers] = useState(false);
  const stop = (props as { stop?: () => void } | undefined)?.stop; useEffect(() => () => stop?.(), [stop]);
  const q = live ?? pageAt(save.journal, n); const put = (p: JournalPage): void => { setLive(null); store.set({ journal: withPage(store.get().journal, n, p) }); };
  const edit = (i: number, f: (s: Sticker) => Sticker): JournalPage => ({ ...q, l: q.l.map((s, k) => (k === i ? f(s) : s)) });
  const add = (s: string): void => { if (q.l.length >= MAX_STICKERS) { sfx.nope(); return; } sfx.pop(); const i = q.l.length; put({ ...q, l: [...q.l, { s, x: 0.5 + Math.sin(i * 2.4) * 0.3, y: 0.5 + Math.cos(i * 2.4) * 0.3, k: 1, r: Math.round(Math.sin(i * 5) * 14) }] }); setOn(i); if (i === 5 && store.once('journal:first')) { store.earn(10, 1); sfx.star(); } };
  const page = (d: number): void => { const to = n + d; if (to < 0 || to >= MAX_PAGES) return; sfx.shuffle(); setOn(null); setN(to); };
  const spot = (e: React.PointerEvent): [number, number] => { const b = box.current!.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }; const inside = (v: number): number => Math.min(0.96, Math.max(0.04, v));
  // A touched sticker comes to the top.
  const grab = (e: React.PointerEvent, i: number): void => { e.stopPropagation(); box.current!.setPointerCapture(e.pointerId); const s = q.l[i]!; const [x, y] = spot(e); const l = [...q.l.filter((_, k) => k !== i), s]; drag.current = { i: l.length - 1, dx: s.x - x, dy: s.y - y }; setOn(l.length - 1); setLive({ ...q, l }); sfx.tap(); };
  const move = (e: React.PointerEvent): void => { const g = drag.current; if (!g) return; const [x, y] = spot(e); setLive(edit(g.i, (s) => ({ ...s, x: inside(x + g.dx), y: inside(y + g.dy) }))); }; const drop = (): void => { if (!drag.current) return; drag.current = null; put(q); sfx.drop(); };
  const tray = [...FREE.map((s) => [s, true] as const), ...EARNED.flatMap((l, i) => l.map((s) => [s, save.done.includes(`story:${STORIES[i]!.id}`)] as const))];
  return <div className="books journal">
    <div className="jpage" ref={box} style={{ background: PAPERS[q.p] }} onPointerDown={() => setOn(null)} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
      {q.l.map((s, i) => <span key={i} className={i === on ? 'on' : ''} onPointerDown={(e) => grab(e, i)} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, transform: `translate(-50%,-50%) rotate(${s.r}deg) scale(${s.k})` }}><Pic n={s.s} /></span>)}
    </div>
    <div className="jbar">{on !== null && q.l[on]
      ? <><button className="round" aria-label="Turn" onClick={() => { sfx.tap(); put(edit(on, (s) => ({ ...s, r: turnBy(s.r, 20) }))); }}><Pic n="d-turn" /></button><button className="round" aria-label="Bigger" onClick={() => { sfx.pop(); put(edit(on, (s) => ({ ...s, k: Math.min(2.4, s.k * 1.2) }))); }}><b>+</b></button><button className="round" aria-label="Smaller" onClick={() => { sfx.pop(); put(edit(on, (s) => ({ ...s, k: Math.max(0.6, s.k / 1.2) }))); }}><b>−</b></button><button className="round" aria-label="Take off" onClick={() => { sfx.undo(); put({ ...q, l: q.l.filter((_, k) => k !== on) }); setOn(null); }}><Pic n="bin" /></button></>
      : <><button className="round" aria-label="Page before" disabled={n === 0} onClick={() => page(-1)}><Pic n="s-left" /></button><button className="round" aria-label="Paper color" aria-pressed={papers} onClick={() => { sfx.tap(); setPapers(!papers); }}><Pic n="d-color" /></button><b className="no">{n + 1}</b><button className="round" aria-label="Next page" disabled={n === MAX_PAGES - 1} onClick={() => page(1)}><Pic n="s-right" /></button></>}</div>
    {papers && on === null ? <div className="tray">{PAPERS.map((c, i) => <button key={c} aria-label={`Paper ${i + 1}`} aria-pressed={q.p === i} style={{ background: c }} onClick={() => { sfx.shuffle(); put({ ...q, p: i }); }} />)}</div>
      : <div className="tray">{tray.map(([s, ok]) => <button key={s} aria-label={ok ? 'Sticker' : 'Read a book first'} className={ok ? '' : 'shut-in'} onClick={() => (ok ? add(s) : sfx.nope())}><Pic n={s} />{!ok && <Pic n="book" />}</button>)}</div>}
  </div>;
}
