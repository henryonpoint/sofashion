import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { bare, isPrint, isSized, MATERIALS, partner, slotsUsed, stuffFor, type Stuff } from '../../game/restyle';
import type { Dye, Own, Slot, SurfaceChoice, SurfaceKind } from '../../game/types';
import { slotsOf, ITEMS } from '../../view/build';
import { mine } from '../../view/mine';
import { colorsOf, paperOf, pick } from '../../view/openings';
import { patternPicture, PATTERNS } from '../../view/patterns';
import { COLSETS } from '../../view/shapes';
import type { Chip } from '../../view/swatch';
import type { Decorator } from '../../world/decorate';
import { Pic } from '../App';
import { Colors } from './Colors';
import { Chipped, two, useSwatches } from './common';

const Seg = ({ list, at, set, label }: { list: readonly (readonly [string, string])[]; at: string; set: (v: string) => void; label: string }): ReactNode => <div className="deco-seg" role="radiogroup" aria-label={label}>{list.map(([id, name]) => <button key={id} role="radio" aria-checked={at === id} onClick={() => { sfx.tap(); set(id); }}>{name}</button>)}</div>;
const Sizes = ({ k, set }: { k: number; set: (k: 1 | 2 | 3) => void }): ReactNode => <div className="deco-seg sizes" role="radiogroup" aria-label="Size of the print">{([['S', 'Small'], ['M', 'Medium'], ['L', 'Large']] as const).map(([t, n], i) => <button key={t} role="radio" aria-label={n} aria-checked={k === i + 1} onClick={() => set((i + 1) as 1 | 2 | 3)}>{t}</button>)}</div>;
const Head = ({ d, back, mid }: { d: Decorator; back: () => void; mid: ReactNode }): ReactNode => <div className="deco-top"><button className="deco-b" aria-label="Back" onClick={() => { sfx.tap(); back(); }}><Pic n="d-back" /></button><div className="deco-mid">{mid}</div><button className="deco-b" aria-label="Undo" disabled={!d.canUndo} onClick={() => d.undo()}><Pic n="d-undo" /></button><button className="deco-b wide" aria-label="Redo" disabled={!d.canRedo} onClick={() => d.redo()}><Pic n="d-redo" /></button><button className="deco-done" onClick={() => { sfx.pop(); back(); }}>Done</button></div>;

/** Every material on a tile, drawn in the color she has now. */
function Stuffs({ d, dye, soft, set }: { d: Decorator; dye: Dye; soft: boolean; set: (q: Dye) => void }): ReactNode {
  const list = stuffFor({ soft }); const c = dye.c ?? '#ffffff'; const pics = useSwatches(d.w.stage, list.map((m): Chip => ({ dyes: [{ c: m.c ?? c, f: m.f, ...(m.print ? { c2: dye.c2 ?? partner(c), k: 1 as const } : {}) }] }))); const hers = mine();
  const on = (m: typeof MATERIALS[number]): boolean => (dye.f ?? 'plain') === m.f && (!m.c || c === m.c || (m.id === 'brass' && c !== '#d6d8dc')); const print = (f: Stuff): Dye => (isPrint(f) ? { c2: dye.c2 ?? partner(c), k: dye.k ?? 2 } : {});
  return <div className="deco-mats" role="radiogroup" aria-label="Material">{list.map((m, i) => <button key={m.id} role="radio" aria-checked={on(m)} aria-label={m.name} onClick={() => set({ f: m.f, ...(m.c ? { c: m.c } : {}), ...print(m.f) })}><Chipped url={pics[i]} c={c} /><span>{m.name}</span></button>)}
    {hers.map((m, i) => <button key={m.f} role="radio" aria-checked={dye.f === m.f} aria-label={`Your fabric ${i + 1}`} onClick={() => set({ f: m.f, k: dye.k ?? 2 })}><i className="deco-sw" style={{ backgroundImage: `url(${m.pic})` }} /><span>Yours</span></button>)}</div>;
}

/** Everything about how one piece looks: ready colors, or each part in her own color and material. */
export function Restyle({ d, back }: { d: Decorator; back: () => void }): ReactNode {
  const i = d.sel ? d.item(d.sel) : undefined; const def = i && ITEMS[i.item]; const [part, setPart] = useState<Slot | ''>(''); const [tab, setTab] = useState('color'); const [second, setSecond] = useState(false); const [wet, setWet] = useState<Own | null>(null); const id = i?.id;
  useEffect(() => { d.study(true); return () => { d.tryOff(); d.study(false); }; }, [d, id]); useEffect(() => { setPart(''); setWet(null); setSecond(false); }, [id]); useEffect(() => setWet(null), [i]); const quit = useRef(back); quit.current = back; useEffect(() => { if (!def) quit.current(); }, [def]);
  const cols = def && i ? slotsOf(def, i.col) : []; const parts = def ? slotsUsed(def, cols) : []; const set = def ? COLSETS[def.cols] ?? [] : []; const own = wet ?? i?.own;
  const dyeOf = (s: Slot, col = cols, o: Own | undefined = own): Dye => { const p = def ? slotsUsed(def, col).find((q) => q.slot === s) : undefined; const q = o?.[s]; return { c: q?.c ?? bare(col['abcd'.indexOf(s)] ?? col[0] ?? '#ffffff'), f: q?.f ?? p?.f ?? 'plain', ...(q?.c2 ? { c2: q.c2 } : {}), ...(q?.k ? { k: q.k } : {}) }; };
  const chips: Chip[] = parts.map((p) => ({ dyes: [{ ...dyeOf(p.slot, cols, i?.own), ...(isPrint(i?.own?.[p.slot]?.f) ? { k: 1 as const } : {}) }] })); const pics = useSwatches(d.w.stage, chips);
  const ready = useSwatches(d.w.stage, part ? [] : set.map((c): Chip => ({ dyes: parts.slice(0, 3).map((p) => dyeOf(p.slot, c, {})) })));
  if (!def || !i) return null; const now = parts.find((p) => p.slot === part); const dye = now ? dyeOf(now.slot) : {}; const print = isPrint(dye.f); const same = d.same.length;
  const change = (q: Dye, live = false): void => { if (!now) return; const next: Own = { ...own, [now.slot]: { ...own?.[now.slot], ...q } }; if (live) { setWet(next); d.tryOn(i.col, next); } else { setWet(null); d.wear(i.col, next); } };
  const colour = (c: string, live: boolean): void => change(second && print ? { c2: c, k: dye.k ?? 2 } : { c, ...(own?.[now!.slot]?.f ? {} : { f: now!.f }) }, live);
  return <>
    <Head d={d} back={back} mid={now ? <Seg label="What to change" list={[['color', 'Color'], ['stuff', 'Material']]} at={tab} set={setTab} /> : <b className="deco-name">{def.name}</b>} />
    <div className="deco-parts" role="tablist" aria-label="Parts">
      <button role="tab" aria-selected={!part} onClick={() => { sfx.tap(); setPart(''); }}><Pic n="d-color" /><span>Ready</span></button>
      {parts.map((p, n) => <button key={p.slot} role="tab" aria-selected={part === p.slot} onClick={() => { sfx.pop(); setPart(p.slot); setSecond(false); d.flash(p.slot); }}><Chipped url={wet ? undefined : pics[n]} c={dyeOf(p.slot).c!} /><span>{p.name}</span></button>)}
    </div>
    {now && print && <div className="deco-two">{tab === 'color' && <Seg label="Which color" list={[['1', 'Main'], ['2', 'Second']]} at={second ? '2' : '1'} set={(v) => setSecond(v === '2')} />}<Sizes k={dye.k ?? 2} set={(k) => change({ k, c2: dye.c2 ?? partner(dye.c!) })} /></div>}
    {now && !print && isSized(dye.f) && <div className="deco-two"><Sizes k={dye.k ?? 2} set={(k) => change({ k })} /></div>}
    {now ? tab === 'color' ? <Colors key={`${now.slot}${second}`} label={second ? 'Second color' : 'Color'} value={second && print ? dye.c2 ?? partner(dye.c!) : dye.c!} onPick={colour} /> : <Stuffs d={d} dye={dye} soft={now.soft} set={(q) => change(q)} />
      : <div className="deco-ready"><div className="deco-ways" role="radiogroup" aria-label="Ready colors">{set.map((c, n) => <button key={n} role="radio" aria-label={`Color ${n + 1}${def!.hung ? `, ${def!.hung[n]}` : ''}`} aria-checked={!i.own && i.col % set.length === n} onClick={() => d.colour(n)}><Chipped url={ready[n]} c={bare(c[0]!)} />{def!.hung && <small>{def!.hung[n]}</small>}</button>)}</div>
        <div className="deco-acts">{i.own && <button onClick={() => d.colour(i.col)}><Pic n="d-undo" />Original</button>}<button onClick={() => { d.copyStyle(); back(); }}><Pic n="d-brush" />Copy style</button>{same > 1 && <button onClick={() => d.wearAll()}><Pic n="d-all" />Use on all {same}</button>}</div></div>}
  </>;
}

const PATS = Object.keys(PATTERNS); const FLOORS = new Set(['planks', 'wide', 'herringbone', 'parquet', 'terrazzo', 'marble', 'checker', 'diamond', 'hex', 'tile', 'brick', 'avenue', 'check', 'sand', 'plain']);
/** Walls, floor, curtains, window and door in her own colors, with any pattern. */
export function Mix({ d, kind, back }: { d: Decorator; kind: Exclude<SurfaceKind, 'mood'>; back: () => void }): ReactNode {
  const now = d.state[kind]; const [wet, setWet] = useState<SurfaceChoice['own'] | null>(null); const paper = kind === 'wall' || kind === 'floor'; const cloth = kind === 'curtain'; const [part, setPart] = useState<'a' | 'b' | 'pat'>('a'); useEffect(() => () => d.paintTry(kind), [d, kind]); useEffect(() => setWet(null), [now]);
  const c: SurfaceChoice = { ...now, ...(wet ? { own: wet } : {}) }; const [a = '#ffffff', b = a] = colorsOf(kind, c); const pat = paper ? paperOf(kind, c)[0] : ''; const f = c.own?.f ?? 'plain'; const flat = kind === 'wall' && now.id === 'paint' && pat === 'plain';
  const change = (q: NonNullable<SurfaceChoice['own']>, live = false): void => { const own = { ...c.own, ...q }; if (live) { setWet(own); d.paintTry(kind, { ...now, own }); } else { setWet(null); d.paint(kind, now.id, now.col, own); } };
  const sized = paper ? pat !== 'plain' : cloth && isSized(f); const names = [...PATS].sort((p, q) => Number(FLOORS.has(q)) * (kind === 'floor' ? 1 : -1) - Number(FLOORS.has(p)) * (kind === 'floor' ? 1 : -1));
  return <>
    <Head d={d} back={back} mid={<b className="deco-name">{pick(kind, now.id).name}</b>} />
    <div className="deco-parts" role="tablist" aria-label="What to change">
      <button role="tab" aria-selected={part === 'a'} onClick={() => { sfx.tap(); setPart('a'); }}><i className="deco-sw" style={{ background: a }} /><span>{kind === 'window' ? 'Frame' : 'Main'}</span></button>
      {!flat && <button role="tab" aria-selected={part === 'b'} onClick={() => { sfx.tap(); setPart('b'); }}><i className="deco-sw" style={{ background: b }} /><span>{kind === 'window' ? 'Sill' : 'Second'}</span></button>}
      {(paper || cloth) && !flat && <button role="tab" aria-selected={part === 'pat'} onClick={() => { sfx.tap(); setPart('pat'); }}>{paper ? <i className="deco-sw" style={wet ? two([a, b]) : { backgroundImage: `url(${patternPicture(pat, a, b)})` }} /> : <Pic n="curtain" />}<span>{paper ? 'Pattern' : 'Fabric'}</span></button>}
      {now.own && <button onClick={() => d.paint(kind, now.id, now.col)}><Pic n="d-undo" /><span>Original</span></button>}
    </div>
    {part === 'pat' && sized && <div className="deco-two"><Sizes k={c.own?.k ?? 2} set={(k) => change({ k })} /></div>}
    {part !== 'pat' ? <Colors key={part} label={part === 'a' ? 'Main color' : 'Second color'} value={part === 'a' ? a : b} onPick={(q, live) => change({ [part]: q }, live)} />
      : paper ? <div className="deco-mats" role="radiogroup" aria-label="Pattern">{names.map((n) => <button key={n} role="radio" aria-label={n} aria-checked={pat === n} onClick={() => change({ pat: n })}><i className="deco-sw" style={{ backgroundImage: `url(${patternPicture(n, a, b)})` }} /></button>)}</div>
        : <Stuffs d={d} dye={{ c: a, c2: b === a ? undefined : b, f, ...(c.own?.k ? { k: c.own.k } : {}) }} soft set={(q) => change({ f: q.f, ...(q.c2 ? { b: q.c2 } : {}), ...(q.k ? { k: q.k } : {}) })} />}
  </>;
}
