import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../../audio/sfx';
import { carDef, CHARMS, EXTRAS, FACES, FINISHES, GLOWS, HORNS, plateText, SEATS, STICKERS, WHEELS, WRAPS, type CarLook } from '../../game/cars';
import { dressed, TASTES } from '../../game/carlooks';
import { holdSticker, SPOT, type Bench, type BenchState } from '../../places/garage';
import type { Look } from '../../world/cars/stage';
import { art } from '../art';
import { Pic, type SheetProps } from '../App';
import { CarPic } from '../CarPic';
import { Colors } from '../deco/Colors';
import './decorate.css';
import './garage.css';

/** Making a car her own. The car stays on the lift above and changes at once; this panel is all the choices. */
export default function CarShop({ w, close, props }: SheetProps): ReactNode {
  const c = props as Bench | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Inside c={c} w={w} close={close} /> : null;
}
const NAMES: Record<string, string> = { none: 'None', gloss: 'Shiny', metal: 'Metallic', pearl: 'Pearl', matte: 'Matte', glitter: 'Glitter', chrome: 'Chrome', tree: 'Tree', lights: 'Fairy lights', rack: 'Suitcases', garland: 'Flowers', bow: 'Big bow', french: 'French', round: 'Round', cat: 'Cat eyes', side: 'Two-tone', racing: 'Stripes' };
const word = (k: string): string => NAMES[k] ?? k[0]!.toUpperCase() + k.slice(1);
/** What stands in until there is a picture of the real thing. */
const STAND: Record<string, string> = { 'sticker-lips': 'k-lips', 'sticker-crown': 'crown', 'sticker-bow': 's-bow', 'extra-bow': 'cs-ribbon', 'extra-surfboard': 'surf', 'charm-paw': 'paw', 'charm-disco': 'disco', 'charm-dice': 'pt-dice', 'extra-tree': 's-pine', 'wrap-clouds': 's-cloud', 'horn-duck': 'music', 'horn-bell': 'bell' };
const GLOW: Record<string, string> = { pink: '#ff7fb0', blue: '#6fc3f5', violet: '#a98bf0', gold: '#ffd36b', rainbow: 'linear-gradient(90deg,#ff7fa8,#ffd36b,#8fe0b0,#7fc7f5,#b79bea)' };
function Face({ group, id, col }: { group: string; id: string; col?: string }): ReactNode {
  const n = [`co-${group}-${id}`, STAND[`${group}-${id}`] ?? '', group === 'sticker' || group === 'charm' ? id : ''].find((k) => k && art[k]);
  if (n) return <i className="gx-face"><Pic n={n} /></i>; if (id === 'none') return <i className="gx-face"><b className="gx-none" /></i>; if (group === 'glow') return <i className="gx-face"><b className="gx-dot" style={{ background: GLOW[id] }} /></i>; if (group === 'horn') return <i className="gx-face"><Pic n="c-horn" /></i>; return <i className="gx-face"><b className={`gx-dot ${group}-${id}`} style={{ background: col ?? '#e9dcf2' }} /></i>;
}
function Opts<T extends string>({ group, of, value, col, label, onPick }: { group: string; of: readonly T[]; value: T; col?: string; label: string; onPick: (k: T) => void }): ReactNode {
  const row = useRef<HTMLDivElement>(null); useEffect(() => { row.current?.querySelector('[aria-checked=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [group]);
  return <div className="gx-opts" role="radiogroup" aria-label={label} ref={row}>{of.map((k) => <button key={k} role="radio" aria-checked={k === value} onClick={() => onPick(k)}><Face group={group} id={k} col={col} /><span>{word(k)}</span></button>)}</div>;
}
type Tab = 'looks' | 'paint' | 'wheels' | 'wraps' | 'stickers' | 'inside' | 'extras' | 'plate' | 'horn' | 'name';
const TABS: readonly [Tab, string, string, Look][] = [['looks', 'Looks', 'cs-look', 'all'], ['paint', 'Paint', 'cs-paint', 'all'], ['wheels', 'Wheels', 'cs-wheel', 'wheel'], ['wraps', 'Wraps', 'cs-wrap', 'side'], ['stickers', 'Stickers', 'cs-sticker', 'door'], ['inside', 'Inside', 'cs-inside', 'inside'], ['extras', 'Extras', 'cs-extra', 'top'], ['plate', 'Plate', 'cs-plate', 'plate'], ['horn', 'Horn', 'c-horn', 'face'], ['name', 'Name', 'c-key', 'all']];
let lastTab: Tab = 'looks'; const lastSub: Partial<Record<Tab, number>> = {}; let lastTaste = 0;

function Inside({ c, w, close }: { c: Bench; w: SheetProps['w']; close: () => void }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const [tab, setTab] = useState<Tab>(lastTab); const [, again] = useState(0); const [held, setHeld] = useState<CarLook['stickers']['hood']>(undefined); const k = s.look; const tabs = useRef<HTMLDivElement>(null); const host = w.stage.canvas.parentElement!; const open = !!carDef(s.car.model).open;
  useEffect(() => { tabs.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [tab]); useEffect(() => { holdSticker(tab === 'stickers' ? held : undefined, tab === 'stickers'); return () => holdSticker(undefined, false); }, [tab, held]);
  useEffect(() => { if (s.phase === 'edit' && lastTab !== 'looks') c.see(TABS.find((q) => q[0] === lastTab)![3]); }, [s.phase, c]);
  if (s.phase !== 'edit') return <Hand c={c} s={s} />;
  const sub = lastSub[tab] ?? 0; const go = (t: Tab): void => { sfx.tap(); lastTab = t; setTab(t); c.see(TABS.find((q) => q[0] === t)![3]); }; const part = (n: number, at?: Look): void => { sfx.tap(); lastSub[tab] = n; again((q) => q + 1); if (at) c.see(at); };
  const set = (q: Partial<CarLook>, live = false): void => { if (!live) sfx.pop(); c.set(q, live); }; const seg = (l: [string, Look?][]): ReactNode => <div className="gx-seg" role="tablist">{l.map(([n, at], i) => <button key={n} role="tab" aria-selected={sub === i} onClick={() => part(i, at)}>{n}</button>)}</div>;
  const color = (key: 'a' | 'b' | 'rim' | 'wrapCol' | 'seatCol' | 'plateCol', label: string): ReactNode => <Colors key={key} value={k[key]} label={label} onPick={(v, live) => { if (!live) sfx.pop(); c.set({ [key]: v }, live); }} />;
  const body = ((): ReactNode => {
    if (tab === 'looks') { const T = TASTES[lastTaste]!; return <><div className="gx-seg tastes" role="tablist" aria-label="Taste">{TASTES.map((t, i) => <button key={t.id} role="tab" aria-selected={i === lastTaste} onClick={() => { sfx.tap(); lastTaste = i; again((q) => q + 1); }}><Pic n={t.pic} />{t.name}</button>)}</div><div className="gx-opts wide">{T.looks.map((d, i) => <button key={`${T.id}${i}`} aria-label={`${T.name} ${i + 1}`} aria-pressed={d.a === k.a && d.b === k.b && d.wrap === k.wrap} onClick={() => c.dress(d)}><CarPic model={s.car.model} look={{ ...dressed(k, d), plate: '' }} /></button>)}</div></>; }
    if (tab === 'paint') return <>{<div className="gx-seg" role="tablist">{(['Color', 'Second color', 'Finish'] as const).map((n, i) => <button key={n} role="tab" aria-selected={sub === i} onClick={() => part(i)}>{i < 2 && <i style={{ background: i ? k.b : k.a }} />}{n}</button>)}<button className="hot" onClick={() => c.spray()}><Pic n="c-spray" />Spray it</button></div>}{sub === 0 ? color('a', 'Body color') : sub === 1 ? color('b', 'Second color') : <Opts group="finish" of={FINISHES} value={k.finish} col={k.a} label="Finish" onPick={(v) => set({ finish: v })} />}</>;
    if (tab === 'wheels') return <>{seg([['Wheels'], ['Color']])}{sub === 0 ? <Opts group="wheel" of={WHEELS} value={k.wheel} col={k.rim} label="Wheels" onPick={(v) => set({ wheel: v })} /> : color('rim', 'Wheel color')}</>;
    if (tab === 'wraps') return <>{seg([['Wraps'], ['Color']])}{sub === 0 ? <Opts group="wrap" of={WRAPS} value={k.wrap} col={k.wrapCol} label="Wraps" onPick={(v) => set({ wrap: v })} /> : color('wrapCol', 'Wrap color')}</>;
    if (tab === 'stickers') { const now = k.stickers[s.spot]; const put = (v: string): void => { const l = { ...k.stickers }; if (v === 'none') { delete l[s.spot]; setHeld(undefined); sfx.zip(); } else { l[s.spot] = v as (typeof STICKERS)[number]; setHeld(v as (typeof STICKERS)[number]); sfx.pop(); } c.set({ stickers: l }); }; return <><div className="gx-seg" role="tablist" aria-label="Where">{SPOT.map((q) => <button key={q} role="tab" aria-selected={q === s.spot} onClick={() => { holdSticker(undefined, true); setHeld(undefined); c.stick(q); }}>{k.stickers[q] && <Pic n={art[`co-sticker-${k.stickers[q]}`] ? `co-sticker-${k.stickers[q]}` : k.stickers[q]!} />}{word(q === 'side' ? 'rear side' : q)}</button>)}</div><Opts group="sticker" of={['none', ...STICKERS]} value={now ?? 'none'} label="Stickers" onPick={put} /></>; }
    if (tab === 'inside') return <>{seg([['Seats', 'inside'], ['Color', 'inside'], ['Charm', 'inside']])}{sub === 0 ? <Opts group="seat" of={SEATS} value={k.seat} col={k.seatCol} label="Seats" onPick={(v) => set({ seat: v })} /> : sub === 1 ? color('seatCol', 'Seat color') : <Opts group="charm" of={CHARMS} value={k.charm} label="Charm" onPick={(v) => set({ charm: v })} />}</>;
    if (tab === 'extras') return <>{seg([['On top', 'top'], ['Lights', 'face'], ['Glow', 'side']])}{sub === 0 ? <Opts group="extra" of={EXTRAS} value={k.extra} label="On top" onPick={(v) => set({ extra: v })} /> : sub === 1 ? <Opts group="face" of={FACES} value={k.face} label="Lights" onPick={(v) => set({ face: v })} /> : <Opts group="glow" of={GLOWS} value={k.glow} label="Glow" onPick={(v) => set({ glow: v })} />}</>;
    if (tab === 'plate') return <><div className="gx-plate"><label style={{ background: k.plateCol, color: dark(k.plateCol) ? '#fff6ec' : '#3b2350' }}><input value={k.plate} maxLength={8} placeholder="TYPE" aria-label="Letters on the plate" autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(e) => c.set({ plate: plateText(e.target.value) }, true)} onBlur={() => c.keep()} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label><button className="gx-heart" aria-label="Add a heart" disabled={k.plate.length >= 8} onClick={() => set({ plate: plateText(`${k.plate}♥`) })}>♥</button></div>{color('plateCol', 'Plate color')}</>;
    if (tab === 'horn') return <Opts group="horn" of={HORNS} value={k.horn} label="Horn" onPick={(v) => { c.set({ horn: v }); c.honk(); }} />;
    return <div className="gx-named"><label className="gx-name"><Pic n="c-key" /><input key={s.car.id} defaultValue={s.car.name} maxLength={16} placeholder={carDef(s.car.model).name} aria-label="Name your car" autoComplete="off" onBlur={(e) => c.name(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label></div>;
  })();
  return <div className="gx gx-edit">
    {createPortal(<div className="gx-float"><button aria-pressed={s.inside} aria-label={s.inside ? 'Get out' : 'Sit in it'} onClick={() => c.sit()}><Pic n="cs-sit" /></button><button aria-label="Honk" onClick={() => c.honk()}><Pic n="c-horn" /></button>{open && <button aria-label="Roof" aria-pressed={k.down} onClick={() => { sfx.whoosh(); c.set({ down: !k.down }); }}><Pic n="cs-down" /></button>}<button aria-label="Wash it" onClick={() => c.wash()}><Pic n="c-wash" /></button></div>, host)}
    <div className="gx-head"><button className="deco-b" aria-label="Undo" disabled={!s.undo} onClick={() => c.undo()}><Pic n="d-undo" /></button><button className="gx-dice" onClick={() => c.surprise()}><Pic n="cs-dice" />Surprise me</button><button className="deco-done" onClick={() => { sfx.tap(); close(); }}>Done</button></div>
    <div className="gx-tabs" role="tablist" aria-label="What to change" ref={tabs}>{TABS.map(([t, n, pic]) => <button key={t} role="tab" aria-selected={t === tab} onClick={() => go(t)}><Pic n={pic} /><span>{n}</span></button>)}</div>
    <div className="gx-body">{body}</div>
  </div>;
}
const dark = (c: string): boolean => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 < 128;
const CANS = ['#ff7fa8', '#d9485f', '#ff9d6b', '#ffd36b', '#8fc7a4', '#2f7f73', '#8fd6e6', '#3d6ea5', '#9b86e8', '#5b3a6e', '#fff6ec', '#2b2838'];
/** Spraying and washing: the finger does the work on the car itself, the panel only holds the cans and shows how far she is. */
function Hand({ c, s }: { c: Bench; s: BenchState }): ReactNode {
  const wash = s.phase === 'wash'; const done = s.step === 'done'; const say = done ? (wash ? 'Sparkling!' : 'Gorgeous!') : s.step === 'foam' ? 'Rub on the foam' : s.step === 'rinse' ? 'Rinse it off' : 'Spray with your finger';
  return <div className="gx gx-hand"><div className="gx-say"><Pic n={done ? 'cs-look' : s.step === 'foam' ? 'c-wash' : s.step === 'rinse' ? 'cs-hose' : 'c-spray'} /><b>{say}</b></div>
    {wash ? <div className="gx-bar" role="progressbar" aria-valuenow={Math.round(s.share * 100)} aria-label="How far"><i style={{ width: `${(s.step === 'foam' ? s.share * 0.5 : done ? 1 : 0.5 + s.share * 0.5) * 100}%` }} /></div> : <><div className="gx-cans" role="radiogroup" aria-label="Paint">{CANS.map((q) => <button key={q} role="radio" aria-checked={q === s.can} aria-label={`Paint ${CANS.indexOf(q) + 1}`} onClick={() => { if (q !== s.can || done) c.spray(q); }}><i style={{ background: q }} /></button>)}</div><div className="gx-bar" role="progressbar" aria-valuenow={Math.round(s.share * 100)} aria-label="How far"><i style={{ width: `${s.share * 100}%`, background: s.can }} /></div></>}
    <div className="gx-row">{done ? <>{wash && <button className="soft" onClick={() => c.wash()}>Again</button>}<button className="gx-go" onClick={() => { sfx.pop(); c.edit(); }}>Done</button></> : <><button className="soft" onClick={() => { sfx.tap(); c.edit(); }}>Back</button><button className="soft" aria-label="Turn the car" onClick={() => c.turn()}><Pic n="d-turn" /></button><button className="soft" onClick={() => c.finish()}>Finish it</button></>}</div></div>;
}
