import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { sfx } from '../audio/sfx';
import { favourOf, stepPlace, dateOf, lookOf, palDef, town, type Who } from '../game/friends';
import { isPal } from '../game/social';
import type { FavourDef, FavourStep } from '../game/types';
import { store, useSave } from '../store';
import type { Pose } from '../view/doll';
import { neighbour } from '../world/neighbours';
import type { World } from '../world/world';
import { art } from './art';
import { TRAVEL } from '../data/travel';
import { Avatar } from './avatar';
import { Camera } from './Camera';
import './life.css';

const Pic = ({ n }: { n: string }): ReactNode => (art[n] ? <span className="pic" dangerouslySetInnerHTML={{ __html: art[n]! }} /> : <b>{n}</b>);
/** Pictures of places, the same as on the map and doors. */
export const PLACE: Record<string, string> = { ...Object.fromEntries(TRAVEL.map((t) => [t.to, t.icon])), home: 'home', dorm: 'h-dorm', cottage: 'h-cottage' };
const known = new Map<string, Who>();
/** Someone by id. A friend she made can change any time, so those come straight from the save. */
export function useNeighbour(id: string): Who | null {
  const pal = useSave().pals.find((p) => p.id === id); const own = useMemo(() => (pal ? palDef(pal) : null), [pal]); const near = useLoaded(isPal(id) ? '' : id); return own ?? near;
}
function useLoaded(id: string): Who | null {
  const [d, set] = useState(() => known.get(id) ?? null); useEffect(() => { let on = true; set(known.get(id) ?? null); if (id && !known.has(id)) void neighbour(id).then((n) => { known.set(id, n); if (on) set(n); }).catch(() => {}); return () => { on = false; }; }, [id]); return d;
}
export const Face = ({ id, size }: { id: string; size?: number }): ReactNode => { const d = useNeighbour(id); return <span className="life-face" style={{ width: size, height: size }}>{d && <Avatar look={lookOf(d, dateOf())} shirt={d.wear.cols[0]} size={size} />}</span>; };
export const Hearts = ({ n }: { n: number }): ReactNode => <span className="life-hearts" role="img" aria-label={`${n} of 5 hearts`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= n ? 'on' : ''}><Pic n="heart" /></i>)}</span>;

/** Who or what a step is about, and where. */
export function StepPics({ s, big }: { s: FavourStep; big?: boolean }): ReactNode {
  const v = useSave(); const at = stepPlace(s, town(v)); const size = big ? 54 : 34;
  const who = s.do === 'talk' || s.do === 'pose' || s.do === 'photo' ? s.who : undefined; const what = s.do === 'talk' ? s.gets ?? s.gives : s.do === 'photo' ? 'camera' : s.pic;
  return <span className={big ? 'life-step big' : 'life-step'}>{what && <Pic n={what} />}{s.do === 'find' && s.n > 1 && <b>×{s.n}</b>}{who && <Face id={who} size={size} />}{at && <Pic n={PLACE[at] ?? 'map'} />}</span>;
}
const Offer = ({ f, yes, no }: { f: FavourDef; yes: () => void; no: () => void }): ReactNode => <div className="life-card" role="dialog" aria-label="A favor">
  <div className="life-steps"><Face id={f.who} size={64} />{f.steps.map((s, i) => <span key={i}><Pic n="arrow" /><StepPics s={s} big /></span>)}</div>
  <div className="life-pay">+{f.coins}<Pic n="coin" /> +1<Pic n="star" /></div>
  <div className="row"><button className="soft" onClick={() => { sfx.tap(); no(); }}>Not now</button><button className="done" onClick={() => { sfx.pop(); yes(); }}>I’ll help</button></div>
</div>;

const MOODS: { pose: Pose; pic: string; label: string }[] = [{ pose: 'wave', pic: 'hand', label: 'Wave' }, { pose: 'dance', pic: 'dance', label: 'Dance' }, { pose: 'laugh', pic: 'laugh', label: 'Laugh' }, { pose: 'cheer', pic: 'cheer', label: 'Cheer' }];

/** Coins fly from where she is to the purse, and the number counts up. */
function Fly({ w }: { w: World }): ReactNode {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let last = store.get(); return store.sub(() => {
      const s = store.get(); const coins = s.coins - last.coins; const stars = s.stars - last.stars; last = s; const el = root.current; if (!el || (coins <= 0 && stars <= 0) || document.hidden) return;
      const purse = document.querySelector('.purse')?.getBoundingClientRect(); const box = el.getBoundingClientRect(); if (!purse) return; const g = w.me.doll.group.position.clone(); g.y += 1.2; g.project(w.cam);
      const x0 = Math.min(0.85, Math.max(0.15, (g.x + 1) / 2)) * w.stage.canvas.clientWidth; const y0 = Math.min(0.75, Math.max(0.2, (1 - g.y) / 2)) * w.stage.canvas.clientHeight;
      const n = coins > 0 ? Math.min(12, Math.max(3, Math.round(coins / 4))) : 0; const list = [...Array<string>(n).fill('coin'), ...Array<string>(Math.max(0, Math.min(3, stars))).fill('star')];
      list.forEach((k, i) => {
        const e = document.createElement('i'); e.innerHTML = art[k]!; el.append(e); const a = i / list.length * 6.28 + 0.6; const r = 46 + (i % 3) * 16; const x1 = purse.left - box.left + (k === 'coin' ? 20 : purse.width - 34); const y1 = purse.top - box.top + 24;
        const go = e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x0 + Math.cos(a) * r}px,${y0 + Math.sin(a) * r * 0.7}px) scale(1.15)`, opacity: 1, offset: 0.3, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1 }], { duration: 820 + i * 60, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
        go.onfinish = () => { e.remove(); if (i % 3 === 0 || k === 'star') (k === 'coin' ? sfx.coin : sfx.star)(); document.querySelector('.hud .purse')?.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], 160); };
      });
    });
  }, [w]);
  return <div className="life-fly" ref={root} aria-hidden="true" />;
}

/** Everything the page adds for people, favours and wishes. */
export function LifeUI({ w, open }: { w: World; open: boolean }): ReactNode {
  const u = useSyncExternalStore(w.life.ui.sub, w.life.ui.get); const s = useSave(); const f = s.favour && favourOf(s.favour.id); const step = f && f.steps[s.favour!.step]; const quiet = !!(u.talk || u.photo);
  useEffect(() => { const g = document.getElementById('game')!; g.classList.toggle('quiet', quiet); g.classList.toggle('go-map', u.map); g.classList.toggle('snapping', !!u.photo); return () => g.classList.remove('quiet', 'go-map', 'snapping'); }, [quiet, u.map, u.photo]);
  return <div className="life">
    <Fly w={w} />
    {f && step && !quiet && !open && <button className="life-todo" aria-label="Your favor" onClick={() => { sfx.pop(); w.sheet('phone', { tab: 'favours' }); }}>
      <Face id={f.who} size={34} /><Pic n="arrow" /><StepPics s={step} />{step.do === 'find' && step.n > 1 && <b>{s.favour!.n}/{step.n}</b>}
    </button>}
    {u.talk && !open && <div className={u.talk.up ? 'life-name up' : 'life-name'}><Face id={u.talk.id} size={44} /><b>{u.talk.name}</b><Hearts n={u.talk.hearts} /></div>}
    {u.choices && !open && <div className="life-choices">{u.choices.map((c, i) => <button key={i} onClick={() => { sfx.pop(); c.pick(); }}>{c.pics.map((p, k) => <Pic key={k} n={p} />)}</button>)}</div>}
    {u.offer && !open && <Offer f={favourOf(u.offer.id)!} yes={u.offer.yes} no={u.offer.no} />}
    {u.moods && !quiet && !open && <div className="life-moods">{MOODS.map((m) => <button key={m.pose} aria-label={m.label} className={u.moods!.want === m.pose ? 'want' : ''} onClick={() => w.life.act(m.pose)}><Pic n={m.pic} /></button>)}<button aria-label="Camera" onClick={() => { sfx.pop(); w.life.camera(); }}><Pic n="camera" /></button></div>}
    <div className="life-toasts" role="status">{u.toasts.map((t) => <div key={t.id} className={t.big ? 'big' : ''}>{t.pics.map((p, i) => <Pic key={i} n={p} />)}{t.coins > 0 && <span className="num">+{t.coins}<Pic n="coin" /></span>}{t.stars > 0 && <span className="num">+{t.stars}<Pic n="star" /></span>}</div>)}</div>
    {u.photo && <Camera w={w} who={u.photo.who} close={() => w.life.ui.set({ photo: null })} />}
  </div>;
}
