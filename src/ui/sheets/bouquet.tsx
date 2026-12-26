import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { EMPTY, has, inSeason, MOST, PAPERS, RIBBONS, stem, type Stem } from '../../game/bouquet';
import type { FlowerCtl, FlowerState } from '../../places/florist';
import { store } from '../../store';
import { Pic, type SheetProps } from '../App';
import './bouquet.css';

const none: FlowerState = { b: EMPTY, phase: 'make', order: null, won: null }; const E = '#54306b26';
const ring = (n: number, r: number, f: (x: number, y: number, a: number, i: number) => ReactNode): ReactNode => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return f(16 + Math.sin(a) * r, 12 - Math.cos(a) * r, (a * 180) / Math.PI, i); });
/** One flower as a small drawing, in its own colors. */
export function Flower({ s }: { s: Stem }): ReactNode {
  const { c, c2 } = s; const stalk = <path d="M16 14v16M16 25c3-4 6-4 7-3-1 2-4 4-7 4" fill="#7fb98a" stroke="#5f9a6b" strokeWidth="1.600" strokeLinecap="round" />;
  const head = ((): ReactNode => {
    switch (s.kind) {
      case 'rose': return <><circle cx="16" cy="11" r="8.500" fill={c} stroke={E} /><path d="M16 11.500a2 2 0 1 1 2 2 4.500 4.500 0 1 1 2.500-6.500M10 13c1 4 6 6 10 4" fill="none" stroke={c2} strokeWidth="1.800" strokeLinecap="round" /></>;
      case 'tulip': return <path d="M8.500 5c3 0 4 2 4 2l3.500-4 3.500 4s1-2 4-2c1 8-1 14-7.500 14S7.500 13 8.500 5z" fill={c} stroke={E} />;
      case 'daisy': return <>{ring(8, 6, (x, y, a, i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="4.800" fill={c} stroke={E} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx="16" cy="12" r="3.600" fill={c2} /></>;
      case 'sun': return <>{ring(13, 7.500, (x, y, a, i) => <ellipse key={i} cx={x} cy={y} rx="2" ry="4.400" fill={c} stroke={E} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx="16" cy="12" r="5" fill={c2} /></>;
      case 'peony': return <>{ring(7, 5.500, (x, y, _a, i) => <circle key={i} cx={x} cy={y} r="4.600" fill={c} stroke={E} />)}<circle cx="16" cy="12" r="4.800" fill={c2} /></>;
      case 'spike': return Array.from({ length: 11 }, (_, i) => <circle key={i} cx={16 + (i % 2 ? 2.800 : -2.800) * (1 - i / 14)} cy={18 - i * 1.600} r={2.800 - i * 0.12} fill={i % 3 ? c : c2} />);
      case 'lily': return <>{ring(6, 5.500, (x, y, a, i) => <path key={i} d="M0-6C3-2 3 3 0 6-3 3-3-2 0-6z" fill={c} stroke={E} transform={`translate(${x} ${y}) rotate(${a})`} />)}<circle cx="16" cy="12" r="2.500" fill={c2} /></>;
      case 'berry': return ([[12, 8], [19, 6], [22, 12], [15, 13], [10, 15], [19, 18]] as const).map(([x, y], i) => <g key={i}><path d={`M16 20 ${x} ${y}`} stroke="#7a5a44" /><circle cx={x} cy={y} r="3.200" fill={i % 3 ? c : c2} stroke={E} /></g>);
      case 'mist': return ([[10, 8], [15, 5], [21, 7], [24, 12], [18, 11], [12, 13], [8, 13], [21, 16]] as const).map(([x, y], i) => <g key={i}><path d={`M16 20 ${x} ${y}`} stroke="#7fae83" /><circle cx={x} cy={y} r="2.700" fill="#fff" stroke="#c9d6e8" /></g>);
      case 'gum': return ([[11, 5], [20, 4], [9, 11], [22, 10], [11, 17], [21, 16]] as const).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4.200" ry="3.200" fill={i % 2 ? c : c2} stroke={E} />);
      case 'fern': return [3, 7, 11, 15, 19].map((y, i) => <path key={y} d={`M16 ${y + 3}C${12 - i} ${y - 1} ${9 - i} ${y + 1} ${8 - i} ${y + 4}M16 ${y + 3}c${4 + i}-4 ${7 + i}-2 ${8 + i} 1`} fill="none" stroke={c} strokeWidth="2.600" strokeLinecap="round" />);
      default: return <path d="M16 1l5 6h-3l5 6h-4l5 7H8l5-7H9l5-6h-3z" fill={c} />;
    }
  })();
  return <svg viewBox="0 0 32 32" aria-hidden="true">{stalk}{head}</svg>;
}
const Paper = ({ c, c2 }: { c: string; c2: string }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m5 8 6-3 5 3 5-3 6 3-8 22h-6z" fill={c2} stroke={E} /><path d="M4 11c5-1 9 2 12 6 3-4 7-7 12-6l-9 19h-6z" fill={c} stroke={E} /></svg>;
const Ribbon = ({ c }: { c: string }): ReactNode => <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 15 8 28l4-1 1 3 4-13 4 13 1-3 4 1-7-13z" fill={c} stroke={E} /><path d="M16 14C9 4 2 6 3 13s8 6 13 2c5 4 12 5 13-2s-6-9-13 1z" fill={c} stroke={E} /><circle cx="16" cy="14.500" r="3" fill={c} stroke="#54306b44" /></svg>;
const Tick = (): ReactNode => <svg viewBox="0 0 24 24" className="tick" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#3fae74" /><path d="m7 12 4 4 7-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Flowers one by one, then paper, then a ribbon. With an order, its picture stays on top and gets ticks. */
export default function BouquetSheet({ close, props }: SheetProps): ReactNode {
  const ctl = props as FlowerCtl | undefined; const s = useSyncExternalStore(ctl?.sub ?? (() => () => {}), ctl?.get ?? (() => none)); const [step, go] = useState(0);
  useEffect(() => { if (!ctl) close(); return () => ctl?.stop(); }, [ctl, close]); useEffect(() => { if (s.phase === 'make') go(0); }, [s.phase]);
  if (!ctl) return null; const { b, order } = s; const end = (how: 'take' | 'give' | 'home') => (): void => { sfx.pick(); ctl.end(how); close(); };
  if (s.phase === 'done') return <div className="bouquet-sheet"><div className="ends">
    <button className="done" onClick={end('give')}><Pic n="heart" />Give it{s.won && <span className="pay"><Pic n="coin" />{s.won.coins}</span>}</button>
    <div className="two"><button className="soft" onClick={end('take')}><Pic n="t-bouquet" />Take it</button><button className="soft" onClick={end('home')}><Pic n="t-vase" />For home</button></div>
    <button className="soft slim" onClick={() => { sfx.tap(); ctl.again(); }}>Start again</button></div></div>;
  const ready = b.stems.length > 0; const next = (): void => { sfx.tap(); if (step === 1 && b.paper < 0) ctl.paper(order?.paper ?? 0); if (step === 2) { if (b.ribbon < 0) ctl.ribbon(order?.ribbon ?? 1); ctl.done(); } else go(step + 1); };
  return <div className="bouquet-sheet">
    <div className="steps" role="group" aria-label="Steps">{([['Flowers', <Flower key="f" s={stem('blush')} />], ['Paper', <Paper key="p" c="#ff9dbb" c2="#ffe3ec" />], ['Ribbon', <Ribbon key="r" c="#ff5a92" />]] as const).map(([name, x], i) => <button key={name} aria-label={name} aria-pressed={i === step} disabled={i > 0 && !ready} onClick={() => { sfx.tap(); go(i); }}>{x}</button>)}</div>
    {order && <div className="order" aria-label="The order">{order.want.map(([id, n]) => <span key={id}><Flower s={stem(id)} /><b>{n}</b>{has(b, id) >= n && <Tick />}</span>)}<span><Paper {...PAPERS[order.paper]!} />{b.paper === order.paper && <Tick />}</span><span><Ribbon c={RIBBONS[order.ribbon]!.c} />{b.ribbon === order.ribbon && <Tick />}</span></div>}
    <div className="opts">
      {step === 0 && <div className="pics">{inSeason(store.get().season).map((x) => { const n = has(b, x.id); return <button key={x.id} aria-label={x.name} title={x.name} onClick={() => ctl.add(x.id)}><Flower s={x} />{n > 0 && <b>{n}</b>}</button>; })}</div>}
      {step === 1 && <div className="pics few">{PAPERS.map((x, i) => <button key={x.name} aria-label={x.name} aria-pressed={b.paper === i} onClick={() => ctl.paper(i)}><Paper {...x} /></button>)}</div>}
      {step === 2 && <div className="pics few">{RIBBONS.map((x, i) => <button key={x.name} aria-label={x.name} aria-pressed={b.ribbon === i} onClick={() => ctl.ribbon(i)}><Ribbon c={x.c} /></button>)}</div>}
    </div>
    <div className="foot"><button className="soft" aria-label="Undo" disabled={!ready || step > 0} onClick={() => ctl.undo()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" /></svg></button><button className="done" disabled={!ready} onClick={next}>{step < 2 ? 'Next' : 'All done'}{step === 0 && b.stems.length >= MOST ? ' ✓' : ''}</button></div>
  </div>;
}
