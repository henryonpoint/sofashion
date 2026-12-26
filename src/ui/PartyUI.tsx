import { useSyncExternalStore, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { GAMES, type GameId } from '../game/party';
import { sfx } from '../audio/sfx';
import { ITEMS } from '../view/build';
import type { Panel } from '../world/backroom';
import type { Hud, Opt } from '../world/party/stage';
import type { World } from '../world/world';
import { art } from './art';
import { hasPic, sheetStyle } from './deco/common';
import { icons } from './icons';
import { Guest } from './PartyFace';
import './sheets/party.css';

const Pic = ({ n }: { n: string }): ReactNode => <span className="pic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art[n] ?? '' }} />;
const Shot = ({ id }: { id: string }): ReactNode => (hasPic(id) ? <i className="deco-pic pt-item" style={sheetStyle(id)} /> : <Pic n="gift" />);
const TUNES = ['k-mirrorball', 's-heart', 's-dance', 's-shades', 'coffee', 's-moon'];
interface Go { press(id: string): void }

const Opts = ({ l, big, press }: Go & { l: Opt[]; big?: boolean | undefined }): ReactNode => <div className={`pt-opts${big ? ' big' : ''}`}>{l.map((o) => <button key={o.id} className={[o.go && 'go', o.mark].filter(Boolean).join(' ')} aria-label={o.label ?? o.id} {...(o.on !== undefined && { 'aria-pressed': o.on })} onClick={() => press(o.id)}>{o.pic && <Pic n={o.pic} />}{!big && o.label}</button>)}</div>;
/** The end: who was there, what she got, a photo, and one decoration to keep. */
function End({ s, press }: Go & { s: Hud }): ReactNode {
  const e = s.end!; return <div className="pt-card" role="dialog" aria-label="The party is over"><h2>What a party!</h2><div className="faces">{e.faces.map((f) => <span key={f.id}><Guest id={f.id} size={46} />{f.points > 0 && <small>+{f.points}<Pic n="heart" /></small>}</span>)}</div>
    <div className="pay">{e.coins > 0 && <span><Pic n="coin" />{e.coins}</span>}{e.stars > 0 && <span><Pic n="star" />{e.stars}</span>}</div>
    {(e.photo || e.got.length > 0) && <div className="shots">{e.photo && <img src={e.photo} alt="Party photo" />}{e.got.length > 0 && <div className="got">{e.got.map((g, i) => <span key={i}><Shot id={g.item} />{ITEMS[g.item]?.name}</span>)}</div>}</div>}
    {e.full && <small>The album is full</small>}
    {e.keep.length > 0 && <><b>Keep one?</b><div className="got">{e.keep.map((k) => <button key={k} aria-pressed={e.kept === k} aria-label={`Keep: ${ITEMS[k]?.name}`} onClick={() => press(`keep:${k}`)}><Shot id={k} />{e.kept === k && <Pic n="check" />}</button>)}</div></>}
    <div className="pt-opts"><button className="go" onClick={() => press('done')}><Pic n="home" />All done</button></div></div>;
}
function View({ ui, press }: Go & { ui: Panel<Hud> }): ReactNode {
  const s = useSyncExternalStore(ui.sub, ui.get); const { ask, phase } = s; if (phase === 'off') return null; if (phase === 'end') return <End s={s} press={press} />; const party = phase === 'party' || phase === 'menu';
  const b = (id: string, pic: string, name: string, hot = false): ReactNode => <button key={id} className={hot ? 'hot' : ''} aria-label={name} onClick={() => press(id)}><Pic n={pic} />{name}</button>; const g = (id: GameId, hot = false): ReactNode => b(id, GAMES[id].pic, GAMES[id].name, hot);
  return <>
    {phase !== 'prep' && phase !== 'dress' && !ask?.frame && <div className={`pt-mood${s.mood >= 100 ? ' full' : ''}`} role="img" aria-label={`Party mood ${Math.round(s.mood)} of 100`}><Pic n={s.mood >= 100 ? 'pt-party' : 'heart'} /><i style={{ '--m': s.mood } as object} /></div>}
    {phase === 'play' && ask?.opts?.every((o) => o.id !== 'light' && o.id !== 'leave') !== false && <button className="pt-x" aria-label="Stop the game" onClick={() => { sfx.tap(); press('x'); }}>{icons.close}</button>}
    {ask?.frame && <div className={`pt-frame ${ask.frame}`} />}{s.flash > 0 && <div key={s.flash} className="pt-flash" />}
    {phase === 'menu' && <div className="pt-low"><Opts l={s.menu.map((id) => ({ id, pic: GAMES[id].pic, label: GAMES[id].name }))} press={press} /><Opts l={[{ id: 'back', label: 'Back', go: true }]} press={press} /></div>}
    {phase === 'party' && <div className="pt-bar" role="toolbar" aria-label="Party">{b('music', TUNES[s.song] ?? 'music', 'Music')}{b('menu', 'pt-dice', 'Play')}{g(s.theme.special[0]!, s.hot === s.theme.special[0])}{b('serve', 'pt-drinks', 'Drinks')}{b('photo', 'camera', 'Photo')}{b('bye', 'hand', 'End')}</div>}
    {!party && ask && <div className="pt-low">{(ask.text || ask.pics) && <div className="pt-say" role="status">{ask.pics?.map((p, i) => <Pic key={i} n={p} />)}{ask.text}</div>}{ask.k !== undefined && <div className="pt-bar2"><i style={{ '--k': ask.k } as object} /></div>}{ask.opts && <Opts l={ask.opts} big={ask.big} press={press} />}</div>}
  </>;
}
/** Puts the party's buttons over the picture. Gives back what takes them away. */
export function showHud(to: HTMLElement, _w: World, ui: Panel<Hud>, press: (id: string) => void): () => void {
  const box = document.createElement('div'); box.className = 'pt-hud'; to.append(box);
  // The mood stands right below her coins, however many rows those need, and moves up when they are away.
  const place = (): void => { const l = [...to.querySelectorAll<HTMLElement>('.hud .mine>*')].map((e) => e.getBoundingClientRect()).filter((r) => r.height); const b = box.getBoundingClientRect(); box.style.setProperty('--pt-top', l.length ? `${Math.round(Math.max(...l.map((r) => r.bottom)) - b.top + 9)}px` : 'calc(12px + var(--st))'); }; const off = ui.sub(() => requestAnimationFrame(place)); const size = new ResizeObserver(place); size.observe(to); for (const e of to.querySelectorAll('.hud .mine>*')) size.observe(e); place();
  const root = createRoot(box); root.render(<View ui={ui} press={press} />); return () => { off(); size.disconnect(); box.remove(); setTimeout(() => root.unmount(), 0); };
}
