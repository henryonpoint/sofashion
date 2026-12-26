import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { store, useSave } from '../../store';
import { sendHome } from '../../world/parcel';
import { Pic, type SheetProps } from '../App';
import { STORIES } from '../stories';
import './books.css';

/** `open` starts with that story; `turn` tells the room that a page was turned. */
export interface BookProps { open?: number; turn?: (page: number, story: number) => void; end?: (story: number) => void; stop?: () => void }
const Page = ({ s }: { s: string }): ReactNode => <svg viewBox="0 0 200 200" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s }} />;
const NOTES = [sfx.pop, sfx.sparkle, sfx.giggle, sfx.tap];
/** Picture books without words. A touch on the right half turns the page, on the left half it goes back, and a touch on something in the picture makes it move. */
export default function BooksSheet({ props }: SheetProps): ReactNode {
  const o = (props ?? {}) as BookProps; const [n, pick] = useState<number | null>(o.open ?? null); const [at, setAt] = useState(0); const [turn, setTurn] = useState<{ from: number; to: number } | null>(null); const done = useSave().done; const down = useRef<number | null>(null); const flip = useRef(0);
  const { stop } = o; useEffect(() => () => { clearTimeout(flip.current); stop?.(); }, [stop]);
  if (n === null) return <div className="books"><h2>Picture books</h2><div className="covers">{STORIES.map((s, i) => <button key={s.id} aria-label={s.name} onClick={() => { sfx.shuffle(); pick(i); setAt(0); }} style={{ background: s.c }}><Page s={s.cover} />{done.includes(`story:${s.id}`) && <Pic n="star" />}</button>)}</div></div>;
  const s = STORIES[n]!; const last = s.pages.length; // page 0 is the cover, and after the last picture comes the end
  const go = (to: number): void => {
    if (to < 0 || to > last + 1 || turn) return; sfx.shuffle(); setTurn({ from: at, to }); setAt(to); clearTimeout(flip.current); flip.current = window.setTimeout(() => setTurn(null), 520); o.turn?.(to, n);
    if (to === last + 1) { window.setTimeout(() => sfx.applause(), 350); if (store.once(`story:${s.id}`)) { store.earn(5, 1); sfx.star(); } o.end?.(n); }
  };
  const view = (i: number): ReactNode => (i === 0 ? <div className="cover" style={{ background: s.c, color: s.ink }}><Page s={s.cover} /><b>{s.name}</b></div> : i > last ? <div className="fin" style={{ background: s.c }}><Page s={s.cover} /><Pic n="star" /></div> : <Page s={s.pages[i - 1]!} />);
  const touch = (e: React.PointerEvent): void => {
    const from = down.current; down.current = null; if (from === null) return; const dx = e.clientX - from; if (Math.abs(dx) > 34) { go(at + (dx < 0 ? 1 : -1)); return; }
    const hit = (document.elementFromPoint(e.clientX, e.clientY) as Element | null)?.closest('.t'); if (hit && at > 0 && at <= last) { hit.classList.remove('go'); void (hit as SVGElement).getBoundingClientRect(); hit.classList.add('go'); NOTES[Math.floor(Math.random() * NOTES.length)]!(); return; }
    const b = e.currentTarget.getBoundingClientRect(); go(at + (e.clientX > b.left + b.width * 0.4 ? 1 : -1));
  };
  const mine = `storyhome:${s.id}`;
  return <div className="books reading">
    <div className="book" onPointerDown={(e) => { down.current = e.clientX; }} onPointerUp={touch} onPointerCancel={() => { down.current = null; }} style={{ ['--c' as string]: s.c }}>
      <div className="leaf">{view(turn && turn.to < turn.from ? turn.from : at)}</div>
      {turn && <div className={`leaf turn ${turn.to > turn.from ? 'on' : 'back'}`} key={`${turn.from}-${turn.to}`}>{view(turn.to > turn.from ? turn.from : turn.to)}</div>}
    </div>
    <div className="pagebar"><button className="round" aria-label="Back" disabled={at === 0} onClick={() => go(at - 1)}><Pic n="s-left" /></button>
      {at > last ? <div className="endrow"><button className="soft" onClick={() => { sfx.tap(); pick(null); setAt(0); }}><Pic n="book" />More</button>{!done.includes(mine) && <button className="done" onClick={() => { if (!store.once(mine)) return; sfx.star(); void sendHome([{ item: 'city-storybook', col: n }]); }}><Pic n="home" />Take it</button>}</div>
        : <div className="dots" aria-hidden="true">{Array.from({ length: last + 1 }, (_, i) => <i key={i} className={i === at ? 'now' : i < at ? 'was' : ''} />)}</div>}
      <button className="round" aria-label="Next page" disabled={at > last} onClick={() => go(at + 1)}><Pic n="s-right" /></button></div>
  </div>;
}
