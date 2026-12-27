import { useEffect, useRef, useState, type PointerEvent as Touch, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { store } from '../../store';
import { calm } from '../../view/calm';
import { CITY, SEEN, city } from '../../world/france/city';
import { Pic, type SheetProps } from '../App';
import './fr-scope.css';

const SPAN = 330; const FINDS: { id: keyof typeof SEEN; pic: string; name: string }[] = [{ id: 'arch', pic: 'f-arc', name: 'The arch' }, { id: 'palace', pic: 'f-pyramid', name: 'The glass pyramid' }, { id: 'mill', pic: 'f-mill', name: 'A windmill' }, { id: 'boat', pic: 'fe-boat', name: 'The river boat' }, { id: 'cat', pic: 't-cat', name: 'A cat on a roof' }];
const MORE: { id: keyof typeof SEEN; name: string }[] = [{ id: 'church', name: 'The white church' }, { id: 'cathedral', name: 'The cathedral' }, { id: 'dome', name: 'The golden dome' }, { id: 'balloon', name: 'A balloon' }];

/** The telescope on top of the tower: drag to look over the city, and tap what she finds. */
export default function Telescope(_: SheetProps): ReactNode {
  const cv = useRef<HTMLCanvasElement>(null); const at = useRef({ x: 1190, y: 400 }); const down = useRef<{ x: number; y: number; far: number } | null>(null); const [got, setGot] = useState<string[]>([]); const [name, setName] = useState('Look around'); const ring = useRef<{ id: keyof typeof SEEN; t: number } | null>(null); const need = useRef(true);
  useEffect(() => {
    // The city is painted once, finely, and the round window slides over it.
    const big = document.createElement('canvas'); const k = 1.7; big.width = CITY.w * k; big.height = CITY.h * k; const b = big.getContext('2d')!; b.scale(k, k); city(b, store.get().time); let id = 0; let was = performance.now();
    const draw = (now: number): void => { id = requestAnimationFrame(draw); const c = cv.current; if (!c) return; const dt = (now - was) / 1000; was = now; const n = Math.round(c.clientWidth * Math.min(2, devicePixelRatio)); if (c.width !== n) { c.width = c.height = n; need.current = true; } if (ring.current) { ring.current.t += dt; need.current = true; if (ring.current.t > 2.2) ring.current = null; } if (!need.current || !n) return; need.current = false;
      const x = c.getContext('2d')!; const { x: px, y: py } = at.current; x.drawImage(big, (px - SPAN / 2) * k, (py - SPAN / 2) * k, SPAN * k, SPAN * k, 0, 0, n, n); const r = ring.current; if (r) { const [a, d, s] = SEEN[r.id]; const u = n / SPAN; const q = calm() ? 1 : 1 + 0.12 * Math.sin(r.t * 9) * Math.exp(-r.t * 1.6); x.strokeStyle = '#fff'; x.lineWidth = 5 * u; x.beginPath(); x.arc((a - px + SPAN / 2) * u, (d - py + SPAN / 2) * u, s * 0.95 * q * u, 0, 7); x.stroke(); x.strokeStyle = '#ff4f97'; x.lineWidth = 2.4 * u; x.stroke(); } };
    id = requestAnimationFrame(draw); return () => { cancelAnimationFrame(id); big.width = big.height = 0; };
  }, []);
  const go = (dx: number, dy: number): void => { const h = SPAN / 2; at.current = { x: Math.min(CITY.w - h, Math.max(h, at.current.x + dx)), y: Math.min(CITY.h - h, Math.max(h, at.current.y + dy)) }; need.current = true; };
  const move = (e: Touch): void => { const d = down.current; if (!d) return; const k = SPAN / (cv.current?.clientWidth ?? 300); const dx = e.clientX - d.x; const dy = e.clientY - d.y; d.far += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; go(-dx * k * 1.25, -dy * k * 1.25); };
  const up = (e: Touch): void => { const d = down.current; down.current = null; const c = cv.current; if (!d || !c || d.far > 12) return; const b = c.getBoundingClientRect(); const x = at.current.x + ((e.clientX - b.left) / b.width - 0.5) * SPAN; const y = at.current.y + ((e.clientY - b.top) / b.height - 0.5) * SPAN;
    const hit = [...FINDS, ...MORE].map((f) => ({ f, d: Math.hypot(SEEN[f.id][0] - x, SEEN[f.id][1] - y) / Math.max(38, SEEN[f.id][2]) })).sort((p, q) => p.d - q.d)[0]!; if (hit.d > 1.1) { sfx.pop(); return; } ring.current = { id: hit.f.id, t: 0 }; setName(hit.f.name); if (hit.f.id === 'cat') sfx.meow(); else sfx.sparkle();
    if (got.includes(hit.f.id) || !FINDS.some((f) => f.id === hit.f.id)) return; const l = [...got, hit.f.id]; setGot(l); if (l.length === FINDS.length) setTimeout(() => { setName('Found them all!'); sfx.star(); if (store.once('fr-scope')) store.earn(10, 1); }, 1500); };
  const key = (k: string): void => { const d = ({ ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] } as Record<string, [number, number]>)[k]; if (d) go(...d); };
  return <div className="frs"><h2 aria-live="polite">{name}</h2><div className="eye"><canvas ref={cv} tabIndex={0} role="application" aria-label="Telescope: drag to look around" onKeyDown={(e) => key(e.key)} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); down.current = { x: e.clientX, y: e.clientY, far: 0 }; }} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { down.current = null; }} /></div><div className="got">{FINDS.map((f) => <i key={f.id} className={got.includes(f.id) ? 'on' : ''}><Pic n={f.pic} /></i>)}</div></div>;
}
