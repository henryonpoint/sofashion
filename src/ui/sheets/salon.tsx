import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { choose, palettes, TABS, type Item, type Key, type Look, type Zoom } from '../../game/look';
import { store, useSave } from '../../store';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { Choice, PORTRAIT } from '../Creator';
import { icons } from '../icons';
import { Fx, fxSound, Over, Photo, Reveal, useCloseUp, type FxKind } from '../salon';

export type Part = 'hair' | 'makeup' | 'nails';
/** What the salon passes in. `done` runs once, however she leaves. */
export interface Visit { part: Part; section?: string; done?: (changed: boolean) => void }
interface Sec { label: string; zoom: Zoom; fx: FxKind; items: Item[] }
const from = (tab: string, label: string, fx: FxKind, name = label, pick: (i: Item) => boolean = () => true): Sec => { const s = TABS.find((t) => t.id === tab)!.sections.find((q) => q.label === label)!; return { label: name, zoom: s.zoom, fx, items: s.items.filter(pick) }; };
const nail = (name: string, keys: Key[]): Sec => from('makeup', 'Nails', 'polish', name, (i) => 'k' in i && keys.includes(i.k));
const PARTS: Record<Part, { name: string; icon: string; secs: Sec[] }> = {
  hair: { name: 'Hair', icon: 'salonHair', secs: [from('hair', 'Style', 'cut'), from('hair', 'Color', 'color'), from('hair', 'Texture', 'cut'), from('hair', 'Bangs', 'cut'), from('outfit', 'Hair ties', 'color')] },
  makeup: { name: 'Makeup', icon: 'salonMakeup', secs: [from('makeup', 'Looks', 'brush'), from('makeup', 'Eyeshadow', 'brush'), from('makeup', 'Lashes', 'brush'), from('makeup', 'Liner', 'brush'), from('mouth', 'Lipstick', 'brush'), from('makeup', 'Blush', 'brush'), from('eyes', 'Brows', 'brush'), from('makeup', 'Stickers', 'brush')] },
  nails: { name: 'Nails', icon: 'salonNails', secs: [nail('Design', ['nailArt']), nail('Color', ['nails', 'nailCol2']), nail('Shape', ['nailShape'])] },
};
const same = (a: Look, b: Look): boolean => JSON.stringify(a) === JSON.stringify(b);

export default function Salon({ w, close, props }: SheetProps): ReactNode {
  const visit = (props ?? { part: 'hair' }) as Visit; const save = useSave(); const look = save.people[save.cur]!.look;
  const [part, setPart] = useState<Part>(visit.part); const [sub, setSub] = useState(Math.max(0, PARTS[visit.part].secs.findIndex((s) => s.label === visit.section)));
  const [fx, setFx] = useState<{ kind: FxKind; n: number } | null>(null); const [mode, setMode] = useState<'pick' | 'show' | 'photo'>('pick'); const [shot, setShot] = useState('');
  const old = useRef(look); const who = useRef(save.cur); const sec = PARTS[part].secs[sub]!; const last = useRef(() => {});
  // Closing takes her new small picture first, then the close-up is put away, then the salon hears about it.
  useEffect(() => () => last.current(), []);
  const { studio, wait, ready } = useCloseUp(w, look, mode === 'pick' ? sec.zoom : 'hair', save.people[save.cur]!.outfit);
  const list = useRef<HTMLDivElement>(null); useEffect(() => { list.current?.scrollTo(0, 0); }, [part, sub]);
  const changed = !same(look, old.current);
  /** Her small picture on the buttons always matches how she looks now. */
  const snap = (): void => { const s = studio.current; if (s && store.get().cur === who.current && !same(store.look, old.current)) store.picture(s.photo(...PORTRAIT)); };
  const end = useRef(visit.done); last.current = snap;
  useEffect(() => () => { end.current?.(!same(store.look, old.current)); }, []);
  const play = (kind: FxKind): void => { setFx((f) => ({ kind, n: (f?.n ?? 0) + 1 })); };
  const seen = useRef(look);
  useEffect(() => { if (same(seen.current, look)) return; seen.current = look; if (mode === 'pick') { play(sec.fx); if (sec.fx === 'cut' || sec.fx === 'color') fxSound(sec.fx); } }, [look]);
  const put = (k: Key, v: number, drag = ''): void => store.wear(choose(store.look, k, v), drag);
  const tada = async (): Promise<void> => { const s = studio.current; if (s) { await s.setLook(store.look).catch(() => { /* keep */ }); setShot(s.photo(320, part === 'nails' ? 'hand' : [0.86, 0.86, 1.28])); } last.current(); setMode('photo'); s?.cheer(16); };
  const leave = (): void => { last.current(); close(); };
  if (mode === 'photo') return <><h2>Ta-da!</h2><Photo src={shot} title={store.me.name || 'Gorgeous!'}>
    <button className="done" onClick={() => { sfx.sparkle(); leave(); }}>Love it!</button>
    <button className="soft" onClick={() => { sfx.pop(); setMode('pick'); }}>Keep styling</button>
    {changed && <button className="soft" onClick={() => { sfx.undo(); const s = old.current; store.wear(s); void studio.current?.setLook(s).then(() => { const p = studio.current?.photo(...PORTRAIT); if (p) store.picture(p); }); setMode('pick'); }}>Old look</button>}
  </Photo></>;
  return <>
    {mode === 'show' && <Reveal studio={studio} done={() => { void tada(); }} />}
    {fx && mode === 'pick' && <Fx kind={fx.kind} n={fx.n} col={fx.kind === 'cut' ? palettes.hair[look.hairCol]! : fx.kind === 'color' ? palettes.hair[look.hairCol]! : fx.kind === 'polish' ? palettes.nail[look.nails]! : '#ffb3cd'} />}
    <Over>{(wait || !ready) && <div className="busy" role="status" aria-label="Getting ready" />}
      {mode === 'pick' && <div className="salon-bar">
        <button className="round" aria-label="Undo" disabled={!changed || !store.canUndo} onClick={() => { sfx.undo(); store.undo(); }}>{icons.undo}</button>
        {changed && <button className="soft" onClick={() => { sfx.undo(); store.wear(old.current); }}>Old look</button>}
        <button className="done" disabled={!ready} onClick={() => { if (changed) setMode('show'); else { sfx.pop(); leave(); } }}>Done</button>
      </div>}</Over>
    <div className="salon-parts">{(Object.keys(PARTS) as Part[]).map((p) => <button key={p} aria-pressed={p === part} onClick={() => { sfx.tap(); setPart(p); setSub(0); }}><Pic n={PARTS[p].icon} /><span>{PARTS[p].name}</span></button>)}</div>
    <div className="subs">{PARTS[part].secs.map((s, i) => <button key={s.label} aria-pressed={i === sub} onClick={(e) => { sfx.tap(); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); setSub(i); }}>{s.label}</button>)}</div>
    <div className="opts" ref={list}>{sec.items.map((it, i) => <Choice key={part + sec.label + i} it={it} look={look} put={put} />)}</div>
  </>;
}
