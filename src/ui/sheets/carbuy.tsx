import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../../audio/sfx';
import { CARS, MAX_CARS, type CarLook } from '../../game/cars';
import { missing } from '../../game/carlooks';
import type { Dealer } from '../../places/motors';
import { store, useSave } from '../../store';
import { Pic, type SheetProps } from '../App';
import './garage.css';

/** Two colors in one round button. */
export const Duo = ({ k }: { k: Pick<CarLook, 'a' | 'b'> }): ReactNode => <i className="gx-duo" style={{ background: `linear-gradient(135deg,${k.a} 0 58%,${k.b} 58%)` }} />;
/** Buying a car: the turntable above shows it for real, this panel says what it is and what it costs. */
export default function CarBuy({ w, close, props }: SheetProps): ReactNode {
  const c = props as Dealer | undefined; useEffect(() => { if (!c) close(); return () => c?.stop(); }, [c, close]); return c ? <Inside c={c} w={w} close={close} /> : null;
}
function Inside({ c, w, close }: { c: Dealer; w: SheetProps['w']; close: () => void }): ReactNode {
  const s = useSyncExternalStore(c.sub, c.get); const save = useSave(); const d = CARS[s.i]!; const less = missing(d.price, save); const full = save.cars.length >= MAX_CARS; const strip = useRef<HTMLDivElement>(null); const from = useRef<number | null>(null); const host = w.stage.canvas.parentElement!; const [name, setName] = useState('');
  useEffect(() => { strip.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [s.i]);
  useEffect(() => { const key = (e: KeyboardEvent): void => { if (e.target instanceof HTMLInputElement) return; if (e.key === 'ArrowLeft') c.go(c.get().i - 1); if (e.key === 'ArrowRight') c.go(c.get().i + 1); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [c]);
  if (s.phase === 'keys' && s.car) { const car = s.car; const keep = (): void => { if (name.trim()) store.nameCar(car.id, name); }; return <div className="gx gx-yours"><b className="gx-big">It's yours!</b>
    <label className="gx-name"><Pic n="c-key" /><input value={name} maxLength={16} placeholder={d.name} aria-label="Name your car" autoComplete="off" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} onBlur={keep} /></label>
    <div className="gx-row"><button className="gx-go" onClick={() => { keep(); close(); c.ride(); }}><Pic n="c-drive" />Drive</button><button className="soft" onClick={() => { keep(); close(); c.home(); }}><Pic n="c-spray" />Customize</button><button className="soft" onClick={() => { keep(); sfx.tap(); setName(''); c.more(); }}>More</button></div></div>; }
  const swipe = { onPointerDown: (e: React.PointerEvent): void => { from.current = e.clientX; }, onPointerUp: (e: React.PointerEvent): void => { const f = from.current; from.current = null; if (f === null) return; const x = e.clientX - f; if (Math.abs(x) > 36) c.go(s.i + (x < 0 ? 1 : -1)); }, onPointerCancel: (): void => { from.current = null; } };
  return <div className="gx">
    {createPortal(<div className="gx-float"><button aria-pressed={s.inside} aria-label={s.inside ? 'Get out' : 'Sit in it'} onClick={() => c.sit()}><Pic n="cs-sit" /></button><button aria-label="Honk" onClick={() => c.honk()}><Pic n="c-horn" /></button>{d.open && <button aria-label="Roof" aria-pressed={s.looks[s.c]!.down} onClick={() => c.roof()}><Pic n="cs-down" /></button>}</div>, host)}
    <div className="gx-title" {...swipe}><button className="gx-turn" aria-label="Car before" onClick={() => c.go(s.i - 1)}><Pic n="fp-left" /></button><div aria-live="polite"><b>{d.name}</b><span>{d.text}</span></div><button className="gx-turn flip" aria-label="Next car" onClick={() => c.go(s.i + 1)}><Pic n="fp-left" /></button></div>
    <div className="gx-facts"><div className="gx-shades" role="radiogroup" aria-label="Color">{s.looks.map((k, i) => <button key={k.a} role="radio" aria-checked={i === s.c} aria-label={`Color ${i + 1}`} onClick={() => c.color(i)}><Duo k={k} /></button>)}</div><span className="gx-seats" aria-label={`${d.seats} seats`}>{d.seats > 5 ? <><Pic n="cs-inside" /><b>{d.seats}</b></> : Array.from({ length: d.seats }, (_, i) => <Pic key={i} n="cs-inside" />)}</span></div>
    <div className="gx-strip" ref={strip}>{CARS.map((q, i) => <button key={q.id} aria-pressed={i === s.i} aria-label={q.name} onClick={() => c.go(i)}><Pic n={q.icon} />{save.cars.some((x) => x.model === q.id) && <i><Pic n="c-key" /></i>}</button>)}</div>
    <div className="gx-row"><button className="soft" onClick={() => { close(); c.drive(); }}><Pic n="c-drive" />Try it</button>{full ? <button className="soft" onClick={() => { close(); c.home(); }}>Garage is full</button> : <button className={less ? 'gx-go wait' : 'gx-go'} onClick={() => c.buy()}>{save.free ? <><Pic n="c-key" />It's free</> : less ? <><span className="gx-save" style={{ '--k': Math.min(1, save.coins / d.price) } as React.CSSProperties} /><Pic n="coin" />{less} more to go</> : <>Buy<em><Pic n="coin" />{d.price}</em></>}</button>}{less > 0 && !full && <span className="gx-price"><Pic n="coin" />{d.price}</span>}</div>
  </div>;
}
