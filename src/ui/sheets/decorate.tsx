import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as Press, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../../audio/sfx';
import thumbs from '../../data/item-thumbs.json';
import type { ItemDef, SurfaceKind } from '../../game/types';
import { useSave } from '../../store';
import { ITEMS, slotsOf } from '../../view/build';
import { pick, slots, SURFACES } from '../../view/openings';
import { patternPicture } from '../../view/patterns';
import { bare } from '../../game/restyle';
import { COLSETS } from '../../view/shapes';
import { LOOKS, OUTDOOR_LOOKS, priceOf, type Decorator } from '../../world/decorate';
import { decorators } from '../../world/decorators';
import { Pic, type SheetProps } from '../App';
import './decorate.css';

const CATS: [id: string, name: string, pic: string][] = [['look', 'Looks', 'd-look'], ['rest', 'Beds and seats', 'd-rest'], ['table', 'Tables', 'd-table'], ['light', 'Lights', 'd-light'], ['w:wall', 'Walls', 'd-wall'], ['w:floor', 'Floor', 'd-floor'], ['rug', 'Rugs', 'd-rug'], ['out', 'Outdoors', 'd-out'], ['green', 'Plants', 'd-green'], ['wall', 'Wall art', 'd-wallart'], ['w:window', 'Window', 'd-window'], ['w:curtain', 'Curtains', 'curtain'], ['w:door', 'Door', 'door'], ['kitchen', 'Kitchen', 'd-kitchen'], ['bath', 'Bath', 'd-bath'], ['fun', 'Fun', 'd-fun'], ['small', 'Little things', 'd-small'], ['party', 'Party', 'd-party'], ['w:mood', 'Ceiling light', 'd-mood']];
const ALL = Object.values(ITEMS).filter((d) => d.cat !== 'hidden');
const at = thumbs.at as Record<string, number>;
/** One small picture out of the big sheet made by tools/item-thumbs.cjs. */
const Thumb = ({ k }: { k: string }): ReactNode => { const n = at[k] ?? 0; const { cols: C, rows: R } = thumbs; return <i className="deco-pic" style={{ backgroundSize: `${C * 100}% ${R * 100}%`, backgroundPosition: `${n % C / (C - 1) * 100}% ${Math.floor(n / C) / Math.max(1, R - 1) * 100}%` }} />; };
const lookPic = (i: number): CSSProperties => ({ backgroundSize: `${LOOKS.length * 100}% 100%`, backgroundPosition: `${i / (LOOKS.length - 1) * 100}% 0` });
const two = (l: string[]): CSSProperties => { const c = l.map(bare); return ({ background: c[1] && c[1] !== c[0] ? `linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)` : c[0] }); };
let lastCat = 'look'; let lastStyle = '';
/** What makes sense in this room: a terrace has no walls, and some rooms have no window or door. */
const fits = (d: Decorator, id: string): boolean => { const r = d.room; return !(r.open && ['wall', 'w:wall', 'w:mood'].includes(id)) && !((r.open || !r.window.w) && ['w:window', 'w:curtain'].includes(id)) && !((r.open || !r.door.w) && id === 'w:door'); };

export default function Decorate({ w, close }: SheetProps): ReactNode { const d = decorators.now; useEffect(() => { if (!d) close(); }, [d, close]); return d ? <Tray key={d.id} d={d} host={w.stage.canvas.parentElement!} close={close} /> : null; }

function Tray({ d, host, close }: { d: Decorator; host: HTMLElement; close: () => void }): ReactNode {
  useSyncExternalStore(d.watch, () => d.version); const save = useSave(); const [cat, setCat] = useState(fits(d, lastCat) ? lastCat : 'look'); const [style, setStyle] = useState(lastStyle); const [styles, setStyles] = useState(false); const [need, setNeed] = useState(0); const [full, setFull] = useState(0);
  const ghost = useRef<HTMLDivElement>(null); const tiles = useRef<HTMLDivElement>(null); const drag = useRef<{ id: string; x: number; y: number; pid: number; on: boolean } | null>(null); const quiet = useRef(false); const [held, setHeld] = useState<string | null>(null);
  useEffect(() => { d.begin(); return () => d.end(); }, [d]);
  useEffect(() => { let t = 0; d.note = ({ need: n = 0, full: f }) => { setNeed(n); setFull((k) => (f ? k + 1 : 0)); clearTimeout(t); t = window.setTimeout(() => { setNeed(0); setFull(0); }, 2400); }; return () => { clearTimeout(t); d.note = () => {}; }; }, [d]);
  useEffect(() => { lastCat = cat; lastStyle = style; tiles.current?.scrollTo({ left: 0, top: 0 }); }, [cat, style]);

  const down = (e: Press, id: string): void => { if (e.button || drag.current) return; quiet.current = false; drag.current = { id, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false }; };
  const show = useCallback((x: number, y: number, over: boolean): void => { const g = ghost.current; if (g) { g.style.transform = `translate(${x - 44}px,${y - 74}px)`; g.style.opacity = over ? '0' : '1'; } }, []);
  // A finger moving along the tray scrolls it; a finger moving towards the room picks the thing up.
  const move = (e: Press): void => {
    const g = drag.current; if (!g || g.pid !== e.pointerId) return; const dx = e.clientX - g.x; const dy = e.clientY - g.y;
    if (!g.on) { const side = tiles.current!.scrollHeight > tiles.current!.clientHeight + 4 || getComputedStyle(tiles.current!).touchAction === 'pan-y'; const go = e.pointerType === 'mouse' ? Math.hypot(dx, dy) > 6 : side ? -dx > 9 && -dx > Math.abs(dy) : -dy > 9 && -dy > Math.abs(dx) * 0.8; if (!go) return; g.on = true; quiet.current = true; tiles.current!.setPointerCapture(e.pointerId); setHeld(g.id); d.bring(g.id, 0, e.clientX, e.clientY); }
    show(e.clientX, e.clientY, d.follow(e.clientX, e.clientY));
  };
  const up = (e: Press, cancel = false): void => { const g = drag.current; if (!g || g.pid !== e.pointerId) return; drag.current = null; if (g.on) { d.letGo(cancel); setHeld(null); window.setTimeout(() => { quiet.current = false; }, 60); } };
  useEffect(() => { if (held && drag.current) show(drag.current.x, drag.current.y, !d.outside); }, [held, d, show]);

  const kind = cat.startsWith('w:') ? cat.slice(2) as SurfaceKind : null; const now = kind ? d.state[kind] : null;
  const ok = (i: ItemDef): boolean => i.cat === cat && !(d.room.open && (i.place === 'wall' || i.place === 'hang')); const list = kind || cat === 'look' ? [] : ALL.filter((i) => ok(i) && (!style || i.styles.includes(style))); const none = !kind && cat !== 'look' && !list.length; const things = none ? ALL.filter(ok) : list;
  const kinds = kind ? SURFACES[kind].filter((s) => !style || !s.styles || s.styles.includes(style)) : []; const chosen = LOOKS.findIndex((l) => l.style === style);
  const open = (i: ItemDef): boolean => priceOf(i) === 0 || save.free || save.owned.includes(`item:${i.id}`);
  return <div className={`deco${d.moving ? ' moving' : ''}${d.moving && d.outside ? ' away' : ''}`}>
    <div className="deco-top">
      <button className="deco-b" aria-label="Undo" disabled={!d.canUndo} onClick={() => d.undo()}><Pic n="d-undo" /></button>
      <button className="deco-b" aria-label="Redo" disabled={!d.canRedo} onClick={() => d.redo()}><Pic n="d-redo" /></button>
      <button className="deco-style" aria-expanded={styles} aria-label={`Style: ${style ? LOOKS[chosen]?.name : 'All'}`} onClick={() => { sfx.tap(); setStyles(!styles); }}>{chosen >= 0 ? <i className="deco-look" style={lookPic(chosen)} /> : <Pic n="d-all" />}<b>{chosen >= 0 ? LOOKS[chosen]!.name : 'All styles'}</b></button>
      <button className="deco-done" onClick={() => { sfx.sparkle(); close(); }}>Done</button>
    </div>
    {styles ? <div className="deco-styles">
      <button aria-pressed={!style} onClick={() => { sfx.pop(); setStyle(''); setStyles(false); }}><i className="deco-every"><Pic n="d-all" /></i><span>All</span></button>
      {LOOKS.map((l, i) => <button key={l.style} aria-pressed={style === l.style} onClick={() => { sfx.pop(); setStyle(l.style); setStyles(false); if (cat === 'look') setCat('rest'); }}><i className="deco-look" style={lookPic(i)} /><span>{l.name}</span></button>)}
    </div> : <>
      <div className="deco-cats" role="tablist">{CATS.filter(([id]) => fits(d, id)).map(([id, name, pic]) => <button key={id} role="tab" aria-label={name} title={name} aria-selected={cat === id} onClick={(e) => { sfx.tap(); setCat(id); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}><Pic n={pic} /></button>)}</div>
      {kind && kind !== 'mood' && pick(kind, now!.id).cols.length > 1 && <div className="deco-dots" role="radiogroup" aria-label="Color">{pick(kind, now!.id).cols.map((c, i) => <button key={i} role="radio" aria-label={`Color ${i + 1}`} aria-checked={now!.col === i} onClick={() => d.paint(kind, now!.id, i)}><i style={two(c)} /></button>)}</div>}
      <div ref={tiles} className={`deco-tiles${cat === 'look' ? ' looks' : kind ? ' faces' : ''}`} onPointerMove={move} onPointerUp={(e) => up(e)} onPointerCancel={(e) => up(e, true)} onLostPointerCapture={(e) => { if (e.target === e.currentTarget) up(e, true); }}>
        {cat === 'look' && d.room.open && OUTDOOR_LOOKS.map((l) => <button key={l.style} onClick={() => d.look(l)}><i className="deco-out"><Thumb k={l.pic} /></i><span>{l.name}</span></button>)}
        {cat === 'look' && !d.room.open && LOOKS.map((l, i) => <button key={l.style} onClick={() => d.look(l)}><i className="deco-look" style={lookPic(i)} /><span>{l.name}</span></button>)}
        {kind && kinds.map((s) => { const on = now!.id === s.id; const c = slots(s, on ? now!.col : 0); return <button key={s.id} aria-label={s.name} aria-pressed={on} onClick={() => d.paint(kind, s.id, on ? now!.col : 0)}>{s.pat ? <i className="deco-face" style={{ backgroundImage: `url(${patternPicture(s.pat, c[0]!, c[1]!)})` }} /> : kind === 'mood' ? <i className="deco-mood" style={{ background: s.id === 'party' ? 'conic-gradient(#ff8fb8,#ffd95e,#9be8cc,#8fd3ff,#cdb1ff,#ff8fb8)' : `radial-gradient(circle at 50% 30%,#fff,${c[1]})` }} /> : s.id === 'none' ? <i className="deco-none" /> : <Thumb k={`${kind}:${s.id}`} />}</button>; })}
        {things.map((i) => <button key={i.id} aria-label={open(i) ? i.name : `${i.name}, ${priceOf(i)} coins`} title={i.name} className={held === i.id ? 'held' : ''} onPointerDown={(e) => down(e, i.id)} onClick={() => { if (quiet.current) return; d.add(i.id, 0); }}><Thumb k={i.id} />{!open(i) && <em className={save.coins < priceOf(i) ? 'far' : ''}><Pic n="coin" />{priceOf(i)}</em>}</button>)}
      </div>
    </>}
    {need > 0 && <div className="deco-need" role="status"><Pic n="coin" />{need - save.coins} more to go</div>}
    {full > 0 && <div key={full} className="deco-need shake" role="status"><Pic n="laugh" />No room there</div>}
    <div className="deco-bin" aria-hidden="true"><Pic n="d-away" /></div>
    {createPortal(<Bar d={d} />, host)}
    {held && createPortal(<div ref={ghost} className="deco-ghost"><Thumb k={held} /></div>, document.body)}
  </div>;
}

/** Round buttons that float over the chosen thing. */
function Bar({ d }: { d: Decorator }): ReactNode {
  useSyncExternalStore(d.watch, () => d.version); const [colours, setColours] = useState(false); const i = d.sel ? d.item(d.sel) : undefined; const def = i && ITEMS[i.item];
  const id = i?.id; useEffect(() => setColours(false), [id]); const set = def ? COLSETS[def.cols] ?? [] : []; const cur = i && set.length ? i.col % set.length : 0;
  return <div className="deco-bar" ref={(e) => { d.bar = e; }}>{i && def && <>
    <div className="deco-row">
      {def.place !== 'wall' && <button aria-label="Turn" onClick={() => d.turn()}><Pic n="d-turn" /></button>}
      {def.cat === 'hidden' ? <button aria-label="Unpack" onClick={() => d.putAway()}><Pic n="box" /></button> : <>
        <button aria-label="Color" aria-expanded={colours} onClick={() => { sfx.tap(); setColours(!colours); }}><Pic n="d-color" /></button>
        <button aria-label="Copy" onClick={() => d.copy()}><Pic n="d-copy" /></button>
        <button aria-label="Put away" onClick={() => d.putAway()}><Pic n="d-away" /></button></>}
    </div>
    {colours && <div className="deco-dots" role="radiogroup" aria-label="Color">{set.map((_, n) => <button key={n} role="radio" aria-label={`Color ${n + 1}`} aria-checked={cur === n} onClick={() => d.colour(n)}><i style={two(slotsOf(def, n))} /></button>)}</div>}
  </>}</div>;
}
