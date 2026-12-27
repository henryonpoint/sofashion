import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { sfx } from '../audio/sfx';
import { change, stylesIn, same, settle, SLOTS, Steps, surprise, total, unpaid, worn, type Has } from '../game/closet';
import { ownClothes, without, type Design } from '../game/design';
import type { Look } from '../game/look';
import { CLOTHES, garment, isOwn, type Garment, type Outfit, type Slot, type Worn } from '../game/outfit';
import { MAX_OUTFITS } from '../game/save';
import { store, useSave } from '../store';
import { drawWith } from '../view/wearpic';
import type { Person } from '../world/person';
import type { World } from '../world/world';
import { Pic } from './App';
import { DesignButton, Designer } from './Designer';
import { icons } from './icons';
import { OwnTools, StylePicks, Wear } from './Wear';
import './Closet.css';

const NAMES: Record<Slot, string> = { top: 'Tops', bottom: 'Bottoms', dress: 'Dresses', coat: 'Coats', shoes: 'Shoes', hat: 'Hats', glasses: 'Glasses', bag: 'Bags', jewelry: 'Jewelry', clip: 'Hair clips' };
type Zone = [y: number, tall: number];
const WHOLE: Zone = [1.0, 2.44]; const FACE: Zone = [1.35, 1.5]; const FEET: Zone = [0.42, 1.25];
const ZONE: Partial<Record<Slot, Zone>> = { hat: FACE, glasses: FACE, jewelry: FACE, clip: FACE, shoes: FEET };
const KINDS: Record<string, string> = { mine: 'My designs', have: 'I have', new: 'To buy' };
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
const owns: Has = (id, price) => store.has(id, price);
const free: Has = () => true;

export interface ClosetProps {
  w: World;
  /** wardrobe: everything there is, hers first; what is hers is kept at once. shop: the same, among all the clothes. In both only what is bought stays. style: dress someone else from everything. */
  mode: 'wardrobe' | 'shop' | 'style';
  close: () => void;
  /** Which kind of clothes to show first. */
  slot?: Slot;
  /** Which style to show first, where a kind of clothes has it. */
  style?: string;
  /** Someone else to dress. */
  /** Start with designing something new. */
  making?: boolean;
  who?: Person; look?: Look; start?: Outfit; onDone?: (o: Outfit) => void;
}
export function Closet({ w, mode, close, slot, style: only = '', making: first = false, who, look, start, onDone }: ClosetProps): ReactNode {
  drawWith(w.stage.renderer); const save = useSave(); const her = who ?? w.me; const face = look ?? store.me.look; const has = mode === 'style' ? free : owns;
  const [before, setBefore] = useState<Outfit>(() => start ?? store.me.outfit); const base = useRef(before); base.current = before; const steps = useRef<Steps>(null); steps.current ??= new Steps(before);
  const [now, setNow] = useState<Outfit>(before); const [tab, setTab] = useState<Slot | 'saved'>(slot ?? 'top'); const [style, setStyle] = useState(only); const [basket, setBasket] = useState(false); const [poor, setPoor] = useState(false);
  const [making, setMaking] = useState<{ edit?: Design } | null>(first ? {} : null); const drawing = useRef(!!making); drawing.current = !!making;
  const turn = useRef({ to: 0, now: 0 }); const live = useRef(now); live.current = now;
  const wear = (o: Outfit, spin = false): void => { steps.current!.push(o); setNow(o); if (spin) turn.current.to += 360; };

  // Everything shows on her at once. In the wardrobe it is also hers to keep.
  useEffect(() => { if (mode === 'wardrobe' && !unpaid(now, owns).length) { if (!same(now, store.me.outfit)) store.outfit(now); else void her.doll.dress(face, now); } else void her.doll.dress(face, now); }, [now, mode, her, face, save.owned, save.free]);
  useEffect(() => () => {
    if (mode === 'style') return; const keep = settle(live.current, base.current, owns); const back = unpaid(live.current, owns); store.outfit(keep);
    if (back.length) { sfx.undo(); setTimeout(() => w.say(w.me, [...new Set(back.map((g) => `w-${g.slot}`))].slice(0, 3).concat('hanger', 'Put back'), 3), 60); }
  }, [mode, w]);

  // She stands in the free part of the screen; a swipe turns her around.
  const [y, tall] = tab === 'saved' ? WHOLE : ZONE[tab] ?? WHOLE;
  useEffect(() => { const extra = mode === 'style' ? 0.3 : 0; w.focus = { at: new THREE.Vector3(her.x, y + extra * 0.5, her.z), tall: tall + extra, wide: tall * 0.62, pitch: 7, clear: 1.5 }; }, [w, her, y, tall, mode]);
  useEffect(() => {
    let id = 0; her.stand(); her.halt(); const loop = (): void => { id = requestAnimationFrame(loop); const t = turn.current; const step = (t.to - t.now) * 0.14; t.now += Math.max(-14, Math.min(14, step)); her.faceAngle(t.now); }; loop();
    const poke = (): boolean => { sfx.giggle(); her.act('wave'); return true; };
    w.grab = { down: () => true, drag: (_p, dx) => { turn.current.to += dx * 0.8; }, up: () => { /* she stays as she is */ }, tap: poke };
    const key = (e: KeyboardEvent): void => { if (e.target instanceof HTMLInputElement || (e.target as HTMLElement).role === 'slider') return; if (e.key === 'ArrowLeft') turn.current.to -= 45; if (e.key === 'ArrowRight') turn.current.to += 45; if (!drawing.current && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); setNow(steps.current!.move(e.shiftKey ? 1 : -1)); } };
    addEventListener('keydown', key); return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); w.grab = null; w.focus = null; };
  }, [w, her]);

  // Her own designs come first, the newest at the front.
  const pool = useMemo(() => [...ownClothes(save.designs), ...(mode === 'wardrobe' ? [...CLOTHES.filter((g) => owns(g.id, g.price)), ...CLOTHES.filter((g) => !owns(g.id, g.price))] : CLOTHES)], [mode, save.owned, save.free, save.designs]);
  const tabs = SLOTS.filter((s) => CLOTHES.some((g) => g.slot === s)); const here = tab === 'saved' ? [] : pool.filter((g) => g.slot === tab); 
  // `mine` and `new` sort by whose it is, the rest by style. Only styles that this kind really has are offered.
  const kinds = [...(here.some((g) => isOwn(g.id)) ? ['mine'] : []), ...(mode !== 'style' && here.some((g) => !has(g.id, g.price)) && here.some((g) => has(g.id, g.price)) ? ['have', 'new'] : [])]; const looks = stylesIn(here); const styles = [...kinds, ...looks.map((s) => s.id)]; const wished = looks.some((s) => s.id === style) ? style : undefined;
  const shown = here.filter((g) => !style || !styles.includes(style) || (style === 'mine' ? isOwn(g.id) : style === 'new' ? !has(g.id, g.price) : style === 'have' ? has(g.id, g.price) : g.styles.includes(style)));
  const on = tab === 'saved' ? undefined : now[tab]; const chosen = on && garment.get(on.id); const owed = unpaid(now, has); const cost = total(owed);
  const list = useRef<HTMLDivElement>(null); useEffect(() => { list.current?.scrollTo(0, 0); }, [tab, style]);
  const tap = (g: Garment): void => { const cur = now[g.slot]; if (cur?.id === g.id) { const n = change(now, g.slot, null, before); if (same(n, now)) { sfx.giggle(); her.act('laugh', 1); return; } sfx.undo(); wear(n); } else { sfx.pop(); wear(change(now, g.slot, { id: g.id, col: 0 }, before)); } };
  const buy = (): void => {
    if (cost > save.coins) { sfx.nope(); setPoor(true); return; }
    for (const g of owed) store.buy(g.id, g.price); sfx.coin(); setTimeout(sfx.sparkle, 180); setBasket(false); setBefore(now); her.act('cheer', 1.4); turn.current.to += 360;
  };
  const drop = (d: Design): void => { const fix = (o: Outfit): Outfit => without(o, d, (g) => owns(g.id, g.price)); store.dropDesign(d.id); steps.current!.mend(fix); setBefore(fix(before)); setNow(fix(now)); };
  const floats = document.getElementById('game');
  if (making) return <div className="closet"><Designer slot={tab === 'saved' ? 'top' : tab} now={now} edit={making.edit} turn={(by) => { turn.current.to += by; turn.current.now += by; }} onSlot={setTab}
    show={(s, x) => { const o = change(now, s, x, before); if (s === 'top' || s === 'dress' || s === 'bottom') delete o.coat; return her.doll.dress(face, o); }}
    made={(d, g) => { const o = change(now, g.slot, { id: d.id, col: 0 }, before); if (g.slot === 'top' || g.slot === 'dress') delete o.coat; steps.current!.push(o); setNow({ ...o }); setStyle(''); her.act('cheer', 1.4); if (mode === 'wardrobe') store.outfit(o); else void her.doll.dress(face, o); }}
    back={() => { setMaking(null); void her.doll.dress(face, live.current); }} /></div>;
  return <div className="closet">
    <nav aria-label="Kinds of clothes">
      {mode !== 'style' && <button aria-pressed={tab === 'saved'} aria-label="Saved outfits" title="Saved outfits" onClick={() => { sfx.tap(); setTab('saved'); }}><Pic n="outfits" /></button>}
      {tabs.map((s) => <button key={s} aria-pressed={tab === s} aria-label={NAMES[s]} title={NAMES[s]} className={now[s] ? 'has' : ''} onClick={(e) => { sfx.tap(); setTab(s); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}><Pic n={`w-${s}`} /></button>)}
    </nav>
    {chosen && isOwn(chosen.id) && mode !== 'style' && save.designs.some((d) => d.id === chosen.id) && <OwnTools key={chosen.id} name={chosen.name} edit={() => setMaking({ edit: save.designs.find((d) => d.id === chosen.id)! })} remove={() => drop(save.designs.find((d) => d.id === chosen.id)!)} />}
    {chosen && chosen.cols.length > 1 && <div className="closet-dots" role="group" aria-label="Colors">{chosen.cols.map((c, i) => <button key={i} aria-label={`Color ${i + 1}`} aria-pressed={on!.col === i} onClick={() => { sfx.tap(); wear({ ...now, [chosen.slot]: { id: chosen.id, col: i } }); }}><i style={{ background: c[1] && c[1] !== c[0] ? `linear-gradient(135deg,${c[0]} 60%,${c[1]} 60%)` : c[0] }} /></button>)}</div>}
    <div className="opts" ref={list}>
      {tab === 'saved' ? <Saved now={now} ready={!owed.length} wear={(o) => wear(o, true)} mode={mode} /> : <>
        {(styles.length > 1 || mode !== 'style') && <div className="closet-styles">{mode !== 'style' && <DesignButton go={() => setMaking({})} />}<button aria-pressed={!styles.includes(style)} onClick={() => { sfx.tap(); setStyle(''); }}>All</button>{kinds.map((s) => <button key={s} aria-pressed={style === s} onClick={() => { sfx.tap(); setStyle(style === s ? '' : s); }}>{KINDS[s] ?? cap(s)}</button>)}<StylePicks list={looks} on={style} pick={(s) => { sfx.tap(); setStyle(s); }} /></div>}
        <div className="grid">
          {shown.map((g) => { const cur = now[g.slot]?.id === g.id; const mine = has(g.id, g.price); return <button key={g.id} aria-pressed={cur} aria-label={mode !== 'style' && !mine ? `${g.name}, ${g.price} coins` : g.name} title={g.name} onClick={() => tap(g)}><Wear g={g} col={cur ? now[g.slot]!.col : 0} />{mode !== 'style' && !mine ? <em className="price"><Pic n="coin" />{g.price}</em> : <span>{g.name}</span>}{(mode === 'shop' && mine || isOwn(g.id)) && <em className="mine"><Pic n={isOwn(g.id) ? 't-scissors' : 'tick'} /></em>}</button>; })}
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
      <div><button className="closet-dice" aria-label="Surprise me" onClick={() => { sfx.shuffle(); let o = now; for (let i = 0; i < 6 && same(o, now); i++) o = surprise(mode === 'wardrobe' ? pool.filter((g) => owns(g.id, g.price)) : pool, { season: save.season, ...(wished ? { style: wished } : {}) }); wear(o, true); }}>{icons.dice}</button>
        {mode !== 'style' && owed.length > 0 && !basket && <button className="done closet-buy" onClick={() => { sfx.pop(); setPoor(false); setBasket(true); }}>Buy <Pic n="coin" />{cost}</button>}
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
