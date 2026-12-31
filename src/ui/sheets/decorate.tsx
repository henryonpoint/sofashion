import PAINTS from '../../data/paints.json';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as Press, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../../audio/sfx';
import { alike, goesWith, shelfOf, shelvesFor, toggled, type ShelfId } from '../../game/catalog';
import { herDishes, isDish } from '../../game/dishes';
import { pictureOf, slotOf } from '../../game/painting';
import { herPieces, isPiece } from '../../game/pieces';
import { slotsUsed } from '../../game/restyle';
import { STYLE_GROUPS, STYLES } from '../../game/styles';
import type { ItemDef, SurfaceKind } from '../../game/types';
import { store, useSave } from '../../store';
import { ITEMS } from '../../view/build';
import { colorsOf, paperOf, pick, slots, SURFACES } from '../../view/openings';
import { drawPiecesWith } from '../../view/piecepic';
import { patternPicture } from '../../view/patterns';
import { clip, priceOf, type Decorator } from '../../world/decorate';
import { decorators } from '../../world/decorators';
import { HOLIDAYS } from '../../world/festive';
import { Pic, type SheetProps } from '../App';
import { Thumb, two } from '../deco/common';
import { Looks, TryBar } from '../deco/Looks';
import { Mix, Restyle } from '../deco/Restyle';
import { Tiles } from '../deco/Tiles';
import './decorate.css';

/** A plush she made comes in a box in her own colors and is not in the tray. A painting is, once she has painted it. */
const LIB = Object.values(ITEMS).filter((d) => !isPiece(d.id) && d.cat !== 'hidden' && d.cat !== 'street' && (!d.id.startsWith('own-') || slotOf(d.id) >= 0));
/** Made by her: furniture from the workshop, plates from Italy. */
const hers = (id: string): boolean => isPiece(id) || isDish(id);
const HAS_HOLIDAYS = Object.keys(import.meta.glob('./holidays.tsx')).length > 0;
const ROOMS: Record<string, string> = { living: 'Living room', dining: 'Dining room', kitchen: 'Kitchen', bed: 'Bedroom', bath: 'Bathroom', powder: 'Powder room', kids: 'Kids room', closet: 'Closet' };
const nameOf = (r: Decorator): string => (r.room.open ? 'Outside' : ROOMS[r.room.kind ?? ''] ?? 'Main room');
type Mode = '' | 'styles' | 'restyle' | 'swap' | 'with' | 'like' | 'mix';
/** The grown-up collections come first. */
const RANK = new Map(STYLES.map((s) => [s.id, STYLE_GROUPS.findIndex((g) => g.id === s.group)])); const rank = (i: ItemDef): number => Math.min(3, ...i.styles.map((s) => RANK.get(s) ?? 3));
/** The holiday things of this season come first. */
const seasonOf = new Map<string, string>(); for (const h of HOLIDAYS) for (const s of h.steps) for (const t of s.try) if (!seasonOf.has(t)) seasonOf.set(t, h.season);
/** What she had open last, for each room. */
const last = new Map<string, { shelf: ShelfId; sub: string }>(); let lastStyle = '';
/** A terrace has no walls, and some rooms have no window or door. */
const hasFace = (d: Decorator, k: string): boolean => { const r = d.room; return !(r.open && ['paint', 'wall', 'mood'].includes(k)) && !((r.open || !r.window.w) && ['window', 'curtain'].includes(k)) && !((r.open || !r.door.w) && k === 'door'); };
const can = (d: Decorator, i: ItemDef): boolean => !(d.room.open && (i.place === 'wall' || i.place === 'hang')) && (slotOf(i.id) < 0 || !!pictureOf(store.get(), slotOf(i.id))) && (!i.id.startsWith('lib-') || store.get().loans.out.includes(i.id.slice(4)));

export default function Decorate({ w, close }: SheetProps): ReactNode { const d = decorators.now; useEffect(() => { if (!d) close(); }, [d, close]); return d ? <Tray key={d.id} d={d} host={w.stage.canvas.parentElement!} close={close} /> : null; }

function Tray({ d, host, close }: { d: Decorator; host: HTMLElement; close: () => void }): ReactNode {
  useSyncExternalStore(d.watch, () => d.version); const save = useSave(); const ALL = useMemo(() => [...herPieces(save.pieces).flatMap((p) => (ITEMS[p.id] ? [ITEMS[p.id]!] : [])), ...herDishes(save.owned).map((id) => ITEMS[id]!), ...LIB], [save.pieces, save.owned]); const shelves = useMemo(() => shelvesFor(d.room.open ? 'open' : d.room.kind ?? 'studio').filter((s) => (s.id === 'mine' ? ALL.some((i) => hers(i.id) && can(d, i)) : s.id === 'wall' ? !d.room.open : s.subs.length || ['look', 'holiday'].includes(s.id) || ALL.some((i) => shelfOf(i)[0] === s.id && can(d, i))) && (s.id !== 'holiday' || HAS_HOLIDAYS || ALL.some((i) => i.cat === 'holiday'))), [d, ALL]);
  const [shelf, setShelf] = useState<ShelfId>(last.get(d.id)?.shelf ?? shelves[0]!.id); const [sub, setSub] = useState(last.get(d.id)?.sub ?? (d.room.kind === 'closet' ? 'closet' : '')); const [style, setStyle] = useState(lastStyle); const [mode, setMode] = useState<Mode>(''); const [need, setNeed] = useState(0); const [full, setFull] = useState(0);
  const ghost = useRef<HTMLDivElement>(null); const tiles = useRef<HTMLDivElement>(null); const cats = useRef<HTMLDivElement>(null); const drag = useRef<{ id: string; x: number; y: number; pid: number; on: boolean } | null>(null); const quiet = useRef(false); const [held, setHeld] = useState<string | null>(null); const about = useRef<ItemDef | null>(null);
  useState(() => drawPiecesWith(d.w.stage.renderer)); useEffect(() => { d.begin(); return () => d.end(); }, [d]);
  useEffect(() => { let t = 0; d.note = ({ need: n = 0, full: f }) => { setNeed(n); setFull((k) => (f ? k + 1 : 0)); clearTimeout(t); t = window.setTimeout(() => { setNeed(0); setFull(0); }, 2400); }; return () => { clearTimeout(t); d.note = () => {}; }; }, [d]);
  useEffect(() => { last.set(d.id, { shelf, sub }); lastStyle = style; }, [d, shelf, sub, style]);
  const chosen = d.sel ? d.item(d.sel) : undefined; const def = chosen && ITEMS[chosen.item];
  // Panels about the chosen thing close when nothing is chosen any more.
  useEffect(() => { if (!def && (mode === 'restyle' || mode === 'swap')) setMode(''); if (def && mode === 'mix') setMode(''); }, [def, mode]);
  const go = (m: Mode): void => { if (def) about.current = def; setMode(m); };
  const openShelf = (id: ShelfId): void => { sfx.tap(); setShelf(id); setSub(''); setMode(''); };

  const down = (e: Press, id: string): void => { if (e.button || drag.current) return; quiet.current = false; drag.current = { id, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false }; };
  const show = useCallback((x: number, y: number, over: boolean): void => { const g = ghost.current; if (g) { g.style.transform = `translate(${x - 44}px,${y - 74}px)`; g.style.opacity = over ? '0' : '1'; } }, []);
  // A finger moving along the tray scrolls it; a finger moving towards the room picks the thing up.
  const move = (e: Press): void => {
    const g = drag.current; if (!g || g.pid !== e.pointerId) return; const dx = e.clientX - g.x; const dy = e.clientY - g.y;
    if (!g.on) { const side = getComputedStyle(tiles.current!).touchAction === 'pan-y'; const far = e.pointerType === 'mouse' ? Math.hypot(dx, dy) > 6 : side ? -dx > 9 && -dx > Math.abs(dy) : -dy > 9 && -dy > Math.abs(dx) * 0.8; if (!far) return; g.on = true; quiet.current = true; tiles.current!.setPointerCapture(e.pointerId); setHeld(g.id); d.bring(g.id, 0, e.clientX, e.clientY); }
    show(e.clientX, e.clientY, d.follow(e.clientX, e.clientY));
  };
  const up = (e: Press, cancel = false): void => { const g = drag.current; if (!g || g.pid !== e.pointerId) return; drag.current = null; if (g.on) { d.letGo(cancel); setHeld(null); window.setTimeout(() => { quiet.current = false; }, 60); } };
  useEffect(() => { if (held && drag.current) show(drag.current.x, drag.current.y, !d.outside); }, [held, d, show]);

  const S = shelves.find((s) => s.id === shelf) ?? shelves[0]!; const faces = S.id === 'walls' ? S.subs.filter(([k]) => hasFace(d, k)) : []; const face = faces.length ? (faces.find(([k]) => k === sub) ?? faces[0]!)[0] : ''; const kind = face ? (face === 'paint' ? 'wall' : face) as SurfaceKind : null; const now = kind ? d.state[kind] : null;
  const near = mode === 'swap' || mode === 'with' || mode === 'like'; const from = mode === 'swap' ? def : about.current; const fromId = near ? from?.id : ''; const liked = save.liked; const recent = useMemo(() => store.get().recent, [d, shelf, sub, mode]); /* The row of recent things keeps its order while she taps in it, or the next tap would land on another thing. */ // eslint-disable-line
  const [things, subs, wide] = useMemo((): [ItemDef[], readonly [string, string][], boolean] => {
    const src = fromId ? ITEMS[fromId]! : null; if (src) { const l = (mode === 'with' ? goesWith(src, ALL) : [src, ...alike(src, ALL, mode === 'swap')]).filter((i) => can(d, i)); return [l, [], false]; }
    if (S.id === 'look' || S.id === 'walls') return [[], [], false];
    if (S.id === 'saved') { const l = (sub === 'recent' || (!sub && !liked.length) ? recent : liked).flatMap((id) => (ITEMS[id] ? [ITEMS[id]!] : [])); return [l, S.subs, false]; }
    if (S.id === 'mine') return [ALL.filter((i) => hers(i.id) && can(d, i)), [], false];
    const all = ALL.filter((i) => can(d, i) && shelfOf(i)[0] === S.id); const has = S.subs.filter(([k]) => all.some((i) => shelfOf(i)[1] === k)); const k = has.some(([q]) => q === sub) ? sub : ''; const order = (i: ItemDef): number => S.subs.findIndex(([q]) => q === shelfOf(i)[1]);
    const now0 = (i: ItemDef): number => (i.cat === 'holiday' && seasonOf.get(i.id) === save.season ? 1 : 0); const own = (i: ItemDef): number => (slotOf(i.id) < 0 && !hers(i.id) ? 1 : 0); // her paintings and furniture come first
    const mine = all.filter((i) => !k || shelfOf(i)[1] === k).sort((a, b) => now0(b) - now0(a) || order(a) - order(b) || own(a) - own(b) || rank(a) - rank(b)); const l = style ? mine.filter((i) => i.styles.includes(style)) : mine; return [l.length ? l : mine, has.length > 1 ? has : [], !!style && !l.length];
  }, [S, sub, style, fromId, mode, liked, recent, d, save.season, ALL]);
  const open = (i: ItemDef): boolean => priceOf(i) === 0 || save.free || save.owned.includes(`item:${i.id}`); const styleName = STYLES.find((s) => s.id === style)?.name;
  const kinds = kind ? SURFACES[kind].filter((s) => (kind !== 'wall' || s.id !== 'paint') && (!style || !s.styles || s.styles.includes(style))) : [];
  useLayoutEffect(() => { cats.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [shelf, mode]);

  const tap = (i: ItemDef): void => { if (quiet.current) return; if (mode === 'swap') { d.swap(i.id); return; } d.add(i.id, 0); };
  const tile = (i: ItemDef, size: number): ReactNode => { const mine = liked.includes(i.id); return <>
    <button className={`deco-thing${held === i.id ? ' held' : ''}`} aria-pressed={mode === 'swap' ? chosen?.item === i.id : undefined} aria-label={open(i) ? i.name : `${i.name}, ${priceOf(i)} coins`} title={i.name} onPointerDown={(e) => { if (mode !== 'swap') down(e, i.id); }} onClick={() => tap(i)}><Thumb k={i.id} />{!open(i) && <em className={save.coins < priceOf(i) ? 'far' : ''}><Pic n="coin" />{priceOf(i)}</em>}</button>
    {(size >= 92 || mine) && <button className={`deco-love${mine ? ' on' : ''}`} aria-label={`Save ${i.name}`} aria-pressed={mine} onClick={() => { sfx.pop(); store.set({ liked: toggled(store.get().liked, i.id) }); }}><Pic n={mine ? 'd-saved' : 'd-heart'} /></button>}</>; };
  const scroll = { onPointerMove: move, onPointerUp: (e: Press) => up(e), onPointerCancel: (e: Press) => up(e, true), onLostPointerCapture: (e: Press) => { if (e.target === e.currentTarget) up(e, true); } };
  const list = (label: string): ReactNode => (things.length ? <Tiles list={things} idOf={(i) => i.id} tile={tile} box={tiles} label={label} top={`${S.id}|${sub}|${style}|${mode}|${fromId}`} {...scroll} /> : <p className="deco-empty">{S.id === 'saved' ? 'Tap a heart to save things here' : 'Nothing here yet'}</p>);

  let body: ReactNode;
  if (d.trying) body = <><TryBar d={d} /><Looks d={d} /></>;
  else if (d.brush && clip.style) body = <div className="deco-paint"><Pic n="d-brush" /><b>Tap anything to give it this style</b><button className="deco-done" onClick={() => { sfx.pop(); d.setBrush(false); }}>Done</button></div>;
  else if (mode === 'restyle' && def) body = <Restyle d={d} back={() => setMode('')} />;
  else if (mode === 'mix' && kind && kind !== 'mood') body = <Mix d={d} kind={kind} back={() => setMode('')} />;
  else if (near && from) body = <><div className="deco-top"><button className="deco-b" aria-label="Back" onClick={() => { sfx.tap(); setMode(''); }}><Pic n="d-back" /></button><b className="deco-name">{mode === 'swap' ? 'Swap' : mode === 'with' ? 'Goes with' : 'More like'} {from.name.toLowerCase()}</b><button className="deco-b" aria-label="Undo" disabled={!d.canUndo} onClick={() => d.undo()}><Pic n="d-undo" /></button><button className="deco-done" onClick={() => { sfx.pop(); setMode(''); }}>Done</button></div>{list(mode === 'with' ? 'Things that go with it' : 'Things like it')}</>;
  else body = <>
    <div className="deco-top">
      <button className="deco-b" aria-label="Undo" disabled={!d.canUndo} onClick={() => d.undo()}><Pic n="d-undo" /></button>
      <button className="deco-b" aria-label="Redo" disabled={!d.canRedo} onClick={() => d.redo()}><Pic n="d-redo" /></button>
      <button className="deco-style" aria-expanded={mode === 'styles'} aria-label={`Style: ${styleName ?? 'all'}`} onClick={() => { sfx.tap(); setMode(mode === 'styles' ? '' : 'styles'); }}><Pic n="d-all" /><b>{styleName ?? 'All styles'}</b></button>
      <button className="deco-done" onClick={() => { sfx.sparkle(); close(); }}>Done</button>
    </div>
    {mode === 'styles' ? <Looks d={d} style={style} filter={(s) => { setStyle(s); setMode(''); if (shelf === 'look') setShelf(shelves.find((q) => !['look', 'saved', 'walls'].includes(q.id))!.id); }} /> : <>
      <div className="deco-cats" role="tablist" aria-label="Sorts of things" ref={cats}>{shelves.map((s) => <button key={s.id} role="tab" aria-selected={S.id === s.id} onClick={() => openShelf(s.id)}><Pic n={s.pic} /><span>{s.name}</span></button>)}</div>
      {S.id === 'look' ? <Looks d={d} /> : <>
        {(subs.length > 0 || faces.length > 1 || S.id === 'holiday') && <div className="deco-subs">{kind ? faces.map(([k, name]) => <button key={k} aria-pressed={face === k} onClick={() => { sfx.tap(); setSub(k); }}>{name}</button>) : <>{S.id === 'holiday' && HAS_HOLIDAYS && <button className="hot" onClick={() => { sfx.sparkle(); d.w.sheet('holidays'); }}>Decorate for the holidays</button>}{S.id !== 'saved' && subs.length > 0 && <button aria-pressed={!subs.some(([k]) => k === sub)} onClick={() => { sfx.tap(); setSub(''); }}>All</button>}{subs.map(([k, name]) => <button key={k} aria-pressed={sub === k || (S.id === 'saved' && !sub && k === (liked.length ? 'liked' : 'recent'))} onClick={() => { sfx.tap(); setSub(k); }}>{name}</button>)}</>}</div>}
        {wide && <p className="deco-hint">Nothing in {styleName}, so here is everything</p>}
        {face === 'paint' ? <Paints d={d} mix={() => { d.select(null); if (d.state.wall.id !== 'paint') d.paint('wall', 'paint', 0); setMode('mix'); }} box={tiles} /> : kind && now ? <><Faces d={d} kind={kind} list={kinds} mix={() => { d.select(null); setMode('mix'); }} box={tiles} top={`${kind}|${style}`} /></> : list(S.name)}</>}
    </>}
  </>;
  return <div className={`deco${d.moving ? ' moving' : ''}${d.moving && d.outside ? ' away' : ''}`}>
    <label className="deco-pick">Choose a thing in the room<select value={d.sel ?? ''} onChange={(e) => { d.select(e.target.value || null); }}><option value="">None</option>{d.state.items.map((i) => <option key={i.id} value={i.id}>{ITEMS[i.item]?.name ?? i.item}</option>)}</select></label>
    {body}
    {need > 0 && <div className="deco-need" role="status"><Pic n="coin" />{need - save.coins} more to go</div>}
    {full > 0 && <div key={full} className="deco-need shake" role="status">No room there</div>}
    <div className="deco-bin" aria-hidden="true"><Pic n="d-away" /></div>
    {createPortal(<Bar d={d} mode={mode} go={go} />, host)}
    {!d.moving && !d.sel && !d.trying && !mode && createPortal(<button className="round deco-shoot" aria-label="Photograph the room" onClick={() => { sfx.pop(); d.w.sheet('roomphoto'); }}><Pic n="d-photo" /></button>, host)}
    {held && createPortal(<div ref={ghost} className="deco-ghost"><Thumb k={held} /></div>, document.body)}
  </div>;
}

/** Plain painted walls: one tap paints the room. */
function Paints({ d, mix, box }: { d: Decorator; mix: () => void; box: React.RefObject<HTMLDivElement | null> }): ReactNode {
  const now = d.state.wall; const cols = pick('wall', 'paint').cols; const list = PAINTS as [number, string][]; const mine = now.id === 'paint';
  return <Tiles list={[[-1, 'Any color'] as [number, string], ...list]} idOf={([i]) => String(i)} box={box} label="Paint colors" top="paint" small={52} tall={52} start={mine && !now.own ? list.findIndex(([i]) => i === now.col) + 1 : 0} tile={([i, name]) => (i < 0
    ? <button className="deco-thing paint any" aria-label="Mix any color" title="Mix any color" aria-pressed={mine && !!now.own} onClick={() => { sfx.pop(); mix(); }}><Pic n="d-color" /></button>
    : <button className="deco-thing paint" aria-label={`${name} paint`} title={name} aria-pressed={mine && !now.own && now.col === i} onClick={() => d.paint('wall', 'paint', i)}><i style={{ background: cols[i]![0] }} /></button>)} />;
}

/** Walls, floors, curtains and so on. The first tile opens her own colors. */
function Faces({ d, kind, list, mix, box, top }: { d: Decorator; kind: SurfaceKind; list: typeof SURFACES.wall; mix: () => void; box: React.RefObject<HTMLDivElement | null>; top: string }): ReactNode {
  const now = d.state[kind]; const cols = pick(kind, now.id).cols; const all = list;
  return <>
    {kind !== 'mood' && now.id !== 'none' && <div className="deco-dots" role="radiogroup" aria-label="Color"><button className="mix" aria-label="Your own colors" onClick={() => { sfx.pop(); mix(); }}><Pic n="d-color" /><span>Mix your own</span></button>{cols.map((c, i) => <button key={i} role="radio" aria-label={`Color ${i + 1}`} aria-checked={now.col === i && !now.own} onClick={() => d.paint(kind, now.id, i)}><i style={two(c)} /></button>)}</div>}
    <Tiles list={all} idOf={(s) => s.id} box={box} label="Choices" top={top} small={74} tall={66} start={all.findIndex((s) => s.id === now.id)} tile={(s) => {
      const on = now.id === s.id; const c = on && kind !== 'mood' ? colorsOf(kind, now) : slots(s, 0); const [pat, a, b] = on && s.pat ? paperOf(kind as 'wall', now) : [s.pat, c[0]!, c[1] ?? c[0]!];
      return <button className="deco-thing" aria-label={s.name} title={s.name} aria-pressed={on} onClick={() => { if (!on) d.paint(kind, s.id, 0); else sfx.tap(); }}>{pat ? <i className="deco-face" style={{ backgroundImage: `url(${patternPicture(pat, a!, b!)})` }} /> : kind === 'mood' ? <i className="deco-mood" style={{ background: s.id === 'party' ? 'conic-gradient(#ff8fb8,#ffd95e,#9be8cc,#8fd3ff,#cdb1ff,#ff8fb8)' : `radial-gradient(circle at 50% 30%,#fff,${c[1]})` }} /> : s.id === 'none' ? <i className="deco-none" /> : <Thumb k={`${kind}:${s.id}`} />}</button>; }} />
  </>;
}

/** Round buttons that float over the chosen thing. */
function Bar({ d, mode, go }: { d: Decorator; mode: Mode; go: (m: Mode) => void }): ReactNode {
  useSyncExternalStore(d.watch, () => d.version); const save = useSave(); const [more, setMore] = useState<'' | 'more' | 'send'>(''); const i = d.sel ? d.item(d.sel) : undefined; const def = i && ITEMS[i.item]; const id = i?.id; useEffect(() => setMore(''), [id, mode]);
  const rooms = d.rooms.filter((r) => def && can(r, def)); const mine = !!def && save.liked.includes(def.id);
  return <div className="deco-bar" ref={(e) => { d.bar = e; }} role="toolbar" aria-label={def ? def.name : undefined}>{i && def && <>
    <div className="deco-row">
      {def.place !== 'wall' && <button aria-label="Turn" title="Turn (R)" onClick={() => d.turn()}><Pic n="d-turn" /></button>}
      {def.cat === 'hidden' ? <button aria-label="Unpack" onClick={() => d.putAway()}><Pic n="box" /></button> : <>
        {slotsUsed(def).length > 0 && <button aria-label="Restyle" title="Colors and materials" onClick={() => { sfx.pop(); go('restyle'); }}><Pic n="d-color" /></button>}
        <button aria-label="Swap" title="Swap" aria-pressed={mode === 'swap'} onClick={() => { sfx.pop(); go(mode === 'swap' ? '' : 'swap'); }}><Pic n="d-swap" /></button>
        <button aria-label="Copy" title="Copy (D)" onClick={() => d.copy()}><Pic n="d-copy" /></button>
        <button aria-label="More" title="More" aria-expanded={!!more} onClick={() => { sfx.tap(); setMore(more ? '' : 'more'); }}><Pic n="d-more" /></button>
        <button aria-label="Put away" title="Put away (Delete)" onClick={() => d.putAway()}><Pic n="d-away" /></button></>}
    </div>
    {more === 'more' && <div className="deco-more">
      <button aria-pressed={mine} onClick={() => { sfx.pop(); store.set({ liked: toggled(store.get().liked, def.id) }); }}><Pic n={mine ? 'd-saved' : 'd-heart'} />{mine ? 'Saved' : 'Save'}</button>
      <button onClick={() => { sfx.pop(); go('with'); }}><Pic n="d-with" />Goes with</button>
      <button onClick={() => { sfx.pop(); go('like'); }}><Pic n="d-like" />More like this</button>
      {rooms.length > 0 && <button onClick={() => { sfx.tap(); setMore('send'); }}><Pic n="d-send" />Send to…</button>}
    </div>}
    {more === 'send' && <div className="deco-more">{rooms.map((r) => <button key={r.id} onClick={() => { if (d.send(r)) setMore(''); }}><Pic n="d-send" />{nameOf(r)}</button>)}</div>}
  </>}</div>;
}
