import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../../audio/sfx';
import { copies, evenSided, fitDraft, herPieces, idle, KIND, limits, MAX_PIECE_NAME, PIECE_KINDS, pieceName, toItem, colorsOf, type Piece, type PieceDraft, type PieceKind } from '../../game/pieces';
import { COLLECTIONS, FEELS, inWords, served, TINTS, useOf, wishOf } from '../../game/pieces-clients';
import { MOODS, STARTERS, surprisePiece } from '../../game/pieces-ideas';
import { isPrint, isSized, MATERIALS, partner, slotsUsed, stuffFor, type Stuff } from '../../game/restyle';
import type { Dye } from '../../game/types';
import { SETS, type Edges, type Studio } from '../../places/workshop';
import { store, useSave } from '../../store';
import { mine } from '../../view/mine';
import type { Stage } from '../../view/stage';
import type { Chip } from '../../view/swatch';
import { Pic, type SheetProps } from '../App';
import { download } from '../Camera';
import { Colors } from '../deco/Colors';
import { Chipped, useSwatches } from '../deco/common';
import { PiecePic } from '../PiecePic';
import { Bench } from '../studio/Bench';
import './decorate.css';
import './workshop.css';

const seeded = (n: number) => (): number => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
/** The furniture design studio. The world shows the piece on its turntable; this panel is everything she can do with it. */
export default function Workshop({ w, close, props }: SheetProps): ReactNode {
  const c = props as Studio | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Inside c={c} w={w} close={close} /> : null;
}
const Btn = ({ n, label, on, off, cls = '' }: { n: string; label: string; on: () => void; off?: boolean; cls?: string }): ReactNode => <button className={`deco-b ${cls}`} aria-label={label} title={label} disabled={off} onClick={on}><Pic n={n} /></button>;
function Inside({ c, w, close }: { c: Studio; w: SheetProps['w']; close: () => void }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const host = w.stage.canvas.parentElement!; const [seed, setSeed] = useState(1);
  if (s.phase === 'start') return <Start c={c} seed={seed} more={() => { sfx.shuffle(); setSeed(seed + 1); }} />;
  if (s.phase === 'edit') return <Edit c={c} stage={w.stage} host={host} />;
  if (s.phase === 'make') { const q = s.steps[s.step]; return <div className="ws ws-making"><div className="ws-head"><b>{q?.say ?? 'All done'}</b><span className="ws-steps" aria-label={`Step ${s.step + 1} of ${s.steps.length}`}>{s.steps.map((_, i) => <i key={i} className={i < s.step ? 'did' : i === s.step ? 'now' : ''} />)}</span></div>{q ? <Bench key={s.step} stage={w.stage} step={q} dye={s.draft.dye[q.of]!} onDone={() => c.stepDone()} onMove={(k) => c.working(k)} /> : <div className="ws-bench" />}<button className="ws-skip" onClick={() => c.skip()}>Finish it for me</button></div>; }
  if (s.phase === 'done') return <Done c={c} />;
  if (s.phase === 'client') return <Client c={c} />;
  if (s.phase === 'loved') { const l = s.love!; const b = s.brief; return <div className="ws ws-mid"><div className="ws-hearts" role="img" aria-label={`${l.hearts} hearts`}>{[1, 2, 3].map((i) => <i key={i} className={i <= l.hearts ? 'on' : ''} style={{ animationDelay: `${i * 0.18}s` }}><Pic n="heart" /></i>)}</div><b className="ws-big">{l.hearts === 3 ? 'Exactly right!' : l.hearts === 2 ? 'They love it!' : 'What a nice surprise!'}</b>{b && <div className="ws-wish"><i className={l.tint ? 'yes' : ''} style={{ background: TINTS.find((t) => t.id === b.tint)!.c }} /><i className={l.feel ? 'yes' : ''}><Pic n={FEELS.find((f) => f.id === b.feel)!.pic} /></i><span><Pic n="coin" />{l.coins}{l.hearts === 3 && <><Pic n="star" />1</>}</span></div>}<div className="ws-row"><button className="soft" onClick={() => { sfx.tap(); c.phase('start'); }}>Design more</button><button className="deco-done" onClick={() => { sfx.sparkle(); close(); }}>Done</button></div></div>; }
  if (s.phase === 'pick') return <PickSet c={c} />;
  return <div className="ws ws-mid"><b className="ws-big">{s.launched ? s.launched.name : 'Lights, camera…'}</b>{s.photo ? <Photo c={c} url={s.photo} full={s.full} coins={s.launched?.coins ?? 0} open={() => { close(); setTimeout(() => w.sheet('phone', { tab: 'camera' }), 60); }} close={close} /> : <p className="ws-note">Everyone hold still</p>}</div>;
}
function Photo({ c, url, full, coins, open, close }: { c: Studio; url: string; full: boolean; coins: number; open: () => void; close: () => void }): ReactNode {
  const kept = useSave().album.includes(url); return <div className="ws-photo"><img src={url} alt="Your collection" /><div>{coins > 0 && <span className="ws-pay"><Pic n="coin" />{coins}<Pic n="star" />1</span>}{full && !kept ? <><p className="ws-note">Your album is full</p><button className="soft" onClick={open}>Open album</button></> : <button className="deco-done" disabled={kept} onClick={() => c.album()}>{kept ? 'In your album' : 'Keep it'}</button>}<button className="soft" aria-label="Download" onClick={() => { sfx.tap(); download(url); }}><Pic n="save" /></button><button className="soft" onClick={() => { sfx.tap(); close(); }}>Done</button></div></div>;
}

/** Never an empty page: what to make, finished designs to begin with, and her own. */
function Start({ c, seed, more }: { c: Studio; seed: number; more: () => void }): ReactNode {
  const save = useSave(); const hers = herPieces(save.pieces); const [tab, setTab] = useState<'new' | 'ideas' | 'mine'>('new'); const [gone, setGone] = useState<Piece | null>(null); const [name, setName] = useState<string | null>(null);
  const ideas = useMemo(() => PIECE_KINDS.map((k, i) => surprisePiece(k, seeded(seed * 733 + i * 91))), [seed]);
  if (gone) { const n = copies(save.rooms, gone.id); return <div className="ws ws-ask" role="alertdialog" aria-label={`Throw away ${gone.name}?`}><PiecePic p={gone} cls="ws-face" /><b className="ws-big">Throw away {gone.name}?</b><p className="ws-note">{n ? `${n === 1 ? 'One stands' : `${n} stand`} in your homes.` : 'You can not get it back.'}</p><div className="ws-row">{n > 0 && <button className="soft" onClick={() => { sfx.drop(); store.dropPiece(gone.id, true); setGone(null); }}>Keep those at home</button>}<button className="soft bad" onClick={() => { sfx.drop(); store.dropPiece(gone.id, false); setGone(null); }}>{n ? 'Take them all away' : 'Throw away'}</button><button className="deco-done" onClick={() => { sfx.tap(); setGone(null); }}>Keep it</button></div></div>; }
  const tabs = [['new', 'Make something'], ['ideas', 'Ideas'], ...(hers.length ? [['mine', `My designs ${hers.length}`]] : [])] as ['new' | 'ideas' | 'mine', string][];
  return <div className="ws"><div className="ws-tabs" role="tablist">{tabs.map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { sfx.tap(); setTab(k); }}>{n}</button>)}</div>
    {tab === 'new' ? <div className="ws-grid">{PIECE_KINDS.map((k) => <button key={k} onClick={() => c.blank(k)}><PiecePic p={STARTERS.find((q) => q.kind === k)!} cls="ws-face" /><span>{KIND[k].name}</span></button>)}</div>
      : tab === 'ideas' ? <div className="ws-grid"><button className="hot" onClick={more}><i className="ws-face"><Pic n="ws-dice" /></i><span>New ideas</span></button>{STARTERS.map((q) => <button key={q.name} onClick={() => c.begin(q)}><PiecePic p={q} cls="ws-face" /><span>{q.name}</span></button>)}{ideas.map((q, i) => <button key={`${seed}${i}`} onClick={() => c.begin(q)}><PiecePic p={q} cls="ws-face" /><span>{pieceName(q)}</span></button>)}</div>
        : <div className="ws-mine">{hers.map((q) => <div key={q.id}><button className="ws-open" onClick={() => c.begin(q, q.id)} aria-label={`Change ${q.name}`}><PiecePic p={q} cls="ws-face" /></button>{name === q.id ? <input autoFocus defaultValue={q.name} maxLength={MAX_PIECE_NAME} aria-label="Name" onBlur={(e) => { store.namePiece(q.id, e.target.value); setName(null); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /> : <button className="ws-name" onClick={() => { sfx.tap(); setName(q.id); }} aria-label={`Rename ${q.name}`}>{q.name}</button>}<button className="ws-bin" aria-label={`Throw away ${q.name}`} onClick={() => { sfx.tap(); setGone(q); }}><Pic n="ws-bin" /></button></div>)}</div>}</div>;
}

type Tab = 'looks' | 'size' | 'color' | string; const lastTab: Partial<Record<PieceKind, Tab>> = {};
function Edit({ c, stage, host }: { c: Studio; stage: Stage; host: HTMLElement }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const save = useSave(); const d = s.draft; const def = KIND[d.kind]; const hidden = idle(d); const groups = def.groups.filter((g) => !hidden.has(g.id)); const [tab, setTab] = useState<Tab>(lastTab[d.kind] ?? groups[0]!.id); const [roll, setRoll] = useState(1); const T = ['looks', 'size', 'color'].includes(tab) || groups.some((g) => g.id === tab) ? tab : groups[0]!.id; const row = useRef<HTMLDivElement>(null); lastTab[d.kind] = T;
  useEffect(() => { row.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [T]); const price = c.price(); const brief = s.brief; const go = (t: Tab): void => { sfx.tap(); setTab(t); };
  const looks = useMemo(() => MOODS.map((m, i) => ({ m, p: surprisePiece(d.kind, seeded(roll * 577 + i * 41), m.id) })), [d.kind, roll]);
  const list: { id: string; name: string; p: PieceDraft; on: boolean }[] = T === 'looks' ? looks.map(({ m, p }) => ({ id: m.id, name: m.name, p, on: JSON.stringify(p) === JSON.stringify(d) })) : T === 'size' || T === 'color' ? [] : groups.find((g) => g.id === T)!.list.map(([id, name]) => ({ id, name, p: fitDraft({ ...d, o: { ...d.o, [T]: id } })!, on: d.o[T] === id }));
  return <div className="ws ws-edit"><div className="ws-head"><Btn n="d-undo" label="Undo" off={!s.undo} on={() => c.undo()} /><Btn n="d-redo" label="Redo" off={!s.redo} on={() => c.redo()} /><button className="ws-dice" aria-label="Surprise me" onClick={() => { sfx.shuffle(); c.change(surprisePiece(d.kind)); }}><Pic n="ws-dice" /><span>Surprise</span></button>
    {s.id ? <button className="deco-done" onClick={() => c.save()}>Save</button> : <button className="deco-done ws-go" onClick={() => c.make()}>{s.need > 0 ? <><Pic n="coin" />{s.need} more to go</> : <>Make it {price ? <><Pic n="coin" />{price}</> : <em>free</em>}</>}</button>}</div>
    {s.full && !s.id && <p className="ws-note warn">Your design book is full. Throw one away first.</p>}
    <div className="ws-tabs" role="tablist" ref={row}><button role="tab" aria-selected={T === 'looks'} onClick={() => go('looks')}>Looks</button>{groups.map((g) => <button key={g.id} role="tab" aria-selected={T === g.id} onClick={() => go(g.id)}>{g.name}</button>)}<button role="tab" aria-selected={T === 'size'} onClick={() => go('size')}>Size</button><button role="tab" aria-selected={T === 'color'} onClick={() => go('color')}>Materials</button></div>
    {T === 'size' ? <Size c={c} d={d} /> : T === 'color' ? <Stuff c={c} d={d} stage={stage} /> : <div className="ws-opts" role="radiogroup" aria-label={T} key={T}>{T === 'looks' && <button className="hot" onClick={() => { sfx.shuffle(); setRoll(roll + 1); }}><i className="ws-face"><Pic n="ws-dice" /></i><span>More looks</span></button>}{list.map((q) => <button key={q.id} role="radio" aria-checked={q.on} onClick={() => { sfx.pop(); c.change(q.p); }}><PiecePic p={q.p} cls="ws-face" S={112} /><span>{q.name}</span></button>)}</div>}
    {createPortal(<><Handles c={c} d={d} canvas={stage.canvas} /><div className="ws-side"><button className="round" aria-label={`See it in: ${SETS[(s.view + 1) % SETS.length]!.name}`} onClick={() => c.view()}><Pic n="ws-room" /></button><button className="round" aria-label="Start with something else" onClick={() => { sfx.tap(); c.phase('start'); }}><Pic n="ws-design" /></button></div>{brief && <div className="ws-brief" aria-label={inWords(brief)}><i style={{ background: TINTS.find((t) => t.id === brief.tint)!.c }} /><Pic n={FEELS.find((f) => f.id === brief.feel)!.pic} /><Pic n={useOf(brief).pic} /></div>}</>, host)}{save.free && null}</div>;
}

/** Two handles at the edges of the piece: pull them to make it wider or higher. */
function Handles({ c, d, canvas }: { c: Studio; d: PieceDraft; canvas: HTMLElement }): ReactNode {
  const a = useRef<HTMLButtonElement>(null); const b = useRef<HTMLButtonElement>(null); const now = useRef<Edges | null>(null); const drag = useRef<{ k: 'w' | 'h'; at: number; from: number; m: number; id: number } | null>(null); const [cm, setCm] = useState(''); const lim = limits(d); const flat = d.kind === 'rug'; const down = toItem({ ...d, id: 'x', name: '' }).place === 'hang';
  useEffect(() => {
    c.track = (e) => { now.current = e; const W = canvas.clientWidth; const H = canvas.clientHeight; const x0 = canvas.offsetLeft; const y0 = canvas.offsetTop; const put = (o: HTMLElement | null, x: number, y: number): void => { if (o) { o.style.opacity = e ? '1' : '0'; o.style.transform = `translate(${x0 + Math.min(W - 48, Math.max(4, x - 22))}px,${y0 + Math.min(H - 48, Math.max(4, y - 22))}px)`; } }; if (!e) { put(a.current, -99, -99); put(b.current, -99, -99); return; } put(a.current, e.r + 22, (e.t + e.b) / 2); put(b.current, (e.l + e.r) / 2, down ? e.b + 20 : e.t - 22); };
    return () => { c.track = null; };
  }, [c, canvas, down]);
  const bind = (k: 'w' | 'h'): Record<string, unknown> => ({
    onPointerDown: (e: React.PointerEvent) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { k, at: k === 'w' ? e.clientX : e.clientY, from: d[k], m: now.current?.m ?? 100, id: e.pointerId }; sfx.tap(); setCm(`${d[k]} cm`); },
    onPointerMove: (e: React.PointerEvent) => { const g = drag.current; if (!g || g.id !== e.pointerId || g.k !== k) return; const by = ((k === 'w' ? e.clientX - g.at : (e.clientY - g.at) * (down ? 1 : -1)) / g.m) * 100 * (k === 'w' ? 2 : 1); const v = Math.round(Math.min(lim[k][1], Math.max(lim[k][0], g.from + by))); setCm(`${v} cm`); const n = fitDraft({ ...d, [k]: v, ...(evenSided(d) && k === 'w' ? { d: v } : {}) })!; if (n[k] !== d[k]) { if (Math.floor(n[k] / 10) !== Math.floor(d[k] / 10)) sfx.snap(); c.change(n, true); } },
    onPointerUp: () => { if (drag.current?.k === k) { drag.current = null; setCm(''); c.keep(); } }, onPointerCancel: () => { drag.current = null; setCm(''); c.keep(); },
    onKeyDown: (e: React.KeyboardEvent) => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!s) return; e.preventDefault(); c.change({ ...d, [k]: d[k] + s * 4 }); },
  });
  return <><button ref={a} className="ws-pull" aria-label={`Width, ${d.w} centimeters. Drag to change`} {...bind('w')}><svg viewBox="0 0 32 32"><path d="M9 10l-6 6 6 6M23 10l6 6-6 6M4 16h24" /></svg></button>{!flat && <button ref={b} className="ws-pull" aria-label={`Height, ${d.h} centimeters. Drag to change`} {...bind('h')}><svg viewBox="0 0 32 32"><path d="M10 9l6-6 6 6M10 23l6 6 6-6M16 4v24" /></svg></button>}{cm && <div className="ws-cm" role="status">{cm}</div>}</>;
}
function Size({ c, d }: { c: Studio; d: PieceDraft }): ReactNode {
  const l = limits(d); const rows: ['w' | 'h' | 'd', string][] = [['w', evenSided(d) ? 'Across' : d.kind === 'rug' ? 'Length' : 'Width'], ...(d.kind === 'rug' ? [] : [['h', 'Height'] as ['h', string]]), ...(evenSided(d) || d.kind === 'mirror' ? [] : [['d', d.kind === 'rug' ? 'Width' : 'Depth'] as ['d', string]])];
  return <div className="ws-sizes">{rows.map(([k, n]) => <label key={k}><b>{n}</b><input type="range" min={l[k][0]} max={l[k][1]} value={d[k]} onChange={(e) => c.change({ ...d, [k]: +e.target.value, ...(evenSided(d) && k === 'w' ? { d: +e.target.value } : {}) }, true)} onPointerUp={() => c.keep()} onKeyUp={() => c.keep()} onBlur={() => c.keep()} /><em>{d[k]} cm</em></label>)}</div>;
}
/** The material and color of each part. */
function Stuff({ c, d, stage }: { c: Studio; d: PieceDraft; stage: Stage }): ReactNode {
  const def = KIND[d.kind]; const used = useMemo(() => new Set(slotsUsed(toItem({ ...d, id: 'x', name: '' }), colorsOf(d)).map((s) => 'abcd'.indexOf(s.slot))), [d]); const parts = def.parts.map((p, i) => ({ ...p, i })).filter((p) => used.has(p.i)); const [part, setPart] = useState(0); const [way, setWay] = useState<'mat' | 'col' | 'col2'>('mat'); const P = parts.find((p) => p.i === part) ?? parts[0]!; const q = d.dye[P.i]!; const print = isPrint(q.f); const col = q.c ?? '#ffffff'; const W = way === 'col2' && !print ? 'col' : way;
  const list = stuffFor({ soft: P.soft }); const pics = useSwatches(stage, list.map((m): Chip => ({ dyes: [{ c: m.c ?? col, f: m.f, ...(m.print ? { c2: q.c2 ?? partner(col), k: 1 as const } : {}) }] }))); const own = useSwatches(stage, parts.map((p): Chip => ({ dyes: [d.dye[p.i]!] }))); const hers = mine();
  const put = (n: Partial<Dye>, live = false): void => { const m = { ...q, ...n }; if (!isSized(m.f)) { delete m.c2; delete m.k; } if (!live) sfx.tap(); c.change({ ...d, dye: d.dye.map((o, i) => (i === P.i ? m : o)) }, live); };
  const with2 = (f: Stuff): Partial<Dye> => (isPrint(f) ? { c2: q.c2 ?? partner(col), k: q.k ?? 2 } : {});
  return <><div className="deco-parts ws-parts" role="tablist" aria-label="Parts">{parts.map((p, i) => <button key={p.i} role="tab" aria-selected={P.i === p.i} onClick={() => { sfx.tap(); setPart(p.i); }}><Chipped url={own[i]} c={d.dye[p.i]!.c!} />{p.name}</button>)}</div>
    <div className="ws-ways"><div className="deco-seg" role="radiogroup" aria-label="Material or color">{([['mat', 'Material'], ['col', print ? 'Print' : 'Color'], ...(print ? [['col2', 'Behind']] : [])] as ['mat' | 'col' | 'col2', string][]).map(([k, n]) => <button key={k} role="radio" aria-checked={W === k} onClick={() => { sfx.tap(); setWay(k); }}>{n}</button>)}</div>{isSized(q.f) && <div className="deco-seg sizes" role="radiogroup" aria-label="Size of the print">{(['S', 'M', 'L'] as const).map((t, i) => <button key={t} role="radio" aria-checked={(q.k ?? 2) === i + 1} aria-label={['Small', 'Medium', 'Large'][i]} onClick={() => put({ k: (i + 1) as 1 | 2 | 3 })}>{t}</button>)}</div>}</div>
    {W === 'mat' ? <div className="deco-mats" role="radiogroup" aria-label="Material">{hers.map((m, i) => <button key={m.f} role="radio" aria-checked={q.f === m.f} aria-label={`Your fabric ${i + 1}`} onClick={() => put({ f: m.f, k: q.k ?? 2 })}><i className="deco-sw" style={{ backgroundImage: `url(${m.pic})` }} /><span>Yours</span></button>)}{list.map((m, i) => { const on = (q.f ?? 'plain') === m.f && (!m.c || col === m.c || !MATERIALS.some((o) => o.f === m.f && o.c === col)); return <button key={m.id} role="radio" aria-checked={on} aria-label={m.name} onClick={() => put({ f: m.f, ...(m.c ? { c: m.c } : {}), ...with2(m.f) })}><Chipped url={pics[i]} c={col} /><span>{m.name}</span></button>; })}</div>
      : <Colors key={`${P.i}${W}`} value={W === 'col2' ? q.c2 ?? partner(col) : col} label="Color" onPick={(v, live) => { put(W === 'col2' ? { c2: v } : { c: v }, live); if (!live) c.keep(); }} />}</>;
}

function Done({ c }: { c: Studio }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const save = useSave(); const m = save.pieces.find((q) => q.id === s.made?.id) ?? s.made!; const def = toItem(m); const [name, setName] = useState(m.name); const ask = s.brief && s.brief.kind === m.kind;
  return <div className="ws ws-mid"><input className="ws-title" value={name} maxLength={MAX_PIECE_NAME} aria-label="Name of your design" onChange={(e) => setName(e.target.value)} onBlur={() => { store.namePiece(m.id, name); setName(store.get().pieces.find((q) => q.id === m.id)?.name ?? name); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    {ask ? <button className="deco-done ws-wide" onClick={() => c.present(m)}><Pic n="ws-client" />Show your client</button> : <button className="deco-done ws-wide" disabled={!!s.sent} onClick={() => c.home()}><Pic n="home" />{s.sent ? (s.sent === '…' ? 'On its way' : 'In a box at home') : 'Take one home'}</button>}
    <p className="ws-note">It is in your decorating panel too, under My designs</p>
    <div className="ws-row">{def.seats?.length ? <button className="soft" onClick={() => c.sit()}>{s.trying ? 'Get up' : 'Try it'}</button> : null}<button className="soft" onClick={() => { sfx.tap(); c.begin(m, m.id); }}>Change it</button><button className="soft" onClick={() => { sfx.tap(); c.phase('start'); }}>New design</button></div></div>;
}
function Client({ c }: { c: Studio }): ReactNode {
  const save = useSave(); const s = useSyncExternalStore(c.sub, c.get); const [n, setN] = useState(0); const b = useMemo(() => wishOf(served(save.done) + n), [save.done, n]); const t = TINTS.find((q) => q.id === b.tint)!; const f = FEELS.find((q) => q.id === b.feel)!; const fits = herPieces(save.pieces).filter((q) => q.kind === b.kind); void s;
  return <div className="ws ws-mid"><p className="ws-want">{inWords(b)}</p><div className="ws-cards"><figure><PiecePic p={{ ...STARTERS.find((q) => q.kind === b.kind)!, dye: STARTERS.find((q) => q.kind === b.kind)!.dye.map(() => ({ c: '#efe4d2', f: 'plain' as const })) }} cls="ws-face" /><figcaption>{KIND[b.kind].name}</figcaption></figure><figure><i className="ws-dot" style={{ background: t.c }} /><figcaption>{t.name}</figcaption></figure><figure><Pic n={f.pic} /><figcaption>{f.name}</figcaption></figure><figure><Pic n={useOf(b).pic} /><figcaption>{useOf(b).name}</figcaption></figure></div>
    {fits.length > 0 && <div className="ws-fits"><b>Show one of yours</b>{fits.slice(0, 8).map((q) => <button key={q.id} aria-label={q.name} title={q.name} onClick={() => c.present(q)}><PiecePic p={q} cls="ws-face" /></button>)}</div>}
    <div className="ws-row"><button className="soft" onClick={() => { setN(n + 1); c.other(); }}>Someone else</button><button className="deco-done" onClick={() => { sfx.pop(); c.accept(); }}>Design it</button></div><p className="ws-note">They pay for the materials</p></div>;
}
function PickSet({ c }: { c: Studio }): ReactNode {
  const save = useSave(); const hers = herPieces(save.pieces); const [on, setOn] = useState<string[]>(() => hers.slice(0, 3).map((q) => q.id)); const [name, setName] = useState(COLLECTIONS[save.done.filter((q) => q.startsWith('ws:l')).length % COLLECTIONS.length]!);
  if (hers.length < 3) return <div className="ws ws-mid"><b className="ws-big">Three designs make a collection</b><div className="ws-three">{[0, 1, 2].map((i) => (hers[i] ? <PiecePic key={i} p={hers[i]!} cls="ws-face" /> : <i key={i} className="ws-face none">{i + 1}</i>))}</div><button className="deco-done ws-wide" onClick={() => { sfx.pop(); c.phase('start'); }}><Pic n="ws-design" />Design furniture</button></div>;
  return <div className="ws"><div className="ws-head"><b>Pick three</b><button className="deco-done ws-go" disabled={on.length !== 3} onClick={() => c.launch(on, name)}><Pic n="ws-launch" />Show them</button></div>
    <div className="ws-tabs" role="radiogroup" aria-label="Name of the collection">{COLLECTIONS.map((q) => <button key={q} role="radio" aria-checked={name === q} aria-selected={name === q} onClick={() => { sfx.tap(); setName(q); }}>{q}</button>)}</div>
    <div className="ws-grid">{hers.map((q) => <button key={q.id} aria-pressed={on.includes(q.id)} onClick={() => { sfx.pop(); setOn(on.includes(q.id) ? on.filter((i) => i !== q.id) : [...on.slice(-2), q.id]); }}><PiecePic p={q} cls="ws-face" /><span>{q.name}</span></button>)}</div></div>;
}
