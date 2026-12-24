import { useEffect, useRef, useState, type PointerEvent as Touch, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { DYES, SHAPES, TILE, twins, type Shape, type Stamp } from '../../game/fabric';
import { DRAW, drawTile } from '../../view/fabric';
import { jobDone, keepFabric } from '../../world/jobs';
import { Pic, type SheetProps } from '../App';
import { icons } from '../icons';
import './fabric.css';

const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const PAIRS: [string, string, string][] = [['#ffd3e4', '#e2475e', '#ffffff'], ['#8fc9f7', '#ffffff', '#ffd45e'], ['#ffd45e', '#ff5a92', '#ffffff'], ['#8fdcb8', '#ffffff', '#ff5a92'], ['#b79cf5', '#ffd45e', '#ffffff'], ['#3b2350', '#ff5a92', '#ffd45e'], ['#ffffff', '#3f6fd8', '#ff5a92'], ['#ff9d4d', '#ffffff', '#e2475e']];
let last = -1;
/** Design a fabric: tap to stamp, and the dress in the room wears it at once. */
export default function Fabric({ close, props }: SheetProps): ReactNode {
  const { show, done } = props as { show: (tile: HTMLCanvasElement) => void; done: () => void };
  const start = useRef<number>(null); if (start.current === null) { let n = last; while (n === last) n = Math.floor(Math.random() * PAIRS.length); last = start.current = n; } const pal = PAIRS[start.current]!;
  const [bg, setBg] = useState(pal[0]); const [c, setC] = useState(pal[1]); const [shape, setShape] = useState<Shape>(() => pick(SHAPES.slice(0, 8))); const [mode, setMode] = useState<1 | 2 | 4>(2); const [list, setList] = useState<Stamp[][]>([]); const [ground, setGround] = useState(false); const [ended, setEnded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null); const tile = useRef<HTMLCanvasElement>(null); if (!tile.current) { tile.current = document.createElement('canvas'); tile.current.width = tile.current.height = TILE; }
  useEffect(() => { const t = tile.current!; drawTile(t.getContext('2d')!, bg, list.flat()); const x = canvas.current?.getContext('2d'); if (x) for (const i of [0, 1, 2]) for (const j of [0, 1]) x.drawImage(t, i * TILE, j * TILE); show(t); }, [bg, list, show]);
  const tap = (e: Touch): void => { if (ended) return; const r = e.currentTarget.getBoundingClientRect(); const p = { x: (e.clientX - r.left) / r.width * TILE * 3, y: (e.clientY - r.top) / r.height * TILE * 2 }; const k = 0.8 + Math.random() * 0.5; const turn = shape === 'cat' || shape === 'cherry' ? (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 1.2; sfx.pop(); setList((l) => [...l, twins(p, shape === 'stripe' || shape === 'wave' ? 1 : mode).map((q, i) => ({ s: shape, ...q, c, k, r: i % 2 ? -turn : turn }))].slice(-40)); };
  const finish = (): void => { if (ended) return; setEnded(true); keepFabric(tile.current!.toDataURL('image/webp', 0.9)); jobDone('fabric'); sfx.star(); close(); done(); };
  const surprise = (): void => { sfx.shuffle(); const p = pick(PAIRS); setBg(p[0]); setC(p[1]); const a = pick(SHAPES); const b = pick(SHAPES.slice(0, 8)); const x = Math.random() * TILE; const y = Math.random() * TILE; const one = (s: Shape, col: string, dx: number, dy: number, k: number): Stamp[] => twins({ x: x + dx, y: y + dy }, s === 'stripe' || s === 'wave' ? 1 : 2).map((q) => ({ s, ...q, c: col, k, r: 0 })); setList([one(a, p[1], 0, 0, 1.4), one(b, p[2], 62, 28, 0.9), one('dot', p[2], 34, 62, 0.4)]); };
  return <><h2>Your fabric</h2><div className="opts fab">
    <canvas ref={canvas} width={TILE * 3} height={TILE * 2} role="img" aria-label="Your fabric. Tap to stamp a shape." onPointerDown={tap} />
    <div className="fab-tools">{([1, 2, 4] as const).map((m) => <button key={m} aria-label={`Stamp ${m} at once`} aria-pressed={mode === m} onClick={() => { sfx.tap(); setMode(m); }}><span>{Array.from({ length: m }, (_, i) => <i key={i} />)}</span></button>)}<button aria-label="Undo" disabled={!list.length} onClick={() => { sfx.undo(); setList(list.slice(0, -1)); }}>{icons.undo}</button><button aria-label="Surprise me" onClick={surprise}><Pic n="k-shuffle" /></button></div>
    <div className="fab-shapes">{SHAPES.map((s) => <button key={s} aria-label={s} aria-pressed={shape === s} onClick={() => { sfx.tap(); setShape(s); setGround(false); }}><Mini s={s} c={c} bg={bg} /></button>)}</div>
    <div className="fab-dyes"><button className="fab-which" aria-label={ground ? 'Coloring the cloth' : 'Coloring the shape'} onClick={() => { sfx.tap(); setGround(!ground); }}><i style={{ background: bg }} className={ground ? 'on' : ''} /><i style={{ background: c }} className={ground ? '' : 'on'} /></button>{DYES.map((d) => <button key={d} aria-label={`Color ${DYES.indexOf(d) + 1}`} aria-pressed={(ground ? bg : c) === d} style={{ background: d }} onClick={() => { sfx.tap(); if (ground) setBg(d); else setC(d); }} />)}</div>
  </div><div className="row"><button className="done" disabled={!list.length} onClick={finish}>Sew it!</button></div></>;
}
function Mini({ s, c, bg }: { s: Shape; c: string; bg: string }): ReactNode {
  const r = useRef<HTMLCanvasElement>(null); useEffect(() => { const x = r.current!.getContext('2d')!; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, 96, 96); x.translate(48, 48); x.scale(1.7, 1.7); x.fillStyle = x.strokeStyle = c; DRAW[s](x, c); }, [s, c, bg]); return <canvas ref={r} width={96} height={96} />;
}
