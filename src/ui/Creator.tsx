import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { GAME_NAME } from '../config';
import { setSound, sfx } from '../audio/sfx';
import thumbs from '../data/thumbs.json';
import { ownClothes, type Design } from '../game/design';
import { change, stylesIn, surprise } from '../game/closet';
import { choose, palettes, randomLook, SLIDE, START, TABS, type Item, type Key, type Look, type Section } from '../game/look';
import { bare, CLOTHES, isOwn, randomOutfit, START_OUTFIT, type Garment, type Outfit, type Slot } from '../game/outfit';
import { MAX_PEOPLE } from '../game/save';
import { store, useSave } from '../store';
import type { Stage } from '../view/stage';
import { Studio } from '../view/studio';
import { DesignButton, Designer } from './Designer';
import { drawWith } from '../view/wearpic';
import { icons } from './icons';
import { HaveCode } from './Online';
import { OwnTools, StylePicks, Wear, wearStyle } from './Wear';

const Logo = ({ wide = false }: { wide?: boolean }): ReactNode => <img className={wide ? 'logo wide' : 'logo'} src={new URL('logo.svg', document.baseURI).href} alt={GAME_NAME} />;
const COLS = 10;
const at = thumbs as Record<string, number>;
const rows = Math.ceil(Object.keys(at).length / COLS);
export function pic(k: string): CSSProperties | undefined {
  const i = at[k];
  if (i === undefined) return undefined;
  return { backgroundImage: `url(${new URL('girl/thumbs.webp', document.baseURI).href})`, backgroundSize: `${COLS * 100}% ${rows * 100}%`, backgroundPosition: `${(i % COLS) / (COLS - 1) * 100}% ${Math.floor(i / COLS) / Math.max(1, rows - 1) * 100}%` };
}
/** Clothes she owns. The wardrobe at home has the same things, sorted by style. */
const RAILS: { label: string; slots: Slot[] }[] = [{ label: 'Tops', slots: ['top'] }, { label: 'Bottoms', slots: ['bottom'] }, { label: 'Dresses', slots: ['dress'] }, { label: 'Shoes', slots: ['shoes'] }, { label: 'Extras', slots: ['coat', 'clip', 'bag', 'hat', 'glasses', 'jewelry'] }];
interface Shown extends Section { slots?: Slot[] }
// The first clothes had only colors. Those choices stay in creator.json so old saves still fit, but real clothes take their place here.
export const PAGES: { id: string; label: string; sections: Shown[] }[] = TABS.map((t) => (t.id === 'outfit' ? { ...t, sections: [...RAILS.map((r): Shown => ({ ...r, zoom: 'body', items: [] })), ...t.sections.filter((s) => s.label === 'Hair ties')] } : t));
/** The creator's stage is made once and kept, so coming back is instant. */
let kept: Promise<Studio> | null = null;
/** Also used by the salon for its close-ups. */
export const openStudio = (stage: Stage): Promise<Studio> => (kept ??= Studio.open(stage, store.look, store.me.outfit).catch((e: unknown) => { kept = null; throw e; }));
/** The small picture of someone on the buttons. */
export const PORTRAIT: [number, [number, number, number]] = [128, [0.64, 0.64, 1.33]];
/** The girl everyone starts with, in her own clothes. */
const original = (l: Look, o: Outfit): boolean => (Object.keys(START) as Key[]).every((k) => l[k] === START[k]) && (Object.keys({ ...o, ...START_OUTFIT }) as Slot[]).every((k) => o[k]?.id === START_OUTFIT[k]?.id && o[k]?.col === START_OUTFIT[k]?.col);
type Screen = 'edit' | 'name' | 'people';

export function Creator({ stage, onReady, play }: { stage: Stage; onReady: () => void; play: () => void }): ReactNode {
  drawWith(stage.renderer); const save = useSave();
  const me = save.people[save.cur]!;
  const [screen, setScreen] = useState<Screen>(save.made ? 'people' : 'edit');
  const [tab, setTab] = useState(0);
  const [sub, setSub] = useState<number[]>(PAGES.map(() => 0));
  const [wait, setWait] = useState(false);
  const studio = useRef<Studio | null>(null);
  const asked = useRef(0);
  const [style, setStyle] = useState('');
  const [making, setMaking] = useState<{ edit?: Design } | null>(null); const drawing = useRef(false); drawing.current = !!making;

  useEffect(() => {
    let on = true;
    void openStudio(stage).then((s) => { if (!on) return; studio.current = s; stage.show = s; void s.setLook(store.look, store.me.outfit); s.onPoke = sfx.giggle; s.focus(store.get().made ? 'body' : 'face'); s.cheer(8); onReady(); });
    return () => { on = false; };
  }, [stage, onReady]);
  const T = PAGES[tab]!; const sec = T.sections[sub[tab]!]!;
  const zoom = screen === 'edit' ? sec.zoom : screen === 'name' ? 'hair' : 'body';
  const near = zoom === 'face' || zoom === 'eyes' || (screen === 'edit' && zoom === 'hair'); // a hat would hide what she is choosing
  useEffect(() => {
    const s = studio.current; if (!s) return;
    const n = ++asked.current; const slow = window.setTimeout(() => { if (n === asked.current) setWait(true); }, 250);
    s.setLook(me.look, near ? bare(me.outfit) : me.outfit).then(() => { if (n === asked.current && screen === 'people') store.picture(s.photo(...PORTRAIT)); }).catch(() => { /* no internet yet: keep the hair she has */ }).finally(() => { clearTimeout(slow); if (n === asked.current) setWait(false); });
  }, [me.look, me.outfit, near, screen]);
  useEffect(() => setSound(save.sound), [save.sound]);

  useEffect(() => { studio.current?.focus(zoom); }, [zoom]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.scrollTo(0, 0); }, [tab, sub]);

  const put = (k: Key, v: number, drag = ''): void => store.wear(choose(store.look, k, v), drag);
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'text') return;
      if (!drawing.current && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) store.redo(); else store.undo(); }
      if ((e.target as HTMLElement).role === 'slider') return; if (!(e.target instanceof HTMLInputElement) && e.key === 'ArrowLeft') studio.current?.turn(-0.5);
      if (!(e.target instanceof HTMLInputElement) && e.key === 'ArrowRight') studio.current?.turn(0.5);
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  const mute = <button className="round" aria-label={save.sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { store.sound(!save.sound); }}>{save.sound ? icons.sound : icons.mute}</button>;

  if (screen === 'people') return <People mute={mute} studio={studio} play={play} edit={() => { sfx.pop(); setScreen('edit'); }} />;
  if (screen === 'name') return <NameHer first={me.name} back={() => { sfx.undo(); setScreen('edit'); }} done={(n) => { const p = studio.current?.photo(...PORTRAIT) ?? ''; store.finish(n, p); sfx.sparkle(); setScreen('people'); studio.current?.twirl(); }} />;
  if (making) return <section className="panel" aria-label="Design your own"><Designer slot={sec.slots?.[0]} now={me.outfit} edit={making.edit} turn={(by) => studio.current?.turn(by * Math.PI / 180)}
    show={(s, x) => { const o = change(me.outfit, s, x); if (s === 'top' || s === 'dress' || s === 'bottom') delete o.coat; return studio.current?.setLook(me.look, o) ?? Promise.resolve(); }}
    made={(d, g) => { const o = change(store.me.outfit, g.slot, { id: d.id, col: 0 }); if (g.slot === 'top' || g.slot === 'dress') delete o.coat; store.wear(store.look, '', o); void studio.current?.setLook(store.look, o); studio.current?.cheer(8); }}
    back={() => { setMaking(null); void studio.current?.setLook(store.look, store.me.outfit); }} /></section>;
  return <>
    <div className="bar top">
      <div className="grp">
        <button className="round" aria-label="Undo" disabled={!store.canUndo} onClick={() => { sfx.undo(); store.undo(); }}>{icons.undo}</button>
        <button className="round" aria-label="Redo" disabled={!store.canRedo} onClick={() => { sfx.pop(); store.redo(); }}>{icons.redo}</button>
      </div>
      <div className="grp">{mute}<button className="done" onClick={() => { sfx.pop(); setScreen('name'); }}>Done</button></div>
    </div>
    {!save.made && <HaveCode />}
    {wait && <div className="busy" role="status" aria-label="Getting the hair ready" />}
    <button className="dice" aria-label="Surprise me" onClick={() => { sfx.shuffle(); studio.current?.cheer(6); if (sec.slots && style) { store.wear(store.look, '', surprise(ownedNow(), { style, season: save.season })); return; } store.wear(randomLook(store.look), '', randomOutfit()); }}>{icons.dice}</button>
    {!original(me.look, me.outfit) && <button className="her" title="Back to the original girl" onClick={() => { sfx.sparkle(); studio.current?.twirl(); store.wear({ ...START }, '', { ...START_OUTFIT }); }}><img src={new URL('girl/her.webp', document.baseURI).href} alt="" /><span>Original</span></button>}
    <section className="panel" aria-label="Design your character">
      <nav>{PAGES.map((t, i) => <button key={t.id} aria-pressed={i === tab} onClick={() => { sfx.tap(); setTab(i); }}>{icons[t.id]}<span>{t.label}</span></button>)}</nav>
      {T.sections.length > 1 && <div className="subs">{T.sections.map((s, i) => <button key={s.label} aria-pressed={i === sub[tab]} onClick={(e) => { sfx.tap(); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); setSub(sub.map((v, k) => (k === tab ? i : v))); }}>{s.label}</button>)}</div>}
      <div className="opts" ref={list}>{sec.slots && <Rail slots={sec.slots} make={setMaking} style={style} setStyle={setStyle} />}{sec.items.map((it, i) => <Choice key={T.id + sec.label + i} it={it} look={me.look} put={put} />)}</div>
    </section>
  </>;
}

const ownedNow = (): Garment[] => [...ownClothes(store.get().designs), ...CLOTHES.filter((g) => store.has(g.id, g.price))];
/** Everything she owns for one part of her, then its colors. */
function Rail({ slots, make, style, setStyle }: { style: string; setStyle: (s: string) => void; slots: Slot[]; make: (m: { edit?: Design }) => void }): ReactNode {
  const save = useSave(); const o = save.people[save.cur]!.outfit; const all = [...ownClothes(save.designs), ...CLOTHES].filter((g) => slots.includes(g.slot) && (o[g.slot]?.id === g.id || store.has(g.id, g.price))); const looks = stylesIn(all); const picked = looks.some((s) => s.id === style); const list = picked ? all.filter((g) => g.styles.includes(style)) : all; const own = save.designs.filter((d) => list.some((g) => g.id === d.id && o[g.slot]?.id === g.id));
  const put = (g: Garment, col: number): void => { sfx.pop(); store.dress(g.slot, { id: g.id, col }, true); };
  // Extras, and a dress, come off with a second tap.
  const off = (g: Garment): boolean => g.slot !== 'top' && g.slot !== 'bottom' && g.slot !== 'shoes';
  const on = list.filter((g) => o[g.slot]?.id === g.id && g.cols.length > 1);
  return <><div className="rail-top"><DesignButton go={() => make({})} />{looks.length > 1 && <><button aria-pressed={!picked} onClick={() => { sfx.tap(); setStyle(''); }}>All</button><StylePicks list={looks} on={style} pick={(s) => { sfx.tap(); setStyle(s); }} /></>}</div>{own.map((d) => <OwnTools key={d.id} name={d.name} edit={() => make({ edit: d })} remove={() => store.dropDesign(d.id)} />)}<div className="grid">{list.map((g) => { const has = o[g.slot]?.id === g.id; return <button key={g.id} aria-pressed={has} onClick={() => { if (!has) put(g, 0); else if (off(g)) { sfx.tap(); store.dress(g.slot, null, true); } }}>{isOwn(g.id) ? <Wear g={g} /> : <i style={wearStyle(g.id)} />}<span>{g.name}</span></button>; })}</div>
    {on.map((g) => <div key={g.id}>{on.length > 1 && <h3>{g.name}</h3>}<div className="dots">{g.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={o[g.slot]!.col === i} style={{ background: c[1] ? `linear-gradient(135deg,${c[0]} 62%,${c[1]} 62%)` : c[0] }} onClick={() => { put(g, i); }} />)}</div></div>)}</>;
}

export function Choice({ it, look, put, many = (l) => store.wear({ ...store.look, ...l }) }: { it: Item; look: Look; put: (k: Key, v: number, drag?: string) => void; /** Several at once, for a whole make-up look. */ many?: (l: Partial<Look>) => void }): ReactNode {
  if (it.t === 'set') return <div className="grid">{it.sets.map((q, i) => <button key={q.n} aria-pressed={Object.entries(q.l).every(([k, v]) => look[k as Key] === v)} onClick={() => { sfx.sparkle(); many(q.l); }}><i style={pic(`${it.id}${i}`)} /><span>{q.n}</span></button>)}</div>;
  if (it.t === 'head') return <h3>{it.label}</h3>;
  if (it.t === 'pick') return <div className="grid">{it.names.map((n, i) => {
    const p = pic(`${it.k}${i}`);
    return <button key={n} aria-pressed={look[it.k] === i} onClick={() => { sfx.pop(); put(it.k, i); }}><i style={p} className={p ? '' : 'blank'} /><span>{n}</span></button>;
  })}</div>;
  if (it.t === 'col') return <>{it.label && <h3>{it.label}</h3>}<div className="dots">
    {it.none && <button className="auto" aria-pressed={look[it.k] === -1} onClick={() => { sfx.tap(); put(it.k, -1); }}>{it.none}</button>}
    {palettes[it.pal].map((c, i) => <button key={c} aria-label={`Color ${i + 1}`} aria-pressed={look[it.k] === i} style={{ background: c }} onClick={() => { sfx.tap(); put(it.k, i); }} />)}
  </div></>;
  const v = look[it.k];
  return <label className="slide"><b>{it.label}</b><span>{it.lo}</span>
    <input type="range" min={-SLIDE} max={SLIDE} step={1} value={v} aria-label={it.label} onChange={(e) => put(it.k, +e.target.value, it.k)} onPointerUp={() => { store.endDrag(); sfx.tap(); }} onBlur={() => store.endDrag()} />
    <span>{it.hi}</span></label>;
}

function NameHer({ first, back, done }: { first: string; back: () => void; done: (n: string) => void }): ReactNode {
  const [n, setN] = useState(first);
  return <form className="card" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); done(n); }}>
    <label htmlFor="name">What’s her name?</label>
    <input id="name" type="text" value={n} maxLength={16} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder="Type a name" onChange={(e) => setN(e.target.value)} />
    <div className="row"><button type="button" className="soft" onClick={back}>Back</button><button className="done">{n.trim() ? 'That’s her!' : 'Skip'}</button></div>
  </form>;
}

function People({ mute, studio, edit, play }: { mute: ReactNode; studio: { current: Studio | null }; edit: () => void; play: () => void }): ReactNode {
  const save = useSave(); const me = save.people[save.cur]!;
  const [sure, setSure] = useState(false);
  return <>
    <div className="bar top"><Logo /><div className="grp">{mute}</div></div>
    <section className="panel people" aria-label="Your characters">
      <h2>{me.name || 'Your character'}</h2>
      <div className="row">
        <button className="done" onClick={play}>Play</button>
        <button className="soft" onClick={edit}>Change her look</button>
        <button className="soft" onClick={() => { sfx.sparkle(); studio.current?.twirl(); }}>Twirl</button>
        {save.people.length > 1 && <button className="soft" onClick={() => { sfx.tap(); setSure(true); }}>Remove</button>}
      </div>
      {sure && <div className="row ask" role="alertdialog" aria-label="Remove this character?"><b>Remove {me.name || 'this character'} for good?</b><button className="soft" onClick={() => setSure(false)}>Keep</button><button className="done" onClick={() => { sfx.undo(); setSure(false); store.remove(save.cur); }}>Remove</button></div>}
      <div className="cast">
        {save.people.map((p, i) => <button key={i} aria-pressed={i === save.cur} onClick={() => { sfx.pop(); setSure(false); store.show(i); studio.current?.cheer(4); }}>{p.pic ? <img src={p.pic} alt="" /> : <i />}<span>{p.name || 'No name'}</span></button>)}
        {save.people.length < MAX_PEOPLE && <button className="new" onClick={() => { sfx.sparkle(); store.add({ ...START }, { ...START_OUTFIT }); edit(); }}><i>+</i><span>New</span></button>}
      </div>
    </section>
  </>;
}
