import { useRef, useState, type PointerEvent as Touch, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { store } from '../../store';
import { Pic, type SheetProps } from '../App';
import './scope.css';

const W = 1500;
const FINDS = [{ id: 'cat', pic: 't-cat', x: 268, y: 214, s: 58 }, { id: 'duck', pic: 't-duck', x: 742, y: 128, s: 74 }, { id: 'boss', pic: 'k-boss', x: 1192, y: 250, s: 66 }] as const;
/** Houses with windows, drawn once; the same city every time. */
const CITY = Array.from({ length: 22 }, (_, i) => ({ x: i * 70 - 10, h: 150 + (i * 53) % 130, c: ['#ff9d8a', '#8fcfcb', '#ffd08a', '#b79cf5', '#f4a6c4'][(i * 3) % 5]! }));
/** Look through the telescope: drag to look around, and find three funny things. */
export default function Scope(_: SheetProps): ReactNode {
  const [x, setX] = useState(330); const [got, setGot] = useState<string[]>([]); const d = useRef<number | null>(null); const wide = useRef<SVGSVGElement>(null);
  const move = (e: Touch): void => { if (d.current === null) return; const k = 420 / (wide.current?.clientWidth ?? 300); const dx = (e.clientX - d.current) * k; d.current = e.clientX; setX((v) => Math.min(W - 420, Math.max(0, v - dx))); };
  const find = (id: string): void => { if (id === 'cat') sfx.meow(); else sfx.giggle(); if (got.includes(id)) return; const l = [...got, id]; setGot(l); if (l.length === 3) setTimeout(() => { sfx.star(); if (store.once('secret:work-scope')) store.earn(5, 1); }, 400); };
  return <div className="scope"><h2>{got.length === 3 ? 'Found them all!' : 'Look around'}</h2><div className="lens"><svg ref={wide} viewBox={`${x} 0 420 420`} onPointerDown={(e) => { d.current = e.clientX; if (e.target === e.currentTarget || !(e.target as Element).closest('g[role]')) e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={move} onPointerUp={() => { d.current = null; }} onPointerCancel={() => { d.current = null; }}>
    <defs><linearGradient id="scope-sky" x2="0" y2="1"><stop stopColor="#7cc4f7" /><stop offset="1" stopColor="#ffe9d6" /></linearGradient></defs><rect width={W} height="420" fill="url(#scope-sky)" />
    {[120, 480, 860, 1290].map((a, i) => <g key={a} fill="#fff"><circle cx={a} cy={70 + i * 9} r="24" /><circle cx={a + 30} cy={60 + i * 9} r="32" /><circle cx={a + 64} cy={72 + i * 9} r="22" /></g>)}
    {CITY.map((b, i) => <g key={i}><rect x={b.x} y={420 - b.h} width="66" height={b.h} fill={b.c} rx="3" />{i % 4 === 1 && <path d={`M${b.x} ${420 - b.h}l33-34 33 34z`} fill="#8a6bd8" />}{Array.from({ length: Math.floor(b.h / 42) }, (_, j) => [0, 1].map((k) => <rect key={`${j}${k}`} x={b.x + 10 + k * 26} y={432 - b.h + j * 40} width="19" height="25" rx="3" fill={(i + j + k) % 4 ? '#fff3cf' : '#bfe2ff'} />))}</g>)}
    <path d="M742 200v-30" stroke="#8a6bd8" strokeWidth="3" />
    {FINDS.map((f) => <g key={f.id} role="button" tabIndex={0} aria-label="Something funny" className={`find ${got.includes(f.id) ? 'got' : ''}`} onClick={() => find(f.id)} onKeyDown={(e) => { if (e.key === 'Enter') find(f.id); }}><circle cx={f.x} cy={f.y} r="42" fill="#fff" fillOpacity={got.includes(f.id) ? 0.75 : 0.001} /><foreignObject x={f.x - f.s / 2} y={f.y - f.s / 2} width={f.s} height={f.s} style={{ pointerEvents: 'none' }}><Pic n={f.pic} /></foreignObject></g>)}
  </svg></div><div className="scope-got">{FINDS.map((f) => <i key={f.id} className={got.includes(f.id) ? 'on' : ''}><Pic n={f.pic} /></i>)}</div></div>;
}
