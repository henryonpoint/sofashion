import { useState, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import thumbs from '../../data/look-thumbs.json';
import type { RoomLook } from '../../game/placement';
import { STYLE_GROUPS, STYLES, type StyleGroup } from '../../game/styles';
import { ITEMS } from '../../view/build';
import { pick, slots } from '../../view/openings';
import { patternPicture } from '../../view/patterns';
import { picUrl } from '../../view/pics';
import { LOOKS, OUTDOOR_LOOKS, type Decorator } from '../../world/decorate';
import { Pic } from '../App';
import { Thumb } from './common';

/** Photos of the looks, one sheet for each kind of room, made by tools/item-thumbs.cjs looks=1. */
const PHOTOS = (thumbs as unknown as { kinds: Record<string, { file: string; cols: number; rows: number; at: Record<string, number> }> }).kinds;
const photo = (style: string, kind: string): CSSProperties | null => { const p = PHOTOS[kind]; const n = p?.at[style]; if (!p || n === undefined) return null; return { backgroundImage: `url(${picUrl(p.file)})`, backgroundSize: `${p.cols * 100}% ${p.rows * 100}%`, backgroundPosition: `${n % p.cols / Math.max(1, p.cols - 1) * 100}% ${Math.floor(n / p.cols) / Math.max(1, p.rows - 1) * 100}%` }; };
/** A photo of the look in this kind of room, or its real wall, floor and furniture when there is none yet. */
export function LookPhoto({ l, kind }: { l: RoomLook; kind: string }): ReactNode {
  const p = photo(l.style, kind); if (p) return <i className="deco-photo" style={p} />; const mine = l.rooms?.[kind as 'studio']; const s = { ...l.surfaces, ...mine?.surfaces }; const face = (k: 'wall' | 'floor'): string => { const q = pick(k, s[k][0]); const c = slots(q, s[k][1]); return `url(${patternPicture(q.pat!, c[0]!, c[1] ?? c[0]!)})`; };
  const big = (mine?.things ?? l.things).filter((t) => ITEMS[t.i]?.place === 'floor').sort((a, b) => ITEMS[b.i]!.size[0] - ITEMS[a.i]!.size[0])[0];
  return <i className="deco-photo made"><u style={{ backgroundImage: face('wall') }} /><u style={{ backgroundImage: face('floor') }} />{big && <Thumb k={big.i} />}</i>;
}
/** Styles that have furniture, and the piece that shows one best while it has no photo. */
const USED = new Set(Object.values(ITEMS).flatMap((i) => i.styles)); const BEST = (id: string): string => Object.values(ITEMS).filter((i) => i.styles[0] === id || (i.styles.includes(id) && i.cat === 'rest')).sort((a, b) => Number(b.cat === 'rest') - Number(a.cat === 'rest') || b.size[0] - a.size[0])[0]?.id ?? '';
let group: StyleGroup = 'magazine';
/** All styles in their groups. In `filter` mode a tap shows only things in that style; otherwise it tries the look on. */
export function Looks({ d, filter, style }: { d: Decorator; filter?: (style: string) => void; style?: string }): ReactNode {
  const [g, setG] = useState<StyleGroup>(STYLES.find((s) => s.id === (d.trying?.look.style ?? style))?.group ?? group); const open = !!d.room.open; const kind = d.room.kind ?? 'studio'; const t = d.trying;
  if (open && !filter) return <div className="deco-looks">{OUTDOOR_LOOKS.map((l) => <button key={l.style} aria-pressed={t?.look === l} onClick={() => d.look(l)}><i className="deco-photo made out"><Thumb k={l.pic} /></i><span>{l.name}</span></button>)}</div>;
  const inGroup = (q: StyleGroup): (RoomLook | (typeof STYLES)[number])[] => STYLES.filter((s) => s.group === q).flatMap((s): (RoomLook | typeof s)[] => { const l = LOOKS.find((k) => k.style === s.id); return l ? [l] : filter && USED.has(s.id) ? [s] : []; }); const groups = STYLE_GROUPS.filter((q) => inGroup(q.id).length); const at = groups.some((q) => q.id === g) ? g : groups[0]!.id; const list = inGroup(at);
  return <>
    <div className="deco-subs" role="tablist" aria-label="Kinds of style">{filter && style && <button onClick={() => { sfx.pop(); filter(''); }}>Show all</button>}{groups.map((q) => <button key={q.id} role="tab" aria-selected={at === q.id} onClick={() => { sfx.tap(); group = q.id; setG(q.id); }}>{q.name}</button>)}</div>
    <div className="deco-looks" key={at}>{list.map((l) => { const id = 'style' in l ? l.style : l.id; return <button key={id} aria-pressed={filter ? style === id : t?.look === l} onClick={() => { if (filter) { sfx.pop(); filter(id); } else if ('style' in l) d.look(l, t ? t.all : true); }}>{'style' in l ? <LookPhoto l={l} kind={open ? 'studio' : kind} /> : <i className="deco-photo made plain"><Thumb k={BEST(id)} /></i>}<span>{l.name}</span></button>; })}</div>
  </>;
}
/** While she tries on a look: how much of it to take, and yes or no. */
export function TryBar({ d }: { d: Decorator }): ReactNode {
  const t = d.trying!; return <><div className="deco-top trying"><button className="deco-b" aria-label="Undo the look" onClick={() => d.cancelLook()}><Pic n="d-undo" /></button><div className="deco-seg" role="radiogroup" aria-label="How much of the look">{t.whole && <button role="radio" aria-checked={t.all} onClick={() => d.look(t.look, true)}>Whole room</button>}<button role="radio" aria-checked={!t.all} onClick={() => d.look(t.look, false)}>Only colors</button></div><button className="deco-done" onClick={() => d.keepLook()}>Keep</button></div></>;
}
