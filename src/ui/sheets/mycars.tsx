import { useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { carDef, MAX_CARS, myCar, type Car } from '../../game/cars';
import { regionOf } from '../../game/homes';
import { store, useSave } from '../../store';
import { drawCarsWith } from '../../view/carpic';
import { driveOff } from '../../world/setoff';
import { Pic, type SheetProps } from '../App';
import { CarPic } from '../CarPic';
import './garage.css';

/** All her cars: which one she drives today, names, and (after a clear question) giving one away. */
export default function MyCars({ w, close }: SheetProps): ReactNode {
  drawCarsWith(w.stage.renderer); const save = useSave(); const now = myCar(save); const [gone, setGone] = useState<Car | null>(null); const [naming, setNaming] = useState(''); const here = w.place?.def.id ?? ''; const away = regionOf(here) !== 'home'; const title = (c: Car): string => c.name || carDef(c.model).name; const driving = here === 'drive' || here === 'fr-drive' || here === 'it-drive';
  if (gone) return <div className="gx gx-my gx-ask" role="alertdialog" aria-label={`Give away ${title(gone)}?`}><CarPic model={gone.model} look={gone.look} /><b className="gx-big">Give away {title(gone)}?</b><p>You can't get it back.</p><div className="gx-row"><button className="soft" onClick={() => { sfx.drop(); store.dropCar(gone.id); setGone(null); }}>Give away</button><button className="gx-go" onClick={() => { sfx.tap(); setGone(null); }}>Keep it</button></div></div>;
  if (!save.cars.length) return <div className="gx gx-my gx-ask"><i className="gx-car wait"><Pic n="c-mini" /></i><b className="gx-big">Your first car is waiting</b><div className="gx-row"><button className="gx-go" onClick={() => { sfx.pop(); close(); void w.go('motors'); }}><Pic n="c-key" />See the cars</button></div></div>;
  return <div className="gx gx-my"><h2>My cars</h2><div className="gx-cars">{save.cars.map((c) => <div key={c.id} className={c.id === now?.id ? 'now' : ''}><button className="gx-pick" aria-pressed={c.id === now?.id} aria-label={`Drive ${title(c)} today`} onClick={() => { sfx.pop(); store.set({ car: c.id }); }}><CarPic model={c.model} look={c.look} />{c.id === now?.id && <em><Pic n="c-key" /></em>}</button>
    {naming === c.id ? <input autoFocus defaultValue={c.name} placeholder={carDef(c.model).name} maxLength={16} aria-label="Name" onBlur={(e) => { store.nameCar(c.id, e.target.value); setNaming(''); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /> : <button className="gx-label" aria-label={`Rename ${title(c)}`} onClick={() => { sfx.tap(); setNaming(c.id); }}>{title(c)}</button>}<button className="gx-bin" aria-label={`Give away ${title(c)}`} onClick={() => { sfx.tap(); setGone(c); }}><Pic n="ws-bin" /></button></div>)}
    {!away && save.cars.length < MAX_CARS && here !== 'motors' && <div className="new"><button className="gx-pick" onClick={() => { sfx.pop(); close(); void w.go('motors'); }}><i className="gx-plus">+</i><b>New car</b></button></div>}</div>
    {!driving && <div className="gx-row"><button className="gx-go" onClick={() => { sfx.pop(); close(); driveOff(w); }}><Pic n="c-drive" />Drive</button>{!away && here !== 'garage' && <button className="soft" onClick={() => { sfx.pop(); close(); void w.go('garage'); }}><Pic n="c-spray" />My garage</button>}</div>}</div>;
}
