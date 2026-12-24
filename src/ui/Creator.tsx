import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { GAME_NAME } from '../config';
import { setSound, sfx } from '../audio/sfx';
import thumbs from '../data/thumbs.json';
import { choose, palettes, randomLook, SLIDE, START, TABS, type Item, type Key, type Look } from '../game/look';
import { MAX_PEOPLE } from '../game/save';
import { store, useSave } from '../store';
import type { Stage } from '../view/stage';
import { Studio } from '../view/studio';
import { icons } from './icons';

const Logo = ({ wide = false }: { wide?: boolean }): ReactNode => <img className={wide ? 'logo wide' : 'logo'} src={new URL('logo.svg', document.baseURI).href} alt={GAME_NAME} />;
const COLS = 10;
const at = thumbs as Record<string, number>;
const rows = Math.ceil(Object.keys(at).length / COLS);
export function pic(k: string): CSSProperties | undefined {
  const i = at[k];
  if (i === undefined) return undefined;
  return { backgroundImage: `url(${new URL('girl/thumbs.webp', document.baseURI).href})`, backgroundSize: `${COLS * 100}% ${rows * 100}%`, backgroundPosition: `${(i % COLS) / (COLS - 1) * 100}% ${Math.floor(i / COLS) / Math.max(1, rows - 1) * 100}%` };
}
/** The creator's stage is made once and kept, so coming back is instant. */
let kept: Promise<Studio> | null = null;
/** Also used by the salon for its close-ups. */
export const openStudio = (stage: Stage): Promise<Studio> => (kept ??= Studio.open(stage, store.look).catch((e: unknown) => { kept = null; throw e; }));
type Screen = 'edit' | 'name' | 'people';

export function Creator({ stage, onReady, play }: { stage: Stage; onReady: () => void; play: () => void }): ReactNode {
  const save = useSave();
  const me = save.people[save.cur]!;
  const [screen, setScreen] = useState<Screen>(save.made ? 'people' : 'edit');
  const [tab, setTab] = useState(0);
  const [sub, setSub] = useState<number[]>(TABS.map(() => 0));
  const [wait, setWait] = useState(false);
  const studio = useRef<Studio | null>(null);
  const asked = useRef(0);

  useEffect(() => {
    let on = true;
    void openStudio(stage).then((s) => { if (!on) return; studio.current = s; stage.show = s; void s.setLook(store.look); s.onPoke = sfx.giggle; s.focus(store.get().made ? 'body' : 'face'); s.cheer(8); onReady(); });
    return () => { on = false; };
  }, [stage, onReady]);
  useEffect(() => {
    const s = studio.current; if (!s) return;
    const n = ++asked.current; const slow = window.setTimeout(() => { if (n === asked.current) setWait(true); }, 250);
    s.setLook(me.look).catch(() => { /* no internet yet: keep the hair she has */ }).finally(() => { clearTimeout(slow); if (n === asked.current) setWait(false); });
  }, [me.look]);
  useEffect(() => setSound(save.sound), [save.sound]);

  const T = TABS[tab]!; const sec = T.sections[sub[tab]!]!;
  const zoom = screen === 'edit' ? sec.zoom : screen === 'name' ? 'hair' : 'body';
  useEffect(() => { studio.current?.focus(zoom); }, [zoom]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.scrollTo(0, 0); }, [tab, sub]);

  const put = (k: Key, v: number, drag = ''): void => store.wear(choose(store.look, k, v), drag);
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'text') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) store.redo(); else store.undo(); }
      if (!(e.target instanceof HTMLInputElement) && e.key === 'ArrowLeft') studio.current?.turn(-0.5);
      if (!(e.target instanceof HTMLInputElement) && e.key === 'ArrowRight') studio.current?.turn(0.5);
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  const mute = <button className="round" aria-label={save.sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { store.sound(!save.sound); }}>{save.sound ? icons.sound : icons.mute}</button>;

  if (screen === 'people') return <People mute={mute} studio={studio} play={play} edit={() => { sfx.pop(); setScreen('edit'); }} />;
  if (screen === 'name') return <NameHer first={me.name} back={() => { sfx.undo(); setScreen('edit'); }} done={(n) => { const p = studio.current?.photo(128, [0.64, 0.64, 1.25]) ?? ''; store.finish(n, p); sfx.sparkle(); setScreen('people'); studio.current?.twirl(); }} />;
  return <>
    <div className="bar top">
      <div className="grp">
        <button className="round" aria-label="Undo" disabled={!store.canUndo} onClick={() => { sfx.undo(); store.undo(); }}>{icons.undo}</button>
        <button className="round" aria-label="Redo" disabled={!store.canRedo} onClick={() => { sfx.pop(); store.redo(); }}>{icons.redo}</button>
      </div>
      <Logo wide />
      <div className="grp">{mute}<button className="done" onClick={() => { sfx.pop(); setScreen('name'); }}>Done</button></div>
    </div>
    {wait && <div className="busy" role="status" aria-label="Getting the hair ready" />}
    <button className="dice" aria-label="Surprise me" onClick={() => { sfx.shuffle(); studio.current?.cheer(6); store.wear(randomLook(store.look)); }}>{icons.dice}</button>
    <section className="panel" aria-label="Design your character">
      <nav>{TABS.map((t, i) => <button key={t.id} aria-pressed={i === tab} onClick={() => { sfx.tap(); setTab(i); }}>{icons[t.id]}<span>{t.label}</span></button>)}</nav>
      {T.sections.length > 1 && <div className="subs">{T.sections.map((s, i) => <button key={s.label} aria-pressed={i === sub[tab]} onClick={(e) => { sfx.tap(); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); setSub(sub.map((v, k) => (k === tab ? i : v))); }}>{s.label}</button>)}</div>}
      <div className="opts" ref={list}>{sec.items.map((it, i) => <Choice key={T.id + sec.label + i} it={it} look={me.look} put={put} />)}</div>
    </section>
  </>;
}

export function Choice({ it, look, put }: { it: Item; look: Look; put: (k: Key, v: number, drag?: string) => void }): ReactNode {
  if (it.t === 'set') return <div className="grid">{it.sets.map((q, i) => <button key={q.n} aria-pressed={Object.entries(q.l).every(([k, v]) => look[k as Key] === v)} onClick={() => { sfx.sparkle(); store.wear({ ...store.look, ...q.l }); }}><i style={pic(`${it.id}${i}`)} /><span>{q.n}</span></button>)}</div>;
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
        {save.people.length < MAX_PEOPLE && <button className="new" onClick={() => { sfx.shuffle(); store.add(randomLook(START)); edit(); }}><i>+</i><span>New</span></button>}
      </div>
    </section>
  </>;
}
