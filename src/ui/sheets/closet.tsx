import { useMemo, useRef, useState, type CSSProperties, type PointerEvent as Touch, type ReactNode } from 'react';
import { picUrl } from '../../view/pics';
import thumbs from '../../data/clothes-thumbs.json';
import { sfx } from '../../audio/sfx';
import { newHeap, type Bit } from '../../game/samples';
import { mixUp } from '../../game/work';
import { jobDone } from '../../world/jobs';
import { Pic, type SheetProps } from '../App';
import './work.css';
import './closet.css';

const rows = Math.ceil(Object.keys(thumbs).length / 10);
/** A piece of clothing from the sheet of small pictures, or a drawing. */
function Thing({ pic }: { pic: string }): ReactNode { if (!pic.startsWith('g:')) return <Pic n={pic} />; const i = (thumbs as Record<string, number>)[pic.slice(2)] ?? 0; return <i className="cloth" style={{ backgroundImage: `url(${picUrl('doll/clothes.webp')})`, backgroundSize: `1000% ${rows * 100}%`, backgroundPosition: `${(i % 10) / 9 * 100}% ${rows > 1 ? Math.floor(i / 10) / (rows - 1) * 100 : 0}%` } as CSSProperties} />; }
/** Tidy the sample closet: drag each thing to its rail. The wrong place only makes it bounce back. */
export default function Closet({ close, props }: SheetProps): ReactNode {
  const { done } = props as { done: () => void }; const { rails, bits } = useMemo(() => newHeap(), []); const spots = useMemo(() => mixUp(bits.map((_, i) => i)).map((i) => ({ x: 12 + (i % 5) * 18.5 + Math.random() * 5, y: 16 + Math.floor(i / 5) * 30 + Math.random() * 9, r: Math.random() * 60 - 30 })), [bits]);
  const [hung, setHung] = useState<Record<string, string>>({}); const [drag, setDrag] = useState<{ key: string; x: number; y: number } | null>(null); const [no, setNo] = useState(''); const [hot, setHot] = useState(''); const [end, setEnd] = useState(false); const off = useRef<[number, number]>([0, 0]); const box = useRef<HTMLDivElement>(null);
  const over = (e: Touch): string => { for (const o of box.current!.querySelectorAll<HTMLElement>('[data-rail]')) { const r = o.getBoundingClientRect(); if (e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6) return o.dataset.rail!; } return ''; };
  const down = (e: Touch, b: Bit): void => { if (drag) return; const r = e.currentTarget.getBoundingClientRect(); off.current = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; e.currentTarget.setPointerCapture(e.pointerId); sfx.pick(); setNo(''); setDrag({ key: b.key, x: e.clientX - off.current[0], y: e.clientY - off.current[1] }); };
  const move = (e: Touch): void => { if (!drag) return; setDrag({ key: drag.key, x: e.clientX - off.current[0], y: e.clientY - off.current[1] }); setHot(over(e)); };
  const place = (b: Bit, to: string): void => { if (to === (b.rail ?? 'box')) { const l = { ...hung, [b.key]: to }; setHung(l); if (b.rail) sfx.drop(); else if (b.pic === 't-cat') sfx.meow(); else sfx.giggle(); if (Object.keys(l).length === bits.length) { setTimeout(() => { setEnd(true); jobDone('closet'); sfx.star(); sfx.coin(); }, 550); } } else if (to) { sfx.giggle(); setNo(b.key); } };
  const up = (e: Touch, b: Bit): void => { if (!drag) return; const to = over(e); setDrag(null); setHot(''); place(b, to); };
  const on = (id: string): Bit[] => bits.filter((b) => hung[b.key] === id);
  return <div className="job job-closet" ref={box}>
    <div className="rails">{rails.map((r) => <section key={r.id} data-rail={r.id} className={hot === r.id ? 'hot' : ''} aria-label={r.name}><em><Thing pic={r.icon} /></em><div>{on(r.id).map((b) => <span key={b.key}><Thing pic={b.pic} /></span>)}</div></section>)}</div>
    <div className="heap">{bits.map((b, i) => hung[b.key] ? null : <button key={b.key} aria-label={b.key.replace(/^\w-|-/g, ' ').trim()} className={`${drag?.key === b.key ? 'up' : ''} ${no === b.key ? 'no' : ''}`} style={drag?.key === b.key ? { position: 'fixed', left: drag.x, top: drag.y, zIndex: 9 } : { left: `${spots[i]!.x}%`, top: `${spots[i]!.y}%`, rotate: `${spots[i]!.r}deg` }} onPointerDown={(e) => down(e, b)} onPointerMove={move} onPointerUp={(e) => up(e, b)} onPointerCancel={() => { setDrag(null); setHot(''); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(b, b.rail ?? 'box'); } }}><Thing pic={b.pic} /></button>)}
      {end && <div className="tidy"><h2>So tidy!</h2><div className="won"><Pic n="coin" /><b>+15</b><Pic n="star" /><b>+1</b></div><button className="done" onClick={() => { sfx.pop(); close(); done(); }}>Done</button></div>}</div>
    <div className={`lost ${hot === 'box' ? 'hot' : ''}`} data-rail="box" aria-label="Lost and found"><div>{on('box').map((b) => <span key={b.key}><Thing pic={b.pic} /></span>)}</div><b>Lost and found</b></div>
  </div>;
}
