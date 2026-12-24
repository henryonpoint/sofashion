import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { change, same, settle, SLOTS, Steps, surprise, total, unpaid, worn, type Has } from '../game/closet';
import type { Look } from '../game/look';
import { CLOTHES, garment, type Garment, type Outfit, type Slot, type Worn } from '../game/outfit';
import { MAX_OUTFITS } from '../game/save';
import { store, useSave } from '../store';
import type { Person } from '../world/person';
import type { World } from '../world/world';
import { Pic } from './App';
import { wearArt } from './art/clothes';
import { icons } from './icons';
import './Closet.css';

const COLS = 10;
const sheet = Object.values(import.meta.glob<Record<string, number>>('../data/clothes-thumbs.json', { eager: true, import: 'default' }))[0] ?? {};
const rows = Math.max(1, Math.ceil((Math.max(-1, ...Object.values(sheet)) + 1) / COLS));
/** A garment's picture: the real one if there is one and it is worn in its first colour, otherwise a simple coloured one. */
export function Wear({ g, col = 0 }: { g: Garment; col?: number }): ReactNode {
  const i = sheet[g.id]; if (i === undefined) return <svg className="wear" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: wearArt(g.slot, g.cols[col] ?? g.cols[0]) }} />;
  const s: CSSProperties = { backgroundImage: `url(${new URL('doll/clothes.webp', document.baseURI).href})`, backgroundSize: `${COLS * 100}% ${rows * 100}%`, backgroundPosition: `${(i % COLS) / (COLS - 1) * 100}% ${rows > 1 ? Math.floor(i / COLS) / (rows - 1) * 100 : 0}%` };
  return <i className="wear" style={s} />;
}
const NAMES: Record<Slot, string> = { top: 'Tops', bottom: 'Bottoms', dress: 'Dresses', coat: 'Coats', shoes: 'Shoes', hat: 'Hats', glasses: 'Glasses', bag: 'Bags', jewelry: 'Jewelry', clip: 'Hair clips' };
type Zone = [y: number, tall: number];
const WHOLE: Zone = [0.96, 2.36]; const FACE: Zone = [1.27, 1.5]; const FEET: Zone = [0.42, 1.25];
const ZONE: Partial<Record<Slot, Zone>> = { hat: FACE, glasses: FACE, jewelry: FACE, clip: FACE, shoes: FEET };
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
const owns: Has = (id, price) => store.has(id, price);
const free: Has = () => true;

export interface ClosetProps {
  w: World;
  /** wardrobe: her own clothes, kept at once. shop: try on anything, and only what is bought stays. style: dress someone else from everything. */
  mode: 'wardrobe' | 'shop' | 'style';
  close: () => void;
  /** Which kind of clothes to show first. */
  slot?: Slot;
  /** Someone else to dress. */
  who?: Person; look?: Look; start?: Outfit; onDone?: (o: Outfit) => void;
}
export function Closet({ w, mode, close, slot, who, look, start, onDone }: ClosetProps): ReactNode {
  const save = useSave(); const her = who ?? w.me; const face = look ?? store.me.look; const has = mode === 'style' ? free : owns;
  const [before, setBefore] = useState<Outfit>(() => start ?? store.me.outfit); const base = useRef(before); base.current = before; const steps = useRef<Steps>(null); steps.current ??= new Steps(before);
  const [now, setNow] = useState<Outfit>(before); const [tab, setTab] = useState<Slot | 'saved'>(slot ?? 'top'); const [style, setStyle] = useState(''); const [basket, setBasket] = useState(false); const [poor, setPoor] = useState(false);
  const turn = useRef({ to: 0, now: 0 }); const live = useRef(now); live.current = now;
  const wear = (o: Outfit, spin = false): void => { steps.current!.push(o); setNow(o); if (spin) turn.current.to += 360; };

  // Everything shows on her at once. In the wardrobe it is also hers to keep.
  useEffect(() => { if (mode === 'wardrobe') { if (!same(now, store.me.outfit)) store.outfit(now); } else void her.doll.dress(face, now); }, [now, mode, her, face]);
  useEffect(() => () => {
    if (mode !== 'shop') return; const keep = settle(live.current, base.current, owns); const back = unpaid(live.current, owns); store.outfit(keep);
    if (back.length) { sfx.undo(); setTimeout(() => w.say(w.me, [...new Set(back.map((g) => `w-${g.slot}`))].slice(0, 3).concat('hanger', 'Put back'), 3), 60); }
  }, [mode, w]);

  // She stands in the free part of the screen; a swipe turns her around.
  const [y, tall] = tab === 'saved' ? WHOLE : ZONE[tab] ?? WHOLE;
  useEffect(() => { const extra = mode === 'style' ? 0.3 : 0; w.focus = { at: new THREE.Vector3(her.x, y + extra * 0.5, her.z), tall: tall + extra, wide: tall * 0.62, pitch: 7, clear: 1.5 }; }, [w, her, y, tall, mode]);
  useEffect(() => {
    let id = 0; her.stand(); her.halt(); const loop = (): void => { id = requestAnimationFrame(loop); const t = turn.current; const step = (t.to - t.now) * 0.14; t.now += Math.max(-14, Math.min(14, step)); her.faceAngle(t.now); }; loop();
    const poke = (): boolean => { sfx.giggle(); her.act('wave'); return true; };
    w.grab = { down: () => true, drag: (_p, dx) => { turn.current.to += dx * 0.8; }, up: () => { /* she stays as she is */ }, tap: poke };
    const key = (e: KeyboardEvent): void => { if (e.key === 'ArrowLeft') turn.current.to -= 45; if (e.key === 'ArrowRight') turn.current.to += 45; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); setNow(steps.current!.move(e.shiftKey ? 1 : -1)); } };
    addEventListener('keydown', key); return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); w.grab = null; w.focus = null; };
  }, [w, her]);

  const pool = useMemo(() => (mode === 'wardrobe' ? CLOTHES.filter((g) => owns(g.id, g.price)) : CLOTHES), [mode, save.owned, save.free]);
  const tabs = SLOTS.filter((s) => CLOTHES.some((g) => g.slot === s)); const here = tab === 'saved' ? [] : pool.filter((g) => g.slot === tab); const styles = [...new Set(here.flatMap((g) => g.styles))]; const shown = here.filter((g) => !style || !styles.includes(style) || g.styles.includes(style));
  const on = tab === 'saved' ? undefined : now[tab]; const chosen = on && garment.get(on.id); const owed = unpaid(now, has); const cost = total(owed);
  const list = useRef<HTMLDivElement>(null); useEffect(() => { list.current?.scrollTo(0, 0); }, [tab, style]);
  const tap = (g: Garment): void => { const cur = now[g.slot]; if (cur?.id === g.id) { const n = change(now, g.slot, null, before); if (same(n, now)) { sfx.giggle(); her.act('laugh', 1); return; } sfx.undo(); wear(n); } else { sfx.pop(); wear(change(now, g.slot, { id: g.id, col: 0 }, before)); } };
  const buy = (): void => {
    if (cost > save.coins) { sfx.nope(); setPoor(true); return; }
    for (const g of owed) store.buy(g.id, g.price); sfx.coin(); setTimeout(sfx.sparkle, 180); setBasket(false); setBefore(now); her.act('cheer', 1.4); turn.current.to += 360;
  };
  const floats = document.getElementById('game');
  return <div className="closet">
    <nav aria-label="Kinds of clothes">
      {mode !== 'style' && <button aria-pressed={tab === 'saved'} aria-label="Saved outfits" title="Saved outfits" onClick={() => { sfx.tap(); setTab('saved'); }}><Pic n="outfits" /></button>}
      {tabs.map((s) => <button key={s} aria-pressed={tab === s} aria-label={NAMES[s]} title={NAMES[s]} className={now[s] ? 'has' : ''} onClick={(e) => { sfx.tap(); setTab(s); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}><Pic n={`w-${s}`} /></button>)}
    </nav>
    {chosen && chosen.cols.length > 1 && <div className="closet-dots" role="group" aria-label="Colors">{chosen.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={on!.col === i} onClick={() => { sfx.tap(); wear({ ...now, [chosen.slot]: { id: chosen.id, col: i } }); }}><i style={{ background: c[1] && c[1] !== c[0] ? `linear-gradient(135deg,${c[0]} 60%,${c[1]} 60%)` : c[0] }} /></button>)}</div>}
    <div className="opts" ref={list}>
      {tab === 'saved' ? <Saved now={now} ready={!owed.length} wear={(o) => wear(o, true)} mode={mode} /> : <>
        {styles.length > 1 && <div className="closet-styles"><button aria-pressed={!styles.includes(style)} onClick={() => { sfx.tap(); setStyle(''); }}>All</button>{styles.map((s) => <button key={s} aria-pressed={style === s} onClick={() => { sfx.tap(); setStyle(style === s ? '' : s); }}>{cap(s)}</button>)}</div>}
        <div className="grid">
          {shown.map((g) => { const cur = now[g.slot]?.id === g.id; const mine = has(g.id, g.price); return <button key={g.id} aria-pressed={cur} aria-label={mode === 'shop' && !mine ? `${g.name}, ${g.price} coins` : g.name} title={g.name} onClick={() => tap(g)}><Wear g={g} col={cur ? now[g.slot]!.col : 0} />{mode === 'shop' && !mine ? <em className="price"><Pic n="coin" />{g.price}</em> : <span>{g.name}</span>}{mode === 'shop' && mine && <em className="mine"><Pic n="tick" /></em>}</button>; })}
          {mode === 'wardrobe' && w.place?.def.id !== 'boutique' && pool.length < CLOTHES.length && <button className="more" onClick={() => { sfx.pop(); close(); void w.go('boutique'); }}><span className="wear"><Pic n="buy" /></span><span>Go shopping</span></button>}
        </div>
        {!shown.length && <p className="closet-none">Nothing here yet</p>}
      </>}
    </div>
    {basket && <div className="closet-basket" role="dialog" aria-label="Your basket">
      <ul>{owed.map((g) => <li key={g.id}><Wear g={g} col={now[g.slot]?.col} /><b>{g.name}</b><span className="price"><Pic n="coin" />{g.price}</span><button className="round" aria-label={`Put back ${g.name}`} onClick={() => { sfx.undo(); const n = change(now, g.slot, null, before); wear(n); setPoor(false); if (!unpaid(n, has).length) setBasket(false); }}>{icons.close}</button></li>)}</ul>
      {poor && cost > save.coins && <p role="status"><Pic n="coin" /> {cost - save.coins} more to go! <button className="soft" onClick={() => { sfx.pop(); close(); void w.go('cafe'); }}><Pic n="apron" /> Earn some</button></p>}
      <div className="row"><button className="soft" onClick={() => { sfx.tap(); setBasket(false); }}>Keep looking</button><button className="done" onClick={buy}><Pic n="coin" /> Buy · {cost}</button></div>
    </div>}
    {floats && createPortal(<div className="closet-floats">
      <div><button className="round" aria-label="Undo" disabled={!steps.current.back} onClick={() => { sfx.undo(); setNow(steps.current!.move(-1)); }}>{icons.undo}</button><button className="round" aria-label="Redo" disabled={!steps.current.forward} onClick={() => { sfx.pop(); setNow(steps.current!.move(1)); }}>{icons.redo}</button></div>
      <div><button className="closet-dice" aria-label="Surprise me" onClick={() => { sfx.shuffle(); let o = now; for (let i = 0; i < 6 && same(o, now); i++) o = surprise(pool, { season: save.season }); wear(o, true); }}>{icons.dice}</button>
        {mode === 'shop' && owed.length > 0 && !basket && <button className="done closet-buy" onClick={() => { sfx.pop(); setPoor(false); setBasket(true); }}>Buy <Pic n="coin" />{cost}</button>}
        {mode === 'style' && <button className="done closet-buy" onClick={() => { onDone?.(now); }}><Pic n="star" />Ta-da!</button>}</div>
    </div>, floats)}
  </div>;
}

function Saved({ now, ready, wear, mode }: { now: Outfit; ready: boolean; wear: (o: Outfit) => void; mode: string }): ReactNode {
  const saved = useSave().people[store.get().cur]!.saved; const has = saved.findIndex((o) => same(o, now)); const show = (o: Outfit): Worn[] => { const l = worn(o); const first: Slot[] = ['dress', 'coat', 'top', 'bottom', 'shoes', 'bag', 'hat']; return first.flatMap((s) => (o[s] ? [o[s]] : [])).concat(l.filter((x) => !first.some((s) => o[s] === x))).slice(0, 4); };
  return <><div className="grid outfits">
    {has < 0 && ready && saved.length < MAX_OUTFITS && <button className="more" onClick={() => { sfx.sparkle(); store.outfit(now); store.keepOutfit(); }}><span className="wear plus">+</span><span>Keep this</span></button>}
    {saved.map((o, i) => <button key={i} aria-label={`Outfit ${i + 1}`} aria-pressed={i === has} onClick={() => { sfx.pop(); wear(o); }}><span className="collage">{show(o).map((x) => { const g = garment.get(x.id); return g ? <Wear key={x.id} g={g} col={x.col} /> : null; })}</span></button>)}
  </div>
  {has >= 0 && <div className="row closet-drop"><button className="soft" onClick={() => { sfx.undo(); store.dropOutfit(has); }}>Remove this outfit</button></div>}
  {!ready && <p className="closet-none">Buy it first, then keep it as an outfit</p>}{!saved.length && ready && mode === 'wardrobe' && <p className="closet-none">Keep outfits you love here</p>}</>;
}
