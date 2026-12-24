import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as Touch, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { CH, CW, drawCover, edge, HEADS, newCover, PALS, POSES, picture, prepare, SCENES, shrink, STICKERS, wishes, type Cover } from '../../view/cover';
import { cutout } from '../../view/cutout';
import { jobDone, keepCover } from '../../world/jobs';
import { Pic, type SheetProps } from '../App';
import './work.css';

let last: Cover | null = null;
const TABS = [['pose', 'Pose', 'people'], ['scene', 'Scene', 'k-rainbow'], ['news', 'News', 'k-heel'], ['stick', 'Stickers', 'k-sparkle']] as const;
/** Design a magazine cover with a real picture of her on it. */
export default function CoverSheet({ w, close, props }: SheetProps): ReactNode {
  const { done } = (props ?? {}) as { done?: () => void };
  const [c, setC] = useState<Cover>(() => newCover(last)); const [tab, setTab] = useState<(typeof TABS)[number][0]>('pose'); const [out, setOut] = useState(''); const [flash, setFlash] = useState(0); const [ok, setOk] = useState(false);
  const wish = useMemo(() => wishes(), []); const canvas = useRef<HTMLCanvasElement>(null); const people = useRef(new Map<number, HTMLCanvasElement>()); const grab = useRef<{ i: number; dx: number; dy: number; far: number; x: number; y: number } | null>(null);
  const her = useCallback((i: number): HTMLCanvasElement => { let p = people.current.get(i); if (!p) { const s = POSES[i]!; p = edge(cutout(w.stage, w.me.doll, { ...s, w: CW, h: CH, tall: s.tall * 1.32, mid: s.mid + s.tall * 0.13, pitch: 3 })); people.current.set(i, p); } return p; }, [w]);
  const thumbs = useMemo(() => POSES.map((s) => cutout(w.stage, w.me.doll, { ...s, w: 110, h: 130, pitch: 3 }).toDataURL('image/webp', 0.8)), [w]);
  const scenes = useMemo(() => SCENES.map((f) => { const o = document.createElement('canvas'); o.width = 72; o.height = 96; const x = o.getContext('2d')!; x.scale(72 / CW, 96 / CH); f(x, PALS[c.pal]!); return o.toDataURL('image/webp', 0.8); }), [c.pal]);
  useEffect(() => { void Promise.all(STICKERS.map(picture)); }, []);
  useEffect(() => { let on = true; last = c; void prepare(c).then(() => { const x = canvas.current?.getContext('2d'); if (on && x) { drawCover(x, c, her(c.pose)); setOk(true); } }); return () => { on = false; }; }, [c, her]);
  const has = (n: string): boolean => c.heads.includes(n) || c.stickers.some((s) => s.n === n);
  const pose = (i: number): void => { sfx.snip(); setFlash((n) => n + 1); setC({ ...c, pose: i }); };
  const news = (n: string): void => { sfx.pop(); setC({ ...c, heads: c.heads.includes(n) ? c.heads.filter((h) => h !== n) : [...c.heads, n].slice(-4) }); };
  const stick = (n: string): void => { sfx.pick(); const k = c.stickers.length; setC({ ...c, stickers: [...c.stickers, { n, x: k % 2 ? 400 - (k * 23) % 50 : 80 + (k * 31) % 50, y: 560 - (k * 97) % 370, s: 84 + (k * 29) % 34, r: ((k * 53) % 50 - 25) / 60 }].slice(-14) }); };
  const at = (e: Touch): [number, number] => { const r = canvas.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
  const down = (e: Touch): void => { const [x, y] = at(e); for (let i = c.stickers.length - 1; i >= 0; i--) { const s = c.stickers[i]!; if (Math.hypot(s.x - x, s.y - y) < Math.max(46, s.s * 0.55)) { e.currentTarget.setPointerCapture(e.pointerId); grab.current = { i: c.stickers.length - 1, dx: s.x - x, dy: s.y - y, far: 0, x, y }; setC({ ...c, stickers: [...c.stickers.filter((_, k) => k !== i), s] }); sfx.tap(); return; } } };
  const move = (e: Touch): void => { const g = grab.current; if (!g) return; const [x, y] = at(e); g.far = Math.max(g.far, Math.hypot(x - g.x, y - g.y)); setC((q) => ({ ...q, stickers: q.stickers.map((s, k) => (k === g.i ? { ...s, x: x + g.dx, y: y + g.dy } : s)) })); };
  const up = (): void => { const g = grab.current; grab.current = null; if (!g) return; setC((q) => { const s = q.stickers[g.i]; if (!s) return q; if (s.x < -10 || s.x > CW + 10 || s.y < -10 || s.y > CH + 10) { sfx.undo(); return { ...q, stickers: q.stickers.filter((_, k) => k !== g.i) }; } if (g.far < 9) { sfx.tap(); return { ...q, stickers: q.stickers.map((t, k) => (k === g.i ? { ...t, r: t.r + 0.35, s: t.s > 150 ? 64 : t.s + 18 } : t)) }; } return q; }); };
  const print = async (): Promise<void> => { if (out) return; await prepare(c); const o = document.createElement('canvas'); o.width = CW; o.height = CH; drawCover(o.getContext('2d')!, c, her(c.pose)); keepCover(shrink(o)); const all = wish.every(has); jobDone('cover', all ? 10 : 0); setOut(o.toDataURL('image/webp', 0.9)); sfx.shuffle(); setTimeout(() => { sfx.star(); sfx.coin(); }, 900); };
  if (out) return <div className="job job-out"><h2>Hot off the press!</h2><div className="press">{[0, 1, 2, 3, 4].map((i) => <img key={i} src={out} alt="" style={{ animationDelay: `${i * 0.16}s`, rotate: `${[-9, 7, -4, 5, -1][i]}deg` }} />)}</div><div className="won"><Pic n="coin" /><b>+{wish.every(has) ? 35 : 25}</b><Pic n="star" /><b>+1</b></div><button className="done" onClick={() => { sfx.pop(); close(); done?.(); }}>Hang it up</button></div>;
  return <div className="job job-cover">
    <div className="stage"><div className="top">
      <div className="wish" aria-label="The editor would love these">{wish.map((n) => <button key={n} className={has(n) ? 'got' : ''} aria-label="Add it" aria-pressed={has(n)} onClick={() => { if (has(n)) return; if ((HEADS as readonly string[]).includes(n) && c.heads.length < 4) news(n); else stick(n); sfx.sparkle(); }}><Pic n={n} />{has(n) && <em><Pic n="k-check" /></em>}</button>)}</div>
      <button className="round mix" aria-label="Surprise me" onClick={() => { sfx.shuffle(); setC((q) => ({ ...newCover(q), stickers: q.stickers })); }}><Pic n="k-shuffle" /></button>
      </div><div className="page"><canvas ref={canvas} width={CW} height={CH} className={ok ? 'ok' : ''} role="img" aria-label="Your magazine cover" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />{flash > 0 && <i key={flash} className="flash" />}</div>
    </div>
    <div className="tray"><div className="subs">{TABS.map(([id, name, n]) => <button key={id} aria-pressed={tab === id} onClick={() => { sfx.tap(); setTab(id); }}><Pic n={n} />{name}</button>)}</div>
      <div className="opts">
        {tab === 'pose' && <div className="line">{thumbs.map((t, i) => <button key={i} aria-label={`Pose ${i + 1}`} aria-pressed={c.pose === i} onClick={() => pose(i)}><img src={t} alt="" /></button>)}</div>}
        {tab === 'scene' && <><div className="dots">{PALS.map((p, i) => <button key={i} aria-label={`Colors ${i + 1}`} aria-pressed={c.pal === i} style={{ background: `linear-gradient(135deg,${p[0]} 50%,${p[2]} 50%)` }} onClick={() => { sfx.tap(); setC({ ...c, pal: i }); }} />)}</div><div className="line">{scenes.map((t, i) => <button key={i} aria-label={`Scene ${i + 1}`} aria-pressed={c.bg === i} onClick={() => { sfx.pop(); setC({ ...c, bg: i }); }}><img src={t} alt="" /></button>)}</div></>}
        {tab === 'news' && <div className="chips">{HEADS.map((n) => <button key={n} aria-label={n.slice(2)} aria-pressed={c.heads.includes(n)} onClick={() => news(n)}><Pic n={n} /></button>)}</div>}
        {tab === 'stick' && <div className="chips">{STICKERS.map((n) => <button key={n} aria-label={n.replace(/^\w-/, '')} onClick={() => stick(n)}><Pic n={n} /></button>)}</div>}
      </div>
      <div className="row"><button className="done" onClick={() => void print()}>Print it!</button></div></div>
  </div>;
}
