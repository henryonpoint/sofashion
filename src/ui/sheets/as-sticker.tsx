import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { MAX_PHOTOS } from '../../game/save';
import type { StickerGame } from '../../places/as-arcade';
import { store } from '../../store';
import { Pic, type SheetProps } from '../App';
import { art } from '../art';
import './as-sticker.css';

/** Photo stickers: a frame, stickers where she taps, and lines of light where she draws. It stays in her own album. */
const W = 420; const H = 560; const STICK = ['heart', 'star', 'an-bow', 'crown', 'an-cat', 'an-tea', 'an-spark']; const PENS = ['#ff4f97', '#ffc93f', '#4fc8f0'];
const FRAMES: [string, string, string][] = [['#ffc2dc', '#ff7fb4', '#fff3f8'], ['#bfe6ff', '#7f9ff0', '#f2fbff'], ['#fff0b0', '#ffae5c', '#fffaf0'], ['#4a3f8f', '#ff6fc0', '#8ff0ff']];
type Mark = { t: 's'; k: string; x: number; y: number; r: number; s: number } | { t: 'l'; c: string; p: number[] };
const done = new Map<string, Promise<HTMLCanvasElement>>();
/** One of our own little pictures with a white edge, like a real sticker. */
const cut = (k: string): Promise<HTMLCanvasElement> => { let q = done.get(k); if (!q) done.set(k, q = new Promise((ok, no) => { const i = new Image(); i.onload = () => { const a = document.createElement('canvas'); a.width = a.height = 132; const x = a.getContext('2d')!; x.drawImage(i, 14, 14, 104, 104); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 132, 132); const o = document.createElement('canvas'); o.width = o.height = 132; const y = o.getContext('2d')!; for (let j = 0; j < 14; j++) y.drawImage(a, Math.cos(j * 0.45) * 7, Math.sin(j * 0.45) * 7); y.drawImage(i, 14, 14, 104, 104); ok(o); }; i.onerror = no; i.src = `data:image/svg+xml,${encodeURIComponent((art[k] ?? '').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="208" height="208"'))}`; })); return q; };
function back(x: CanvasRenderingContext2D, f: number, shots: HTMLCanvasElement[]): void {
  const [a, b, c] = FRAMES[f]!; const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, f === 3 ? '#6f5fd0' : c); g.addColorStop(1, a); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // Behind them: rays, bubbles, sun dots or city lights.
  x.save(); x.globalAlpha = f === 3 ? 0.5 : 0.75; x.fillStyle = f === 3 ? '#ffd9f0' : '#ffffff'; if (f === 0) { x.translate(W / 2, H * 0.46); for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 520, i * 0.5236, i * 0.5236 + 0.26); x.fill(); } } else if (f === 3) for (let i = 0; i < 9; i++) { const w = 34 + (i * 17) % 28; const h = 130 + (i * 71) % 210; x.globalAlpha = 0.28; x.fillStyle = i % 2 ? '#ff9ed8' : '#7fd8ff'; x.fillRect(i * 50 - 8, H - h, w, h); x.globalAlpha = 0.9; x.fillStyle = '#ffeaa8'; for (let j = 0; j < h / 26 - 1; j++) for (let k = 0; k < 2; k++) if ((i + j * 3 + k) % 3) x.fillRect(i * 50 + k * 14 - 1, H - h + 12 + j * 26, 7, 11); } else for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 97) % W, (i * 61 + 20) % H, f === 1 ? 6 + (i * 7) % 20 : 9, 0, 7); x.fill(); } x.restore();
  const n = shots.length; const at = n === 1 ? [0] : n === 2 ? [-88, 88] : [0, -128, 128]; const s = n === 1 ? 1.12 : n === 2 ? 0.98 : 0.86; [...shots.keys()].reverse().forEach((i) => { const q = shots[i]!; x.save(); x.shadowColor = '#fff'; x.shadowBlur = 9; const w = 420 * s; const h = 480 * s; for (let j = 0; j < 2; j++) x.drawImage(q, (W - w) / 2 + at[i]!, H - h + (n === 3 && i === 0 ? 8 : 4), w, h); x.restore(); });
  // The frame: a thick soft edge with a thin line of light in it.
  x.strokeStyle = b; x.lineWidth = 26; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 34); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.roundRect(22, 22, W - 44, H - 44, 24); x.stroke(); if (f === 3) { x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.roundRect(9, 9, W - 18, H - 18, 32); x.stroke(); } else { x.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const e = i < 8 ? [28 + i * 52, i % 2 ? 9 : H - 9] : [i % 2 ? 9 : W - 9, 40 + (i - 8) * 68]; x.beginPath(); x.arc(e[0]!, e[1]!, 4.5, 0, 7); x.fill(); } }
}
export default function Stickers({ w, close, props }: SheetProps): ReactNode {
  const g = props as StickerGame | undefined; useEffect(() => { if (!g) close(); return () => g?.done(); }, [g, close]); return g ? <Inside g={g} w={w} close={close} /> : null;
}
function Inside({ g, w, close }: { g: StickerGame; w: SheetProps['w']; close: () => void }): ReactNode {
  const c = useRef<HTMLCanvasElement>(null); const shots = useRef<HTMLCanvasElement[]>([]); const [n, setN] = useState(0); const [f, setF] = useState(0); const [tool, setTool] = useState('heart'); const [marks, setMarks] = useState<Mark[]>([]); const [kept, setKept] = useState(false); const [full, setFull] = useState(false); const live = useRef<Mark | null>(null); const busy = useRef(0);
  const draw = useCallback((): void => {
    const x = c.current?.getContext('2d'); if (!x || !shots.current.length) return; const mine = ++busy.current; const l = live.current ? [...marks, live.current] : marks; void Promise.all(l.map((m) => (m.t === 's' ? cut(m.k) : null))).then((pics) => {
      if (mine !== busy.current) return; back(x, f, shots.current); l.forEach((m, i) => { if (m.t === 's') { x.save(); x.translate(m.x, m.y); x.rotate(m.r); x.shadowColor = '#54306b55'; x.shadowBlur = 6; x.shadowOffsetY = 3; x.drawImage(pics[i]!, -m.s / 2, -m.s / 2, m.s, m.s); x.restore(); return; } x.lineCap = x.lineJoin = 'round'; for (const [wide, col] of [[15, '#ffffff'], [8, m.c]] as const) { x.strokeStyle = col; x.lineWidth = wide; x.beginPath(); x.moveTo(m.p[0]!, m.p[1]!); for (let j = 2; j < m.p.length; j += 2) x.lineTo(m.p[j]!, m.p[j + 1]!); x.lineTo(m.p.at(-2)! + 0.1, m.p.at(-1)!); x.stroke(); } });
    }).catch(() => { /* a picture less, no harm */ });
  }, [marks, f]);
  useEffect(() => { shots.current = g.shots(); setN((q) => q + 1); setKept(false); }, [g]); useEffect(draw, [draw, n]);
  const at = (e: PointerEvent): [number, number] => { const r = c.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const down = (e: PointerEvent): void => { e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = at(e); setKept(false); live.current = tool[0] === '#' ? { t: 'l', c: tool, p: [x, y] } : { t: 's', k: tool, x, y, r: (Math.random() - 0.5) * 0.5, s: 92 + Math.random() * 26 }; sfx.pop(); draw(); };
  const move = (e: PointerEvent): void => { const m = live.current; if (!m) return; const [x, y] = at(e); if (m.t === 's') { m.x = x; m.y = y; } else m.p.push(x, y); draw(); };
  const up = (): void => { const m = live.current; if (!m) return; live.current = null; setMarks((l) => [...l, m].slice(-60)); };
  const keep = (): void => { if (kept || !c.current) return; const l = store.get().album; if (l.length >= MAX_PHOTOS) { setFull(true); sfx.nope(); return; } store.set({ album: [...l, c.current.toDataURL('image/jpeg', 0.88)] }); setKept(true); sfx.sparkle(); if (store.once('arcade:photo')) store.earn(5, 1); };
  if (full) return <><h2>Your album is full</h2><div className="row"><button className="done" onClick={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }}>Open album</button><button className="soft" onClick={() => setFull(false)}>Back</button></div></>;
  return <><h2>{kept ? 'In your album!' : 'Sticker photo'}</h2><div className="asst">
    <canvas ref={c} width={W} height={H} aria-label="Your photo" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    <div className="asst-r">{STICK.map((k) => <button key={k} aria-label={k.replace('an-', '')} aria-pressed={tool === k} onClick={() => { sfx.tap(); setTool(k); }}><Pic n={k} /></button>)}</div>
    <div className="asst-r">{PENS.map((q, i) => <button key={q} className="pen" aria-label={`Pen ${i + 1}`} aria-pressed={tool === q} style={{ background: q }} onClick={() => { sfx.tap(); setTool(q); }} />)}{FRAMES.map((q, i) => <button key={q[0]} aria-label={`Frame ${i + 1}`} aria-pressed={f === i} style={{ background: q[2], border: `6px solid ${q[1]}` }} onClick={() => { sfx.tap(); setKept(false); setF(i); }} />)}</div>
    <div className="row"><button className="soft" aria-label="Undo" disabled={!marks.length} onClick={() => { sfx.undo(); setKept(false); setMarks((l) => l.slice(0, -1)); }}>Undo</button><button className="done" disabled={kept} onClick={keep}>Keep it</button><button className="soft" onClick={() => { shots.current = g.shots(); setKept(false); setN((q) => q + 1); }}>New pose</button></div>
  </div></>;
}
