import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { sfx } from '../../audio/sfx';
import { putOn, splitWear, takeAlong, WEAR, type Pet } from '../../game/pets';
import { store, useSave } from '../../store';
import { wearPic } from '../petwear';
import { Pic, type SheetProps } from '../App';
import { PetFace } from '../petface';
import './pets.css';

const owned = (id: string, price: number): boolean => store.has(`pet-${id}`, price);
/** Her cats and dogs: what they wear, what they are called, and who comes along. */
export default function PetsSheet({ w, close, props }: SheetProps): ReactNode {
  const save = useSave(); const [id, setId] = useState(typeof props === 'string' ? props : (save.pets.find((q) => q.along) ?? save.pets[0])?.id ?? ''); const [pick, setPick] = useState<string | null>(null); const pet = save.pets.find((q) => q.id === id) ?? save.pets[0]; const actor = pet && w.pets.mine.find((a) => a.pet.id === pet.id); const here = useRef(w);
  const put = (patch: Partial<Pet>): void => { if (pet) store.set({ pets: store.get().pets.map((q) => (q.id === pet.id ? { ...q, ...patch } : q)) }); };
  // Look at the chosen pet, if it is here.
  useEffect(() => { const w0 = here.current; if (!actor) { w0.focus = null; return; } w0.pets.hold = true; actor.stop(); actor.rest = 'sit'; if (!w0.me.sitting) actor.face(actor.x + 0.2, actor.z + 1); w0.focus = { at: new THREE.Vector3(actor.x, actor.h + 0.27, actor.z), tall: 1.15, wide: 1.0, pitch: 10 }; const see = setTimeout(() => actor.doll.lookAt(w0.cam.position), 700); return () => { clearTimeout(see); w0.focus = null; w0.pets.hold = false; }; }, [actor]);
  // Try things on before buying: only the drawing changes.
  const item = pick ? splitWear(pick) : null; const trying = !!item && !owned(item[0].id, item[0].price);
  useEffect(() => { if (!actor || !pet) return; actor.doll.dress(trying && pick && !pet.wear.includes(pick) ? { ...pet, wear: putOn(pet.wear, pick) } : pet); return () => { const q = store.get().pets.find((x) => x.id === pet.id); if (q && w.pets.all.includes(actor)) actor.doll.dress(q); }; }, [actor, pet, pick, trying, w]);
  if (!pet) return <><h2>Your pets</h2><div className="opts"><div className="petnone"><Pic n="petcat" /><p>{w.place?.def.id === 'petshop' ? 'Adopt a friend first. They are waiting on the rug!' : 'A new friend is waiting at the pet shop.'}</p><button className="done" onClick={() => { sfx.pop(); close(); if (w.place?.def.id === 'petshop') w.use('adopt'); else void w.go('petshop'); }}>{w.place?.def.id === 'petshop' ? 'Say hello' : 'Go there'}</button></div></div></>;
  const on = pet.wear.map((x) => splitWear(x)).filter((x) => !!x); const tap = (wid: string): void => {
    const g = WEAR.find((x) => x.id === wid)!; const now = pet.wear.find((x) => x.startsWith(`${wid}:`)); const next = now ?? `${wid}:0`;
    if (!owned(wid, g.price)) { sfx.tap(); setPick(pick?.startsWith(`${wid}:`) ? null : next); return; } if (now) { sfx.drop(); put({ wear: putOn(pet.wear, now) }); setPick(null); } else { sfx.pick(); put({ wear: putOn(pet.wear, next) }); setPick(next); if (actor) actor.doll.joy = 2; }
  };
  const buy = (): void => { if (!item || !pick) return; if (store.buy(`pet-${item[0].id}`, item[0].price)) { sfx.coin(); put({ wear: pet.wear.includes(pick) ? pet.wear : putOn(pet.wear, pick) }); if (actor) { actor.doll.joy = 3; w.pets.burst(actor.top, 'heart', 4); } } };
  const shown = item ?? null; const leave = (f: () => void): void => { close(); setTimeout(f, 60); };
  return <><h2>{pet.name || (pet.kind === 'cat' ? 'Your cat' : 'Your dog')}</h2><div className="opts">
    {save.pets.length > 1 && <div className="petrow">{save.pets.map((q) => <button key={q.id} aria-pressed={q.id === pet.id} onClick={() => { sfx.pop(); setPick(null); setId(q.id); }}><PetFace pet={q} /><span>{q.name || (q.kind === 'cat' ? 'Cat' : 'Dog')}</span><em><Pic n={q.along ? 'petwalk' : 'pethome'} /></em></button>)}</div>}
    <button className="switch" role="switch" aria-checked={pet.along} onClick={() => { sfx.tap(); store.set({ pets: takeAlong(store.get().pets, pet.id, !pet.along) }); }}><b>{pet.along ? 'Comes with you' : 'Naps at home'}</b><i /></button>
    {actor && <div className="petacts" style={{ gridTemplateColumns: '1fr 1fr' }}><button onClick={() => { sfx.pop(); leave(() => w.pets.brush(actor)); }}><Pic n="petbrush" />Brush</button><button onClick={() => { sfx.pop(); leave(() => w.pets.feed(actor)); }}><Pic n="pettreat" />Treat</button></div>}
    <h3>Dress up</h3><div className="grid petwear">{WEAR.map((g) => { const wearing = on.find((x) => x[0].id === g.id); const col = (pick?.startsWith(`${g.id}:`) ? splitWear(pick)?.[1] : wearing?.[1]) ?? 0; return <button key={g.id} aria-pressed={!!wearing || (trying && item[0].id === g.id)} onClick={() => tap(g.id)}><i dangerouslySetInnerHTML={{ __html: wearPic(g.id, g.cols[col]!) }} /><span>{g.name}</span>{!owned(g.id, g.price) && <span className="tag"><Pic n="coin" />{g.price}</span>}</button>; })}</div>
    {shown && <><div className="dots">{shown[0].cols.map((c, i) => { const key = `${shown[0].id}:${i}`; return <button key={key} aria-label={`Color ${i + 1}`} aria-pressed={pick === key} style={{ background: c[1] ? `linear-gradient(135deg,${c[0]} 62%,${c[1]} 0)` : c[0] }} onClick={() => { sfx.pop(); setPick(key); if (!trying && !pet.wear.includes(key)) put({ wear: putOn(pet.wear, key) }); }} />; })}</div>
      {trying && <div className="petbuy">{save.coins < shown[0].price && <p>You need {shown[0].price - save.coins} more coins.</p>}<button className="done" disabled={save.coins < shown[0].price} onClick={buy}>Buy <Pic n="coin" />{shown[0].price}</button></div>}</>}
    <h3>Name</h3><div className="petname"><input type="text" aria-label="Pet's name" value={pet.name} maxLength={16} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder="Name" onChange={(e) => put({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></div>
  </div></>;
}
