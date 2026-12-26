import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { FRAMES } from '../../game/painting';
import type { ArtCtl, Tool } from '../../places/artshop';
import { useSave } from '../../store';
import { BRUSHES, INKS, outline, STAMPS, stroke, type Brush, type Stamp } from '../../view/easel';
import { Pic, type SheetProps } from '../App';
import './records.css';
import './toys.css';
import './artshop.css';

const kept = new Map<string, string>();
/** A small picture of what a brush or a stamp leaves behind. */
function face(k: Brush | Stamp, ink: string): string {
  const key = k + ink; const old = kept.get(key); if (old) return old; const c = document.createElement('canvas'); c.width = c.height = 88; const x = c.getContext('2d')!; const pale = ink === '#ffffff'; const col = pale ? '#cfc4da' : ink;
  if ((BRUSHES as readonly string[]).includes(k)) { let a: [number, number] = [14, 58]; for (let i = 1; i <= 24; i++) { const u = i / 24; const b: [number, number] = [14 + u * 60, 44 + Math.cos(u * 6.3) * 16]; stroke(x, k as Brush, col, k === 'pen' ? 18 : 22, a, b); a = b; } } else { x.translate(44, 44); x.scale(29, 29); outline(x, k as Stamp); x.fillStyle = col; x.fill(); }
  const u = c.toDataURL(); if (kept.size > 120) kept.clear(); kept.set(key, u); return u;
}
const WOOD = [['#c99a62', '#e2bd8a'], ['#d9a33f', '#f4d27c'], ['#fbf7ef', '#e2d8c6'], ['#2c2833', '#5a5466'], ['#e9849c', '#f7bcc8'], ['#2f6fb8', '#7fb0e4']] as const; const NAMES = ['Wood', 'Gold', 'White', 'Black', 'Pink', 'Blue'];
/** Brushes, stamps and colors for the canvas on the easel; then a frame, and home it goes. */
export default function ArtSheet({ close, props }: SheetProps): ReactNode { const c = props as ArtCtl | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Studio c={c} /> : null; }
function Studio({ c }: { c: ArtCtl }): ReactNode {
  const s = useSyncExternalStore(c.s.sub, c.s.get); const save = useSave(); const [stamps, setStamps] = useState(false); const [need, setNeed] = useState(0); useEffect(() => { setNeed(0); }, [save.coins, s.phase]); const cost = c.cost(); const take = (n?: number): void => { if (!c.take(n)) setNeed(cost - save.coins); };
  if (s.phase === 'done') return <div className="mallshop"><div className="won"><p>A masterpiece!</p><small><Pic n="home" />{s.full ? 'The box at home is full. Find it under Wall' : s.home ? 'Changed at home too' : 'In a box at home'}</small></div><div className="foot"><button className="soft" onClick={() => { sfx.tap(); c.again(); }}>Paint another</button></div></div>;
  if (s.phase === 'over') return <div className="mallshop"><div className="head"><span>Paint over which one?</span></div><div className="body"><div className="five olds" style={{ ['--n' as string]: 3 }}>{save.paintings.map((q, i) => <button key={i} aria-label={`Painting ${i + 1}`} onClick={() => take(i)}><img src={q} alt="" /></button>)}</div></div><div className="foot"><button className="soft" onClick={() => c.toFrame(true)}>Back</button></div></div>;
  if (s.phase === 'frame') return <div className="mallshop"><div className="head"><span>Pick a frame</span></div><div className="body"><div className="five" style={{ ['--n' as string]: 3 }}>{Array.from({ length: FRAMES }, (_, i) => <button key={i} aria-label={NAMES[i]} aria-pressed={s.frame === i} onClick={() => c.frame(i)}><i className="fr" style={{ borderColor: WOOD[i]![0], outlineColor: WOOD[i]![1] }} /></button>)}</div></div>
    <div className="foot"><button className="soft" onClick={() => c.toFrame(false)}>Back</button><button className="done" onClick={() => take()}>{need > 0 ? <><Pic n="coin" />{need} more to go</> : cost ? <>Take it home <Pic n="coin" />{cost}</> : 'Take it home'}</button></div></div>;
  const on = (t: Tool): boolean => t.k === s.tool.k && (t.k === 'brush' ? t.b === (s.tool as { b: Brush }).b : t.k === 'stamp' ? t.s === (s.tool as { s: Stamp }).s : true);
  const tool = (t: Tool, label: string, x: ReactNode): ReactNode => <button key={label} aria-label={label} title={label} aria-pressed={on(t)} onClick={() => c.pick({ tool: t })}>{x}</button>;
  return <div className="mallshop art"><div className="tabs" role="group" aria-label="Tools"><button aria-label="Brushes" aria-pressed={!stamps} onClick={() => { setStamps(false); if (s.tool.k === 'stamp') c.pick({ tool: { k: 'brush', b: 'paint' } }); else sfx.tap(); }}><Pic n="s-mx-brush" /></button><button aria-label="Stamps" aria-pressed={stamps} onClick={() => { setStamps(true); if (s.tool.k !== 'stamp') c.pick({ tool: { k: 'stamp', s: 'heart' } }); else sfx.tap(); }}><Pic n="heart" /></button>
      <button aria-label="Undo" className="plain" disabled={!s.undo} onClick={() => c.undo()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" /></svg></button><button aria-label="Start over" className="plain" onClick={() => c.blank()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 9l6 6M15 9l-6 6" /></svg></button></div>
    <div className="body"><div className="five tools" style={{ ['--n' as string]: 6 }}>{stamps ? STAMPS.map((k) => tool({ k: 'stamp', s: k }, k, <img src={face(k, s.ink)} alt="" />)) : [...BRUSHES.map((b) => tool({ k: 'brush', b }, b, <img src={face(b, s.ink)} alt="" />)), tool({ k: 'pour' }, 'Fill', <svg viewBox="0 0 32 32"><path d="M6 14 16 5l10 10-10 11z" fill="#d8d0e6" stroke="#54306b" strokeWidth="1.500" /><path d="M7 15h18l-9 10z" fill={s.ink} /><path d="M28 18c2 4 3 5 3 7a3 3 0 0 1-6 0c0-2 1-3 3-7z" fill={s.ink} stroke="#54306b22" /></svg>)]}</div>
      <div className="sizes" role="group" aria-label="Size">{[0, 1, 2].map((n) => <button key={n} aria-label={['Small', 'Medium', 'Large'][n]} aria-pressed={s.size === n} onClick={() => c.pick({ size: n })}><i style={{ width: 9 + n * 9, height: 9 + n * 9 }} /></button>)}</div>
      <div className="dots" role="group" aria-label="Color">{INKS.map((q, i) => <button key={q} aria-label={`Color ${i + 1}`} aria-pressed={s.ink === q} style={{ background: q }} onClick={() => c.pick({ ink: q })} />)}</div></div>
    <div className="foot"><button className="done" disabled={!s.undo} onClick={() => c.toFrame(true)}>Frame it</button></div></div>;
}
