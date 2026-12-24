import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../audio/sfx';
import { FABRICS, hasMotif, KINDS, MAX_DESIGNS, MAX_NAME, MOTIFS, shapeOf, shapes, startDesign, surpriseDesign, toGarment, twoTone, type Design, type Draft } from '../game/design';
import { garment, type Garment, type Outfit, type Slot, type Worn } from '../game/outfit';
import { store, useSave } from '../store';
import { clothChips } from '../view/wearpic';
import { Pic } from './App';
import { Colors } from './deco/Colors';
import { icons } from './icons';
import './sheets/decorate.css';
import { Wear } from './Wear';
import './Designer.css';

const KIND: Partial<Record<Slot, string>> = { top: 'Tops', bottom: 'Bottoms', dress: 'Dresses', coat: 'Coats', shoes: 'Shoes', bag: 'Bags', hat: 'Hats' };
/** Bags hang at her side or on her back, so she turns to show them. */
const SHOW: Record<string, number> = { backpack: 150, tote: 65 };
/** The clothes she tries while designing: never saved, only shown. */
const TRY = 'own:try';
type Tab = 'shape' | 'fabric' | 'color' | 'motif';
const same = (a: Draft, b: Draft): boolean => a.cut === b.cut && a.fab === b.fab && a.a === b.a && a.b === b.b && a.motif === b.motif;

export interface DesignerProps {
  /** Which kind to start with, and what she has on, so it can start from that. */
  slot?: Slot; now: Outfit;
  /** Change this one instead of making a new one. */
  edit?: Design;
  /** Puts something on her to look at. */
  show: (slot: Slot, w: Worn) => Promise<unknown>;
  /** Turns her a little, in degrees. */
  turn: (by: number) => void;
  /** Which part of her is being designed, so the camera can follow. */
  onSlot?: (s: Slot) => void;
  /** It is hers now. */
  made: (d: Design, g: Garment) => void;
  /** Closed. She goes back to what she really has on. */
  back: () => void;
}
/** Design your own clothes: a shape, a fabric, two colors and maybe a small picture. She wears it while it changes. */
export function Designer({ slot, now, edit, show, turn, onSlot, made, back }: DesignerProps): ReactNode {
  const save = useSave(); const list = useMemo(() => shapes((g) => store.has(g.id, g.price) || (g.cut ?? g.id) === edit?.cut), [save.owned, save.free]); // eslint-disable-line
  const kinds = edit ? [] : KINDS.filter((k) => list.some((g) => g.slot === k));
  const from = (k: Slot): Garment => { const on = garment.get(now[k]?.id ?? ''); const cut = on && (on.cut ?? on.id); return list.find((g) => (g.cut ?? g.id) === cut) ?? list.find((g) => g.slot === k) ?? list[0]!; };
  const [steps, setSteps] = useState<{ l: Draft[]; i: number }>(() => ({ l: [edit ?? surpriseDesign(startDesign(from(slot && kinds.includes(slot) ? slot : 'top')).cut)], i: 0 })); const kept = steps.l[steps.i]!;
  const [live, setLive] = useState<Draft | null>(null); const d = live ?? kept; const [tab, setTab] = useState<Tab>('shape'); const [second, setSecond] = useState(false); const [done, setDone] = useState<Design | null>(null); const [name, setName] = useState('');
  const base = shapeOf(d.cut)!; const kind = base.slot; const two = twoTone(d); const part = second && two ? 'b' : 'a'; const full = !edit && save.designs.length >= MAX_DESIGNS;
  const push = (n: Draft): void => { setLive(null); setSteps((s) => (same(s.l[s.i]!, n) ? s : { l: [...s.l.slice(0, s.i + 1), n].slice(-80), i: Math.min(s.i + 1, 79) })); };
  const move = (by: -1 | 1): void => { if (!steps.l[steps.i + by]) return; if (by < 0) sfx.undo(); else sfx.pop(); setLive(null); setSteps((s) => ({ ...s, i: Math.min(s.l.length - 1, Math.max(0, s.i + by)) })); };
  const act = useRef({ move, show, turn }); act.current = { move, show, turn };

  // One change at a time goes on her; while a finger drags through colors, the ones in between are skipped.
  const want = useRef<Draft | null>(null); const busy = useRef(false); const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; garment.delete(TRY); }; }, []);
  useEffect(() => {
    if (done) return; want.current = d; if (busy.current) return; busy.current = true;
    void (async () => { while (want.current && !gone.current) { const q = want.current; want.current = null; const g = toGarment({ ...q, id: TRY, name: '' }); garment.set(TRY, g); await act.current.show(g.slot, { id: TRY, col: 0 }).catch(() => { /* no internet yet: she keeps what she has on */ }); } busy.current = false; })();
  }, [d.cut, d.fab, d.a, d.b, d.motif, done]); // eslint-disable-line
  useEffect(() => { onSlot?.(kind); }, [kind]); // eslint-disable-line
  // She turns slowly from side to side. A swipe still turns her all the way.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; let id = 0; let was = 0; const t0 = performance.now(); let base = 0; const side = SHOW[d.cut] ?? 0;
    const loop = (): void => { id = requestAnimationFrame(loop); base += (side - base) * 0.08; const a = base + Math.sin((performance.now() - t0) / 1000 * 0.75) * 34; act.current.turn(a - was); was = a; }; loop(); return () => { cancelAnimationFrame(id); act.current.turn(-was); };
  }, [d.cut]);
  useEffect(() => { const key = (e: KeyboardEvent): void => { if (e.target instanceof HTMLInputElement && e.target.type === 'text') return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); act.current.move(e.shiftKey ? 1 : -1); } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);

  // Squares of cloth in her own two colors, drawn a moment after the page opens.
  const [cloth, setCloth] = useState<string[]>([]); const mark = tab === 'motif'; const pics = tab === 'fabric' || mark;
  useEffect(() => { if (!pics) return; const t = setTimeout(() => setCloth(clothChips(d.a, d.b, mark ? { mark, fab: d.fab } : {})), 30); return () => clearTimeout(t); }, [pics, mark, d.a, d.b, mark ? d.fab : 0]); // eslint-disable-line
  const box = useRef<HTMLDivElement>(null); useEffect(() => { box.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); }, [tab, kind]);
  const go = (t: Tab): void => { sfx.tap(); if (t !== tab) setCloth([]); setTab(t); };

  const make = (): void => { const m = store.design({ ...d, motif: hasMotif(kind) ? d.motif : 0 }, edit?.id); if (!m) { sfx.nope(); return; } sfx.sparkle(); setTimeout(sfx.coin, 160); setName(m.name); setDone(m); made(m, garment.get(m.id)!); };
  if (done) { const g = garment.get(done.id); const keep = (): void => { store.nameDesign(done.id, name); }; return <form className="dz dz-done" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); keep(); sfx.pop(); back(); }}>
    <div className="dz-tag">{g && <Wear g={g} />}<div><label htmlFor="dz-name">{edit ? 'All changed!' : 'You made it!'}</label><input id="dz-name" type="text" value={name} maxLength={MAX_NAME} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" aria-label="Its name" onChange={(e) => setName(e.target.value)} onBlur={keep} /></div></div>
    <div className="row">{!edit && save.designs.length < MAX_DESIGNS && <button type="button" className="soft" onClick={() => { sfx.pop(); keep(); setDone(null); push(surpriseDesign(d.cut)); setTab('shape'); }}>Make another</button>}<button className="done">Done</button></div>
  </form>; }

  const tabs: [Tab, string, string][] = [['shape', 'Shape', `w-${kind}`], ['fabric', 'Fabric', 'd-all'], ['color', 'Color', 'd-color'], ...(hasMotif(kind) ? [['motif', 'Picture', 'heart'] as [Tab, string, string]] : [])]; const here: Tab = tab === 'motif' && !hasMotif(kind) ? 'shape' : tab;
  const paint = (c: string, dragging: boolean): void => { const n = { ...d, [part]: c }; if (dragging) setLive(n); else { sfx.tap(); push(n); } };
  return <div className="dz">
    <div className="dz-top"><button className="dz-b" aria-label="Back" onClick={() => { sfx.undo(); back(); }}>{icons.close}</button><button className="dz-b" aria-label="Undo" disabled={!steps.i} onClick={() => move(-1)}>{icons.undo}</button><button className="dz-b" aria-label="Redo" disabled={steps.i >= steps.l.length - 1} onClick={() => move(1)}>{icons.redo}</button><button className="dz-b dice2" aria-label="Surprise me" onClick={() => { sfx.shuffle(); const pool = list.filter((g) => g.slot === kind); const g = edit ? base : pool[Math.floor(Math.random() * pool.length)]!; push(surpriseDesign(g.cut ?? g.id)); }}>{icons.dice}</button><button className="dz-make" disabled={full} onClick={make}>{edit ? 'Save it' : 'Make it'}</button></div>
    {full && <p className="dz-full" role="status">That’s {MAX_DESIGNS} designs! Remove one to make room.</p>}
    <div className="dz-tabs" role="tablist" aria-label="Design your own">{tabs.map(([t, n, i]) => <button key={t} role="tab" aria-selected={here === t} onClick={() => go(t)}>{t === 'color' ? <i className="dz-duo" style={{ background: two ? `linear-gradient(135deg,${d.a} 50%,${d.b} 50%)` : d.a }} /> : <Pic n={i} />}<span>{n}</span></button>)}</div>
    {here === 'shape' && kinds.length > 1 && <div className="dz-kinds" role="group" aria-label="Kinds of clothes">{kinds.map((k) => <button key={k} aria-pressed={k === kind} aria-label={KIND[k]} title={KIND[k]} onClick={() => { if (k === kind) return; sfx.tap(); const g = from(k); push({ ...d, cut: g.cut ?? g.id }); }}><Pic n={`w-${k}`} /></button>)}</div>}
    {here === 'color' ? <>{two && <div className="dz-parts" role="group" aria-label="Which color">{(['a', 'b'] as const).map((k) => <button key={k} aria-pressed={part === k} onClick={() => { sfx.tap(); setSecond(k === 'b'); }}><i style={{ background: d[k] }} />{k === 'a' ? 'Main' : 'Second'}</button>)}<button className="swap" aria-label="Swap the colors" title="Swap the colors" onClick={() => { sfx.pop(); push({ ...d, a: d.b, b: d.a }); }}><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M7 12h17l-5-5M25 20H8l5 5" /></svg></button></div>}<Colors key={part} value={d[part]} label={part === 'a' ? 'Main color' : 'Second color'} onPick={paint} /></>
      : <div className="dz-list" ref={box}>
        {here === 'shape' && list.filter((g) => g.slot === kind && (!edit || shapeOf(g.cut ?? g.id)!.slot === kind)).map((g) => { const cut = g.cut ?? g.id; const s = shapeOf(cut)!; return <button key={cut} aria-pressed={d.cut === cut} aria-label={s.name} title={s.name} onClick={() => { sfx.pop(); push({ ...d, cut }); }}><Wear g={s} /></button>; })}
        {here === 'fabric' && FABRICS.map((f, i) => <button key={f.n} aria-pressed={d.fab === f.n} title={f.name} onClick={() => { sfx.pop(); push({ ...d, fab: f.n }); }}><i className="dz-cloth" style={cloth.length === FABRICS.length ? { backgroundImage: `url(${cloth[i]})` } : { background: d.a }} /><span>{f.name}</span></button>)}
        {here === 'motif' && MOTIFS.map((m, i) => <button key={m} aria-pressed={d.motif === i} title={m} onClick={() => { sfx.pop(); push({ ...d, motif: i }); }}><i className="dz-cloth" style={cloth.length === MOTIFS.length ? { backgroundImage: `url(${cloth[i]})` } : { background: d.a }} /><span>{m}</span></button>)}
      </div>}
  </div>;
}
/** The way in. */
export const DesignButton = ({ go }: { go: () => void }): ReactNode => <button className="dz-go" onClick={() => { sfx.pop(); go(); }}><Pic n="t-scissors" />Design your own</button>;
