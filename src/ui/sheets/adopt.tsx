import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { fitPet, KINDS, MAX_PETS, PET_NAMES, petPrice, type Pet, type PetKind } from '../../game/pets';
import { store, useSave } from '../../store';
import type { PetActor } from '../../world/pet';
import { Pic, type SheetProps } from '../App';
import { coatDot, COAT_NAMES } from '../petface';
import './pets.css';

/** What the pet shop hands over: which animals are here, and what to do with them. */
export interface AdoptProps { first: PetActor; all: () => PetActor[]; meet: (a: PetActor) => void; bye: () => void; home: (a: PetActor, made: Pet) => void }

export default function Adopt({ close, props }: SheetProps): ReactNode {
  const p = props as AdoptProps; const save = useSave(); const [a, setA] = useState(p.first); const [pet, setPet] = useState<Pet>(p.first.pet); const live = useRef(p); const K = KINDS[pet.kind]; const price = save.free ? 0 : petPrice(save.pets.length); const full = save.pets.length >= MAX_PETS; const poor = save.coins < price;
  useEffect(() => () => live.current.bye(), []);
  // The animal behind the panel changes as you choose.
  const change = (q: Partial<Pet>): void => { const n = { ...pet, ...q }; setPet(n); a.pet = n; if (q.name === undefined) { a.doll.dress(n); a.doll.joy = 1.5; sfx.pop(); } };
  const kind = (k: PetKind): void => { if (k === pet.kind) return; const l = p.all().filter((q) => q.pet.kind === k); const b = l.find((q) => !q.y && q.rest !== 'sleep') ?? l[0]; if (b) { setA(b); setPet(b.pet); p.meet(b); } };
  const go = (): void => { const id = `p${Date.now().toString(36)}`; const made = fitPet({ ...pet, id, name: pet.name.trim(), wear: ['collar:0'], along: true }); if (!made || full || poor) return; if (price) store.set({ coins: store.get().coins - price }); sfx.star(); a.sound(); p.home(a, made); close(); };
  const pick = (key: 'ear' | 'tail', l: string[], label: string): ReactNode => <><h3>{label}</h3><div className="petsets">{l.map((n, i) => <button key={n} aria-pressed={pet[key] === i} onClick={() => change({ [key]: i })}>{n}</button>)}</div></>;
  return <><h2>Meet {pet.name.trim() || 'a friend'}</h2><div className="opts">
    <div className="petacts" style={{ gridTemplateColumns: '1fr 1fr' }}><button aria-pressed={pet.kind === 'cat'} onClick={() => kind('cat')}><Pic n="petcat" />Cat</button><button aria-pressed={pet.kind === 'dog'} onClick={() => kind('dog')}><Pic n="petdog" />Dog</button></div>
    <div className="petname"><input type="text" aria-label="Pet's name" value={pet.name} maxLength={16} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder="Name" onChange={(e) => change({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /><button aria-label="Another name" onClick={() => { const l = PET_NAMES.filter((n) => n !== pet.name && !save.pets.some((q) => q.name === n)); change({ name: l[Math.floor(Math.random() * l.length)]! }); sfx.shuffle(); }}><Pic n="petdice" /></button></div>
    {full ? <div className="petbuy"><p>Your home is full of friends!</p></div> : <div className="petbuy">{poor && <p>You need {price - save.coins} more coins. Bath time earns some!</p>}<button className="done" disabled={poor} onClick={go}>{price ? <>Adopt <Pic n="coin" />{price}</> : 'Adopt'}</button></div>}
    <h3>Coat</h3><div className="dots">{K.coats.map((c, i) => <button key={c.id} aria-label={COAT_NAMES[c.id] ?? c.id} aria-pressed={pet.col === i} style={{ background: coatDot(pet.kind, i) }} onClick={() => change({ col: i })} />)}</div>
    {pick('ear', K.ears, 'Ears')}{pick('tail', K.tails, 'Tail')}
  </div></>;
}
