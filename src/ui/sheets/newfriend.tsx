import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { VIBE } from '../../game/friends';
import { choose, randomLook, START, type Key, type Look } from '../../game/look';
import { CLOTHES, fitOutfit, randomOutfit, START_OUTFIT, wear, type Garment, type Outfit } from '../../game/outfit';
import { ownClothes } from '../../game/design';
import { MAX_PALS, nextPal, VIBES, type Vibe } from '../../game/social';
import { store, useSave } from '../../store';
import type { SheetProps } from '../App';
import { Pic } from '../App';
import { Avatar } from '../avatar';
import { Choice, PAGES } from '../Creator';
import { icons } from '../icons';
import { Over, useCloseUp } from '../salon';
import { Wear } from '../Wear';
import './newfriend.css';

/** Someone new for the town, in the same creator she was made in: a face, hair, clothes, then a name and what they are like. `edit` changes a friend she made before. */
export default function NewFriend({ w, close, props }: SheetProps): ReactNode {
  const save = useSave(); const id = (props as { edit?: string } | undefined)?.edit ?? ''; const old = save.pals.find((p) => p.id === id); const first = useMemo(() => ({ look: old?.look ?? randomLook({ ...START }), outfit: old?.outfit ?? randomOutfit() }), []); // eslint-disable-line
  const [look, setLook] = useState<Look>(first.look); const [outfit, setOutfit] = useState<Outfit>(first.outfit); const [name, setName] = useState(old?.name ?? ''); const [vibe, setVibe] = useState<Vibe>(old?.vibe ?? VIBES[Math.floor(Math.random() * VIBES.length)]!);
  const [step, setStep] = useState<'look' | 'who'>('look'); const [tab, setTab] = useState(0); const [sub, setSub] = useState(0); const T = PAGES[tab]!; const sec = T.sections[sub] ?? T.sections[0]!; const body = step === 'who' || sec.zoom === 'body';
  const { studio, wait, ready } = useCloseUp(w, look, step === 'who' ? 'body' : sec.zoom, outfit, body); const list = useRef<HTMLDivElement>(null); useEffect(() => { list.current?.scrollTo(0, 0); }, [tab, sub, step]);
  const put = (k: Key, v: number): void => setLook((l) => choose(l, k, v)); const dress = (g: Garment, col: number | null): void => { sfx.pop(); setOutfit((o) => wear(o, g.slot, col === null ? null : { id: g.id, col })); };
  const surprise = (): void => { sfx.shuffle(); setLook(randomLook({ ...START })); setOutfit(randomOutfit()); setVibe(VIBES[Math.floor(Math.random() * VIBES.length)]!); studio.current?.cheer(6); };
  const done = (): void => {
    const s = store.get(); const at = old?.id ?? nextPal(s.pals); if (!old && s.pals.length >= MAX_PALS) { close(); return; } const pal = { id: at, name: name.trim().slice(0, 16), look, outfit: fitOutfit(outfit), vibe };
    store.set({ pals: old ? s.pals.map((p) => (p.id === at ? pal : p)) : [...s.pals, pal], friends: { ...s.friends, [at]: s.friends[at] ?? 1 } }); sfx.star(); close(); if (old) void w.life.redress(at); else w.life.met(at);
  };
  const rail = sec.slots ? [...ownClothes(save.designs), ...CLOTHES].filter((g) => sec.slots!.includes(g.slot) && (outfit[g.slot]?.id === g.id || store.has(g.id, g.price))) : []; const must = (g: Garment): boolean => g.slot === 'top' || g.slot === 'bottom' || g.slot === 'shoes';
  return <div className="nf">
    <Over>{(wait || !ready) && <div className="busy" role="status" aria-label="Getting ready" />}{step === 'look' && <div className="nf-bar"><button className="dice nf-dice" aria-label="Surprise me" onClick={surprise}>{icons.dice}</button><button className="done" onClick={() => { sfx.pop(); setStep('who'); studio.current?.twirl(); }}>Next</button></div>}</Over>
    {step === 'who' ? <><h2>What are they like?</h2><div className="opts nf-who" ref={list}>
      <div className="nf-vibes" role="group" aria-label="What are they like?">{VIBES.map((v) => <button key={v} aria-pressed={v === vibe} onClick={() => { sfx.pop(); setVibe(v); studio.current?.cheer(3); }}><Pic n={VIBE[v].pic} /><b>{VIBE[v].text}</b></button>)}</div>
      <form className="nf-name" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}><Pic n="s-tag" /><input type="text" value={name} maxLength={16} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder="A name, if you like" aria-label="Name" onChange={(e) => setName(e.target.value)} /></form>
    </div><div className="row nf-end"><button className="soft" onClick={() => { sfx.tap(); setStep('look'); }}>Back</button><button className="done" onClick={done}>{old ? 'Done' : 'Hello!'}</button></div></>
      : <><div className="nf-from" role="group" aria-label="Start from"><button aria-label="Start fresh" onClick={() => { sfx.sparkle(); setLook({ ...START }); setOutfit({ ...START_OUTFIT }); }}><Pic n="fr-add" /></button>{save.people.map((p, i) => <button key={i} aria-label={p.name ? `Start from ${p.name}` : 'Start from this character'} onClick={() => { sfx.sparkle(); setLook({ ...p.look }); setOutfit({ ...p.outfit }); if (!name) setName(p.name); }}>{p.pic ? <img src={p.pic} alt="" /> : <Avatar look={p.look} size={46} />}</button>)}</div>
        <nav>{PAGES.map((t, i) => <button key={t.id} aria-pressed={i === tab} onClick={() => { sfx.tap(); setTab(i); setSub(0); }}>{icons[t.id]}<span>{t.label}</span></button>)}</nav>
        {T.sections.length > 1 && <div className="subs">{T.sections.map((q, i) => <button key={q.label} aria-pressed={i === sub} onClick={(e) => { sfx.tap(); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); setSub(i); }}>{q.label}</button>)}</div>}
        <div className="opts" ref={list}>{sec.slots && <div className="grid">{rail.map((g) => { const on = outfit[g.slot]?.id === g.id; return <button key={g.id} aria-pressed={on} onClick={() => { if (!on) dress(g, 0); else if (!must(g)) dress(g, null); }}><Wear g={g} /><span>{g.name}</span></button>; })}</div>}
          {rail.filter((g) => outfit[g.slot]?.id === g.id && g.cols.length > 1).map((g) => <div key={g.id} className="dots">{g.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={outfit[g.slot]!.col === i} style={{ background: c[1] ? `linear-gradient(135deg,${c[0]} 62%,${c[1]} 62%)` : c[0] }} onClick={() => dress(g, i)} />)}</div>)}
          {sec.items.map((it, i) => <Choice key={T.id + sec.label + i} it={it} look={look} put={put} many={(l) => setLook((q) => ({ ...q, ...l }) as Look)} />)}</div></>}
  </div>;
}
