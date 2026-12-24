import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode, type RefObject } from 'react';

/** A scroller that only draws the tiles near the window: sideways on a tall screen, downwards in a side panel. */
export function Tiles<T>({ list, idOf, tile, box, label, small = 84, wide = 1, tall = 96, start = 0, top, ...rest }: { list: readonly T[]; idOf: (t: T) => string; /** One tile, filling the space it gets. */ tile: (t: T, size: number) => ReactNode; box: RefObject<HTMLDivElement | null>; label: string; /** Smallest width in a side panel. */ small?: number; /** Smallest height on a tall screen. */ tall?: number; /** The tile to begin with. */ start?: number; /** Width compared with the height. */ wide?: number; /** Changes when the list should start from its beginning again. */ top: string } & Omit<HTMLAttributes<HTMLDivElement>, 'children'>): ReactNode {
  const G = 8; const P = 12; const [room, setRoom] = useState({ w: 0, h: 0, side: false }); const [at, setAt] = useState(0);
  useLayoutEffect(() => { const e = box.current!; const q = matchMedia('(min-aspect-ratio:1/1)'); const see = (): void => setRoom((r) => (r.w === e.clientWidth && r.h === e.clientHeight && r.side === q.matches ? r : { w: e.clientWidth, h: e.clientHeight, side: q.matches })); see(); const o = new ResizeObserver(see); o.observe(e); q.addEventListener('change', see); return () => { o.disconnect(); q.removeEventListener('change', see); }; }, [box]);
  useLayoutEffect(() => { box.current?.scrollTo({ left: 0, top: 0 }); setAt(0); }, [top, box]);
  const { w, h, side } = room; const aim = useRef('');  const inner = side ? w - P * 2 : h - 6; const lanes = side ? Math.max(1, Math.floor((inner + G) / (small + G))) : Math.max(1, Math.min(3, Math.floor((inner + G) / (tall + G))));
  const cross = Math.max(1, (inner - G * (lanes - 1)) / lanes); const tw = side ? cross : cross * wide; const th = side ? cross / wide : cross; const step = (side ? th : tw) + G; const long = side ? h : w;
  const rows = Math.ceil(list.length / lanes); const first = Math.max(0, Math.floor(at / step) - 2); const last = Math.min(rows, Math.ceil((at + long) / step) + 2);
  const look = (): void => { const e = box.current; if (!e || !step) return; const v = side ? e.scrollTop : e.scrollLeft; if (Math.floor(v / step) !== Math.floor(at / step)) setAt(v); };
  useLayoutEffect(() => { const e = box.current; if (!e || !w || aim.current === top) return; aim.current = top; const v = start > 0 ? Math.max(0, Math.floor(start / lanes) * step - (long - step) / 2) : 0; if (v) { e.scrollTo(side ? { top: v } : { left: v }); setAt(v); } });
  // After a change of size the place in the list may have moved.
  useEffect(look);
  return <div {...rest} ref={box} className={`deco-list ${rest.className ?? ''}`} role="list" aria-label={label} onScroll={look}>
    <div style={side ? { height: rows * step + 6, position: 'relative' } : { width: Math.max(0, rows * step + P * 2 - G), height: '100%', position: 'relative' }}>
      {w > 0 && list.slice(first * lanes, last * lanes).map((t, k) => { const i = first * lanes + k; const a = Math.floor(i / lanes) * step; const b = (i % lanes) * (cross + G); return <div key={idOf(t)} role="listitem" aria-setsize={list.length} aria-posinset={i + 1} className="deco-tile" style={{ width: tw, height: th, transform: side ? `translate(${P + b}px,${a + 2}px)` : `translate(${P + a}px,${b + 2}px)` }}>{tile(t, Math.min(tw, th))}</div>; })}
    </div></div>;
}
