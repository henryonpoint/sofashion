import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { music } from '../audio/music';
import { setSound, sfx } from '../audio/sfx';
import { SEASONS, TIMES } from '../game/save';
import { store, useSave } from '../store';
import type { Stage } from '../view/stage';
import type { World } from '../world/world';
import { art } from './art';
import { icons } from './icons';
import { Clash } from './Online';
import { part } from '../load';
import { Safe } from './Safe';
import { useTick } from './tick';
import './install';

/** A panel over the world. `close` puts it away; `props` is whatever the opener passed. */
export interface SheetProps { w: World; close: () => void; props?: unknown }
const parts = Object.fromEntries(Object.entries(import.meta.glob<{ default: ComponentType<SheetProps> }>('./sheets/*.tsx')).map(([f, get]) => [f.slice(9, -4), get]));
const sheets = Object.fromEntries(Object.entries(parts).map(([n, get]) => [n, lazy(() => part(get))]));
const LifeUI = lazy(() => part(() => import('./LifeUI')).then((m) => ({ default: m.LifeUI })));
const Creator = lazy(() => part(() => import('./Creator')).then((m) => ({ default: m.Creator })));
export const Pic = ({ n }: { n: string }): ReactNode => <span className="pic" dangerouslySetInnerHTML={{ __html: art[n] ?? '' }} />;
/** Coins and stars, drawn the same everywhere. */
export const Purse = (): ReactNode => { const s = useSave(); const coins = useTick(s.coins); return <div className="purse" aria-label={s.free ? 'Free Play' : `${s.coins} coins, ${s.stars} stars`}><Pic n="coin" />{s.free ? '∞' : coins}<Pic n="star" />{s.stars}</div>; };

const wish = new URLSearchParams(import.meta.env.DEV ? location.search : '');
export function App({ stage, onReady }: { stage: Stage; onReady: () => void }): ReactNode {
  const save = useSave();
  const [mode, setMode] = useState<'create' | 'world'>(store.get().made || wish.has('place') ? 'world' : 'create');
  const [w, setW] = useState<World | null>(null);
  const [open, setOpen] = useState<{ name: string; props?: unknown } | null>(null);
  const making = useRef(false);
  useEffect(() => setSound(save.sound), [save.sound]); useEffect(() => music.on(save.music), [save.music]);
  useEffect(() => music.place(mode === 'create' ? 'salon' : save.place, mode === 'world' && save.time === 'night', w?.place?.def.kind === 'street'), [mode, w, save.place, save.time]);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (mode !== 'world') { w?.show(false); return; }
    if (w) { void w.dress(); w.show(true); return; }
    if (making.current) return; making.current = true;
    void part(() => import('../world/world')).then(async ({ World: W, PLACES }) => {
      const n = new W(stage, document.getElementById('game')!); await n.start(); n.sheet = (name, props) => { if (!sheets[name]) { console.error(`No sheet "${name}"`); return; } setOpen({ name, props }); }; n.show(true);
      const to = wish.get('place') ?? store.get().place; try { await n.go(PLACES.includes(to.split('.')[0]!) ? to : 'home'); } catch (e) { if (to === 'home') throw e; await n.go('home'); }
      if (import.meta.env.DEV) Object.assign(window, { w: n, store }); if (wish.has('sheet')) n.sheet(wish.get('sheet')!);
      setW(n); onReady();
    });
  }, [mode, w, stage, onReady]);
  // Clothes and looks changed anywhere show on her at once.
  useEffect(() => { if (w && mode === 'world') void w.dress(); }, [w, mode, save.people[save.cur]!.outfit, save.people[save.cur]!.look]);
  useEffect(() => { if (!w) return; w.busy = !!open; w.hidePins(!!open); }, [w, open]);
  useEffect(() => { const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') setOpen(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);

  if (mode === 'create') return <><Suspense fallback={null}><Creator stage={stage} onReady={onReady} play={() => { sfx.sparkle(); setMode('world'); }} /></Suspense><Clash /></>;
  if (!w) return null;
  const S = open && sheets[open.name]; const next = <T,>(l: readonly T[], v: T): T => l[(l.indexOf(v) + 1) % l.length]!;
  return <>
    <div className="bar top hud">
      <div className="grp mine">
        <button className="round face" aria-label="Your characters" onClick={() => { sfx.pop(); setOpen(null); setMode('create'); }}>{store.me.pic ? <img src={store.me.pic} alt="" /> : icons.face}</button>
        <Purse />
        {!open && <button className="dressup" onClick={() => { if (w.busy) return; sfx.pop(); w.sheet('wardrobe'); }}><Pic n="hanger" />Clothes</button>}
      </div>
      {!open && <div className="grp col">
        <button className="round" aria-label="Phone" onClick={() => { sfx.pop(); w.sheet('phone'); }}><Pic n="phone" /></button>
        <button className="round" aria-label="Map" onClick={() => { sfx.pop(); w.sheet('map'); }}><Pic n="map" /></button>
        <button className="round" aria-label={`Time: ${save.time}. Change it`} onClick={() => { sfx.tap(); w.setTime(next(TIMES, save.time)); }}><Pic n={{ day: 'sun', sunset: 'sunset', night: 'moon' }[save.time]} /></button>
        <button className="round" aria-label={`Season: ${save.season}. Change it`} onClick={() => { if (w.busy) return; sfx.tap(); void w.setSeason(next(SEASONS, save.season)); }}><Pic n={save.season} /></button>
        <button className="round" aria-label="Settings" onClick={() => { sfx.pop(); w.sheet('settings'); }}><Pic n="gear" /></button>
      </div>}
    </div>
    <Safe><Suspense fallback={null}><LifeUI w={w} open={!!open} /></Suspense></Safe>
    {S && <section className="panel sheet" aria-label={open.name}><button className="round shut" aria-label="Close" onClick={() => { sfx.tap(); close(); }}>{icons.close}</button><Safe key={open.name} again={() => { sheets[open.name] = lazy(() => part(parts[open.name]!)); setOpen({ ...open }); }}><Suspense fallback={null}><S w={w} close={close} props={open.props} /></Suspense></Safe></section>}
    <Clash />
  </>;
}
